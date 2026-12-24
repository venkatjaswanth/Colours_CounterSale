import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { STALL_NAME } from '../config/constants';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      const result = await login(username, password);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      navigate('/', { replace: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface p-6">
      <section
        aria-label="Administrator Login"
        className="flex w-full max-w-md flex-col gap-6 rounded-lg border border-outline-variant bg-surface-container-lowest p-6"
      >
        {/* Brand Header */}
        <header className="flex flex-col items-center gap-2 text-center">
          <div className="inline-flex select-none items-center overflow-hidden rounded border-2 border-primary">
            <span className="bg-surface-container-lowest px-3 py-1 text-lg font-bold tracking-wider text-primary">
              COL
            </span>
            <span className="bg-primary px-3 py-1 text-lg font-bold tracking-wider text-on-primary">
              OURS
            </span>
          </div>
          <div className="flex flex-col gap-1 pt-1">
            <h1 className="text-2xl font-bold tracking-tight text-on-surface">{STALL_NAME}</h1>
            <p className="text-sm font-medium text-on-surface-variant">
              Internal Counter POS — Administrator Login
            </p>
          </div>
        </header>

        {error && (
          <div className="rounded-md border border-error/30 bg-error-container px-4 py-3 text-xs font-semibold text-on-error-container">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-on-surface">Admin Username</span>
            <div className="relative flex items-center">
              <User className="pointer-events-none absolute left-3 h-[18px] w-[18px] text-on-surface-variant" />
              <input
                id="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin@coloursstall.in"
                className="w-full rounded-md border border-outline-variant bg-surface-container-low py-2 pl-10 pr-3 text-sm font-medium text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:bg-surface-container-lowest focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
            </div>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-on-surface">Password</span>
            <div className="relative flex items-center">
              <Lock className="pointer-events-none absolute left-3 h-[18px] w-[18px] text-on-surface-variant" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-md border border-outline-variant bg-surface-container-low py-2 pl-10 pr-10 text-sm font-medium text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:bg-surface-container-lowest focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 rounded p-1 text-on-surface-variant hover:text-on-surface"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
              </button>
            </div>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 text-sm font-semibold text-on-primary transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60"
          >
            <span>{isSubmitting ? 'Signing in...' : 'Sign In to Counter'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <footer className="border-t border-outline-variant pt-3 text-center">
          <p className="text-xs font-medium text-on-surface-variant">
            Authorized stall personnel only. No public registration.
          </p>
        </footer>
      </section>
    </main>
  );
}
