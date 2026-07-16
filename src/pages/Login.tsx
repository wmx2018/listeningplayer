﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { authApi, LoginResponse } from '../api/client';
import { Headphones, User, Lock, GraduationCap, Eye, EyeOff, UserPlus } from 'lucide-react';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  
  const navigate = useNavigate();
  const setUser = useStore((state) => state.setUser);
  const setToken = useStore((state) => state.setToken);
  const userSettings = useStore((state) => state.userSettings);
  const updateUserSettings = useStore((state) => state.updateUserSettings);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (isRegister) {
      if (!email || !password || !username) {
        setError('请填写完整信息');
        setLoading(false);
        return;
      }

      const response = await authApi.register(email, password, username);
      if (response.success) {
        setError('');
        setIsRegister(false);
        setEmail('');
        setPassword('');
        setUsername('');
      } else {
        setError(response.message || '注册失败');
      }
    } else {
      let loginUsername = username || '学生用户';
      let loginPassword = password || 'student123';

      const response: LoginResponse = await authApi.login(loginUsername, loginPassword);
      
      if (response.success && response.user?.role === 'student') {
        setUser(response.user);
        setToken(response.token || null);
        localStorage.setItem('token', response.token || '');
        
        const userData = response.user as any;
        const savedSettings: Partial<any> = {};
        
        if (userData.grade_id) {
          savedSettings.grade_id = userData.grade_id;
        }
        if (userData.grade_name) {
          savedSettings.grade_name = userData.grade_name;
        }
        if (userData.subject_id) {
          savedSettings.subject_id = userData.subject_id;
        }
        if (userData.subject_name) {
          savedSettings.subject_name = userData.subject_name;
        }
        if (userData.version_id) {
          savedSettings.version_id = userData.version_id;
        }
        if (userData.version_name) {
          savedSettings.version_name = userData.version_name;
        }
        if (userData.subject_version_map) {
          savedSettings.subject_version_map = userData.subject_version_map;
        }
        
        if (Object.keys(savedSettings).length > 0) {
          updateUserSettings(savedSettings);
        }
        
        const hasNewConfig = userData.subject_version_map && Object.keys(userData.subject_version_map).length > 0;
        const hasOldConfig = userData.grade_id && userData.subject_id && userData.version_id;
        
        if (!hasNewConfig && !hasOldConfig) {
          navigate('/profile');
        } else {
          navigate('/');
        }
      } else {
        setError('用户名或密码错误，或无学生权限');
      }
    }
    
    setLoading(false);
  };

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-700">
      <div className="w-full max-w-md mx-4">
        <div className="bg-white/95 backdrop-blur rounded-3xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center">
              <Headphones className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-slate-800">听写咘</h1>
            <p className="text-slate-500 mt-2">Dictation Boo</p>
            <p className="text-sm text-slate-400 mt-1">自主单词、词语听写学习软件</p>
          </div>

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">邮箱</label>
                <div className="relative">
                  <UserPlus className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@mail.com"
                    className="w-full pl-12 pr-4 py-3.5 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>
            )}

            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">用户名</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="学生用户"
                  className="w-full pl-12 pr-4 py-3.5 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">密码</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="student123"
                  className="w-full pl-12 pr-12 py-3.5 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-500/30"
            >
              {loading ? (isRegister ? '注册中...' : '登录中...') : (isRegister ? '注册账号' : '开始学习')}
            </button>
          </form>

          <div className="mt-4 text-center">
            <button
              onClick={() => setIsRegister(!isRegister)}
              className="text-sm text-blue-500 hover:text-blue-600 transition-colors font-medium"
            >
              {isRegister ? '已有账号？立即登录' : '还没有账号？注册新账号'}
            </button>
          </div>

          {!isRegister && (
            <>
              <div className="mt-8 p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-3 mb-3">
                  <GraduationCap className="w-5 h-5 text-blue-500" />
                  <span className="font-medium text-slate-700">快捷登录</span>
                </div>
                <p className="text-sm text-slate-500">
                  默认账号：学生用户 / student123
                </p>
              </div>

              <div className="mt-4 text-center">
                <button
                  onClick={() => navigate('/admin/login')}
                  className="text-sm text-slate-500 hover:text-blue-500 transition-colors"
                >
                  管理员登录 →
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
