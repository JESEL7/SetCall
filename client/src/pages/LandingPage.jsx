import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { ClapperboardIcon } from '../components/Icons';
import LandingFeaturesSection from '../components/LandingFeaturesSection';
import LandingHowItWorksSection from '../components/LandingHowItWorksSection';
import LandingTeamSection from '../components/LandingTeamSection';
import LandingCtaSection from '../components/LandingCtaSection';
import LandingFooter from '../components/LandingFooter';
import heroEquipmentImg from '../assets/hero-equipment.jpg';

export default function LandingPage() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      {/* Sticky Minimal Navigation Bar */}
      <header className="sticky top-0 z-30 w-full border-b border-slate-200/70 bg-white">
        <div className="mx-auto flex h-20 w-full max-w-[1600px] items-center justify-between px-6 sm:px-10 lg:px-16">
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="flex items-center gap-2.5 text-[#141414] transition-opacity hover:opacity-80"
            >
              <ClapperboardIcon className="h-6 w-6 text-[#141414] sm:h-7 sm:w-7" />
              <span className="text-xl font-bold tracking-tight sm:text-[22px]">
                SetCall
              </span>
            </Link>

            <span className="hidden h-5 w-px bg-slate-300 sm:inline-block" />

            <nav className="hidden items-center gap-7 text-sm font-medium text-[#141414] sm:flex">
              <a
                href="#features"
                className="transition-opacity hover:opacity-65"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="transition-opacity hover:opacity-65"
              >
                How it works
              </a>
              <a
                href="#for-your-team"
                className="transition-opacity hover:opacity-65"
              >
                For your team
              </a>
            </nav>
          </div>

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

        {menuOpen && (
          <nav className="animate-dropdown border-y border-slate-200/70 bg-white/95 px-5 py-3 backdrop-blur-md sm:hidden">
            <ul className="flex flex-col gap-2 text-sm font-medium text-slate-700">
              <li>
                <a
                  href="#features"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 hover:bg-slate-100"
                >
                  Features
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 hover:bg-slate-100"
                >
                  How it works
                </a>
              </li>
              <li>
                <a
                  href="#for-your-team"
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-3 py-2 hover:bg-slate-100"
                >
                  For your team
                </a>
              </li>
            </ul>
          </nav>
        )}
      </header>

      {/* Hero Section */}
      <main className="relative z-10 flex-1">
        <section className="mx-auto flex min-h-[calc(100vh-7rem)] w-full max-w-[1600px] items-center px-6 py-6 sm:px-10 sm:py-8 lg:px-16">
          <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
            <div className="animate-card lg:col-span-6">
              {/* Eyebrow */}
              <div className="flex items-center gap-3.5">
                <span className="h-px w-8 bg-[#141414]/60 sm:w-10" />
                <span className="text-[11px] font-semibold tracking-[0.18em] text-[#141414] uppercase sm:text-xs">
                  FILM PRODUCTION, SIMPLIFIED
                </span>
                <span className="h-px w-8 bg-[#141414]/60 sm:w-10" />
              </div>

              <h1 className="mt-6 text-[36px] font-bold tracking-tight text-[#141414] sm:text-[56px] xl:text-[64px] sm:leading-[1.06]">
                Create, manage, and
                <br />
                share call sheets
                <br />
                with SetCall.
              </h1>

              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-slate-600 sm:text-[18px]">
                A complete production management platform to plan your shoots,
                organize your cast and crew, and keep your film production in
                sync.
              </p>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => navigate('/welcome')}
                  className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#141414] px-9 py-4 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(20,20,20,0.16)] transition-all hover:bg-[#262626] active:scale-[0.98] sm:text-base"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="animate-card stagger-1 flex items-center justify-center lg:col-span-6 lg:justify-end">
              <img
                src={heroEquipmentImg}
                alt="SetCall director chair, film reel, clapperboard, and studio light"
                className="w-full max-w-[720px] select-none object-contain mix-blend-multiply dark:rounded-3xl dark:mix-blend-normal"
              />
            </div>
          </div>
        </section>

        {/* Section 02: Features */}
        <LandingFeaturesSection />

        {/* Section 03: How It Works */}
        <LandingHowItWorksSection />

        {/* Section 04: Built for Everyone on Set */}
        <LandingTeamSection />

        {/* Section 05: Final Call to Action */}
        <LandingCtaSection />
      </main>

      {/* Section 06: Footer */}
      <LandingFooter />
    </div>
  );
}
