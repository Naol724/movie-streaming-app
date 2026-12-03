import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, AlertCircle, User } from 'lucide-react';
import { useAuth } from './AuthContext.jsx';
import { useApp } from '../../context/AppContext.jsx';

export default function SignInPage() {
  const { login: serverLogin, register: serverRegister, loading: authLoading } = useAuth();
  const { account, signIn: localSignIn, updateAccount, toast, signedIn, markSignedIn } = useApp();

  const navigate  = useNavigate();
  const location  = useLocation();
  const from = location.state?.from?.pathname || '/';

  // Redirect in an effect — not during render
  useEffect(() => {
    if (signedIn) navigate(from, { replace: true });
  }, [signedIn, from, navigate]);

  const [mode,       setMode]       = useState('login');
  const [name,       setName]       = useState('');
  const [email,      setEmail]      = useState(account.email || '');
  const [password,   setPassword]   = useState('');
  const [showPw,     setShowPw]     = useState(false);
  const [error,      setError]      = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Show nothing while redirect is processing
  if (signedIn) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Basic client-side validation
    if (mode === 'register' && name.trim().length < 2) {
      return setError('Name must be at least 2 characters.');
    }
    if (!email.includes('@')) return setError('Enter a valid email address.');
    if (password.length < 8)  return setError('Password must be at least 8 characters.');

    setSubmitting(true);
    try {
      // Try real backend auth first
      if (mode === 'login') {
        const user = await serverLogin({ email, password });
        markSignedIn(user); // sync the app-wide UI state
      } else {
        const user = await serverRegister({ name, email, password });
        markSignedIn(user);
      }
      toast(`Welcome${mode === 'register' ? ' to VYORA' : ' back'}! 🎬`);
      navigate(from, { replace: true });
    } catch (serverErr) {
      const serverMessage = serverErr?.response?.data?.message;

      // If backend is down (network error) or no DB, fall back to local demo auth
      if (!serverErr.response || serverErr.response?.status >= 500) {
        const ok = localSignIn(email, password);
        if (ok) {
          toast(`Welcome back, ${account.name.split(' ')[0]} 👋`);
          navigate(from, { replace: true });
          return;
        }
        setError('Wrong email or password. Register a real account above, or use the demo credentials below.');
      } else {
        setError(serverMessage || 'Authentication failed. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const restoreDemo = () => {
    updateAccount({ name: 'Alex Rivera', email: 'alex.rivera@email.com', password: 'demo1234' });
    setEmail('alex.rivera@email.com');
    setPassword('demo1234');
    setError('');
    toast('Demo credentials restored');
  };

  return (
    <div style={{
      minHeight: '100vh', background: '#101014',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '1.5rem',
    }}>
      {/* Background glow */}
      <div style={{
        position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none',
      }}>
        <div style={{
          position: 'absolute', top: '33%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '600px', height: '400px',
          background: 'rgba(139,92,246,0.05)',
          borderRadius: '50%', filter: 'blur(60px)',
        }} />
      </div>

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '420px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', textDecoration: 'none' }}>
            <svg width="36" height="36" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 20 L24 44 L32 28 L40 44 L52 20" stroke="#8B5CF6" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="32" cy="32" r="3.5" fill="#8B5CF6" opacity="0.6"/>
            </svg>
            <span style={{ fontFamily: 'Lexend, sans-serif', fontWeight: 700, fontSize: '1.75rem', background: 'linear-gradient(to right,#8B5CF6,#A78BFA)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              VYORA
            </span>
          </Link>
          <p style={{ color: '#71717A', fontSize: '0.85rem', marginTop: '0.5rem' }}>
            Discover. Explore. Experience.
          </p>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: '2rem' }}>
          {/* Mode tabs */}
          <div style={{ display: 'flex', background: '#22222E', borderRadius: '0.5rem', padding: '3px', marginBottom: '1.5rem' }}>
            {['login', 'register'].map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); }}
                style={{
                  flex: 1, padding: '0.5rem', border: 'none',
                  background: mode === m ? '#8B5CF6' : 'transparent',
                  color: mode === m ? '#fff' : '#A1A1AA',
                  borderRadius: '0.375rem', cursor: 'pointer',
                  fontWeight: mode === m ? 600 : 400,
                  fontSize: '0.875rem', fontFamily: 'inherit',
                  transition: 'all 0.15s',
                }}
              >
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Name (register only) */}
            {mode === 'register' && (
              <div>
                <label htmlFor="name" className="label">Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={15} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#71717A' }} />
                  <input
                    id="name" type="text" value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input" style={{ paddingLeft: '2.5rem' }}
                    placeholder="Your name"
                    autoComplete="name"
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label htmlFor="email" className="label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#71717A' }} />
                <input
                  id="email" type="email" value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input" style={{ paddingLeft: '2.5rem' }}
                  placeholder="you@example.com"
                  autoComplete="username"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#71717A' }} />
                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input"
                  style={{ paddingLeft: '2.5rem', paddingRight: '2.75rem' }}
                  placeholder="••••••••"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button" onClick={() => setShowPw((s) => !s)}
                  style={{
                    position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: '#71717A',
                    display: 'flex', alignItems: 'center',
                  }}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div style={{
                display: 'flex', alignItems: 'flex-start', gap: '0.5rem',
                padding: '0.75rem', background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.3)', borderRadius: '0.5rem',
              }}>
                <AlertCircle size={15} color="#EF4444" style={{ flexShrink: 0, marginTop: '1px' }} />
                <p style={{ fontSize: '0.8rem', color: '#EF4444', margin: 0 }}>{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || authLoading}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '0.25rem' }}
            >
              {submitting ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
                  <span style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                  {mode === 'login' ? 'Signing in…' : 'Creating account…'}
                </span>
              ) : (
                mode === 'login' ? 'Sign In' : 'Create Account'
              )}
            </button>
          </form>

          {/* Demo hint */}
          <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #2A2A38' }}>
            <p style={{ fontSize: '0.75rem', color: '#71717A', textAlign: 'center', marginBottom: '0.75rem' }}>
              Demo login: <span style={{ color: '#A1A1AA' }}>alex.rivera@email.com</span> / <span style={{ color: '#A1A1AA' }}>demo1234</span>
            </p>
            <button
              onClick={restoreDemo}
              className="btn btn-ghost"
              style={{ width: '100%', fontSize: '0.75rem' }}
            >
              Use demo credentials
            </button>
          </div>
        </div>

        <p style={{ color: '#71717A', fontSize: '0.75rem', textAlign: 'center', marginTop: '1.5rem', lineHeight: 1.5 }}>
          VYORA is a demo platform. No real account is required.<br />
          Connect MongoDB to enable persistent accounts.
        </p>
      </div>
    </div>
  );
}
