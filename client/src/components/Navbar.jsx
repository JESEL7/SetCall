import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { ClapperboardIcon } from './Icons';

export default function Navbar({ rightLabel, rightLabelUppercase = false }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative z-20 w-full border-b border-slate-200/70 bg-white/80 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#141414] transition-opacity hover:opacity-80"
        >
          <ClapperboardIcon className="h-5 w-5 text-[#141414]" />
          <span className="text-[17px] font-bold tracking-tight">SetCall</span>
        </Link>

        {/* Desktop right label */}
        {rightLabel && (
          <span
            className={`hidden sm:inline-block ${
              rightLabelUppercase
                ? 'text-[11px] font-semibold tracking-[0.12em] text-slate-400 uppercase'
                : 'text-xs font-medium text-slate-500'
            }`}
          >
            {rightLabel}
          </span>
        )}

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
            <li>
              <Link
                to="/manager"
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-2 hover:bg-slate-100"
              >
                Production Manager
              </Link>
            </li>
            <li>
              <Link
                to="/cast-crew"
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-2 hover:bg-slate-100"
              >
                Cast &amp; Crew Portal
              </Link>
            </li>
            <li>
              <Link
                to="/cast"
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-2 hover:bg-slate-100"
              >
                Cast Portal
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
