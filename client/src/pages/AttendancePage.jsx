import { useEffect, useState } from 'react';
import api from '../api/axios';
import { CheckCircle, X, Filter, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const AttendancePage = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [filters, setFilters] = useState({ classroomId: '', startDate: '', endDate: '' });
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [attRes, statsRes] = await Promise.all([
          api.get('/attendance/report'),
          api.get('/attendance/stats'),
        ]);
        setRecords(attRes.data.records || []);
        setStats(statsRes.data.stats);
        if (user?.role === 'instructor') {
          const { data } = await api.get('/classrooms');
          setClassrooms(data.classrooms || []);
        }
      } catch (_) { toast.error('Failed to load attendance'); }
      finally { setLoading(false); }
    };
    load();
  }, [user]);

  const applyFilters = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.classroomId) params.set('classroomId', filters.classroomId);
      if (filters.startDate) params.set('startDate', filters.startDate);
      if (filters.endDate) params.set('endDate', filters.endDate);
      const { data } = await api.get(`/attendance/report?${params}`);
      setRecords(data.records || []);
    } catch (_) { toast.error('Filter failed'); }
    finally { setLoading(false); }
  };

  const exportCSV = () => {
    const rows = [['Student', 'Classroom', 'Date', 'Status', 'Confidence', 'Marked By']];
    records.forEach((r) => rows.push([
      r.student?.name, r.classroom?.name,
      new Date(r.date).toLocaleDateString(),
      r.status, r.confidence ? `${Math.round(r.confidence * 100)}%` : 'N/A',
      r.markedBy,
    ]));
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'attendance-report.csv';
    a.click();
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <div className="loader" />
    </div>
  );

  const presentCount = records.filter((r) => r.status === 'present').length;
  const pct = records.length ? Math.round((presentCount / records.length) * 100) : 0;

  return (
    <div className="page-container fade-in-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Attendance Report</h1>
          <p className="page-subtitle">
            {records.length} records · {presentCount} present · {pct}% average
          </p>
        </div>
        <button onClick={exportCSV} className="btn btn-secondary">
          <Download size={15} /> Export CSV
        </button>
      </div>

      {/* Filters */}
      {user?.role === 'instructor' && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Filter size={16} color="var(--primary-light)" />
            <span style={{ fontWeight: 600 }}>Filters</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Classroom</label>
              <select className="form-control form-select"
                value={filters.classroomId}
                onChange={(e) => setFilters({ ...filters, classroomId: e.target.value })}>
                <option value="">All Classrooms</option>
                {classrooms.map((c) => (
                  <option key={c._id} value={c._id}>{c.name} ({c.code})</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Start Date</label>
              <input type="date" className="form-control"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">End Date</label>
              <input type="date" className="form-control"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button onClick={applyFilters} className="btn btn-primary w-full">
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      {records.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon">📊</div>
          <h3>No records found</h3>
          <p>Attendance records will appear here after sessions are confirmed</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                {user?.role === 'instructor' && <th>Classroom</th>}
                <th>Session Date</th>
                <th>Status</th>
                <th>Confidence</th>
                <th>Marked By</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{r.student?.name || '—'}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{r.student?.studentId}</div>
                  </td>
                  {user?.role === 'instructor' && (
                    <td style={{ color: 'var(--text-secondary)' }}>{r.classroom?.name || '—'}</td>
                  )}
                  <td>{new Date(r.date).toLocaleDateString()}</td>
                  <td>
                    {r.status === 'present'
                      ? <span className="badge badge-success"><CheckCircle size={10} /> Present</span>
                      : <span className="badge badge-danger"><X size={10} /> Absent</span>}
                  </td>
                  <td>
                    {r.confidence != null
                      ? <span style={{ fontWeight: 600, color: r.confidence >= 0.75 ? 'var(--success)' : r.confidence >= 0.5 ? 'var(--warning)' : 'var(--danger)' }}>
                          {Math.round(r.confidence * 100)}%
                        </span>
                      : <span style={{ color: 'var(--text-muted)' }}>—</span>}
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

export default AttendancePage;
