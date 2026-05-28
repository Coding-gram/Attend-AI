import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, BookOpen, ClipboardList,
  User, LogOut, Brain, ChevronRight, GraduationCap,
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const instructorLinks = [
    { to: '/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { to: '/classrooms', icon: <BookOpen size={18} />, label: 'Classrooms' },
    { to: '/sessions', icon: <ClipboardList size={18} />, label: 'Sessions' },
    { to: '/attendance', icon: <Users size={18} />, label: 'Attendance' },
    { to: '/profile', icon: <User size={18} />, label: 'Profile' },
  ];

  const studentLinks = [
    { to: '/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { to: '/my-attendance', icon: <ClipboardList size={18} />, label: 'My Attendance' },
    { to: '/profile', icon: <User size={18} />, label: 'Profile' },
  ];

  const links = user?.role === 'instructor' ? instructorLinks : studentLinks;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const avatarSrc = user?.profilePhoto
    ? `${API_URL}/uploads/profiles/${user.profilePhoto}`
    : null;

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">
          <Brain size={22} color="white" />
        </div>
        <div>
          <div className="logo-name">AttendAI</div>
          <div className="logo-sub">Smart Attendance</div>
        </div>
      </div>

      {/* User Info */}
      <div className="sidebar-user">
        {avatarSrc ? (
          <img src={avatarSrc} alt={user?.name} className="avatar" style={{ width: 40, height: 40 }} />
        ) : (
          <div className="avatar-placeholder" style={{ width: 40, height: 40 }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: '0.875rem', truncate: true }}
            className="text-truncate">{user?.name}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
            {user?.role}
          </div>
        </div>
        <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>
          {user?.role === 'instructor' ? <GraduationCap size={10} /> : <User size={10} />}
        </span>
      </div>

      {/* Nav Links */}
      <nav className="sidebar-nav">
        <div className="sidebar-section-label">MENU</div>
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} className={({ isActive }) =>
            `sidebar-link${isActive ? ' active' : ''}`
          }>
            <span className="sidebar-link-icon">{link.icon}</span>
            <span>{link.label}</span>
            <ChevronRight size={14} className="sidebar-link-arrow" />
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="sidebar-footer">
        <button onClick={handleLogout} className="sidebar-link" style={{ width: '100%', background: 'none' }}>
          <span className="sidebar-link-icon"><LogOut size={18} /></span>
          <span>Logout</span>
        </button>
      </div>

      <style>{`
        .sidebar {
          position: fixed;
          left: 0; top: 0; bottom: 0;
          width: var(--sidebar-w);
          background: var(--bg-surface);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          z-index: 200;
          padding: 1.25rem 0.875rem;
        }
        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.5rem 0.5rem 1.25rem;
          border-bottom: 1px solid var(--border);
          margin-bottom: 1rem;
        }
        .logo-icon {
          width: 40px; height: 40px;
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          box-shadow: var(--shadow-primary);
          flex-shrink: 0;
        }
        .logo-name { font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 800; font-size: 1rem; }
        .logo-sub { font-size: 0.65rem; color: var(--text-muted); margin-top: -2px; }
        .sidebar-user {
          display: flex;
          align-items: center;
          gap: 0.625rem;
          padding: 0.875rem;
          background: var(--bg-card);
          border-radius: var(--radius-md);
          margin-bottom: 1.25rem;
          border: 1px solid var(--border);
        }
        .sidebar-section-label {
          font-size: 0.65rem;
          font-weight: 700;
          color: var(--text-muted);
          letter-spacing: 0.1em;
          padding: 0 0.5rem;
          margin-bottom: 0.5rem;
        }
        .sidebar-nav { flex: 1; display: flex; flex-direction: column; gap: 0.25rem; }
        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.625rem 0.875rem;
          border-radius: var(--radius-md);
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--text-secondary);
          transition: all var(--transition);
          text-decoration: none;
          border: none;
          cursor: pointer;
        }
        .sidebar-link:hover {
          background: var(--bg-card);
          color: var(--text-primary);
        }
        .sidebar-link.active {
          background: rgba(99, 102, 241, 0.15);
          color: var(--primary-light);
          border: 1px solid rgba(99, 102, 241, 0.2);
        }
        .sidebar-link-icon { display: flex; align-items: center; }
        .sidebar-link-arrow { margin-left: auto; opacity: 0; transition: opacity var(--transition); }
        .sidebar-link:hover .sidebar-link-arrow,
        .sidebar-link.active .sidebar-link-arrow { opacity: 1; }
        .sidebar-footer { margin-top: auto; padding-top: 1rem; border-top: 1px solid var(--border); }
        .text-truncate { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
      `}</style>
    </aside>
  );
};

export default Sidebar;
