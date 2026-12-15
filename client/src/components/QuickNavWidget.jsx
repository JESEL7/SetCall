import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Calendar,
  Compass,
  Home,
  LayoutDashboard,
  Moon,
  Sun,
  Users,
} from 'lucide-react';
import { GroupIcon, TheaterMasksIcon } from './Icons';

const SHORTCUT_PAGES = [
  { label: 'Home', to: '/', icon: Home },
  { label: 'Production Manager', to: '/manager', icon: LayoutDashboard },
  { label: 'Cast & Crew', to: '/cast-crew', icon: Users },
  { label: 'Cast Portal', to: '/cast', icon: TheaterMasksIcon },
  { label: 'Crew Portal', to: '/crew', icon: GroupIcon },
  { label: 'Complete Call Sheet', to: '/call-sheet', icon: Calendar },
];

export default function QuickNavWidget() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('setcall-theme') === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
      localStorage.setItem('setcall-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('setcall-theme', 'light');
    }
  }, [dark]);

  return (
    <div
      className="fixed bottom-5 left-5 z-40"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      {/* Expanded Menu on Hover / Click */}
      {open && (
        <div className="animate-dropdown mb-2.5 w-56 origin-bottom-left overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 p-1.5 shadow-2xl backdrop-blur-md">
          <p className="px-3 py-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            Quick Navigation
          </p>

          <nav className="space-y-0.5">
            {SHORTCUT_PAGES.map((page) => {
              const Icon = page.icon;
              const isActive = location.pathname === page.to;
              return (
                <Link
                  key={page.to}
                  to={page.to}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-[#141414] font-semibold text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{page.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Dark / Light Mode Toggle */}
          <div className="mt-1.5 border-t border-slate-200/70 pt-1.5">
            <button
              type="button"
              onClick={() => setDark((prev) => !prev)}
              className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
            >
              <span className="flex items-center gap-2.5">
                {dark ? (
                  <Sun className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-slate-500" />
                )}
                <span>{dark ? 'Light Mode' : 'Dark Mode'}</span>
              </span>
              <span
                className={`flex h-4 w-7 items-center rounded-full p-0.5 transition-colors ${
                  dark ? 'bg-amber-400/90' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`h-3 w-3 rounded-full bg-white shadow-xs transition-transform ${
                    dark ? 'translate-x-3' : 'translate-x-0'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Shortcut Trigger Pill */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200/80 bg-white/95 px-4 py-2.5 text-xs font-semibold text-[#141414] shadow-lg backdrop-blur-md transition-all hover:bg-slate-50 active:scale-[0.98]"
        aria-label="Quick navigation and theme"
      >
        <Compass className="h-4 w-4" />
        <span>Navigate</span>
      </button>
    </div>
  );
}
