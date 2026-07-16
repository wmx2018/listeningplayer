import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { materialsApi, settingsApi, Grade, Subject, Version, Settings } from '../api/client';
import { ArrowLeft, User, Clock, Save, CheckCircle, Plus, BookOpen, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

export default function Profile() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [versions, setVersions] = useState<Version[]>([]);
  const [systemSettings, setSystemSettings] = useState<Partial<Settings>>({
    default_read_times: 3,
    default_interval_seconds: 5,
  });
  const [showAddConfig, setShowAddConfig] = useState(false);
  const [newSubjectId, setNewSubjectId] = useState<number | null>(null);
  const [newVersionId, setNewVersionId] = useState<number | null>(null);
  
  const navigate = useNavigate();
  const user = useStore((state) => state.user);
  const userSettings = useStore((state) => state.userSettings);
  const updateUserSettings = useStore((state) => state.updateUserSettings);

  useEffect(() => {
    if (!user || user.role !== 'student') {
      navigate('/login');
      return;
    }
    
    loadGrades();
    loadSubjects();
    loadVersions();
    loadSystemSettings();
  }, []);

  const loadGrades = async () => {
    const response = await materialsApi.getGrades();
    if (response.success && response.data) {
      setGrades(response.data);
    }
  };

  const loadSubjects = async () => {
    const response = await materialsApi.getSubjects();
    if (response.success && response.data) {
      setSubjects(response.data);
    }
  };

  const loadVersions = async () => {
    const response = await materialsApi.getVersions();
    if (response.success && response.data) {
      setVersions(response.data);
    }
  };

  const loadSystemSettings = async () => {
    const response = await settingsApi.getSettings();
    if (response.success && response.data) {
      setSystemSettings(response.data);
    }
  };

  const handleGradeChange = (gradeId: number) => {
    const grade = grades.find(g => g.id === gradeId);
    updateUserSettings({
      grade_id: gradeId,
      grade_name: grade?.name || '',
    });
  };

  const handleAddConfig = () => {
    if (!newSubjectId || !newVersionId) {
      alert('请选择学科和版本');
      return;
    }
    
    const subject = subjects.find(s => s.id === newSubjectId);
    const version = versions.find(v => v.id === newVersionId);
    
    if (subject && version) {
      updateUserSettings({
        subject_version_map: {
          ...configMap,
          [newSubjectId]: {
            version_id: newVersionId,
            version_name: version.name,
          },
        },
      });
      
      setNewSubjectId(null);
      setNewVersionId(null);
      setShowAddConfig(false);
      
      if (!userSettings.subject_id) {
        updateUserSettings({
          subject_id: newSubjectId,
          subject_name: subject.name,
          version_id: newVersionId,
          version_name: version.name,
        });
      }
    }
  };

  const handleRemoveConfig = (subjectId: number) => {
    const newMap = { ...configMap };
    delete newMap[subjectId];
    
    updateUserSettings({
      subject_version_map: newMap,
    });
    
    if (userSettings.subject_id === subjectId) {
      const remainingSubjects = Object.keys(newMap);
      if (remainingSubjects.length > 0) {
        const firstSubjectId = parseInt(remainingSubjects[0]);
        const firstSubject = subjects.find(s => s.id === firstSubjectId);
        const firstConfig = newMap[firstSubjectId];
        updateUserSettings({
          subject_id: firstSubjectId,
          subject_name: firstSubject?.name || '',
          version_id: firstConfig.version_id,
          version_name: firstConfig.version_name,
        });
      } else {
        updateUserSettings({
          subject_id: undefined,
          subject_name: undefined,
          version_id: undefined,
          version_name: undefined,
        });
      }
    }
  };

  const handleSubjectChange = (subjectId: number) => {
    const subject = subjects.find(s => s.id === subjectId);
    const config = configMap[subjectId];
    
    if (subject && config) {
      updateUserSettings({
        subject_id: subjectId,
        subject_name: subject.name,
        version_id: config.version_id,
        version_name: config.version_name,
      });
    }
  };

  const handleIntervalChange = (interval: number) => {
    updateUserSettings({ interval_seconds: interval });
  };

  const handleSave = () => {
    if (!userSettings.grade_id) {
      alert('请先选择年级');
      return;
    }
    
    if (configCount === 0) {
      alert('请至少配置一个学科和版本');
      return;
    }
    
    navigate('/');
  };

  const configMap = userSettings.subject_version_map || {};
  const configCount = Object.keys(configMap).length;
  const isComplete = userSettings.grade_id && configCount > 0;

  const unselectedSubjects = subjects.filter(s => !configMap[s.id]);

  return (
    <div className="w-screen h-screen flex flex-col bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="bg-white shadow-sm px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => isComplete ? navigate('/') : navigate('/login')}
          className="flex items-center gap-2 text-slate-600 hover:text-slate-800"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="hidden sm:inline">返回</span>
        </button>
        
        <h1 className="font-bold text-slate-800">个人设置</h1>
        
        <button
          onClick={handleSave}
          disabled={!isComplete}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          <Save className="w-4 h-4" />
          <span className="hidden sm:inline">保存</span>
        </button>
      </header>

      <div className="flex-1 overflow-auto p-4">
        <div className="max-w-lg mx-auto space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-blue-500" />
              年级配置
            </h2>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">年级 *</label>
              <select
                value={userSettings.grade_id}
                onChange={(e) => handleGradeChange(parseInt(e.target.value))}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              >
                <option value="">请选择年级</option>
                {grades.map((grade) => (
                  <option key={grade.id} value={grade.id}>
                    {grade.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-500" />
                学科版本配置
              </h2>
              <button
                onClick={() => setShowAddConfig(!showAddConfig)}
                className="flex items-center gap-1 text-sm text-blue-500 hover:text-blue-600 font-medium"
              >
                <Plus className="w-4 h-4" />
                添加配置
                {showAddConfig ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
            
            {showAddConfig && (
              <div className="bg-blue-50 rounded-xl p-4 mb-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">选择学科</label>
                    <select
                      value={newSubjectId || ''}
                      onChange={(e) => setNewSubjectId(parseInt(e.target.value))}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">请选择学科</option>
                      {subjects.map((subject) => (
                        <option key={subject.id} value={subject.id}>
                          {subject.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">选择版本</label>
                    <select
                      value={newVersionId || ''}
                      onChange={(e) => setNewVersionId(parseInt(e.target.value))}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">请选择版本</option>
                      {versions.map((version) => (
                        <option key={version.id} value={version.id}>
                          {version.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <button
                  onClick={handleAddConfig}
                  disabled={!newSubjectId || !newVersionId}
                  className="mt-3 w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  添加配置
                </button>
              </div>
            )}
            
            {configCount > 0 ? (
              <div className="space-y-3">
                {Object.entries(configMap).map(([subjectId, config]) => {
                  const subject = subjects.find(s => s.id === parseInt(subjectId));
                  const isSelected = userSettings.subject_id === parseInt(subjectId);
                  return (
                    <div
                      key={subjectId}
                      onClick={() => handleSubjectChange(parseInt(subjectId))}
                      className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-blue-50 border-blue-200'
                          : 'bg-slate-50 border-slate-200 hover:border-blue-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                          isSelected ? 'bg-blue-500 text-white' : 'bg-blue-100 text-blue-500'
                        }`}>
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className={`font-semibold ${isSelected ? 'text-blue-700' : 'text-slate-800'}`}>
                            {subject?.name}
                          </h4>
                          <p className="text-sm text-slate-500">版本：{config.version_name}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {isSelected && (
                          <CheckCircle className="w-5 h-5 text-blue-500" />
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveConfig(parseInt(subjectId));
                          }}
                          className="p-2 text-red-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 bg-slate-50 rounded-xl">
                <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500">暂无学科版本配置</p>
                <p className="text-slate-400 text-sm mt-1">点击上方"添加配置"按钮开始配置</p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-500" />
              听写设置
            </h2>
            
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-sm font-medium text-slate-700">朗读间隔</label>
                  <span className="text-blue-500 font-medium">{userSettings.interval_seconds}秒</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={userSettings.interval_seconds}
                  onChange={(e) => handleIntervalChange(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>1秒</span>
                  <span>5秒</span>
                  <span>10秒</span>
                </div>
              </div>
              
              <div className="p-4 bg-slate-50 rounded-xl">
                <p className="text-sm text-slate-500">
                  <span className="font-medium text-slate-700">默认朗读次数：</span>
                  {systemSettings.default_read_times}遍
                </p>
              </div>
            </div>
          </div>

          {!isComplete && (
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-6 text-white">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">首次配置</h3>
                  <p className="text-blue-100 text-sm">请选择年级并配置至少一个学科版本</p>
                </div>
              </div>
            </div>
          )}

          {isComplete && (
            <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-500" />
                <div>
                  <h3 className="font-semibold text-green-800">当前配置</h3>
                  <p className="text-green-600 text-sm">
                    {userSettings.grade_name} - {userSettings.subject_name} - {userSettings.version_name}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}