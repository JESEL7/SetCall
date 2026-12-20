import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, LogOut } from 'lucide-react';
import Navbar from '../components/Navbar';
import { ClapperboardIcon, GroupIcon, TheaterMasksIcon } from '../components/Icons';
import { getRoleHome, getRoleLabel, useAuth } from '../context/AuthContext';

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

  const [mode, setMode] = useState('signup'); // 'signup' | 'login'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('manager');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccessMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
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
        setSuccessMessage('Account created! Please log in to continue.');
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
    <div className="relative flex min-h-screen flex-col">
      <Navbar />

      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 py-10 sm:px-8 sm:py-14">
        {/* Heading */}
        <div className="mb-7 text-center">
          <h1 className="text-[30px] font-bold tracking-tight text-[#141414] sm:text-[40px] sm:leading-tight">
            Welcome to SetCall.
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            {isAuthenticated
              ? 'You are signed in and ready to go.'
              : mode === 'signup'
              ? 'Create your account and select your role to continue.'
              : 'Log in to access your production portal.'}
          </p>
        </div>

        {/* Already signed in state */}
        {isAuthenticated ? (
          <div className="animate-card w-full rounded-[24px] border border-slate-200/70 bg-white p-6 shadow-[0_6px_28px_rgba(15,23,42,0.04)] sm:p-8">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f3f4f6] text-[#141414]">
                <ClapperboardIcon className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-[#141414]">
                {user.name}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {user.email} · <span className="font-semibold text-[#141414]">{getRoleLabel(user.role)}</span>
              </p>

              <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => navigate(getRoleHome(user.role))}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#141414] px-6 py-3.5 text-sm font-medium text-white transition-all hover:bg-[#262626]"
                >
                  <span>Go to {getRoleLabel(user.role)}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#eaecf0] px-6 py-3.5 text-sm font-medium text-[#141414] transition-all hover:bg-[#dfe2e8]"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Sign Up / Log In Card */
          <div className="animate-card w-full rounded-[24px] border border-slate-200/70 bg-white p-6 shadow-[0_6px_28px_rgba(15,23,42,0.04)] sm:p-8">
            {/* Mode Switcher Tabs */}
            <div className="mb-6 grid grid-cols-2 rounded-full bg-[#f3f4f6] p-1">
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`cursor-pointer rounded-full py-2.5 text-xs font-semibold transition-all sm:text-sm ${
                  mode === 'signup'
                    ? 'bg-[#141414] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#141414]'
                }`}
              >
                Sign Up
              </button>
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
            </div>

            {successMessage && (
              <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">
                {successMessage}
              </div>
            )}

            {error && (
              <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Jesel George"
                    className="w-full rounded-xl border border-slate-200/90 bg-[#f8f9fb] px-4 py-3 text-sm text-[#141414] outline-none transition-colors focus:border-[#141414]"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200/90 bg-[#f8f9fb] px-4 py-3 text-sm text-[#141414] outline-none transition-colors focus:border-[#141414]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Password
                </label>
                <div className="relative">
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
                    className="w-full rounded-xl border border-slate-200/90 bg-[#f8f9fb] py-3 pr-11 pl-4 text-sm text-[#141414] outline-none transition-colors focus:border-[#141414]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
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

              {mode === 'signup' && (
                <div>
                  <label className="mb-2 block text-xs font-semibold text-slate-600">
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
                              : 'border-slate-200/90 bg-[#f8f9fb] text-[#141414] hover:border-slate-300'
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
                className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#141414] px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-[#262626] disabled:opacity-60 active:scale-[0.99]"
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
      </main>
    </div>
  );
}
