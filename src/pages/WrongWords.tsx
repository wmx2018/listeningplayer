import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { wrongWordsApi, WrongWord, Word } from '../api/client';
import { ArrowLeft, Play, Shuffle, Trash2, AlertCircle, Volume2, CheckSquare, Square, RotateCcw } from 'lucide-react';

export type DictationMode = 'order' | 'random';

export default function WrongWords() {
  const [wrongWords, setWrongWords] = useState<WrongWord[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [mode, setMode] = useState<'normal' | DictationMode>('normal');
  const [countdown, setCountdown] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentReadCount, setCurrentReadCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playList, setPlayList] = useState<Word[]>([]);
  
  const navigate = useNavigate();
  const user = useStore((state) => state.user);
  const userSettings = useStore((state) => state.userSettings);

  useEffect(() => {
    if (!user || user.role !== 'student') {
      navigate('/login');
      return;
    }
    
    loadWrongWords();
  }, []);

  const loadWrongWords = async () => {
    const response = await wrongWordsApi.getWrongWords();
    if (response.success && response.data) {
      setWrongWords(response.data);
      setSelectedIds(new Set(response.data.map(w => Number(w.word_id))));
    }
  };

  const speak = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  const startDictation = useCallback((isOrder: boolean) => {
    const selectedWords = wrongWords.filter(w => selectedIds.has(Number(w.word_id))).map(w => w.word);
    if (selectedWords.length === 0) {
      alert('请先选择要听写的错题');
      return;
    }
    
    setMode(isOrder ? 'order' : 'random');
    setCountdown(3);
    setIsPlaying(true);
    setCurrentIndex(0);
    setCurrentReadCount(0);
    
    const shuffled = isOrder ? [...selectedWords] : [...selectedWords].sort(() => Math.random() - 0.5);
    setPlayList(shuffled);
    
    const countdownInterval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    setTimeout(() => {
      speak(shuffled[0]?.word || '');
      setCurrentReadCount(1);
    }, 3000);
  }, [wrongWords, selectedIds, speak]);

  useEffect(() => {
    if (!isPlaying || countdown > 0) return;
    
    if (currentIndex >= playList.length) {
      setIsPlaying(false);
      setMode('normal');
      return;
    }

    if (currentReadCount < 3) {
      const timer = setTimeout(() => {
        speak(playList[currentIndex]?.word || '');
        setCurrentReadCount(prev => prev + 1);
      }, userSettings.interval_seconds * 1000);
      
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        setCurrentIndex(prev => prev + 1);
        setCurrentReadCount(0);
      }, userSettings.interval_seconds * 1000);
      
      return () => clearTimeout(timer);
    }
  }, [isPlaying, countdown, currentIndex, currentReadCount, playList, userSettings.interval_seconds, speak]);

  const stopDictation = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setMode('normal');
    setCountdown(0);
  };

  const toggleSelect = (wordId: number) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(wordId)) {
      newSelected.delete(wordId);
    } else {
      newSelected.add(wordId);
    }
    setSelectedIds(newSelected);
  };

  const selectAll = () => {
    if (selectedIds.size === wrongWords.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(wrongWords.map(w => Number(w.word_id))));
    }
  };

  const handleRemove = async (wordId: number) => {
    await wrongWordsApi.removeWrongWord(wordId);
    loadWrongWords();
  };

  const handleClearAll = async () => {
    if (confirm('确定清空所有错题吗？')) {
      await wrongWordsApi.clearWrongWords();
      loadWrongWords();
    }
  };

  const getProgress = () => {
    if (playList.length === 0) return 0;
    const totalWords = playList.length;
    const completedWords = currentIndex;
    const currentProgress = currentReadCount / 3;
    return ((completedWords + currentProgress) / totalWords) * 100;
  };

  return (
    <div className="w-screen h-screen flex flex-col bg-gradient-to-br from-slate-50 to-red-50">
      <header className="bg-white shadow-sm px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-800"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="hidden sm:inline">返回</span>
        </button>
        
        <h1 className="font-bold text-slate-800 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-red-500" />
          错题集
        </h1>
        
        {wrongWords.length > 0 && (
          <button
            onClick={handleClearAll}
            className="text-sm text-red-500 hover:text-red-600"
          >
            清空
          </button>
        )}
      </header>

      {isPlaying && countdown > 0 && (
        <div className="flex-1 flex items-center justify-center bg-black/80">
          <div className="text-center">
            <p className="text-slate-400 text-sm mb-4">准备开始</p>
            <p className="text-9xl font-bold text-white animate-pulse">{countdown}</p>
          </div>
        </div>
      )}

      {isPlaying && countdown === 0 && (
        <div className="flex-1 flex flex-col">
          <div className="h-2 bg-slate-200">
            <div 
              className="h-full bg-gradient-to-r from-red-500 to-pink-600 transition-all duration-300"
              style={{ width: `${getProgress()}%` }}
            />
          </div>
          
          <div className="flex-1 flex flex-col items-center justify-center p-6">
            <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mb-6">
              <Volume2 className={`w-12 h-12 ${isPlaying ? 'text-red-500 animate-pulse' : 'text-slate-400'}`} />
            </div>
            
            <p className="text-2xl font-semibold text-slate-800 mb-2">
              {playList[currentIndex]?.word || ''}
            </p>
            
            <div className="flex items-center gap-2 mt-4">
              <span className="text-sm text-slate-500">
                第 {currentIndex + 1} / {playList.length} 个词语
              </span>
              <span className="text-sm text-slate-500">|</span>
              <span className="text-sm text-slate-500">
                朗读 {currentReadCount} / 3 遍
              </span>
            </div>
          </div>
          
          <div className="p-4 bg-white border-t border-slate-100">
            <button
              onClick={stopDictation}
              className="w-full py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-5 h-5" />
              结束听写
            </button>
          </div>
        </div>
      )}

      {!isPlaying && (
        <div className="flex-1 flex flex-col">
          {wrongWords.length > 0 && (
            <div className="p-4 bg-white border-b border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <button
                  onClick={selectAll}
                  className="flex items-center gap-2 text-sm text-slate-600"
                >
                  {selectedIds.size === wrongWords.length ? (
                    <CheckSquare className="w-4 h-4" />
                  ) : (
                    <Square className="w-4 h-4" />
                  )}
                  {selectedIds.size === wrongWords.length ? '取消全选' : '全选'}
                  <span className="text-slate-400">({selectedIds.size}/{wrongWords.length})</span>
                </button>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => startDictation(true)}
                  disabled={selectedIds.size === 0}
                  className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:from-blue-600 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                  <Play className="w-5 h-5" />
                  按顺序听写
                </button>
                <button
                  onClick={() => startDictation(false)}
                  disabled={selectedIds.size === 0}
                  className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                  <Shuffle className="w-5 h-5" />
                  随机听写
                </button>
              </div>
            </div>
          )}

          <div className="flex-1 overflow-auto p-4">
            <div className="max-w-lg mx-auto space-y-3">
              {wrongWords.length > 0 ? (
                wrongWords.map((wrongWord) => (
                  <div
                    key={wrongWord.id}
                    className="p-4 bg-white rounded-xl border border-slate-100 hover:border-red-200 transition-all"
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleSelect(Number(wrongWord.word_id))}
                        className="mt-1"
                      >
                        {selectedIds.has(Number(wrongWord.word_id)) ? (
                          <CheckSquare className="w-5 h-5 text-blue-500" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-300" />
                        )}
                      </button>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-semibold text-slate-800">{wrongWord.word.word}</span>
                          {wrongWord.word.phonetic && (
                            <span className="text-sm text-slate-500">{wrongWord.word.phonetic}</span>
                          )}
                        </div>
                        {wrongWord.word.meaning && (
                          <p className="text-sm text-slate-500 mt-1">{wrongWord.word.meaning}</p>
                        )}
                        <p className="text-xs text-slate-400 mt-2">
                          来源：{wrongWord.grade_name} - {wrongWord.unit_name}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => speak(wrongWord.word.word)}
                          className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
                        >
                          <Volume2 className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleRemove(Number(wrongWord.word_id))}
                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <AlertCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500">暂无错题</p>
                  <p className="text-slate-400 text-sm mt-2">听写时点击错题按钮添加到这里</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}