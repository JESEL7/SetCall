import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Clock,
  MapPin,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { ClapperboardIcon } from '../components/Icons';
import CountUp from '../components/CountUp';
import { ScheduleSkeleton } from '../components/Skeleton';

export default function PersonalSchedulePage() {
  const { id } = useParams();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');
    fetch(`/api/cast-crew/${id}`)
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || 'Could not load your schedule');
        }
        return res.json();
      })
      .then((data) => {
        if (!ignore) setMember(data);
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

  const sheet = member?.callSheetId;
  const backPath = member?.type === 'crew' ? '/crew' : '/cast';

  return (
    <div className="relative flex min-h-screen flex-col">
      <Navbar
        rightLabel={member?.type === 'crew' ? 'CREW CALL' : 'CAST CALL'}
        rightLabelUppercase
      />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 pb-14 pt-6 sm:px-8 lg:px-10">
        <div className="mb-5 flex items-center justify-between">
          <Link
            to={backPath}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 transition-colors hover:text-[#141414]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-200/70 text-slate-700">
              <ArrowLeft className="h-3.5 w-3.5" />
            </span>
            <span>Back to {member?.type === 'crew' ? 'Crew' : 'Cast'}</span>
          </Link>

          {sheet?._id && (
            <Link
              to={`/call-sheet/${sheet._id}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#141414] underline decoration-slate-400 underline-offset-4 hover:text-slate-600"
            >
              <span>Complete Call Sheet</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {loading ? (
          <ScheduleSkeleton />
        ) : error || !member ? (
          <div className="rounded-[24px] border border-slate-200/70 bg-white p-10 text-center">
            <p className="text-sm font-semibold text-rose-600">
              {error || 'Member not found'}
            </p>
            <Link
              to="/cast-crew"
              className="mt-4 inline-block rounded-full bg-[#141414] px-5 py-2 text-xs font-medium text-white"
            >
              Back to Cast &amp; Crew
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Personal Call Banner */}
            <section className="animate-card stagger-1 rounded-[24px] bg-gradient-to-r from-[#18191c] via-[#222428] to-[#32353b] p-6 text-white shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-sm font-bold text-white">
                    {member.initials}
                  </span>
                  <div>
                    <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                      {member.name}
                    </h1>
                    <p className="text-xs text-slate-300">
                      {member.type === 'cast'
                        ? `as ${member.role}`
                        : `${member.role} · ${member.department}`}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold ${
                    member.status === 'On Set'
                      ? 'bg-sky-500/20 text-sky-200'
                      : member.status === 'Pending'
                        ? 'bg-amber-500/20 text-amber-200'
                        : 'bg-emerald-500/20 text-emerald-200'
                  }`}
                >
                  {member.status}
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 border-t border-white/10 pt-5 sm:grid-cols-2">
                <div className="rounded-2xl bg-white/[0.07] p-4">
                  <p className="text-[10.5px] font-semibold tracking-wider text-slate-300 uppercase">
                    Your Call Time
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-2xl font-bold tabular-nums">
                    <Clock className="h-5 w-5 text-slate-300" />
                    <span>{member.callTime}</span>
                  </p>
                </div>

                <div className="flex flex-col justify-center space-y-1.5 rounded-2xl bg-white/[0.04] p-4 text-xs text-slate-200">
                  <p className="font-semibold text-white">
                    {sheet?.productionTitle || 'Production'} (Day{' '}
                    <CountUp value={sheet?.shootDay || 1} /> of{' '}
                    <CountUp value={sheet?.totalDays || 1} />)
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-300">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>{sheet?.date || '—'}</span>
                  </p>
                  <p className="flex items-center gap-1.5 text-slate-300">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    <span>{sheet?.location || '—'}</span>
                  </p>
                  <p className="text-[11px] text-slate-400">
                    General Call: {sheet?.generalCallTime || '—'}
                  </p>
                </div>
              </div>
            </section>

            {/* Schedule & Scenes Side-by-Side */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Today's Schedule (Time Order) */}
              <section className="animate-card stagger-2 rounded-[22px] border border-slate-200/70 bg-white p-5 shadow-2xs sm:p-6">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-slate-700" />
                <h2 className="text-sm font-bold text-[#141414]">
                  Today&apos;s Schedule
                </h2>
              </div>

              {(sheet?.schedule || []).length === 0 ? (
                <p className="mt-4 text-xs text-slate-400">
                  No schedule items listed for this shoot day.
                </p>
              ) : (
                <div className="relative mt-5 space-y-4 pl-5">
                  <div
                    className="absolute bottom-2 left-[5px] top-2 w-px bg-slate-200"
                    aria-hidden="true"
                  />
                  {sheet.schedule.map((item, idx) => (
                    <div
                      key={item._id || idx}
                      className="relative flex items-baseline gap-4 text-[13px]"
                    >
                      <span
                        className="absolute -left-5 top-1.5 h-2.5 w-2.5 rounded-full bg-[#141414] ring-4 ring-white"
                        aria-hidden="true"
                      />
                      <span className="w-16 shrink-0 font-semibold text-[#141414] tabular-nums">
                        {item.time}
                      </span>
                      <div className="text-slate-700">
                        <span className="font-medium text-[#141414]">
                          {item.title}
                        </span>
                        {item.subtitle && (
                          <span className="ml-2 text-slate-500">
                            {item.subtitle}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

              {/* Scenes for Today (Time Order) */}
              <section className="animate-card stagger-3 rounded-[22px] border border-slate-200/70 bg-white p-5 shadow-2xs sm:p-6">
                <div className="flex items-center gap-2">
                  <ClapperboardIcon className="h-4 w-4 text-slate-700" />
                  <h2 className="text-sm font-bold text-[#141414]">
                    Scenes for Today (<CountUp value={sheet?.scenes?.length ?? 0} />)
                  </h2>
                </div>

                {(sheet?.scenes || []).length === 0 ? (
                  <p className="mt-4 text-xs text-slate-400">
                    No scenes scheduled for this shoot day.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-slate-100">
                    {sheet.scenes.map((scene, idx) => (
                      <div
                        key={scene._id || idx}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div className="flex items-center gap-3.5">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f3f4f6] text-xs font-bold text-[#141414]">
                            {scene.sceneNumber}
                          </span>
                          <div>
                            <p className="text-[13px] font-semibold text-[#141414]">
                              {scene.description}
                            </p>
                            <p className="text-[11.5px] text-slate-500">
                              Pages: {scene.pages || '1'} &nbsp;|&nbsp; Est.{' '}
                              {scene.estDuration || '1h'}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full bg-[#f3f4f6] px-3 py-1 text-xs font-semibold text-[#141414] tabular-nums">
                          {scene.time}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
