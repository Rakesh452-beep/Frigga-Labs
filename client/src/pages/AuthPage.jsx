import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const initial = { name: '', email: '', password: '' };

const features = [
  { icon: '🤝', title: 'Connect with Peers', desc: 'Find students with complementary skills and interests to collaborate on projects.' },
  { icon: '🔎', title: 'Skill-Based Search', desc: 'Search for specific skills and find the perfect match for your team or project.' },
  { icon: '✉️', title: 'Reach out directly', desc: 'Reach out directly via email or phone to start collaborating immediately.' },
  { icon: '✨', title: 'AI-Powered Bios', desc: 'Let AI help you craft the perfect bio that showcases your unique talents.' },
];

const steps = [
  { num: '01', title: 'Create Your Profile', desc: 'Fill in your details, skills, and availability to get started.' },
  { num: '02', title: 'Browse Connections', desc: 'Find students with complementary skills and interests to collaborate on projects.' },
  { num: '03', title: 'Start Collaborating', desc: 'Reach out to potential collaborators and start building together.' },
];

export default function AuthPage() {
  const [mode, setMode] = useState('login'); // login | register | verify
  const [form, setForm] = useState(initial);
  const [otp, setOtp] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      if (mode === 'register') {
        const payload = { name: form.name.trim(), email: form.email.trim(), password: form.password };
        const data = await api('/auth/register', { method: 'POST', body: payload });
        setPendingEmail(data.email || payload.email);
        setDevOtp(data.devOtp || '');
        setNotice(data.message || 'OTP sent to your email.');
        setMode('verify');
      } else {
        const data = await api('/auth/login', { method: 'POST', body: { email: form.email.trim(), password: form.password } });
        login(data.token, data.user);
        navigate('/');
      }
    } catch (err) {
      setError(err.details ? `${err.message}: ${err.details.join(', ')}` : err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const verifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const data = await api('/auth/verify-otp', { method: 'POST', body: { email: pendingEmail, otp: otp.trim() } });
      login(data.token, data.user);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const resendOtp = async () => {
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const data = await api('/auth/resend-otp', { method: 'POST', body: { email: pendingEmail } });
      setDevOtp(data.devOtp || '');
      setNotice(data.message || 'OTP resent.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const demoLogin = async () => {
    setError(''); setNotice(''); setSubmitting(true);
    try {
      // Try normal login first
      try {
        const data = await api('/auth/login', { method: 'POST', body: { email: 'demo@connectdesk.app', password: 'demo123' } });
        login(data.token, data.user); navigate('/'); return;
      } catch (err) {
        // If not verified or not exists, continue to register/verify flow
        if (err.status !== 403 && err.status !== 401) throw err;
      }
      // Register demo (or re-trigger OTP)
      const reg = await api('/auth/register', { method: 'POST', body: { name: 'Demo Student', email: 'demo@connectdesk.app', password: 'demo123' } });
      const email = reg.email || 'demo@connectdesk.app';
      const code = reg.devOtp;
      if (!code) {
        setPendingEmail(email);
        setMode('verify');
        setNotice('Demo account created. Please enter the OTP sent to your email.');
        return;
      }
      const verified = await api('/auth/verify-otp', { method: 'POST', body: { email, otp: code } });
      login(verified.token, verified.user);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="landing">
      <section className="landing-hero">
        <div className="landing-hero-inner">
          <p className="eyebrow">Student Networking</p>
          <h1 className="landing-title">Find Your Perfect<br /><span className="accent">Collaborator</span></h1>
          <p className="landing-sub">Search by skills, connect with students, and build something amazing together.</p>
          <div className="hero-cta-row">
            <a href="#auth" className="btn btn-primary">Enter Connection Desk</a>
            <a href="#features" className="btn btn-ghost">Explore features</a>
          </div>
        </div>
      </section>

      <section className="landing-stats">
        <div className="stat-card"><div className="stat-value">Connect</div><div className="stat-label">with peers</div></div>
        <div className="stat-card"><div className="stat-value">Collaborate</div><div className="stat-label">on projects</div></div>
        <div className="stat-card"><div className="stat-value">Create</div><div className="stat-label">something amazing</div></div>
      </section>

      <section id="features" className="landing-section">
        <p className="eyebrow center">Why Connection Desk</p>
        <h2 className="section-title">Everything you need to find your perfect collaborator</h2>
        <div className="features-grid">
          {features.map((f) => (
            <div key={f.title} className="card feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p className="muted">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-section">
        <p className="eyebrow center">How it works</p>
        <h2 className="section-title">Three simple steps to start connecting</h2>
        <div className="steps-grid">
          {steps.map((s) => (
            <div key={s.num} className="card step-card">
              <div className="step-num">{s.num}</div>
              <h3>{s.title}</h3>
              <p className="muted">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="auth" className="landing-auth">
        <div className="auth-card card auth-card-wide">
          <div className="auth-card-header">
            <p className="eyebrow">Enter Connection Desk</p>
            <h2>{mode === 'login' ? 'Welcome back! Sign in to continue.' : mode === 'register' ? 'Create your account to get started.' : 'Verify your email'}</h2>
            <p className="muted small">Connect. Collaborate. Create.</p>
          </div>

          {mode !== 'verify' && (
            <div className="auth-tabs">
              <button className={`tab ${mode === 'login' ? 'active' : ''}`} onClick={() => { setMode('login'); setError(''); setNotice(''); }}>Sign In</button>
              <button className={`tab ${mode === 'register' ? 'active' : ''}`} onClick={() => { setMode('register'); setError(''); setNotice(''); }}>Sign Up</button>
            </div>
          )}

          {error && <div className="alert alert-error">{error}</div>}
          {notice && <div className="alert alert-success">{notice}</div>}

          {mode === 'verify' ? (
            <form onSubmit={verifyOtp} className="form">
              <p className="muted small" style={{ marginTop: 4 }}>
                We sent a 6-digit OTP to <strong style={{ color: 'var(--text)' }}>{pendingEmail}</strong>. Enter it below to verify your account.
              </p>
        
              <label className="field">
                <span>OTP Code</span>
                <input value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="Enter 6-digit OTP" inputMode="numeric" maxLength={6} required />
              </label>
              <button className="btn btn-primary btn-full" disabled={submitting}>{submitting ? 'Verifying...' : 'Verify & Continue'}</button>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between', flexWrap: 'wrap' }}>
                <button type="button" className="link-btn" onClick={resendOtp} disabled={submitting}>Resend OTP</button>
                <button type="button" className="link-btn" onClick={() => { setMode('register'); setOtp(''); setDevOtp(''); }}>Back to Sign Up</button>
              </div>
            </form>
          ) : (
            <form onSubmit={submit} className="form">
              {mode === 'register' && (
                <label className="field">
                  <span>Full name</span>
                  <input name="name" value={form.name} onChange={onChange} placeholder="Your name" required minLength={2} />
                </label>
              )}
              <label className="field">
                <span>Email</span>
                <input name="email" type="email" value={form.email} onChange={onChange} placeholder="you@example.com" required />
              </label>
              <label className="field">
                <span>Password</span>
                <input name="password" type="password" value={form.password} onChange={onChange} placeholder="At least 6 characters" required minLength={6} />
              </label>

              <button className="btn btn-primary btn-full" disabled={submitting}>
                {submitting ? (mode === 'login' ? 'Signing in...' : 'Creating account...') : (mode === 'login' ? 'Sign In' : 'Sign Up')}
              </button>
            </form>
          )}

          {mode !== 'verify' && (
            <>
              <div className="auth-divider"><span>or</span></div>
              <button className="btn btn-ghost btn-full" onClick={demoLogin} disabled={submitting}>
                Skip email verification and explore instantly
              </button>
              {mode === 'register' && (
                <p className="muted small center" style={{ marginTop: 14 }}>
                  Already have an account? <button className="link-btn" onClick={() => setMode('login')}>Back to Sign In</button>
                </p>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
