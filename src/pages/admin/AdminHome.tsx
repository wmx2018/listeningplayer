import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { statisticsApi, materialsApi, Statistics, Grade } from '../../api/client';
import { Shield, BookOpen, BarChart3, Settings, LogOut, Users, BookMarked, FileText, Layers } from 'lucide-react';

export default function AdminHome() {
  const [stats, setStats] = useState<Statistics>({
    total_grades: 0,
    total_subjects: 0,
    total_versions: 0,
    total_units: 0,
    total_words: 0,
  });
  
  const navigate = useNavigate();
  const user = useStore((state) => state.user);
  const logout = useStore((state) => state.logout);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/admin/login');
      return;
    }
    
    loadData();
  }, []);

  const loadData = async () => {
    const statsResponse = await statisticsApi.getStatistics();
    if (statsResponse.success && statsResponse.data) {
      setStats(statsResponse.data);
    }
  };

  const handleLogout = () => {
    logout();
    localStorage.removeItem('token');
    navigate('/admin/login');
  };

  const statCards = [
    { icon: Layers, label: '年级数', value: stats.total_grades, color: 'blue' },
    { icon: BookMarked, label: '学科数', value: stats.total_subjects, color: 'green' },
    { icon: FileText, label: '版本数', value: stats.total_versions, color: 'purple' },
    { icon: BookOpen, label: '单元数', value: stats.total_units, color: 'orange' },
    { icon: Users, label: '词语数', value: stats.total_words, color: 'cyan' },
  ];

  return (
    <div className="w-screen h-screen flex flex-col bg-slate-900">
      <header className="bg-slate-800 border-b border-slate-700 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">听写咘 - 管理后台</h1>
            <p className="text-xs text-slate-400">Dictation Boo Admin</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/settings')}
            className="flex items-center gap-2 px-4 py-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-all"
          >
            <Settings className="w-4 h-4" />
            <span className="hidden sm:inline">系统设置</span>
          </button>
          
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">退出</span>
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">数据统计</h2>
              <p className="text-slate-400 mt-1">查看系统整体数据概览</p>
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <BarChart3 className="w-5 h-5" />
              <span className="text-sm">统计面板</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {statCards.map((card, index) => (
              <div
                key={index}
                className="bg-slate-800 rounded-xl p-4 border border-slate-700 hover:border-slate-600 transition-all"
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 bg-${card.color}-500/20`}>
                  <card.icon className={`w-5 h-5 text-${card.color}-400`} />
                </div>
                <p className="text-2xl font-bold text-white">{card.value}</p>
                <p className="text-sm text-slate-400 mt-1">{card.label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
              <h3 className="text-lg font-semibold text-white mb-4">快捷操作</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => navigate('/admin/materials')}
                  className="p-4 bg-slate-700 rounded-lg hover:bg-slate-600 transition-all text-left"
                >
                  <BookOpen className="w-8 h-8 text-blue-400 mb-2" />
                  <p className="text-white font-medium">资料管理</p>
                  <p className="text-xs text-slate-400">管理听写资料</p>
                </button>
                <button
                  onClick={() => navigate('/admin/settings')}
                  className="p-4 bg-slate-700 rounded-lg hover:bg-slate-600 transition-all text-left"
                >
                  <Settings className="w-8 h-8 text-green-400 mb-2" />
                  <p className="text-white font-medium">系统配置</p>
                  <p className="text-xs text-slate-400">全局参数设置</p>
                </button>
              </div>
            </div>

            <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
              <h3 className="text-lg font-semibold text-white mb-4">系统信息</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">系统状态</span>
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    <span className="text-green-400">正常运行</span>
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">当前用户</span>
                  <span className="text-white">{user?.nickname}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">角色权限</span>
                  <span className="text-blue-400">管理员</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}