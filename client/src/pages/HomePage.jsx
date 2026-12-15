import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import { ClapperboardIcon, GroupIcon } from '../components/Icons';

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="relative flex min-h-screen flex-col">
      <Navbar rightLabel="Film production, simplified." />

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 py-12 sm:px-8 sm:py-16">
        {/* Hero */}
        <div className="mb-10 text-center sm:mb-12">
          <h1 className="text-[32px] font-bold tracking-tight text-[#141414] sm:text-[42px] sm:leading-tight">
            Welcome to SetCall.
          </h1>
          <p className="mt-2 text-lg font-normal text-slate-600 sm:text-[22px]">
            Where do you want to go?
          </p>
          <p className="mt-2 text-xs text-slate-500 sm:text-sm">
            Choose your role to continue. No account required.
          </p>
        </div>

        {/* Role Cards */}
        <div className="grid w-full max-w-4xl grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
          {/* Production Manager Card */}
          <div className="animate-card stagger-1 flex flex-col justify-between rounded-[24px] border border-slate-200/70 bg-white p-6 shadow-[0_6px_28px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_34px_rgba(15,23,42,0.08)] sm:p-7">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f3f4f6] text-[#141414] sm:h-14 sm:w-14">
                <ClapperboardIcon className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
              <div className="pt-0.5">
                <h2 className="text-lg font-bold tracking-tight text-[#141414] sm:text-[19px]">
                  Production Manager
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-[13.5px]">
                  Create and manage daily call sheets.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/manager')}
              className="mt-7 flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#141414] px-6 py-3.5 text-sm font-medium text-white transition-all hover:bg-[#262626] active:scale-[0.99]"
            >
              <span>Continue as Production Manager</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Cast & Crew Card */}
          <div className="animate-card stagger-2 flex flex-col justify-between rounded-[24px] border border-slate-200/70 bg-white p-6 shadow-[0_6px_28px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_34px_rgba(15,23,42,0.08)] sm:p-7">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f3f4f6] text-[#141414] sm:h-14 sm:w-14">
                <GroupIcon className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
              <div className="pt-0.5">
                <h2 className="text-lg font-bold tracking-tight text-[#141414] sm:text-[19px]">
                  Cast &amp; Crew
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 sm:text-[13.5px]">
                  View your shoot schedule and call times.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/cast-crew')}
              className="mt-7 flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#eaecf0] px-6 py-3.5 text-sm font-medium text-[#141414] transition-all hover:bg-[#dfe2e8] active:scale-[0.99]"
            >
              <span>Continue as Cast &amp; Crew</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 pb-8 pt-4 text-center">
        <p className="text-xs text-slate-500">
          No sign-up. No passwords. Just your production.
        </p>
        <div className="mx-auto my-3 h-px w-8 bg-slate-300/80" />
        <p className="text-[11px] font-medium text-slate-400">SetCall</p>
      </footer>
    </div>
  );
}
