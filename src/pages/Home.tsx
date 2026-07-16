import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { materialsApi, Unit, CustomDirectory, Subject } from '../api/client';
import { BookOpen, Headphones, BookMarked, Settings, LogOut, ChevronRight, Star, Book, FolderOpen, MousePointerClick } from 'lucide-react';

export default function Home() {
  const [units, setUnits] = useState<Unit[]>([]);
  const [customDirectories, setCustomDirectories] = useState<CustomDirectory[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [loading, setLoading] = useState(true);
  
  const navigate = useNavigate();
  const user = useStore((state) => state.user);
  const userSettings = useStore((state) => state.userSettings);
  const updateUserSettings = useStore((state) => state.updateUserSettings);
  const logout = useStore((state) => state.logout);

  useEffect(() => {
    if (!user || user.role !== 'student') {
      navigate('/login');
      return;
    }
    
    if (!userSettings.grade_id || !userSettings.subject_id) {
      navigate('/profile');
      return;
    }
    
    loadSubjects();
    loadUnits();
  }, []);

  const loadSubjects = async () => {
    const response = await materialsApi.getSubjects();
    if (response.success && response.data) {
      setSubjects(response.data);
    }
  };

  const loadUnits = async () => {
    setLoading(true);
    const response = await materialsApi.getUnits(
      userSettings.subject_id, 
      userSettings.version_id, 
      false, 
      userSettings.grade_id
    );
    if (response.success && response.data) {
      setUnits(response.data);
      if (response.data.length > 0) {
        setSelectedUnit(response.data[0]);
        loadCustomDirectories(response.data[0].id);
      } else {
        setCustomDirectories([]);
      }
    }
    setLoading(false);
  };

  const configMap = userSettings.subject_version_map || {};

  const handleSubjectChange = async (subjectId: number) => {
    const subject = subjects.find(s => s.id === subjectId);
    const config = configMap[subjectId];
    
    if (subject && config) {
      updateUserSettings({
        subject_id: subjectId,
        subject_name: subject.name,
        version_id: config.version_id,
        version_name: config.version_name,
      });
      
      setSelectedUnit(null);
      setCustomDirectories([]);
      setLoading(true);
      const response = await materialsApi.getUnits(
        subjectId, 
        config.version_id, 
        false, 
        userSettings.grade_id
      );
      if (response.success && response.data) {
        setUnits(response.data);
        if (response.data.length > 0) {
          setSelectedUnit(response.data[0]);
          loadCustomDirectories(response.data[0].id, subjectId, config.version_id);
        } else {
          setSelectedUnit(null);
          setCustomDirectories([]);
        }
      }
      setLoading(false);
    }
  };

  const loadCustomDirectories = async (unitId: number, subjectId?: number, versionId?: number) => {
    const response = await materialsApi.getCustomDirectories(
      userSettings.grade_id,
      subjectId || userSettings.subject_id,
      versionId || userSettings.version_id
    );
    if (response.success && response.data) {
      setCustomDirectories(response.data.filter(d => d.unit_id === unitId && (d.word_count || 0) > 0));
    }
  };

  const handleUnitSelect = (unit: Unit) => {
    setSelectedUnit(unit);
    loadCustomDirectories(unit.id);
  };

  const handleLogout = () => {
    logout();
    localStorage.removeItem('token');
    navigate('/login');
  };

  const configuredSubjects = subjects.filter(s => configMap[s.id]);

  return (
    <div className="w-screen h-screen flex flex-col bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="bg-white shadow-sm px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
            <Headphones className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-800">听写咘</h1>
            <p className="text-xs text-slate-500">Dictation Boo</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/wrong-words')}
            className="p-2 text-slate-600 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
          >
            <BookMarked className="w-6 h-6" />
          </button>
          <button
            onClick={() => navigate('/profile')}
            className="p-2 text-slate-600 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all"
          >
            <Settings className="w-6 h-6" />
          </button>
          <button
            onClick={handleLogout}
            className="p-2 text-slate-600 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
          >
            <LogOut className="w-6 h-6" />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-auto p-4">
        <div className="max-w-lg mx-auto">
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-6 text-white mb-6">
            <h2 className="text-xl font-bold mb-2">开始今天的听写练习</h2>
            <p className="text-blue-100 text-sm mb-4">
              当前年级：{userSettings.grade_name}
            </p>
            
            <div>
              <label className="block text-xs text-blue-100 mb-1">选择学科</label>
              <select
                value={userSettings.subject_id}
                onChange={(e) => handleSubjectChange(parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-white/20 border border-white/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-white/50"
              >
                <option value="" className="text-slate-800">请选择学科</option>
                {configuredSubjects.map((subject) => (
                  <option key={subject.id} value={subject.id} className="text-slate-800">
                    {subject.name}
                  </option>
                ))}
              </select>
            </div>
            
            {userSettings.subject_name && userSettings.version_name && (
              <p className="text-blue-100 text-sm mt-3">
                当前配置：{userSettings.subject_name} - {userSettings.version_name}
              </p>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : units.length > 0 ? (
            <div className="flex h-[calc(100vh-280px)] w-full">
              <div className="flex-[3] flex-shrink-0 bg-white border-r border-slate-200">
                <div className="flex flex-col h-full">
                  {units.map((unit) => (
                    <button
                      key={unit.id}
                      onClick={() => handleUnitSelect(unit)}
                      className={`min-h-[40px] px-3 py-2 font-semibold text-base transition-all duration-200 flex items-center justify-center relative ${
                        selectedUnit?.id === unit.id
                          ? 'bg-blue-100 text-blue-700'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>{unit.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-[5] bg-blue-100 p-6 overflow-y-auto">
                {selectedUnit && (
                  <div className="flex flex-col h-full space-y-3">
                    {customDirectories.map((directory) => (
                      <button
                        key={directory.id}
                        onClick={() => navigate(`/unit/${selectedUnit.id}?directory=${directory.id}`)}
                        className="w-full p-4 bg-white border border-slate-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all text-left"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-800">{directory.name}</span>
                          <span className="text-sm text-slate-500">{directory.word_count || 0} 词</span>
                        </div>
                        {directory.description && (
                          <p className="text-sm text-slate-500 mt-1">{directory.description}</p>
                        )}
                      </button>
                    ))}
                    
                    {customDirectories.length === 0 && (
                      <div className="text-center py-12 bg-white/50 rounded-lg">
                        <p className="text-slate-500">暂无自定义目录</p>
                        <p className="text-slate-400 text-sm mt-1">管理员可在后台添加自定义目录</p>
                      </div>
                    )}
                    
                    <button
                      onClick={() => navigate(`/unit/${selectedUnit.id}`)}
                      className="mt-auto w-full p-4 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-all text-left shadow-md"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">听写全部</span>
                        <span className="text-sm text-blue-400">{selectedUnit.word_count || 0} 词</span>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Book className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">暂无单元内容</p>
              <p className="text-slate-400 text-sm mt-2">当前学科和版本下没有听写内容，请尝试其他配置</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}