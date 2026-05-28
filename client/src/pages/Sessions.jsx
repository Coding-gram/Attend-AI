import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Plus, ArrowRight, Clock, CheckCircle, AlertCircle, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const Sessions = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    try {
      const { data } = await api.get('/sessions');
      setSessions(data.sessions || []);
    } catch (_) { toast.error('Failed to load sessions'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this session and all its attendance records?')) return;
    try {
      await api.delete(`/sessions/${id}`);
      setSessions((prev) => prev.filter((s) => s._id !== id));
      toast.success('Session deleted');
    } catch (_) { toast.error('Failed to delete session'); }
  };

  const statusIcon = (status) => {
    const map = {
      confirmed: <CheckCircle size={12} />,
      processed: <CheckCircle size={12} />,
      pending: <Clock size={12} />,
      processing: <Clock size={12} />,
      failed: <AlertCircle size={12} />,
    };
    return map[status] || <Clock size={12} />;
  };

  const statusClass = (s) => ({
    confirmed: 'badge-success', processed: 'badge-primary',
    pending: 'badge-warning', processing: 'badge-secondary', failed: 'badge-danger',
  }[s] || 'badge-secondary');

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <div className="loader" />
    </div>
  );

  return (
    <div className="page-container fade-in-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Sessions</h1>
          <p className="page-subtitle">All attendance sessions for your classrooms</p>
        </div>
        {user?.role === 'instructor' && (
          <Link to="/sessions/new" className="btn btn-primary">
            <Plus size={16} /> New Session
          </Link>
        )}
      </div>

      {sessions.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon">📋</div>
          <h3>No sessions yet</h3>
          <p>Create your first attendance session</p>
          {user?.role === 'instructor' && (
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
                <th>AI Results</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => {
                const present = s.aiResult?.filter((r) => r.present).length || 0;
                const total = s.aiResult?.length || 0;
                return (
                  <tr key={s._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{s.classroom?.name || '—'}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.classroom?.code}</div>
                    </td>
                    <td>{new Date(s.date).toLocaleDateString()}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{s.topic || '—'}</td>
                    <td>
                      <span className={`badge ${statusClass(s.status)}`}>
                        {statusIcon(s.status)}
                        <span style={{ textTransform: 'capitalize' }}>{s.status}</span>
                      </span>
                    </td>
                    <td>
                      {total > 0
                        ? <span style={{ fontSize: '0.875rem' }}>{present}/{total} present</span>
                        : <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>No data</span>}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Link to={`/sessions/${s._id}`} className="btn btn-secondary btn-sm">
                          View <ArrowRight size={13} />
                        </Link>
                        {user?.role === 'instructor' && (
                          <button onClick={() => handleDelete(s._id)}
                            className="btn btn-icon btn-secondary btn-sm" title="Delete">
                            <Trash2 size={14} color="var(--danger)" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Sessions;
