import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { settingsApi, Settings } from '../../api/client';
import { ArrowLeft, Save, Clock, Volume2 } from 'lucide-react';

export default function AdminSettings() {
  const [defaultReadTimes, setDefaultReadTimes] = useState(3);
  const [defaultIntervalSeconds, setDefaultIntervalSeconds] = useState(5);
  const [saved, setSaved] = useState(false);
  
  const navigate = useNavigate();
  const user = useStore((state) => state.user);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/admin/login');
      return;
    }
    
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const response = await settingsApi.getSettings();
    if (response.success && response.data) {
      const settings: Settings = response.data;
      setDefaultReadTimes(settings.default_read_times || 3);
      setDefaultIntervalSeconds(settings.default_interval_seconds || 5);
    }
  };

  const handleSave = async () => {
    const response = await settingsApi.updateSettings({
      default_read_times: defaultReadTimes,
      default_interval_seconds: defaultIntervalSeconds,
    });
    
    if (response.success) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <div className="w-screen h-screen flex flex-col bg-slate-900">
      <header className="bg-slate-800 border-b border-slate-700 px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => navigate('/admin')}
          className="flex items-center gap-2 text-slate-300 hover:text-white transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="hidden sm:inline">返回</span>
        </button>
        
        <h1 className="font-bold text-white">系统配置</h1>
        
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all"
        >
          <Save className="w-4 h-4" />
          <span className="hidden sm:inline">保存</span>
        </button>
      </header>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-lg mx-auto">
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
            <h2 className="text-lg font-semibold text-white mb-6">听写参数配置</h2>
            
            <div className="space-y-8">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
                    <Volume2 className="w-4 h-4" />
                    默认朗读次数
                  </label>
                  <span className="text-blue-400 font-medium">{defaultReadTimes}遍</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={defaultReadTimes}
                  onChange={(e) => setDefaultReadTimes(Number(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>1遍</span>
                  <span>3遍</span>
                  <span>5遍</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-300">
                    <Clock className="w-4 h-4" />
                    默认间隔秒数
                  </label>
                  <span className="text-blue-400 font-medium">{defaultIntervalSeconds}秒</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={defaultIntervalSeconds}
                  onChange={(e) => setDefaultIntervalSeconds(Number(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>1秒</span>
                  <span>5秒</span>
                  <span>10秒</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-6 mt-6">
            <h3 className="text-sm font-medium text-slate-400 mb-3">配置说明</h3>
            <ul className="space-y-2 text-sm text-slate-500">
              <li>• 默认朗读次数：每个词语朗读的遍数，学生用户可在个人设置中覆盖</li>
              <li>• 默认间隔秒数：每遍朗读之间的间隔时间，学生用户可在个人设置中覆盖</li>
              <li>• 修改配置后，新用户将使用新的默认值，已有用户不受影响</li>
            </ul>
          </div>
        </div>
      </div>

      {saved && (
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 px-6 py-3 bg-green-500/80 text-white rounded-lg shadow-lg">
          保存成功
        </div>
      )}
    </div>
  );
}