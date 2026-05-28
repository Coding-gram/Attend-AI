import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import {
  CheckCircle, X, ArrowLeft, User, AlertCircle,
  Clock, Eye, Zap, Download,
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const ConfidenceDot = ({ score }) => {
  const cls = score >= 0.75 ? 'high' : score >= 0.5 ? 'medium' : 'low';
  const pct = Math.round(score * 100);
  return (
    <span className="confidence-indicator">
      <span className={`conf-dot conf-${cls}`} />
      {pct}%
    </span>
  );
};

const SessionView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [selectedSeat, setSelectedSeat] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [sessionRes, attRes] = await Promise.all([
          api.get(`/sessions/${id}`),
          api.get(`/attendance/session/${id}`),
        ]);
        const s = sessionRes.data.session;
        setSession(s);
        setResults(s.aiResult || []);
        setAttendance(attRes.data.records || []);
      } catch (err) {
        toast.error('Failed to load session');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const togglePresence = (studentId) => {
    setResults((prev) =>
      prev.map((r) =>
        r.studentId?.toString() === studentId?.toString()
          ? { ...r, present: !r.present, markedBy: 'manual' }
          : r
      )
    );
  };

  const handleConfirm = async () => {
    setConfirming(true);
    try {
      await api.post(`/sessions/${id}/confirm`, { results });
      toast.success('Attendance confirmed and saved!');
      navigate('/attendance');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to confirm');
    } finally {
      setConfirming(false);
    }
  };

  const exportCSV = () => {
    const rows = [['Name', 'Status', 'Confidence', 'Seat Area', 'Marked By']];
    results.forEach((r) => {
      rows.push([r.studentName, r.present ? 'Present' : 'Absent',
        r.confidence ? Math.round(r.confidence * 100) + '%' : 'N/A',
        r.seatArea || 'N/A', r.markedBy || 'ai']);
    });
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `session-${id}.csv`; a.click();
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <div className="loader" />
    </div>
  );

  if (!session) return <div className="page-container"><p>Session not found</p></div>;

  const presentCount = results.filter((r) => r.present).length;
  const totalCount = results.length;
  const pct = totalCount ? Math.round((presentCount / totalCount) * 100) : 0;

  const statusColor = {
    confirmed: 'var(--success)', processed: 'var(--primary-light)',
    pending: 'var(--warning)', processing: 'var(--secondary)', failed: 'var(--danger)',
  };

  return (
    <div className="page-container fade-in-up">
      {/* Header */}
      <div className="page-header">
        <div>
          <button onClick={() => navigate(-1)} className="btn btn-secondary btn-sm" style={{ marginBottom: '0.75rem' }}>
            <ArrowLeft size={15} /> Back
          </button>
          <h1 className="page-title">Session: {session.classroom?.name}</h1>
          <p className="page-subtitle">
            {new Date(session.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            {session.topic && ` · ${session.topic}`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {session.status === 'processed' && (
            <button onClick={handleConfirm} disabled={confirming} className="btn btn-success">
              {confirming ? <span className="loader-sm loader" /> : <><CheckCircle size={16} /> Confirm Attendance</>}
            </button>
          )}
          <button onClick={exportCSV} className="btn btn-secondary">
            <Download size={15} /> Export CSV
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '1.5rem', alignItems: 'start' }}>
        {/* Left: AI Results Table */}
        <div>
          {/* Summary */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
            <div className="stat-card success">
              <div className="stat-value" style={{ color: 'var(--success)' }}>{presentCount}</div>
              <div className="stat-label">Present</div>
            </div>
            <div className="stat-card danger">
              <div className="stat-value" style={{ color: 'var(--danger)' }}>{totalCount - presentCount}</div>
              <div className="stat-label">Absent</div>
            </div>
            <div className="stat-card primary">
              <div className="stat-value">{pct}%</div>
              <div className="stat-label">Attendance Rate</div>
            </div>
          </div>

          {/* Progress */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.625rem' }}>
              <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Attendance Progress</span>
              <span style={{ fontWeight: 700, color: pct >= 75 ? 'var(--success)' : 'var(--danger)' }}>{pct}%</span>
            </div>
            <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
          </div>

          {/* Results Table */}
          <div className="table-container">
            <div style={{ padding: '1rem 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Eye size={16} color="var(--primary-light)" />
              <span style={{ fontWeight: 700 }}>AI Recognition Results</span>
              <span className="badge badge-primary" style={{ marginLeft: 'auto' }}>
                <Zap size={10} /> Gemini AI
              </span>
            </div>
            {results.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">👤</div>
                <h3>No AI results yet</h3>
                <p>Upload a classroom image to start face recognition</p>
              </div>
            ) : (
              <table className="data-table" style={{ marginTop: '0.5rem' }}>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Status</th>
                    <th>Confidence</th>
                    <th>Seat Area</th>
                    <th>Override</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r) => (
                    <tr key={r.studentId}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setSelectedSeat(r.studentId === selectedSeat ? null : r.studentId)}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                          <div className="avatar-placeholder" style={{ width: 32, height: 32, fontSize: '0.75rem' }}>
                            {r.studentName?.charAt(0)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{r.studentName}</div>
                            {r.markedBy === 'manual' && (
                              <div style={{ fontSize: '0.7rem', color: 'var(--warning)' }}>Manual override</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        {r.present
                          ? <span className="badge badge-success"><CheckCircle size={10} /> Present</span>
                          : <span className="badge badge-danger"><X size={10} /> Absent</span>}
                      </td>
                      <td>
                        {r.confidence > 0
                          ? <ConfidenceDot score={r.confidence} />
                          : <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>—</span>}
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                        {r.seatArea || '—'}
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        {session.status !== 'confirmed' && (
                          <button
                            className={`btn btn-sm ${r.present ? 'btn-danger' : 'btn-success'}`}
                            onClick={() => togglePresence(r.studentId)}
                          >
                            {r.present ? <><X size={12} /> Mark Absent</> : <><CheckCircle size={12} /> Mark Present</>}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right: Classroom Image + Session Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', position: 'sticky', top: '5rem' }}>
          {/* Session info */}
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '0.95rem' }}>Session Info</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              {[
                { label: 'Status', value: <span style={{ color: statusColor[session.status], fontWeight: 600, textTransform: 'capitalize' }}>{session.status}</span> },
                { label: 'Classroom', value: `${session.classroom?.name} (${session.classroom?.code})` },
                { label: 'Date', value: new Date(session.date).toLocaleDateString() },
                { label: 'Students', value: `${totalCount} enrolled` },
                { label: 'AI Processed', value: session.aiProcessedAt ? new Date(session.aiProcessedAt).toLocaleTimeString() : '—' },
              ].map((item) => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                  <span style={{ fontWeight: 500, textAlign: 'right' }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Classroom image */}
          {session.classroomImage && (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <img
                src={`${API_URL}/uploads/sessions/${session.classroomImage}`}
                alt="Classroom"
                style={{ width: '100%', borderRadius: 'var(--radius-lg)' }}
              />
              <div style={{ padding: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                Classroom photo used for AI analysis
              </div>
            </div>
          )}

          {/* Confirmed attendance */}
          {session.status === 'confirmed' && attendance.length > 0 && (
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle size={16} color="var(--success)" /> Confirmed
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Attendance was confirmed on {new Date(session.confirmedAt).toLocaleString()}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SessionView;
