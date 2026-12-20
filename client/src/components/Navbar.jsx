import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { ClapperboardIcon } from './Icons';
import { getRoleHome, getRoleLabel, useAuth } from '../context/AuthContext';

export default function Navbar({ rightLabel, rightLabelUppercase = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/welcome');
  };

  return (
    <header className="relative z-20 w-full border-b border-slate-200/70 bg-white">
      <div className="flex h-16 w-full items-center justify-between px-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-3 text-[#141414] transition-opacity hover:opacity-80"
        >
          <ClapperboardIcon className="h-6 w-6 text-[#141414] sm:h-7 sm:w-7" />
          <span className="text-xl font-bold tracking-tight sm:text-[22px]">
            SetCall
          </span>
        </Link>

        {/* Desktop right area */}
        <div className="hidden items-center gap-4 sm:flex">
          {rightLabel && (
            <span
              className={
                rightLabelUppercase
                  ? 'text-[11px] font-semibold tracking-[0.12em] text-slate-400 uppercase'
                  : 'text-xs font-medium text-slate-500'
              }
            >
              {rightLabel}
            </span>
          )}

          {isAuthenticated && (
            <div className="flex items-center gap-2.5">
              <span className="rounded-full bg-[#f3f4f6] px-3 py-1 text-xs font-medium text-[#141414]">
                {user.name} · {getRoleLabel(user.role)}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>

        {/* Mobile hamburger button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 sm:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <nav className="animate-dropdown border-t border-slate-200/70 bg-white px-5 py-3 sm:hidden">
          <ul className="flex flex-col gap-2 text-sm font-medium text-slate-700">
            <li>
              <Link
                to="/"
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-2 hover:bg-slate-100"
              >
                Home
              </Link>
            </li>
            {isAuthenticated ? (
              <>
                <li>
                  <Link
                    to={getRoleHome(user.role)}
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 hover:bg-slate-100"
                  >
                    {getRoleLabel(user.role)}
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Log Out</span>
                  </button>
                </li>
              </>
            ) : (
              <li>
                <Link
                  to="/welcome"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 hover:bg-slate-100"
                >
                  Sign Up / Log In
                </Link>
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
