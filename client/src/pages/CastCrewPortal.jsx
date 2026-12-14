import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import BackgroundWatermark from '../components/BackgroundWatermark';
import { GroupIcon, TheaterMasksIcon } from '../components/Icons';

export default function CastCrewPortal() {
  const navigate = useNavigate();

  return (
    <div className="relative flex min-h-screen flex-col bg-[#f8f9fb]">
      <BackgroundWatermark showFilmstrip />
      <Navbar rightLabel="CAST & CREW PORTAL" rightLabelUppercase />

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-5 py-12 sm:px-8 sm:py-16">
        {/* Hero */}
        <div className="mb-10 text-center sm:mb-12">
          <h1 className="text-[32px] font-bold tracking-tight text-[#141414] sm:text-[42px] sm:leading-tight">
            Welcome to the set.
          </h1>
          <p className="mt-2 text-lg font-normal text-slate-600 sm:text-[22px]">
            How are you involved?
          </p>
          <p className="mt-2 text-xs text-slate-500 sm:text-sm">
            Choose your role to view your call information.
          </p>
        </div>

        {/* Role Cards */}
        <div className="grid w-full max-w-3xl grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
          {/* Cast Card */}
          <div className="flex flex-col items-center rounded-[24px] border border-slate-200/70 bg-white p-6 text-center shadow-[0_6px_28px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-[0_10px_34px_rgba(15,23,42,0.07)] sm:p-8">
            <div className="flex w-full items-center gap-4 text-left md:flex-col md:items-center md:gap-3 md:text-center">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f3f4f6] text-[#141414] sm:h-14 sm:w-14">
                <TheaterMasksIcon className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight text-[#141414] sm:text-xl">
                  Cast
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  Actors and performers
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/cast')}
              className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#141414] px-6 py-3.5 text-sm font-medium text-white transition-all hover:bg-[#262626] active:scale-[0.99]"
            >
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Crew Card */}
          <div className="flex flex-col items-center rounded-[24px] border border-slate-200/70 bg-white p-6 text-center shadow-[0_6px_28px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-[0_10px_34px_rgba(15,23,42,0.07)] sm:p-8">
            <div className="flex w-full items-center gap-4 text-left md:flex-col md:items-center md:gap-3 md:text-center">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f3f4f6] text-[#141414] sm:h-14 sm:w-14">
                <GroupIcon className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
              <div>
                <h2 className="text-lg font-bold tracking-tight text-[#141414] sm:text-xl">
                  Crew
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                  Production and technical team
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/crew')}
              className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#eaecf0] px-6 py-3.5 text-sm font-medium text-[#141414] transition-all hover:bg-[#dfe2e8] active:scale-[0.99]"
            >
              <span>Continue</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 pb-8 pt-4 text-center">
        <div className="mx-auto flex max-w-md items-center justify-center gap-4 px-6">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs text-slate-500">No sign-in required.</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>
        <p className="mt-4 hidden text-[10px] font-medium tracking-[0.2em] text-slate-400 uppercase sm:block">
          SETCALL &middot; MADE FOR THE SET
        </p>
        <p className="mt-4 text-[10px] font-medium tracking-[0.2em] text-slate-400 uppercase sm:hidden">
          SETCALL
        </p>
      </footer>
    </div>
  );
}
