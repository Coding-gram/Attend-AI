import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Webcam from 'react-webcam';
import { useDropzone } from 'react-dropzone';
import api from '../api/axios';
import toast from 'react-hot-toast';
import {
  Camera, Upload, X, ArrowRight, BookOpen, FileImage,
  RefreshCw, Eye, Zap,
} from 'lucide-react';

const NewSession = () => {
  const [step, setStep] = useState(1); // 1=details, 2=capture, 3=processing
  const [classrooms, setClassrooms] = useState([]);
  const [form, setForm] = useState({ classroomId: '', topic: '' });
  const [session, setSession] = useState(null);
  const [imageMode, setImageMode] = useState('upload'); // 'upload' | 'webcam'
  const [capturedImage, setCapturedImage] = useState(null); // { url, file }
  const [processing, setProcessing] = useState(false);
  const [classroomsLoaded, setClassroomsLoaded] = useState(false);
  const webcamRef = useRef();
  const navigate = useNavigate();

  // Load classrooms once
  const loadClassrooms = async () => {
    if (classroomsLoaded) return;
    try {
      const { data } = await api.get('/classrooms');
      setClassrooms(data.classrooms);
      setClassroomsLoaded(true);
    } catch (_) { toast.error('Failed to load classrooms'); }
  };

  // Step 1: Create session
  const handleCreateSession = async (e) => {
    e.preventDefault();
    if (!form.classroomId) return toast.error('Please select a classroom');
    try {
      const { data } = await api.post('/sessions', form);
      setSession(data.session);
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create session');
    }
  };

  // Webcam capture
  const captureWebcam = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (!imageSrc) return toast.error('Could not capture image');
    // Convert base64 to blob
    fetch(imageSrc)
      .then((r) => r.blob())
      .then((blob) => {
        const file = new File([blob], 'webcam-capture.jpg', { type: 'image/jpeg' });
        setCapturedImage({ url: imageSrc, file });
      });
  }, []);

  // Drag & drop
  const onDrop = useCallback((files) => {
    const file = files[0];
    if (!file) return;
    setCapturedImage({ url: URL.createObjectURL(file), file });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxFiles: 1,
  });

  // Step 2: Upload image and trigger AI
  const handleProcessImage = async () => {
    if (!capturedImage) return toast.error('Please capture or upload an image first');
    setProcessing(true);
    setStep(3);
    try {
      const fd = new FormData();
      fd.append('classroomImage', capturedImage.file);
      const { data } = await api.post(`/sessions/${session._id}/upload`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('AI face recognition complete!');
      navigate(`/sessions/${session._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Processing failed');
      setStep(2);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="page-container fade-in-up" style={{ maxWidth: 860 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">New Attendance Session</h1>
          <p className="page-subtitle">Set up a session and capture the classroom photo for AI processing</p>
        </div>
      </div>

      {/* Step Progress */}
      <div className="step-progress">
        {[
          { n: 1, label: 'Session Details' },
          { n: 2, label: 'Capture Classroom' },
          { n: 3, label: 'AI Processing' },
        ].map((s) => (
          <div key={s.n} className={`step-item${step >= s.n ? ' active' : ''}${step > s.n ? ' done' : ''}`}>
            <div className="step-circle">{step > s.n ? '✓' : s.n}</div>
            <span>{s.label}</span>
          </div>
        ))}
      </div>

      {/* ─ Step 1: Details ─ */}
      {step === 1 && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BookOpen size={18} color="var(--primary-light)" /> Session Details
          </h2>
          <form onSubmit={handleCreateSession}>
            <div className="form-group">
              <label className="form-label">Classroom *</label>
              <select
                id="classroomId"
                className="form-control form-select"
                value={form.classroomId}
                onChange={(e) => setForm({ ...form, classroomId: e.target.value })}
                onClick={loadClassrooms}
                required
              >
                <option value="">Select a classroom...</option>
                {classrooms.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.code}) — {c.enrolledStudents?.length || 0} students
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Topic / Lecture (optional)</label>
              <input type="text" id="topic" className="form-control" placeholder="e.g. Chapter 5: Recursion"
                value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary">
              Continue <ArrowRight size={16} />
            </button>
          </form>
        </div>
      )}

      {/* ─ Step 2: Capture ─ */}
      {step === 2 && (
        <div style={{ marginTop: '1.5rem' }}>
          {/* Mode Toggle */}
          <div className="image-mode-toggle">
            <button className={`mode-btn${imageMode === 'upload' ? ' active' : ''}`}
              onClick={() => { setImageMode('upload'); setCapturedImage(null); }}>
              <FileImage size={16} /> File Upload
            </button>
            <button className={`mode-btn${imageMode === 'webcam' ? ' active' : ''}`}
              onClick={() => { setImageMode('webcam'); setCapturedImage(null); }}>
              <Camera size={16} /> Webcam Capture
            </button>
          </div>

          <div className="card" style={{ marginTop: '1rem' }}>
            {/* Upload Mode */}
            {imageMode === 'upload' && !capturedImage && (
              <div {...getRootProps()} className={`upload-zone${isDragActive ? ' drag-over' : ''}`}>
                <input {...getInputProps()} />
                <div className="upload-zone-icon">
                  <Upload size={48} />
                </div>
                <h3 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>
                  {isDragActive ? 'Drop the image here' : 'Drop classroom photo here'}
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                  or click to browse · JPG, PNG, WebP · max 10MB
                </p>
              </div>
            )}

            {/* Webcam Mode */}
            {imageMode === 'webcam' && !capturedImage && (
              <div>
                <div className="webcam-container">
                  <Webcam
                    ref={webcamRef}
                    audio={false}
                    screenshotFormat="image/jpeg"
                    style={{ width: '100%', display: 'block' }}
                    videoConstraints={{ facingMode: 'environment' }}
                  />
                  <div className="webcam-overlay" />
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
                  <button onClick={captureWebcam} className="btn btn-primary btn-lg">
                    <Camera size={18} /> Capture Photo
                  </button>
                </div>
              </div>
            )}

            {/* Preview */}
            {capturedImage && (
              <div>
                <div style={{ position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
                  <img src={capturedImage.url} alt="Classroom" style={{ width: '100%', maxHeight: 400, objectFit: 'cover' }} />
                  <button onClick={() => setCapturedImage(null)}
                    style={{
                      position: 'absolute', top: '0.75rem', right: '0.75rem',
                      background: 'rgba(0,0,0,0.7)', borderRadius: '50%',
                      padding: '0.375rem', color: 'white',
                    }}>
                    <X size={16} />
                  </button>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', justifyContent: 'center' }}>
                  <button onClick={() => setCapturedImage(null)} className="btn btn-secondary">
                    <RefreshCw size={15} /> Retake
                  </button>
                  <button onClick={handleProcessImage} className="btn btn-primary btn-lg">
                    <Zap size={16} /> Run AI Recognition
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─ Step 3: Processing ─ */}
      {step === 3 && (
        <div className="card" style={{ textAlign: 'center', padding: '4rem', marginTop: '1.5rem' }}>
          <div style={{ position: 'relative', width: 80, height: 80, margin: '0 auto 1.5rem' }}>
            <div className="loader" style={{ width: 80, height: 80, borderWidth: 4 }} />
            <Eye size={28} color="var(--primary-light)"
              style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />
          </div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '0.75rem' }}>
            Gemini AI is analyzing the classroom...
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Comparing student faces with enrolled profile photos.<br />
            This usually takes 5–15 seconds.
          </p>
        </div>
      )}

      <style>{`
        .step-progress {
          display: flex; align-items: center;
          gap: 0; margin-top: 0.5rem;
        }
        .step-item {
          display: flex; align-items: center; gap: 0.75rem;
          color: var(--text-muted); font-size: 0.875rem; font-weight: 500;
          flex: 1;
        }
        .step-item:not(:last-child)::after {
          content: ''; flex: 1;
          height: 1px; background: var(--border);
          margin: 0 1rem;
        }
        .step-item.active { color: var(--text-primary); }
        .step-circle {
          width: 32px; height: 32px;
          border-radius: 50%;
          background: var(--bg-input);
          border: 2px solid var(--border);
          display: flex; align-items: center; justify-content: center;
          font-size: 0.8rem; font-weight: 700;
          flex-shrink: 0;
        }
        .step-item.active .step-circle {
          background: var(--primary);
          border-color: var(--primary);
          color: white;
        }
        .step-item.done .step-circle {
          background: var(--success);
          border-color: var(--success);
          color: white;
        }
        .image-mode-toggle {
          display: flex; gap: 0.5rem;
          background: var(--bg-input);
          border-radius: var(--radius-md);
          padding: 4px;
          width: fit-content;
        }
        .mode-btn {
          display: flex; align-items: center; gap: 0.5rem;
          padding: 0.5rem 1rem;
          border-radius: calc(var(--radius-md) - 2px);
          font-size: 0.875rem; font-weight: 600;
          color: var(--text-muted);
          background: transparent;
          transition: all var(--transition);
        }
        .mode-btn.active {
          background: var(--bg-card);
          color: var(--primary-light);
          border: 1px solid rgba(99,102,241,0.3);
        }
      `}</style>
    </div>
  );
};

export default NewSession;
