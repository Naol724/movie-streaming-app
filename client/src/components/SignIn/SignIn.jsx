import { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';

export default function SignIn() {
  const { account, signIn, updateAccount, toast } = useApp();
  const [email,    setEmail]    = useState(account.email);
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]   = useState(false);
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    setLoading(true);
    // Small delay for UX (will be a real API call in Phase 5b)
    await new Promise((r) => setTimeout(r, 400));
    setLoading(false);

    const ok = signIn(email, password);
    if (!ok) {
      setError('Incorrect email or password. Try the demo credentials below.');
      return;
    }
    toast(`Welcome back, ${account.name.split(' ')[0]} 👋`);
  };

  const restoreDemo = () => {
    updateAccount({ name: 'Alex Rivera', email: 'alex.rivera@email.com', password: 'demo1234' });
    setEmail('alex.rivera@email.com');
    setPassword('demo1234');
    setError('');
    toast('Demo credentials restored');
  };

  return (
    <div className="min-h-screen bg-vyora-bg flex flex-col items-center justify-center p-4">
      {/* Background glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2
                        w-[600px] h-[400px] bg-vyora-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md space-y-8 animate-fade-up">
        {/* Logo */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 mb-4">
            <svg className="w-9 h-9" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 20 L24 44 L32 28 L40 44 L52 20"
                stroke="#8B5CF6" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="32" cy="32" r="3.5" fill="#8B5CF6" opacity="0.6"/>
            </svg>
            <span className="font-display font-bold text-3xl text-gradient-accent tracking-wide">
              VYORA
            </span>
          </div>
          <p className="text-vyora-muted text-sm">
            Discover. Explore. Experience.
          </p>
        </div>

        {/* Card */}
        <div className="card p-8 space-y-6">
          <h1 className="font-display font-semibold text-xl text-vyora-text">Sign in to your account</h1>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="email" className="label">Email address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-vyora-subtle" />
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input pl-10"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label htmlFor="password" className="label">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-vyora-subtle" />
                <input
                  id="password"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input pl-10 pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-vyora-subtle hover:text-vyora-muted transition-colors"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 p-3 bg-vyora-error/10 border border-vyora-error/30 rounded-lg">
                <AlertCircle size={15} className="text-vyora-error mt-0.5 shrink-0" />
                <p className="text-sm text-vyora-error">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full btn-lg"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in…
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          {/* Demo hint */}
          <div className="pt-2 border-t border-vyora-border space-y-3">
            <p className="text-vyora-subtle text-xs text-center">
              Demo credentials: <span className="text-vyora-muted">{account.email}</span>
              {' / '}
              <span className="text-vyora-muted">demo1234</span>
            </p>
            <button
              type="button"
              onClick={restoreDemo}
              className="btn-ghost w-full text-xs"
            >
              Reset demo credentials
            </button>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-vyora-subtle text-xs text-center leading-relaxed px-4">
          VYORA is a demo platform. No real account is required.{' '}
          Real authentication will be enabled in Phase 5.
        </p>
      </div>
    </div>
  );
}
