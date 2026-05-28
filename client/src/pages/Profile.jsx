import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { User, Mail, BookOpen, Camera, Save, Shield } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    department: user?.department || '',
    studentId: user?.studentId || '',
  });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const avatarSrc = photoPreview ||
    (user?.profilePhoto ? `${API_URL}/uploads/profiles/${user.profilePhoto}` : null);

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
      if (photo) fd.append('profilePhoto', photo);
      const { data } = await api.put('/auth/profile', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      updateUser(data.user);
      toast.success('Profile updated!');
      setPhoto(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container fade-in-up" style={{ maxWidth: 720 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your account information and profile photo</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1.5rem', alignItems: 'start' }}>
        {/* Left: Avatar */}
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ position: 'relative', width: 120, height: 120, margin: '0 auto 1rem' }}>
            {avatarSrc ? (
              <img src={avatarSrc} alt="Profile" className="avatar"
                style={{ width: 120, height: 120, border: '3px solid var(--primary)', boxShadow: '0 0 0 4px rgba(99,102,241,0.2)' }} />
            ) : (
              <div className="avatar-placeholder"
                style={{ width: 120, height: 120, fontSize: '2.5rem', border: '3px solid var(--primary)' }}>
                {user?.name?.charAt(0)}
              </div>
            )}
            <button onClick={() => fileRef.current.click()}
              className="btn btn-primary btn-icon"
              style={{ position: 'absolute', bottom: 0, right: 0, width: 36, height: 36, borderRadius: '50%' }}
              title="Change photo">
              <Camera size={16} />
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} hidden />
          </div>
          <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.25rem' }}>{user?.name}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.75rem' }}>{user?.email}</div>
          <span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>{user?.role}</span>

          {user?.role === 'student' && user?.studentId && (
            <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>STUDENT ID</div>
              <div style={{ fontWeight: 700 }}>{user.studentId}</div>
            </div>
          )}

          <div style={{ marginTop: '1rem', padding: '0.875rem', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 'var(--radius-md)', textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', color: 'var(--primary-light)', fontWeight: 600, marginBottom: '0.375rem' }}>
              <Camera size={12} /> Face Recognition
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {user?.profilePhoto
                ? 'Your profile photo is registered for AI attendance tracking.'
                : 'Upload a clear face photo to enable AI attendance detection.'}
            </p>
          </div>
        </div>

        {/* Right: Form */}
        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={16} color="var(--primary-light)" /> Personal Information
          </h2>
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="input-group">
                <User size={16} className="input-icon" />
                <input type="text" className="form-control" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="input-group" style={{ opacity: 0.6 }}>
                <Mail size={16} className="input-icon" />
                <input type="email" className="form-control" value={user?.email} disabled />
              </div>
              <p className="form-error" style={{ color: 'var(--text-muted)' }}>Email cannot be changed</p>
            </div>

            <div className="form-group">
              <label className="form-label">Department</label>
              <div className="input-group">
                <BookOpen size={16} className="input-icon" />
                <input type="text" className="form-control" placeholder="e.g. Computer Science"
                  value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
              </div>
            </div>

            {user?.role === 'student' && (
              <div className="form-group">
                <label className="form-label">Student ID</label>
                <input type="text" className="form-control" placeholder="e.g. CS2021001"
                  value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} />
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <span className="loader-sm loader" /> : <><Save size={15} /> Save Changes</>}
              </button>
            </div>
          </form>

          {/* Security info */}
          <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Shield size={15} color="var(--text-muted)" /> Account Security
            </h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <div>
                <div style={{ fontWeight: 600 }}>Password</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Last changed: Not tracked</div>
              </div>
              <span className="badge badge-success">Secure</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
