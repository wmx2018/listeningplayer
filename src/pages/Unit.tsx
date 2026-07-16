import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { materialsApi, wrongWordsApi, Word } from '../api/client';
import { ArrowLeft, Play, Shuffle, Eye, EyeOff, AlertCircle, Volume2, RotateCcw, Pause, PlayCircle, SkipForward, BookOpen } from 'lucide-react';

export type DictationMode = 'normal' | 'order' | 'random' | 'reverse';

function WordCard({ word, wrongWordIds, onSpeak, onToggleWrong, isChinese }: {
  word: Word;
  wrongWordIds: Set<number>;
  onSpeak: (word: string) => void;
  onToggleWrong: (wordId: number) => void;
  isChinese?: boolean;
}) {
  return (
    <div
      className={`p-2 rounded-xl border transition-all break-inside-avoid ${
        wrongWordIds.has(word.id)
          ? 'bg-red-50 border-red-200'
          : 'bg-white border-slate-100 hover:border-blue-200'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          {isChinese ? (
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-2xl font-semibold text-slate-800">{word.word}</span>
                {word.phonetic && (
                  <span className="text-base text-slate-500">{word.phonetic}</span>
                )}
              </div>
              {word.meaning && (
                <p className="text-base text-slate-500 mt-0.5">{word.meaning}</p>
              )}
              {word.group_words && (
                <p className="text-sm text-blue-500 mt-0.5">组词：{word.group_words}</p>
              )}
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-semibold text-slate-800">{word.word}</span>
                {word.phonetic && (
                  <span className="text-sm text-slate-500">{word.phonetic}</span>
                )}
              </div>
              {word.meaning && (
                <p className="text-lg text-slate-500 mt-0.5">{word.meaning}</p>
              )}
            </>
          )}
        </div>
        
        <div className="flex items-center gap-1 ml-2">
          <button
            onClick={() => onSpeak(word.word)}
            className="p-1.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
          >
            <Volume2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onToggleWrong(word.id)}
            className={`p-1.5 rounded-lg transition-all ${
              wrongWordIds.has(word.id)
                ? 'text-red-500 bg-red-100'
                : 'text-slate-400 hover:text-red-500 hover:bg-red-50'
            }`}
          >
            <AlertCircle className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Unit() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const directoryId = searchParams.get('directory');
  const [words, setWords] = useState<Word[]>([]);
  const [displayWords, setDisplayWords] = useState<Word[]>([]);
  const [mode, setMode] = useState<DictationMode>('normal');
  const [countdown, setCountdown] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentReadCount, setCurrentReadCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hideWords, setHideWords] = useState(false);
  const [revealWord, setRevealWord] = useState(false);
  const [wrongWordIds, setWrongWordIds] = useState<Set<number>>(new Set());
  const [columnCount, setColumnCount] = useState(1);
  const [useMultiColumn, setUseMultiColumn] = useState(false);
  const [isEnglishSubject, setIsEnglishSubject] = useState(false);
  const [isChineseSubject, setIsChineseSubject] = useState(false);
  const wordListRef = useRef<HTMLDivElement>(null);
  
  const navigate = useNavigate();
  const user = useStore((state) => state.user);
  const userSettings = useStore((state) => state.userSettings);

  useEffect(() => {
    if (!user || user.role !== 'student') {
      navigate('/login');
      return;
    }
    
    if (!id) {
      navigate('/');
      return;
    }
    
    loadWords();
    loadWrongWords();
  }, [id, directoryId]);

  useEffect(() => {
    if (!isPlaying && displayWords.length > 0) {
      let timeoutId: ReturnType<typeof setTimeout>;
      
      const calculateLayout = () => {
        if (!wordListRef.current) return;
        
        const container = wordListRef.current.parentElement;
        if (!container) return;
        
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        
        if (containerWidth === 0 || containerHeight === 0) return;
        
        const cardWidth = 300;
        const cardHeight = 80;
        const gap = 12;
        
        const maxCols = Math.floor((containerWidth + gap) / (cardWidth + gap));
        const colsToTry = Math.min(maxCols, 4);
        
        for (let cols = colsToTry; cols >= 2; cols--) {
          const itemsPerCol = Math.ceil(displayWords.length / cols);
          const totalHeight = itemsPerCol * (cardHeight + gap) + gap;
          
          if (totalHeight <= containerHeight) {
            setColumnCount(cols);
            setUseMultiColumn(true);
            return;
          }
        }
        
        setUseMultiColumn(false);
        setColumnCount(1);
      };
      
      const debouncedCalculate = () => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(calculateLayout, 200);
      };
      
      debouncedCalculate();
      
      window.addEventListener('resize', debouncedCalculate);
      
      return () => {
        clearTimeout(timeoutId);
        window.removeEventListener('resize', debouncedCalculate);
      };
    } else {
      setUseMultiColumn(false);
      setColumnCount(1);
    }
  }, [isPlaying, displayWords.length]);

  const loadWords = async () => {
    try {
      const response = await materialsApi.getWords(
        parseInt(id!), 
        directoryId ? parseInt(directoryId) : undefined, 
        userSettings.grade_id, 
        userSettings.subject_id, 
        userSettings.version_id
      );
      console.log('loadWords response:', response);
      if (response.success && response.data) {
        setWords(response.data);
        setDisplayWords(response.data);
        
        const hasEnglishWords = response.data.some(word => /^[a-zA-Z\s\-\']+$/.test(word.word.trim()));
        setIsEnglishSubject(hasEnglishWords);
        
        const subjectName = userSettings.subject_name || '';
        setIsChineseSubject(subjectName.includes('语文'));
      } else {
        console.log('loadWords failed:', response);
      }
    } catch (error) {
      console.error('loadWords error:', error);
    }
  };

  const loadWrongWords = async () => {
    const response = await wrongWordsApi.getWrongWords();
    if (response.success && response.data) {
      setWrongWordIds(new Set(response.data.map(w => Number(w.word_id))));
    }
  };

  const speak = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      
      const isEnglish = /^[a-zA-Z\s.'-]+$/.test(text.trim());
      utterance.lang = isEnglish ? 'en-US' : 'zh-CN';
      utterance.rate = isEnglish ? 0.8 : 0.9;
      
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  const startDictation = useCallback((isOrder: boolean, isReverse: boolean = false) => {
    const shuffled = isOrder ? [...words] : [...words].sort(() => Math.random() - 0.5);
    
    setMode(isReverse ? 'reverse' : (isOrder ? 'order' : 'random'));
    setCountdown(3);
    setIsPlaying(true);
    setHideWords(true);
    setRevealWord(false);
    setCurrentIndex(0);
    setCurrentReadCount(0);
    setDisplayWords(shuffled);
    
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
      const word = shuffled[0];
      const text = isReverse && word?.meaning ? word.meaning : word?.word || '';
      speak(text);
      setCurrentReadCount(1);
    }, 3000);
  }, [words, speak]);

  useEffect(() => {
    if (!isPlaying || countdown > 0 || isPaused) return;
    
    if (currentIndex >= displayWords.length) {
      setIsPlaying(false);
      setHideWords(false);
      setMode('normal');
      return;
    }

    if (currentReadCount < 3) {
      const timer = setTimeout(() => {
        const word = displayWords[currentIndex];
        const text = mode === 'reverse' && word?.meaning ? word.meaning : word?.word || '';
        speak(text);
        setCurrentReadCount(prev => prev + 1);
      }, userSettings.interval_seconds * 1000);
      
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        setCurrentIndex(prev => prev + 1);
        setCurrentReadCount(0);
        setRevealWord(false);
      }, userSettings.interval_seconds * 1000);
      
      return () => clearTimeout(timer);
    }
  }, [isPlaying, isPaused, countdown, currentIndex, currentReadCount, displayWords, userSettings.interval_seconds, speak]);

  const stopDictation = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
    setHideWords(false);
    setMode('normal');
    setCountdown(0);
  };

  const togglePause = () => {
    if (isPaused) {
      setIsPaused(false);
    } else {
      window.speechSynthesis.cancel();
      setIsPaused(true);
    }
  };

  const skipToNext = () => {
    window.speechSynthesis.cancel();
    if (currentIndex < displayWords.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setCurrentReadCount(0);
      setRevealWord(false);
    } else {
      stopDictation();
    }
  };

  const toggleWrongWord = async (wordId: number) => {
    const newWrongIds = new Set(wrongWordIds);
    if (newWrongIds.has(wordId)) {
      newWrongIds.delete(wordId);
      await wrongWordsApi.removeWrongWord(wordId);
    } else {
      newWrongIds.add(wordId);
      await wrongWordsApi.addWrongWord(wordId, Number(id!));
    }
    setWrongWordIds(newWrongIds);
  };

  const handleSpeakWord = (word: string) => {
    speak(word);
  };

  const getProgress = () => {
    if (displayWords.length === 0) return 0;
    const totalWords = displayWords.length;
    const completedWords = currentIndex;
    const currentProgress = currentReadCount / 3;
    return ((completedWords + currentProgress) / totalWords) * 100;
  };

  return (
    <div className="w-screen h-screen flex flex-col bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="bg-white shadow-sm px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-800"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="hidden sm:inline">返回</span>
        </button>
        
        <h1 className="font-bold text-slate-800">听写练习</h1>
        
        {isPlaying && (
          <div className="flex items-center gap-2">
            <button
              onClick={togglePause}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-all"
            >
              {isPaused ? <PlayCircle className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              <span className="hidden sm:inline">{isPaused ? '继续' : '暂停'}</span>
            </button>
            <button
              onClick={skipToNext}
              className="flex items-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-all"
            >
              <SkipForward className="w-4 h-4" />
              <span className="hidden sm:inline">下一个</span>
            </button>
            <button
              onClick={stopDictation}
              className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">结束</span>
            </button>
          </div>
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
              className={`h-full transition-all duration-300 ${
                isPaused ? 'bg-yellow-500' : 'bg-gradient-to-r from-blue-500 to-indigo-600'
              }`}
              style={{ width: `${getProgress()}%` }}
            />
          </div>
          
          <div className="flex-1 flex flex-col items-center justify-center p-4">
            {isPaused ? (
              <div className="text-center">
                <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
                  <Pause className="w-10 h-10 text-yellow-500" />
                </div>
                <p className="text-xl font-semibold text-slate-800 mb-2">听写已暂停</p>
                <p className="text-sm text-slate-500">点击继续按钮恢复听写</p>
              </div>
            ) : (
              <>
                <div 
                  className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-4 cursor-pointer hover:bg-blue-200 transition-all shadow-lg"
                  onClick={() => setRevealWord(true)}
                >
                  <Volume2 className={`w-10 h-10 ${isPlaying ? 'text-blue-500 animate-pulse' : 'text-slate-400'}`} />
                </div>
                
                <div className="w-full max-w-4xl">
                  {revealWord ? (
                    isChineseSubject ? (
                      <div className="text-center">
                        {displayWords[currentIndex]?.phonetic && (
                          <p className="text-2xl text-slate-500 mb-2">
                            {displayWords[currentIndex].phonetic}
                          </p>
                        )}
                        <p className="text-5xl font-bold text-slate-800 mb-3">
                          {displayWords[currentIndex]?.word || ''}
                        </p>
                        {displayWords[currentIndex]?.meaning && (
                          <p className="text-xl font-medium text-blue-600">
                            {displayWords[currentIndex].meaning}
                          </p>
                        )}
                        {displayWords[currentIndex]?.group_words && (
                          <p className="text-xl font-medium text-green-600 mt-2">
                            组词：{displayWords[currentIndex].group_words}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="text-center">
                        {displayWords[currentIndex]?.phonetic && (
                          <p className="text-3xl text-slate-500 mb-1">
                            {displayWords[currentIndex].phonetic}
                          </p>
                        )}
                        <p className="text-7xl font-bold text-slate-800 mb-2">
                          {displayWords[currentIndex]?.word || ''}
                        </p>
                        {displayWords[currentIndex]?.meaning && (
                          <p className="text-3xl font-medium text-blue-600">
                            {displayWords[currentIndex].meaning}
                          </p>
                        )}
                        {displayWords[currentIndex]?.group_words && (
                          <p className="text-xl font-medium text-green-600 mt-2">
                            组词：{displayWords[currentIndex].group_words}
                          </p>
                        )}
                      </div>
                    )
                  ) : (
                    <div className="text-center">
                      <p className="text-4xl text-slate-400 mb-4">
                        {mode === 'reverse' ? '点击图标查看答案' : '点击图标查看单词'}
                      </p>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-sm text-slate-500">
                      第 {currentIndex + 1} / {displayWords.length} 个词语
                    </span>
                    <span className="text-sm text-slate-500">|</span>
                    <span className="text-sm text-slate-500">
                      朗读 {currentReadCount} / 3 遍
                    </span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {!isPlaying && (
        <div className="flex-1 flex flex-col">
          <div className="p-4 bg-white border-b border-slate-100">
            <div className="flex gap-3">
              <button
                onClick={() => startDictation(true)}
                disabled={words.length === 0}
                className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:from-blue-600 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                <Play className="w-5 h-5" />
                按顺序听写
              </button>
              <button
                onClick={() => startDictation(false)}
                disabled={words.length === 0}
                className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                <Shuffle className="w-5 h-5" />
                随机听写
              </button>
              {isEnglishSubject && (
                <button
                  onClick={() => startDictation(false, true)}
                  disabled={words.length === 0}
                  className="flex-1 py-3 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-xl hover:from-orange-600 hover:to-amber-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                  <BookOpen className="w-5 h-5" />
                  中译英
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-auto p-4">
            {displayWords.length > 0 ? (
              useMultiColumn ? (
                <div 
                  ref={wordListRef}
                  className="space-y-2"
                  style={{
                    columnCount: columnCount,
                    columnGap: '8px',
                    rowGap: '8px'
                  }}
                >
                  {displayWords.map((word) => (
                    <WordCard
                      key={word.id}
                      word={word}
                      wrongWordIds={wrongWordIds}
                      onSpeak={handleSpeakWord}
                      onToggleWrong={toggleWrongWord}
                      isChinese={isChineseSubject}
                    />
                  ))}
                </div>
              ) : (
                <div ref={wordListRef} className="space-y-2">
                  {displayWords.map((word) => (
                    <WordCard
                      key={word.id}
                      word={word}
                      wrongWordIds={wrongWordIds}
                      onSpeak={handleSpeakWord}
                      onToggleWrong={toggleWrongWord}
                      isChinese={isChineseSubject}
                    />
                  ))}
                </div>
              )
            ) : (
              <div className="text-center py-12">
                <EyeOff className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">暂无听写内容</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}