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
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-surface via-surface-container-low to-surface p-6">
      <div className="animate-modal-panel w-full max-w-md rounded-lg border border-outline-variant bg-surface-container-lowest p-7 shadow-sm">
        {/* Header */}
        <div className="mb-7 flex flex-col items-center text-center">
          <img
            src="/colours-logo.png"
            alt="COLOURS Logo"
            className="mb-4 h-12 w-auto rounded-sm border border-outline-variant object-contain shadow-sm"
          />
          <h1 className="text-2xl font-bold tracking-tight text-on-surface">{STALL_NAME}</h1>
          <p className="mt-1 text-sm font-medium text-on-surface-variant">
            Internal Counter POS — Administrator Login
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-md border border-error/30 bg-error-container px-4 py-3 text-xs font-semibold text-on-error-container">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="username" className="mb-1.5 block text-sm font-semibold text-on-surface">
              Admin Username
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
              <input
                id="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin or admin@coloursstall.in"
                className="w-full rounded-md border border-outline-variant bg-surface-container-low py-2.5 pl-10 pr-3 text-sm font-medium text-on-surface placeholder:text-on-surface-variant/65 transition-colors duration-150 focus:border-primary focus:bg-surface-container-lowest focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-on-surface">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-md border border-outline-variant bg-surface-container-low py-2.5 pl-10 pr-10 text-sm font-medium text-on-surface placeholder:text-on-surface-variant/65 transition-colors duration-150 focus:border-primary focus:bg-surface-container-lowest focus:outline-none focus:ring-1 focus:ring-primary"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-sm p-1 text-on-surface-variant transition-colors duration-150 hover:text-on-surface"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-md bg-gradient-to-r from-primary to-primary-container py-2.5 text-sm font-semibold text-on-primary shadow-sm transition-all duration-150 ease-out hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
          >
            <span>{isSubmitting ? 'Signing in...' : 'Sign In to Counter'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 border-t border-outline-variant/70 pt-4 text-center">
          <p className="text-xs text-on-surface-variant">
            Authorized stall personnel only. No public registration.
          </p>
        </div>
      </div>
    </div>
  );
}
