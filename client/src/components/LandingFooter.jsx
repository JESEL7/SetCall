import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ClapperboardIcon } from './Icons';

function GitHubIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

const PRODUCT_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'For Your Team', href: '#for-your-team' },
];

const RESOURCE_ITEMS = ['Documentation', 'FAQs', 'Support'];

export default function LandingFooter() {
  const navigate = useNavigate();

  const handleSmoothScroll = (e, href) => {
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <footer className="relative z-10 w-full border-t border-slate-200/80 bg-white">
      <div className="mx-auto w-full max-w-[1600px] px-6 pt-12 pb-10 sm:px-10 lg:px-16">
        <div className="pb-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 01: SetCall Branding */}
          <div className="lg:col-span-4 lg:pr-6">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 text-[#141414] transition-opacity hover:opacity-80"
            >
              <ClapperboardIcon className="h-6 w-6 text-[#141414]" />
              <span className="text-xl font-bold tracking-tight">SetCall</span>
            </Link>

            <p className="mt-4 max-w-xs text-[13.5px] leading-relaxed text-slate-500">
              A complete production management platform to plan, manage, and
              run your film shoots with ease.
            </p>

            {/* Official GitHub repository link */}
            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://github.com/JESEL7/SetCall"
                target="_blank"
                rel="noreferrer"
                aria-label="SetCall GitHub Repository"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#141414] transition-opacity hover:opacity-70"
              >
                <GitHubIcon className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Column 02: Product */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold text-[#141414]">Product</h3>
            <ul className="mt-4 space-y-3 text-[13.5px] text-slate-500">
              {PRODUCT_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => handleSmoothScroll(e, item.href)}
                    className="transition-colors hover:text-[#141414]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 03: Resources */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold text-[#141414]">Resources</h3>
            <ul className="mt-4 space-y-3 text-[13.5px] text-slate-500">
              {RESOURCE_ITEMS.map((label) => (
                <li key={label}>
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 04: Final CTA */}
          <div className="lg:col-span-4 lg:border-l lg:border-slate-200/80 lg:pl-10">
            <div className="flex items-center gap-2.5">
              <ClapperboardIcon className="h-5 w-5 text-[#141414]" />
              <h3 className="text-[18px] font-bold tracking-tight text-[#141414]">
                Ready to roll?
              </h3>
            </div>

            <p className="mt-2.5 max-w-xs text-[13.5px] leading-relaxed text-slate-500">
              Get started with SetCall and streamline your next production.
            </p>

            <button
              type="button"
              onClick={() => navigate('/welcome')}
              className="mt-5 inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#141414] px-7 py-3 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(20,20,20,0.14)] transition-all hover:bg-[#262626] active:scale-[0.98]"
            >
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

        {/* Bottom Copyright Bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© 2026 SetCall. All rights reserved.</p>

          <div className="flex items-center gap-4">
            <span>Privacy Policy</span>
            <span className="text-slate-300">|</span>
            <span>Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
