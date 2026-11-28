import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, Cloud } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { useRadar } from '../context/RadarContext';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    supabaseEnabled,
    loginOrSignup,
    signInWithSupabaseEmail,
    signUpWithSupabaseEmail,
    signInWithSupabaseOAuth,
  } = useRadar();

  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleOAuth = async (provider: 'google' | 'apple') => {
    setError('');
    setInfoMsg('');
    if (supabaseEnabled) {
      setSubmitting(true);
      const res = await signInWithSupabaseOAuth(provider);
      setSubmitting(false);
      if (res.error) setError(res.error);
      return;
    }

    // Local-only mode when Supabase env vars are not configured
    loginOrSignup({
      firstName: firstName.trim() || 'Guest',
      lastName: lastName.trim() || '',
      email: email.trim() || 'local-device@rinocular.app',
      provider,
      onboardingCompleted: true,
    });
    navigate('/app');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    if (!email.trim() || password.length < 8) {
      setError('Enter a valid email and a password with at least 8 characters.');
      return;
    }

    if (supabaseEnabled) {
      setSubmitting(true);
      if (mode === 'signup') {
        const res = await signUpWithSupabaseEmail(
          email.trim(),
          password,
          firstName.trim(),
          lastName.trim()
        );
        setSubmitting(false);
        if (res.error) {
          setError(res.error);
          return;
        }
        if (res.needsVerification) {
          setInfoMsg('Check your email inbox for a verification link to complete sign-up.');
          return;
        }
      } else {
        const res = await signInWithSupabaseEmail(email.trim(), password);
        setSubmitting(false);
        if (res.error) {
          setError(res.error);
          return;
        }
      }
      navigate('/app');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Local-only mode fallback
    loginOrSignup({
      firstName: firstName.trim() || email.split('@')[0],
      lastName: lastName.trim() || '',
      email: email.trim(),
      provider: 'email',
      onboardingCompleted: true,
    });
    navigate('/app');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen w-full bg-[#050507] text-white flex flex-col md:grid md:grid-cols-[1.05fr_1fr] p-3 sm:p-5 gap-4">
      {/* LEFT PANEL */}
      <div className="order-1 aurora-white-surface relative rounded-3xl overflow-hidden p-7 sm:p-10 lg:p-12 flex flex-col justify-between min-h-[260px] md:min-h-[calc(100vh-2.5rem)] border border-white/15">
        <div className="relative z-10 flex items-center justify-start">
          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label="Back to landing"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white border border-white/15 backdrop-blur-md hover:bg-black/80 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="relative z-10 my-auto flex items-center justify-center py-8">
          <div className="scale-125 sm:scale-150 drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
            <BrandLogo size="md" />
          </div>
        </div>

        <div className="relative z-10 h-4" aria-hidden="true" />
      </div>

      {/* RIGHT PANEL */}
      <div className="order-2 flex items-center justify-center px-3 py-6 sm:px-8 lg:px-12">
        <div className="w-full max-w-[430px] space-y-6">
          <div className="text-center space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              {mode === 'signup' ? 'Create New Profile' : 'Sign In'}
            </h2>
            <p className="text-xs sm:text-sm text-white/50">
              {mode === 'signup'
                ? 'Input your basic details to begin the journey.'
                : 'Access your Rinocular 8-trap workspace.'}
            </p>
          </div>

          {/* Honest Auth Mode Indicator */}
          <div className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] text-white/70">
            {supabaseEnabled ? (
              <>
                <Cloud className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Supabase Cloud Sync Active — encrypted account persistence</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-white/60 shrink-0" />
                <span>Local-First Mode — your financial data stays strictly on this device</span>
              </>
            )}
          </div>

          {/* Google OAuth + Local-Only Option */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleOAuth('google')}
              className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-xs sm:text-sm font-medium text-white hover:bg-white/[0.08] hover:border-white/30 transition-colors cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.25-.96 2.31-2.04 3.02l3.3 2.56c1.92-1.77 3.03-4.38 3.03-7.48 0-.72-.06-1.41-.19-2.08H12z" />
                <path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.42l-3.3-2.56c-.91.61-2.07.98-3.32.98-2.55 0-4.71-1.72-5.48-4.04H3.11v2.64A10 10 0 0 0 12 22z" />
                <path fill="#4A90E2" d="M6.52 13.96A6 6 0 0 1 6.2 12c0-.68.12-1.34.32-1.96V7.4H3.11A10 10 0 0 0 2 12c0 1.61.39 3.13 1.11 4.6l3.41-2.64z" />
                <path fill="#FBBC05" d="M12 6c1.47 0 2.79.5 3.83 1.5l2.87-2.87C16.95 2.99 14.7 2 12 2A10 10 0 0 0 3.11 7.4l3.41 2.64C7.29 7.72 9.45 6 12 6z" />
              </svg>
              Google
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                loginOrSignup({
                  firstName: firstName.trim() || 'Local',
                  lastName: lastName.trim() || 'User',
                  email: 'local-device@rinocular.app',
                  provider: 'email',
                  onboardingCompleted: true,
                });
                navigate('/app');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-xs sm:text-sm font-medium text-white hover:bg-white/[0.08] hover:border-white/30 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Lock className="w-4 h-4 text-white/75 shrink-0" />
              Local Mode
            </button>
          </div>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-white/10" />
            <span className="mx-3 shrink-0 text-[10px] uppercase tracking-[0.2em] text-white/35">Or</span>
            <div className="flex-grow border-t border-white/10" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-white/75 mb-1.5">First Name</label>
                  <input
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Your first name"
                    className="w-full rounded-xl border border-white/10 bg-[#121216] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-white/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-white/75 mb-1.5">Last Name</label>
                  <input
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Your last name"
                    className="w-full rounded-xl border border-white/10 bg-[#121216] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-white/40 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs text-white/75 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full rounded-xl border border-white/10 bg-[#121216] px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-white/40 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-white/75 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Secure your account"
                  className="w-full rounded-xl border border-white/10 bg-[#121216] px-3.5 py-2.5 pr-10 text-sm text-white placeholder:text-white/30 focus:border-white/40 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-white/40">Requires at least 8 symbols.</p>
            </div>

            {error && <p className="text-xs text-rose-400">{error}</p>}
            {infoMsg && <p className="text-xs text-emerald-400">{infoMsg}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-white px-4 py-3 text-sm font-semibold text-black hover:bg-white/90 transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Please wait...' : mode === 'signup' ? 'Create Account' : 'Log In'}
            </button>
          </form>

          <p className="text-center text-xs text-white/45">
            {mode === 'signup' ? 'Already have an account? ' : 'New to Rinocular? '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'signup' ? 'login' : 'signup');
                setError('');
                setInfoMsg('');
              }}
              className="font-semibold text-white hover:underline cursor-pointer"
            >
              {mode === 'signup' ? 'Log in' : 'Create profile'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};
