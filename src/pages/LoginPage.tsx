import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Eye, EyeOff, UserPlus, LogIn } from 'lucide-react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const navigate = useNavigate();
  const hasChecked = useRef(false);

  useEffect(() => {
    if (hasChecked.current) return;
    hasChecked.current = true;

    const token = localStorage.getItem('cat_diary_token');
    if (token) {
      fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => {
          if (data.user) {
            navigate('/', { replace: true });
          } else {
            localStorage.removeItem('cat_diary_token');
            setChecking(false);
          }
        })
        .catch(() => {
          localStorage.removeItem('cat_diary_token');
          setChecking(false);
        });
    } else {
      setChecking(false);
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('请输入用户名和密码');
      return;
    }

    setLoading(true);

    try {
      const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (response.ok && data.token) {
        localStorage.setItem('cat_diary_token', data.token);
        navigate('/', { replace: true });
      } else {
        setError(data.error || (isRegister ? '注册失败' : '登录失败'));
      }
    } catch (err) {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-cream to-latte">
        <div className="text-center">
          <div className="text-4xl animate-bounce mb-4">🐱</div>
          <p className="text-warmbrown/60">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 text-6xl opacity-10 animate-float">🐱</div>
        <div className="absolute top-40 right-16 text-5xl opacity-10 animate-float" style={{ animationDelay: '0.5s' }}>🐾</div>
        <div className="absolute bottom-32 left-20 text-4xl opacity-10 animate-float" style={{ animationDelay: '1s' }}>😺</div>
        <div className="absolute bottom-48 right-10 text-5xl opacity-10 animate-float" style={{ animationDelay: '1.5s' }}>🐈</div>
      </div>

      <div className="w-full max-w-sm relative z-10">
        <div className="bg-white/90 backdrop-blur-lg rounded-3xl shadow-soft-lg p-8 animate-bounce-soft">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blush to-coral rounded-2xl mb-4 shadow-soft">
              <span className="text-4xl">🐱</span>
            </div>
            <h1 className="text-3xl font-bold text-warmbrown font-nunito">猫咪日记</h1>
            <p className="text-warmbrown/60 mt-2 text-sm">
              {isRegister ? '创建账号开始记录' : '记录我们的小可爱'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-warmbrown mb-2">用户名</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-warmbrown/40">
                  {isRegister ? <UserPlus size={18} /> : <span className="text-lg">😺</span>}
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-latte border-2 border-transparent rounded-xl focus:border-blush focus:outline-none transition-all text-warmbrown placeholder-warmbrown/40"
                  placeholder="请输入用户名"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-warmbrown mb-2">密码</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-warmbrown/40">
                  <Lock size={18} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-12 py-3 bg-latte border-2 border-transparent rounded-xl focus:border-blush focus:outline-none transition-all text-warmbrown placeholder-warmbrown/40"
                  placeholder="请输入密码（至少3位）"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-warmbrown/40 hover:text-warmbrown transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-coral/10 text-coral text-sm text-center py-2 rounded-xl">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 gradient-blush text-white font-bold rounded-xl shadow-soft hover:shadow-soft-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="animate-spin">⏳</span>
              ) : isRegister ? (
                <>
                  <UserPlus size={18} />
                  注册
                </>
              ) : (
                <>
                  <LogIn size={18} />
                  登录
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
              }}
              className="text-sm text-blush hover:text-coral transition-colors"
            >
              {isRegister ? '已有账号？立即登录' : '没有账号？点击注册'}
            </button>
          </div>

          {isRegister && (
            <div className="mt-4 p-3 bg-blush/10 rounded-xl">
              <p className="text-xs text-warmbrown/60 text-center">
                💡 注册后可以通过「管理」页面分享账号给家人，一起记录猫咪的日常
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
