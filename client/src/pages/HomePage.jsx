import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  User,
} from 'lucide-react';
import { ClapperboardIcon, GroupIcon, TheaterMasksIcon } from '../components/Icons';
import { getRoleHome, getRoleLabel, useAuth } from '../context/AuthContext';
import authStudioBg from '../assets/auth-studio-bg.jpg';

const ROLES = [
  {
    id: 'manager',
    label: 'Production Manager',
    hint: 'Create & manage call sheets',
    icon: ClapperboardIcon,
  },
  {
    id: 'cast',
    label: 'Cast',
    hint: 'View character call times',
    icon: TheaterMasksIcon,
  },
  {
    id: 'crew',
    label: 'Crew',
    hint: 'View department schedule',
    icon: GroupIcon,
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, signup, login, logout } = useAuth();

  const [mode, setMode] = useState('signup'); // 'login' | 'signup'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('manager');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setInfoMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setSubmitting(true);

    try {
      if (mode === 'signup') {
        if (!name.trim()) throw new Error('Please enter your full name.');
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        await signup({ name, email, password, role });
        setMode('login');
        setPassword('');
        setInfoMessage('Account created! Please log in to continue.');
      } else {
        const signedInUser = await login({ email, password });
        navigate(getRoleHome(signedInUser.role), { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative grid min-h-screen w-full grid-cols-1 lg:grid-cols-2">
      {/* LEFT PANEL: Dramatic Dark Monochrome Film Studio */}
      <aside className="relative hidden overflow-hidden bg-[#0d0e11] lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <img
          src={authStudioBg}
          alt="SetCall film studio set"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-bottom opacity-95"
        />
        {/* Subtle dark gradient so top-left text is always crisp */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0d0e11]/90 via-[#0d0e11]/35 to-transparent" />

        <div className="relative z-10 max-w-md">
          <Link
            to="/"
            className="inline-flex items-center gap-3 text-white transition-opacity hover:opacity-85"
          >
            <ClapperboardIcon className="h-7 w-7 text-white" />
            <span className="text-2xl font-bold tracking-tight">SetCall</span>
          </Link>

          <h2 className="mt-10 text-[40px] font-bold tracking-tight text-white xl:text-[46px] xl:leading-[1.08]">
            Manage Your
            <br />
            Film Production
            <br />
            in One Place.
          </h2>

          <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-300 xl:text-base">
            Plan shoots, manage cast &amp; crew, and create call sheets with
            SetCall.
          </p>

          <div className="mt-6 h-0.5 w-8 rounded-full bg-white/80" />
        </div>
      </aside>

      {/* RIGHT PANEL: Sign Up / Log In Form */}
      <main className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-10 sm:px-10 lg:px-14">
        {/* Mobile-only top logo */}
        <div className="mb-8 flex w-full max-w-md items-center justify-between lg:hidden">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-[#141414]"
          >
            <ClapperboardIcon className="h-6 w-6 text-[#141414]" />
            <span className="text-xl font-bold tracking-tight">SetCall</span>
          </Link>
        </div>

        <div className="w-full max-w-[440px]">
          {isAuthenticated ? (
            <div className="animate-card rounded-[24px] border border-slate-200/70 bg-white p-7 text-center shadow-[0_6px_28px_rgba(15,23,42,0.04)] sm:p-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f3f4f6] text-[#141414]">
                <ClapperboardIcon className="h-7 w-7" />
              </div>
              <h1 className="mt-4 text-2xl font-bold text-[#141414]">
                {user.name}
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                {user.email} ·{' '}
                <span className="font-semibold text-[#141414]">
                  {getRoleLabel(user.role)}
                </span>
              </p>

              <div className="mt-6 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => navigate(getRoleHome(user.role))}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#141414] px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-[#262626]"
                >
                  <span>Go to {getRoleLabel(user.role)}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#eaecf0] px-6 py-3.5 text-sm font-medium text-[#141414] transition-all hover:bg-[#dfe2e8]"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="animate-card">
              {/* Top Pill Tabs: Log In | Create Account */}
              <div className="mb-8 grid grid-cols-2 rounded-full bg-[#f1f3f5] p-1">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={`cursor-pointer rounded-full py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                    mode === 'login'
                      ? 'bg-[#141414] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#141414]'
                  }`}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className={`cursor-pointer rounded-full py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                    mode === 'signup'
                      ? 'bg-[#141414] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#141414]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {/* Heading */}
              <h1 className="text-[32px] font-bold tracking-tight text-[#141414] sm:text-[36px]">
                {mode === 'signup' ? 'Welcome to SetCall.' : 'Welcome Back'}
              </h1>
              <p className="mt-1.5 text-sm text-slate-500">
                {mode === 'signup'
                  ? 'Create your account and select your role to continue.'
                  : 'Log in to your SetCall account.'}
              </p>

              {infoMessage && (
                <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">
                  {infoMessage}
                </div>
              )}

              {error && (
                <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {mode === 'signup' && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#141414]">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full rounded-xl border border-slate-200/90 bg-white py-3 pr-4 pl-10 text-sm text-[#141414] outline-none transition-colors focus:border-[#141414]"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#141414]">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-200/90 bg-white py-3 pr-4 pl-10 text-sm text-[#141414] outline-none transition-colors focus:border-[#141414]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#141414]">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        mode === 'signup'
                          ? 'Create a password (min. 6 characters)'
                          : 'Enter your password'
                      }
                      className="w-full rounded-xl border border-slate-200/90 bg-white py-3 pr-11 pl-10 text-sm text-[#141414] outline-none transition-colors focus:border-[#141414]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                      className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-slate-400 hover:text-slate-700"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {mode === 'login' && (
                  <div className="flex items-center justify-between pt-0.5 text-xs">
                    <label className="flex cursor-pointer items-center gap-2 text-slate-600 select-none">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-slate-300 accent-[#141414]"
                      />
                      <span>Remember me</span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setInfoMessage(
                          'Contact your Production Manager or create a new account if you forgot your password.'
                        )
                      }
                      className="cursor-pointer font-medium text-slate-600 hover:text-[#141414]"
                    >
                      Forgot Password?
                    </button>
                  </div>
                )}

                {mode === 'signup' && (
                  <div className="pt-1">
                    <label className="mb-2 block text-xs font-semibold text-[#141414]">
                      Select Your Role
                    </label>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {ROLES.map((item) => {
                        const Icon = item.icon;
                        const selected = role === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setRole(item.id)}
                            className={`flex cursor-pointer flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                              selected
                                ? 'border-[#141414] bg-[#141414] text-white shadow-sm'
                                : 'border-slate-200/90 bg-white text-[#141414] hover:border-slate-300'
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                            <span className="mt-2.5 text-xs font-bold">
                              {item.label}
                            </span>
                            <span
                              className={`mt-0.5 text-[11px] leading-snug ${
                                selected ? 'text-slate-300' : 'text-slate-500'
                              }`}
                            >
                              {item.hint}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#141414] px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-[#262626] disabled:opacity-60 active:scale-[0.99]"
                >
                  <span>
                    {submitting
                      ? mode === 'signup'
                        ? 'Creating account...'
                        : 'Logging in...'
                      : mode === 'signup'
                      ? 'Create Account & Continue'
                      : 'Log In & Continue'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
