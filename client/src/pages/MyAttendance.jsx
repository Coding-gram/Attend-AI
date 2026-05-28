import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { CheckCircle, X, TrendingUp, BookOpen, Calendar } from 'lucide-react';

const MyAttendance = () => {
  const [data, setData] = useState({ records: [], stats: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/attendance/student/me')
      .then(({ data }) => setData(data))
      .catch(() => toast.error('Failed to load attendance'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <div className="loader" />
    </div>
  );

  const { records, stats } = data;

  return (
    <div className="page-container fade-in-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Attendance</h1>
          <p className="page-subtitle">Your complete attendance history across all classes</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid-3 stagger" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card primary">
          <div className="stat-icon"><BookOpen size={20} color="var(--primary-light)" /></div>
          <div className="stat-value">{stats?.total ?? 0}</div>
          <div className="stat-label">Total Classes</div>
        </div>
        <div className="stat-card success">
          <div className="stat-icon"><CheckCircle size={20} color="var(--success)" /></div>
          <div className="stat-value">{stats?.present ?? 0}</div>
          <div className="stat-label">Attended</div>
        </div>
        <div className="stat-card warning">
          <div className="stat-icon"><TrendingUp size={20} color="var(--warning)" /></div>
          <div className="stat-value">{stats?.percentage ?? 0}%</div>
          <div className="stat-label">Attendance Rate</div>
        </div>
      </div>

      {/* Progress */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <span style={{ fontWeight: 600 }}>Overall Attendance</span>
          <span style={{ fontWeight: 700, color: (stats?.percentage ?? 0) >= 75 ? 'var(--success)' : 'var(--danger)' }}>
            {stats?.percentage ?? 0}%
          </span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${stats?.percentage ?? 0}%` }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <span>0%</span>
          <span style={{ color: 'var(--warning)' }}>75% minimum</span>
          <span>100%</span>
        </div>
      </div>

      {/* Records table */}
      {records.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon">📅</div>
          <h3>No attendance records yet</h3>
          <p>Your attendance will appear here after your instructor runs sessions</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Class</th>
                <th>Date</th>
                <th>Topic</th>
                <th>Status</th>
                <th>Confidence</th>
                <th>Method</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{r.classroom?.name || '—'}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{r.classroom?.code}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                      <Calendar size={13} color="var(--text-muted)" />
                      {new Date(r.date).toLocaleDateString()}
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    {r.session?.topic || '—'}
                  </td>
                  <td>
                    {r.status === 'present'
                      ? <span className="badge badge-success"><CheckCircle size={10} /> Present</span>
                      : <span className="badge badge-danger"><X size={10} /> Absent</span>}
                  </td>
                  <td>
                    {r.confidence != null
                      ? <span style={{ fontWeight: 600, color: r.confidence >= 0.75 ? 'var(--success)' : 'var(--warning)' }}>
                          {Math.round(r.confidence * 100)}%
                        </span>
                      : '—'}
                  </td>
                  <td>
                    <span className={`badge ${r.markedBy === 'ai' ? 'badge-primary' : 'badge-warning'}`}>
                      {r.markedBy === 'ai' ? '🤖 AI' : '✋ Manual'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyAttendance;
