import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import {
  Plus, Trash2, Users, X, BookOpen, Search, UserPlus, UserMinus,
} from 'lucide-react';

const ClassroomsPage = () => {
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [enrollModal, setEnrollModal] = useState(null); // classroom obj
  const [form, setForm] = useState({ name: '', code: '', department: '', rows: 6, cols: 8, description: '', schedule: '' });
  const [studentSearch, setStudentSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get('/classrooms');
      setClassrooms(data.classrooms || []);
    } catch (_) { toast.error('Failed to load classrooms'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) {
      toast.error('Name and Code are required');
      return;
    }
    setCreating(true);
    try {
      const payload = {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        department: form.department.trim(),
        rows: Number(form.rows),
        cols: Number(form.cols),
        capacity: Number(form.rows) * Number(form.cols),
        description: form.description.trim(),
        schedule: form.schedule.trim(),
      };
      const { data } = await api.post('/classrooms', payload);
      setClassrooms((prev) => [data.classroom, ...prev]);
      setShowModal(false);
      setForm({ name: '', code: '', department: '', rows: 6, cols: 8, description: '', schedule: '' });
      toast.success('Classroom created!');
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Failed to create classroom';
      toast.error(msg);
      console.error('Create classroom error:', err.response?.data);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this classroom?')) return;
    try {
      await api.delete(`/classrooms/${id}`);
      setClassrooms((prev) => prev.filter((c) => c._id !== id));
      toast.success('Classroom deleted');
    } catch (_) { toast.error('Failed to delete'); }
  };

  const searchStudents = async (q) => {
    setStudentSearch(q);
    if (q.length < 2) { setSearchResults([]); return; }
    setSearching(true);
    try {
      const { data } = await api.get(`/classrooms/students/search?q=${q}`);
      setSearchResults(data.students || []);
    } catch (_) {} finally { setSearching(false); }
  };

  const enrollStudent = async (studentId) => {
    try {
      await api.post(`/classrooms/${enrollModal._id}/enroll`, { studentId });
      toast.success('Student enrolled!');
      load();
      setSearchResults([]);
      setStudentSearch('');
    } catch (err) { toast.error(err.response?.data?.message || 'Enrollment failed'); }
  };

  const removeStudent = async (classroomId, studentId) => {
    try {
      await api.delete(`/classrooms/${classroomId}/enroll/${studentId}`);
      toast.success('Student removed');
      load();
    } catch (_) { toast.error('Failed to remove student'); }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <div className="loader" />
    </div>
  );

  return (
    <div className="page-container fade-in-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Classrooms</h1>
          <p className="page-subtitle">Manage your classrooms and enrolled students</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          <Plus size={16} /> New Classroom
        </button>
      </div>

      {classrooms.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon">🏫</div>
          <h3>No classrooms yet</h3>
          <p>Create your first classroom to get started</p>
          <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ marginTop: '1rem' }}>
            <Plus size={16} /> Create Classroom
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
          {classrooms.map((c) => (
            <div key={c._id} className="card" style={{ transition: 'all var(--transition)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <BookOpen size={16} color="var(--primary-light)" />
                    <span style={{ fontWeight: 700, fontSize: '1rem' }}>{c.name}</span>
                  </div>
                  <span className="badge badge-primary">{c.code}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.375rem' }}>
                  <button onClick={() => setEnrollModal(c)} className="btn btn-icon btn-secondary btn-sm" title="Manage Students">
                    <UserPlus size={15} />
                  </button>
                  <button onClick={() => handleDelete(c._id)} className="btn btn-icon btn-secondary btn-sm" title="Delete">
                    <Trash2 size={15} color="var(--danger)" />
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.8rem' }}>
                {[
                  { label: 'Department', value: c.department || '—' },
                  { label: 'Capacity', value: `${c.rows}×${c.cols} = ${c.capacity}` },
                  { label: 'Schedule', value: c.schedule || '—' },
                  { label: 'Students', value: c.enrolledStudents?.length || 0 },
                ].map((item) => (
                  <div key={item.label} style={{ background: 'var(--bg-input)', borderRadius: 'var(--radius-sm)', padding: '0.5rem 0.75rem' }}>
                    <div style={{ color: 'var(--text-muted)', marginBottom: '0.125rem' }}>{item.label}</div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{item.value}</div>
                  </div>
                ))}
              </div>

              {c.enrolledStudents?.length > 0 && (
                <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                  <div style={{ display: 'flex' }}>
                    {c.enrolledStudents.slice(0, 4).map((s, i) => (
                      <div key={s._id || i} className="avatar-placeholder"
                        style={{ width: 28, height: 28, fontSize: '0.65rem', marginLeft: i > 0 ? -8 : 0, border: '2px solid var(--bg-card)' }}>
                        {(s.name || 'S').charAt(0)}
                      </div>
                    ))}
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {c.enrolledStudents.length > 4 ? `+${c.enrolledStudents.length - 4} more` : `${c.enrolledStudents.length} enrolled`}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Create Classroom</h3>
              <button onClick={() => setShowModal(false)} className="btn btn-icon btn-secondary btn-sm">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Name *</label>
                  <input className="form-control" placeholder="e.g. Hall A" value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Code *</label>
                  <input className="form-control" placeholder="e.g. CS301" value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Department</label>
                <input className="form-control" placeholder="Computer Science" value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Rows</label>
                  <input type="number" className="form-control" min={1} max={20} value={form.rows}
                    onChange={(e) => setForm({ ...form, rows: +e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Columns</label>
                  <input type="number" className="form-control" min={1} max={20} value={form.cols}
                    onChange={(e) => setForm({ ...form, cols: +e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Schedule (optional)</label>
                <input className="form-control" placeholder="Mon/Wed 10:00-11:30" value={form.schedule}
                  onChange={(e) => setForm({ ...form, schedule: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? <span className="loader-sm loader" /> : <><Plus size={15} /> Create</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Enroll Students Modal */}
      {enrollModal && (
        <div className="modal-overlay" onClick={() => setEnrollModal(null)}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                <Users size={18} /> Manage Students — {enrollModal.name}
              </h3>
              <button onClick={() => setEnrollModal(null)} className="btn btn-icon btn-secondary btn-sm">
                <X size={16} />
              </button>
            </div>

            {/* Search */}
            <div className="input-group" style={{ marginBottom: '1rem' }}>
              <Search size={16} className="input-icon" />
              <input className="form-control" placeholder="Search student by name, email, or ID..."
                value={studentSearch} onChange={(e) => searchStudents(e.target.value)} />
            </div>

            {searching && <div className="loader-sm loader" style={{ margin: '0.5rem auto' }} />}

            {searchResults.length > 0 && (
              <div style={{ background: 'var(--bg-input)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', overflow: 'hidden' }}>
                {searchResults.map((s) => (
                  <div key={s._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', borderBottom: '1px solid var(--border)' }}>
                    <div className="avatar-placeholder" style={{ width: 36, height: 36, fontSize: '0.8rem' }}>
                      {s.name.charAt(0)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{s.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.email} · {s.studentId}</div>
                    </div>
                    <button onClick={() => enrollStudent(s._id)} className="btn btn-primary btn-sm">
                      <UserPlus size={13} /> Enroll
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Current enrolled */}
            <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Enrolled Students ({enrollModal.enrolledStudents?.length || 0})
            </h4>
            <div style={{ maxHeight: 300, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {(enrollModal.enrolledStudents || []).length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center', padding: '1rem' }}>
                  No students enrolled yet
                </p>
              ) : (
                (enrollModal.enrolledStudents || []).map((s) => (
                  <div key={s._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem 0.875rem', background: 'var(--bg-input)', borderRadius: 'var(--radius-md)' }}>
                    <div className="avatar-placeholder" style={{ width: 32, height: 32, fontSize: '0.75rem' }}>
                      {(s.name || 'S').charAt(0)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.8rem' }}>{s.name}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{s.email}</div>
                    </div>
                    <button onClick={() => removeStudent(enrollModal._id, s._id)} className="btn btn-icon btn-secondary btn-sm" title="Remove">
                      <UserMinus size={13} color="var(--danger)" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassroomsPage;
