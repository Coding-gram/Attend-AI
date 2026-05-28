import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Brain, Mail, Lock, User, Eye, EyeOff, ArrowRight, Camera, Upload, GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'student', studentId: '', department: '',
  });
  const [showPwd, setShowPwd] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();
  const { register } = useAuth();
  const navigate = useNavigate();

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!photo) {
      toast.error('Profile photo is required for face recognition');
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
      fd.append('profilePhoto', photo);
      const user = await register(fd);
      toast.success(`Account created! Welcome, ${user.name.split(' ')[0]}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page gradient-bg">
      <div className="auth-container" style={{ maxWidth: 520 }}>
        <Link to="/" className="auth-brand">
          <div className="auth-logo">
            <Brain size={24} color="white" />
          </div>
          <span>AttendAI</span>
        </Link>

        <div className="auth-card card-glass">
          <div className="auth-header">
            <h1 className="auth-title">Create account</h1>
            <p className="auth-subtitle">Join AttendAI — set up your profile to get started</p>
          </div>

          {/* Role Toggle */}
          <div className="role-toggle">
            {['student', 'instructor'].map((r) => (
              <button key={r} type="button"
                className={`role-btn${form.role === r ? ' active' : ''}`}
                onClick={() => setForm({ ...form, role: r })}>
                {r === 'student' ? <User size={15} /> : <GraduationCap size={15} />}
                {r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            {/* Profile Photo */}
            <div className="photo-upload-area" onClick={() => fileRef.current.click()}>
              {photoPreview ? (
                <img src={photoPreview} alt="Profile preview"
                  style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                <div className="photo-placeholder">
                  <Camera size={28} color="var(--primary-light)" />
                </div>
              )}
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                  {photoPreview ? 'Change photo' : 'Upload profile photo'}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Required for AI face recognition • JPG, PNG, WebP
                </div>
              </div>
              <div className="photo-upload-btn btn btn-secondary btn-sm">
                <Upload size={14} /> Browse
              </div>
              <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} hidden />
            </div>

            <div className="grid-2" style={{ gap: '0.875rem' }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div className="input-group">
                  <User size={16} className="input-icon" />
                  <input type="text" id="name" className="form-control" placeholder="John Doe"
                    value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Department</label>
                <input type="text" className="form-control" placeholder="Computer Science"
                  value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="input-group">
                <Mail size={16} className="input-icon" />
                <input type="email" id="reg-email" className="form-control" placeholder="you@example.com"
                  value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
            </div>

            {form.role === 'student' && (
              <div className="form-group">
                <label className="form-label">Student ID</label>
                <input type="text" id="studentId" className="form-control" placeholder="e.g. CS2021001"
                  value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-group">
                <Lock size={16} className="input-icon" />
                <input type={showPwd ? 'text' : 'password'} id="reg-password" className="form-control"
                  placeholder="Min. 6 characters" value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required minLength={6} style={{ paddingRight: '3rem' }} />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  style={{ position: 'absolute', right: '0.875rem', background: 'none', color: 'var(--text-muted)' }}>
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={loading}
              style={{ marginTop: '0.5rem' }}>
              {loading ? <span className="loader-sm loader" /> : (
                <><span>Create Account</span><ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>Already have an account? <Link to="/login" className="auth-link">Sign in</Link></p>
          </div>
        </div>
      </div>

      <style>{`
        .auth-page {
          min-height: 100vh;
          display: flex; align-items: center; justify-content: center;
          padding: 2rem;
        }
        .auth-container { width: 100%; }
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
        .auth-card { padding: 2rem; animation: fadeInUp 0.4s ease; }
        .auth-header { text-align: center; margin-bottom: 1.5rem; }
        .auth-title { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 1.5rem; font-weight: 800; margin-bottom: 0.375rem; }
        .auth-subtitle { color: var(--text-secondary); font-size: 0.875rem; }
        .auth-footer { text-align: center; margin-top: 1.25rem; font-size: 0.875rem; color: var(--text-secondary); }
        .auth-link { color: var(--primary-light); font-weight: 600; }
        .auth-link:hover { text-decoration: underline; }

        .role-toggle {
          display: grid; grid-template-columns: 1fr 1fr;
          background: var(--bg-input);
          border-radius: var(--radius-md);
          padding: 4px;
          margin-bottom: 1.25rem;
          gap: 4px;
        }
        .role-btn {
          display: flex; align-items: center; justify-content: center; gap: 0.5rem;
          padding: 0.625rem;
          border-radius: calc(var(--radius-md) - 2px);
          font-size: 0.875rem; font-weight: 600;
          color: var(--text-muted);
          background: transparent;
          transition: all var(--transition);
          text-transform: capitalize;
        }
        .role-btn.active {
          background: var(--bg-card);
          color: var(--primary-light);
          border: 1px solid rgba(99,102,241,0.3);
        }

        .photo-upload-area {
          display: flex; align-items: center; gap: 1rem;
          padding: 1rem;
          background: var(--bg-input);
          border: 1px dashed var(--border);
          border-radius: var(--radius-md);
          cursor: pointer;
          margin-bottom: 1.25rem;
          transition: all var(--transition);
        }
        .photo-upload-area:hover { border-color: var(--primary); background: rgba(99,102,241,0.05); }
        .photo-placeholder {
          width: 80px; height: 80px;
          background: rgba(99,102,241,0.1);
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .photo-upload-btn { margin-left: auto; pointer-events: none; }
      `}</style>
    </div>
  );
};

export default Register;
