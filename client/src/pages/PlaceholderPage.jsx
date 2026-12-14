import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Navbar from '../components/Navbar';
import BackgroundWatermark from '../components/BackgroundWatermark';

export default function PlaceholderPage({ title, description, backTo = '/' }) {
  const location = useLocation();
  const castMember = location.state?.castMember;

  return (
    <div className="relative flex min-h-screen flex-col bg-[#f8f9fb]">
      <BackgroundWatermark />
      <Navbar rightLabel="SETCALL" rightLabelUppercase />

      <main className="relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-5 py-12 text-center">
        <div className="w-full rounded-[24px] border border-slate-200/70 bg-white p-8 shadow-[0_6px_28px_rgba(15,23,42,0.04)]">
          <h1 className="text-2xl font-bold tracking-tight text-[#141414]">
            {castMember ? `${castMember.name} (as ${castMember.character})` : title}
          </h1>
          <p className="mt-2 text-sm text-slate-500">{description}</p>
          <Link
            to={backTo}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#141414] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#262626]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Go Back</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
