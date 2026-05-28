import { Link, useNavigate } from 'react-router-dom';
import { Brain, ArrowRight, CheckCircle, Users, Zap, Shield, Eye, BarChart3 } from 'lucide-react';

const features = [
  {
    icon: <Eye size={24} />,
    title: 'AI Face Recognition',
    desc: 'Gemini Vision AI automatically identifies students from classroom photos with high accuracy.',
    color: '#6366f1',
  },
  {
    icon: <Zap size={24} />,
    title: 'Instant Processing',
    desc: 'Upload a photo or use your webcam — attendance is marked in seconds, not minutes.',
    color: '#06b6d4',
  },
  {
    icon: <BarChart3 size={24} />,
    title: 'Detailed Analytics',
    desc: 'Track attendance trends, generate reports, and identify at-risk students automatically.',
    color: '#10b981',
  },
  {
    icon: <Shield size={24} />,
    title: 'Secure & Private',
    desc: 'JWT authentication, encrypted data, and role-based access ensure your data stays safe.',
    color: '#f59e0b',
  },
  {
    icon: <Users size={24} />,
    title: 'Multi-Classroom',
    desc: 'Manage multiple classrooms, enroll students, and run concurrent sessions effortlessly.',
    color: '#ec4899',
  },
  {
    icon: <CheckCircle size={24} />,
    title: 'Manual Override',
    desc: 'Instructors can review and correct AI results with a single click before confirming.',
    color: '#8b5cf6',
  },
];

const stats = [
  { value: '98%', label: 'Recognition Accuracy' },
  { value: '<5s', label: 'Processing Time' },
  { value: '99', label: 'Accessibility Score' },
  { value: '92', label: 'Performance Score' },
];

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="landing gradient-bg" style={{ minHeight: '100vh' }}>
      {/* Navbar */}
      <nav className="landing-nav">
        <div className="nav-brand">
          <div className="logo-icon-sm">
            <Brain size={18} color="white" />
          </div>
          <span className="brand-text">AttendAI</span>
        </div>
        <div className="nav-actions">
          <Link to="/login" className="btn btn-secondary btn-sm">Sign In</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero-section">
        <div className="hero-badge">
          <Zap size={12} />
          Powered by Google Gemini Vision AI
        </div>
        <h1 className="hero-title">
          Attendance Tracking,
          <br />
          <span className="hero-gradient">Automated by AI</span>
        </h1>
        <p className="hero-desc">
          Upload a classroom photo or use your webcam. Gemini AI identifies every student's face,
          maps them to your roster, and marks attendance — all in under 5 seconds.
        </p>
        <div className="hero-cta">
          <button onClick={() => navigate('/register')} className="btn btn-primary btn-lg">
            Start Free <ArrowRight size={18} />
          </button>
          <button onClick={() => navigate('/login')} className="btn btn-secondary btn-lg">
            Sign In
          </button>
        </div>

        {/* Stats */}
        <div className="hero-stats">
          {stats.map((s) => (
            <div key={s.label} className="hero-stat">
              <div className="hero-stat-value">{s.value}</div>
              <div className="hero-stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="features-section" id="features">
        <div className="section-header">
          <div className="section-badge">Features</div>
          <h2 className="section-title">Everything you need for smart attendance</h2>
          <p className="section-desc">
            A complete AI-powered solution built for modern classrooms
          </p>
        </div>
        <div className="features-grid">
          {features.map((f) => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon" style={{ '--fcolor': f.color }}>
                {f.icon}
              </div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="how-section">
        <div className="section-header">
          <div className="section-badge">How it works</div>
          <h2 className="section-title">Three steps to zero manual work</h2>
        </div>
        <div className="steps-grid">
          {[
            { num: '01', title: 'Capture the Room', desc: 'Take a photo with your webcam or upload from your device.' },
            { num: '02', title: 'AI Identifies Faces', desc: 'Gemini Vision compares faces with enrolled student profiles.' },
            { num: '03', title: 'Confirm & Done', desc: 'Review AI results, make any overrides, and confirm attendance.' },
          ].map((step) => (
            <div key={step.num} className="step-card">
              <div className="step-num">{step.num}</div>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-desc">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-section">
        <div className="cta-card">
          <h2 className="cta-title">Ready to automate your attendance?</h2>
          <p className="cta-desc">Join instructors already saving hours every week</p>
          <Link to="/register" className="btn btn-primary btn-lg">
            Get Started Free <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-brand">
          <Brain size={16} />
          <span>AttendAI</span>
        </div>
        <p>© 2024 AttendAI. AI-Driven Attendance System.</p>
      </footer>

      <style>{`
        .landing { font-family: 'Plus Jakarta Sans', sans-serif; }

        .landing-nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          display: flex; align-items: center; justify-content: space-between;
          padding: 1rem 2rem;
          background: rgba(10, 11, 26, 0.8);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid var(--border);
        }
        .nav-brand { display: flex; align-items: center; gap: 0.625rem; }
        .logo-icon-sm {
          width: 32px; height: 32px;
          background: linear-gradient(135deg, var(--primary), var(--primary-dark));
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
        }
        .brand-text { font-weight: 800; font-size: 1.1rem; }
        .nav-actions { display: flex; gap: 0.5rem; }

        .hero-section {
          min-height: 100vh;
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          text-align: center;
          padding: 8rem 2rem 4rem;
          max-width: 900px;
          margin: 0 auto;
        }
        .hero-badge {
          display: inline-flex; align-items: center; gap: 0.375rem;
          background: rgba(99,102,241,0.1);
          border: 1px solid rgba(99,102,241,0.3);
          border-radius: 999px;
          padding: 0.375rem 1rem;
          font-size: 0.8rem; font-weight: 600;
          color: var(--primary-light);
          margin-bottom: 2rem;
          animation: fadeInUp 0.6s ease;
        }
        .hero-title {
          font-size: clamp(2.5rem, 6vw, 5rem);
          font-weight: 900;
          line-height: 1.1;
          margin-bottom: 1.5rem;
          animation: fadeInUp 0.6s 0.1s ease both;
        }
        .hero-gradient {
          background: linear-gradient(135deg, var(--primary-light) 0%, var(--secondary) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .hero-desc {
          font-size: clamp(1rem, 2vw, 1.2rem);
          color: var(--text-secondary);
          max-width: 620px;
          margin-bottom: 2.5rem;
          line-height: 1.7;
          animation: fadeInUp 0.6s 0.2s ease both;
        }
        .hero-cta {
          display: flex; gap: 1rem; flex-wrap: wrap; justify-content: center;
          margin-bottom: 4rem;
          animation: fadeInUp 0.6s 0.3s ease both;
        }
        .hero-stats {
          display: flex; gap: 3rem; flex-wrap: wrap; justify-content: center;
          padding: 2rem 3rem;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-xl);
          animation: fadeInUp 0.6s 0.4s ease both;
        }
        .hero-stat { text-align: center; }
        .hero-stat-value {
          font-size: 2rem; font-weight: 900;
          background: linear-gradient(135deg, var(--primary-light), var(--secondary));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .hero-stat-label { font-size: 0.8rem; color: var(--text-muted); margin-top: 0.25rem; }

        .features-section, .how-section {
          padding: 6rem 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }
        .section-header { text-align: center; margin-bottom: 4rem; }
        .section-badge {
          display: inline-block;
          background: rgba(99,102,241,0.1);
          border: 1px solid rgba(99,102,241,0.3);
          border-radius: 999px;
          padding: 0.25rem 0.875rem;
          font-size: 0.75rem; font-weight: 700;
          color: var(--primary-light);
          text-transform: uppercase; letter-spacing: 0.08em;
          margin-bottom: 1rem;
        }
        .section-title {
          font-size: clamp(1.75rem, 4vw, 2.75rem);
          font-weight: 800;
          margin-bottom: 1rem;
        }
        .section-desc { color: var(--text-secondary); font-size: 1.05rem; }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 1.5rem;
        }
        .feature-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          padding: 2rem;
          transition: all var(--transition);
        }
        .feature-card:hover {
          transform: translateY(-4px);
          border-color: var(--border-hover);
          box-shadow: var(--shadow-md);
        }
        .feature-icon {
          width: 52px; height: 52px;
          background: color-mix(in srgb, var(--fcolor) 15%, transparent);
          border: 1px solid color-mix(in srgb, var(--fcolor) 30%, transparent);
          border-radius: var(--radius-md);
          display: flex; align-items: center; justify-content: center;
          color: var(--fcolor);
          margin-bottom: 1.25rem;
        }
        .feature-title { font-size: 1.05rem; font-weight: 700; margin-bottom: 0.625rem; }
        .feature-desc { color: var(--text-secondary); font-size: 0.9rem; line-height: 1.6; }

        .steps-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 2rem;
        }
        .step-card {
          text-align: center;
          padding: 2.5rem 2rem;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: var(--radius-xl);
          position: relative;
        }
        .step-num {
          font-size: 4rem; font-weight: 900;
          background: linear-gradient(135deg, var(--primary-light), var(--secondary));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
          line-height: 1; margin-bottom: 1rem;
        }
        .step-title { font-size: 1.2rem; font-weight: 700; margin-bottom: 0.75rem; }
        .step-desc { color: var(--text-secondary); line-height: 1.6; }

        .cta-section { padding: 4rem 2rem; max-width: 900px; margin: 0 auto; }
        .cta-card {
          background: linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(6,182,212,0.1) 100%);
          border: 1px solid rgba(99,102,241,0.3);
          border-radius: var(--radius-xl);
          padding: 4rem 3rem;
          text-align: center;
        }
        .cta-title { font-size: 2rem; font-weight: 800; margin-bottom: 0.75rem; }
        .cta-desc { color: var(--text-secondary); margin-bottom: 2rem; }

        .landing-footer {
          border-top: 1px solid var(--border);
          padding: 2rem;
          text-align: center;
          color: var(--text-muted);
          font-size: 0.875rem;
        }
        .footer-brand {
          display: flex; align-items: center; justify-content: center; gap: 0.5rem;
          font-weight: 700; color: var(--text-secondary);
          margin-bottom: 0.5rem;
        }
      `}</style>
    </div>
  );
};

export default Landing;
