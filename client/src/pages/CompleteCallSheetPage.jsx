import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Download,
  MapPin,
} from 'lucide-react';
import { pdf } from '@react-pdf/renderer';
import Navbar from '../components/Navbar';
import { ClapperboardIcon } from '../components/Icons';
import CallSheetPdf from '../components/CallSheetPdf';
import CountUp from '../components/CountUp';
import { CompleteCallSheetSkeleton } from '../components/Skeleton';

export default function CompleteCallSheetPage() {
  const { id } = useParams();
  const [sheet, setSheet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');
    const endpoint = id ? `/api/callsheets/${id}` : '/api/callsheets/latest';
    fetch(endpoint)
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || 'Could not load call sheet');
        }
        return res.json();
      })
      .then((data) => {
        if (!ignore) setSheet(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  const handleDownloadPdf = async () => {
    if (!sheet || downloading) return;
    setDownloading(true);
    try {
      const blob = await pdf(<CallSheetPdf sheets={[sheet]} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug = (sheet.productionTitle || 'SetCall')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      a.href = url;
      a.download = `${slug}-day-${sheet.shootDay || 1}-call-sheet.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <Navbar rightLabel="CALL SHEET" rightLabelUppercase />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 pb-14 pt-6 sm:px-8 lg:px-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/cast-crew"
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 transition-colors hover:text-[#141414]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-200/70 text-slate-700">
              <ArrowLeft className="h-3.5 w-3.5" />
            </span>
            <span>Back to Cast &amp; Crew</span>
          </Link>

          {sheet && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={downloading}
                onClick={handleDownloadPdf}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#141414] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#262626] disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{downloading ? 'Generating...' : 'Download PDF'}</span>
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <CompleteCallSheetSkeleton />
        ) : error || !sheet ? (
          <div className="rounded-[24px] border border-slate-200/70 bg-white p-10 text-center">
            <p className="text-sm font-semibold text-rose-600">
              {error || 'Call sheet not found'}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Shoot Day Header */}
            <section className="animate-card stagger-1 rounded-[24px] bg-gradient-to-r from-[#18191c] via-[#222428] to-[#32353b] p-6 text-white shadow-sm">
              <p className="text-xs font-medium text-slate-300">
                {sheet.productionTitle}
              </p>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl">
                Shoot Day <CountUp value={sheet.shootDay} /> of{' '}
                <CountUp value={sheet.totalDays} />
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>{sheet.date}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  <span>{sheet.location}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                  <Clock className="h-3.5 w-3.5 text-slate-300" />
                  <span>General Call: {sheet.generalCallTime}</span>
                </span>
              </div>
            </section>

            {/* Schedule & Scenes */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <section className="animate-card stagger-2 rounded-[22px] border border-slate-200/70 bg-white p-5 shadow-2xs">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-700" />
                  <h2 className="text-sm font-bold text-[#141414]">
                    Schedule (Time Order)
                  </h2>
                </div>
                <div className="relative mt-4 space-y-3.5 pl-5">
                  <div
                    className="absolute bottom-2 left-[5px] top-2 w-px bg-slate-200"
                    aria-hidden="true"
                  />
                  {(sheet.schedule || []).map((item, idx) => (
                    <div
                      key={item._id || idx}
                      className="relative flex items-baseline gap-3 text-xs"
                    >
                      <span
                        className="absolute -left-5 top-1.5 h-2.5 w-2.5 rounded-full bg-[#141414] ring-4 ring-white"
                        aria-hidden="true"
                      />
                      <span className="w-16 shrink-0 font-semibold text-[#141414] tabular-nums">
                        {item.time}
                      </span>
                      <div>
                        <span className="font-medium text-[#141414]">
                          {item.title}
                        </span>
                        {item.subtitle && (
                          <span className="ml-1.5 text-slate-500">
                            {item.subtitle}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="animate-card stagger-3 rounded-[22px] border border-slate-200/70 bg-white p-5 shadow-2xs">
                <div className="flex items-center gap-2">
                  <ClapperboardIcon className="h-4 w-4 text-slate-700" />
                  <h2 className="text-sm font-bold text-[#141414]">
                    Scenes (<CountUp value={sheet.scenes?.length ?? 0} />)
                  </h2>
                </div>
                <div className="mt-3 divide-y divide-slate-100">
                  {(sheet.scenes || []).map((scene, idx) => (
                    <div
                      key={scene._id || idx}
                      className="flex items-center justify-between gap-2 py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f3f4f6] text-xs font-bold text-[#141414]">
                          {scene.sceneNumber}
                        </span>
                        <div>
                          <p className="text-xs font-semibold text-[#141414]">
                            {scene.description}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Pages: {scene.pages || '1'} · Est.{' '}
                            {scene.estDuration || '1h'}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-[#141414] tabular-nums">
                        {scene.time}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Cast & Crew Call Times */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <section className="animate-card stagger-4 rounded-[22px] border border-slate-200/70 bg-white p-5 shadow-2xs">
                <h2 className="text-sm font-bold text-[#141414]">
                  Cast (<CountUp value={sheet.cast?.length ?? 0} />)
                </h2>
                <div className="mt-3 divide-y divide-slate-100">
                  {(sheet.cast || []).map((person) => (
                    <div
                      key={person._id}
                      className="flex items-center justify-between py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#141414]">
                          {person.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          as {person.role}
                        </p>
                      </div>
                      <span className="font-semibold text-[#141414] tabular-nums">
                        {person.callTime}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="animate-card stagger-5 rounded-[22px] border border-slate-200/70 bg-white p-5 shadow-2xs">
                <h2 className="text-sm font-bold text-[#141414]">
                  Crew (<CountUp value={sheet.crew?.length ?? 0} />)
                </h2>
                <div className="mt-3 divide-y divide-slate-100">
                  {(sheet.crew || []).map((person) => (
                    <div
                      key={person._id}
                      className="flex items-center justify-between py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#141414]">
                          {person.name}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {person.role} · {person.department}
                        </p>
                      </div>
                      <span className="font-semibold text-[#141414] tabular-nums">
                        {person.callTime}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
