import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Brain, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page gradient-bg">
      <div className="auth-container">
        {/* Brand */}
        <Link to="/" className="auth-brand">
          <div className="auth-logo">
            <Brain size={24} color="white" />
          </div>
          <span>AttendAI</span>
        </Link>

        <div className="auth-card card-glass">
          <div className="auth-header">
            <h1 className="auth-title">Welcome back</h1>
            <p className="auth-subtitle">Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="input-group">
                <Mail size={16} className="input-icon" />
                <input
                  type="email"
                  id="email"
                  className="form-control"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-group">
                <Lock size={16} className="input-icon" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  id="password"
                  className="form-control"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  style={{ paddingRight: '3rem' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  style={{
                    position: 'absolute', right: '0.875rem',
                    background: 'none', color: 'var(--text-muted)',
                  }}
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={loading}
              style={{ marginTop: '0.5rem' }}>
              {loading ? <span className="loader-sm loader" /> : (
                <><span>Sign In</span><ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>Don't have an account? <Link to="/register" className="auth-link">Create one</Link></p>
          </div>

          {/* Demo credentials hint */}
          <div className="demo-hint">
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
              New here? <Link to="/register" className="auth-link">Register as instructor or student</Link>
            </p>
          </div>
        </div>
      </div>

      <style>{`
        .auth-page {
          min-height: 100vh;
          display: flex; align-items: center; justify-content: center;
          padding: 2rem;
        }
        .auth-container { width: 100%; max-width: 440px; }
        .auth-brand {
          display: flex; align-items: center; gap: 0.75rem;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 800; font-size: 1.2rem;
          margin-bottom: 2rem;
          justify-content: center;
        }
        .auth-logo {
          width: 44px; height: 44px;
          background: linear-gradient(135deg, var(--primary), var(--primary-dark));
          border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          box-shadow: var(--shadow-primary);
        }
        .auth-card {
          padding: 2.5rem;
          animation: fadeInUp 0.4s ease;
        }
        .auth-header { text-align: center; margin-bottom: 2rem; }
        .auth-title {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 1.75rem; font-weight: 800;
          margin-bottom: 0.5rem;
        }
        .auth-subtitle { color: var(--text-secondary); font-size: 0.9rem; }
        .auth-footer { text-align: center; margin-top: 1.5rem; font-size: 0.875rem; color: var(--text-secondary); }
        .auth-link { color: var(--primary-light); font-weight: 600; }
        .auth-link:hover { text-decoration: underline; }
        .demo-hint { margin-top: 1rem; }
      `}</style>
    </div>
  );
};

export default Login;
