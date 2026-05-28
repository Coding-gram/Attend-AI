import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import {
  LayoutDashboard, BookOpen, ClipboardList, Users,
  TrendingUp, Plus, ArrowRight, CheckCircle, Clock, AlertCircle,
} from 'lucide-react';

const StatCard = ({ value, label, color, icon, suffix = '' }) => (
  <div className={`stat-card ${color}`}>
    <div className="stat-icon" style={{ background: `var(--${color === 'primary' ? 'primary-glow' : color === 'success' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)'})` }}>
      {icon}
    </div>
    <div className="stat-value">{value}{suffix}</div>
    <div className="stat-label">{label}</div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, sessionsRes] = await Promise.all([
          api.get('/attendance/stats'),
          api.get('/sessions'),
        ]);
        setStats(statsRes.data.stats);
        setSessions(sessionsRes.data.sessions?.slice(0, 5) || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const isInstructor = user?.role === 'instructor';

  const statusBadge = (status) => {
    const map = {
      pending: { cls: 'badge-warning', icon: <Clock size={10} />, label: 'Pending' },
      processing: { cls: 'badge-primary', icon: <Clock size={10} />, label: 'Processing' },
      processed: { cls: 'badge-primary', icon: <CheckCircle size={10} />, label: 'Processed' },
      confirmed: { cls: 'badge-success', icon: <CheckCircle size={10} />, label: 'Confirmed' },
      failed: { cls: 'badge-danger', icon: <AlertCircle size={10} />, label: 'Failed' },
    };
    const s = map[status] || map.pending;
    return <span className={`badge ${s.cls}`}>{s.icon}{s.label}</span>;
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <div className="loader" />
    </div>
  );

  return (
    <div className="page-container fade-in-up">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {isInstructor ? '👋 Instructor Dashboard' : '📚 My Dashboard'}
          </h1>
          <p className="page-subtitle">
            Welcome back, <strong>{user?.name}</strong> · {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        {isInstructor && (
          <Link to="/sessions/new" className="btn btn-primary">
            <Plus size={16} /> New Session
          </Link>
        )}
      </div>

      {/* Stats */}
      {isInstructor ? (
        <div className="grid-4 stagger" style={{ marginBottom: '2rem' }}>
          <StatCard value={stats?.totalSessions ?? 0} label="Total Sessions" color="primary"
            icon={<ClipboardList size={20} color="var(--primary-light)" />} />
          <StatCard value={stats?.todaySessions ?? 0} label="Today's Sessions" color="success"
            icon={<LayoutDashboard size={20} color="var(--success)" />} />
          <StatCard value={stats?.totalStudents ?? 0} label="Total Students" color="warning"
            icon={<Users size={20} color="var(--warning)" />} />
          <StatCard value={stats?.avgAttendance ?? 0} label="Avg. Attendance" color="primary"
            icon={<TrendingUp size={20} color="var(--primary-light)" />} suffix="%" />
        </div>
      ) : (
        <div className="grid-3 stagger" style={{ marginBottom: '2rem' }}>
          <StatCard value={stats?.total ?? 0} label="Total Classes" color="primary"
            icon={<BookOpen size={20} color="var(--primary-light)" />} />
          <StatCard value={stats?.present ?? 0} label="Classes Attended" color="success"
            icon={<CheckCircle size={20} color="var(--success)" />} />
          <StatCard value={stats?.percentage ?? 0} label="Attendance %" color="warning"
            icon={<TrendingUp size={20} color="var(--warning)" />} suffix="%" />
        </div>
      )}

      {/* Attendance % Progress */}
      {!isInstructor && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontWeight: 600 }}>Overall Attendance</span>
            <span style={{ fontWeight: 700, color: stats?.percentage >= 75 ? 'var(--success)' : 'var(--danger)' }}>
              {stats?.percentage ?? 0}%
            </span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${stats?.percentage ?? 0}%` }} />
          </div>
          {stats?.percentage < 75 && (
            <p style={{ marginTop: '0.625rem', fontSize: '0.8rem', color: 'var(--danger)' }}>
              ⚠️ Attendance below 75% — at risk
            </p>
          )}
        </div>
      )}

      {/* Recent Sessions */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            {isInstructor ? 'Recent Sessions' : 'Recent Classes'}
          </h2>
          <Link to={isInstructor ? '/sessions' : '/my-attendance'} className="btn btn-secondary btn-sm">
            View All <ArrowRight size={14} />
          </Link>
        </div>

        {sessions.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-state-icon">📋</div>
            <h3>No sessions yet</h3>
            <p>{isInstructor ? 'Create your first session to get started' : 'No classes have been scheduled yet'}</p>
            {isInstructor && (
              <Link to="/sessions/new" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                <Plus size={16} /> Create Session
              </Link>
            )}
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Classroom</th>
                  <th>Date</th>
                  <th>Topic</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => (
                  <tr key={s._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{s.classroom?.name || '—'}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.classroom?.code}</div>
                    </td>
                    <td>{new Date(s.date).toLocaleDateString()}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{s.topic || '—'}</td>
                    <td>{statusBadge(s.status)}</td>
                    <td>
                      <Link to={`/sessions/${s._id}`} className="btn btn-secondary btn-sm">
                        View <ArrowRight size={13} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
