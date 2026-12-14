import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Search,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import BackgroundWatermark from '../components/BackgroundWatermark';
import { TheaterMasksIcon } from '../components/Icons';

export default function CastPortal() {
  const navigate = useNavigate();
  const [castMembers, setCastMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    fetch('/api/cast-crew?type=cast')
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load cast members');
        return res.json();
      })
      .then((data) => {
        if (!ignore && Array.isArray(data)) {
          setCastMembers(data);
          if (data.length > 0) setSelectedId(data[0]._id);
        }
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
  }, []);

  const filteredCast = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return castMembers;
    return castMembers.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q)
    );
  }, [castMembers, query]);

  const handleContinue = () => {
    const selected = castMembers.find((m) => m._id === selectedId);
    if (selected) {
      navigate(`/cast/${selected._id}`, { state: { castMember: selected } });
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#f8f9fb]">
      <BackgroundWatermark />
      <Navbar rightLabel="CAST PORTAL" rightLabelUppercase />

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 pb-12 pt-6 sm:px-8">
        {/* Back Link */}
        <div>
          <Link
            to="/cast-crew"
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 transition-colors hover:text-[#141414]"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-200/70 text-slate-700">
              <ArrowLeft className="h-3.5 w-3.5" />
            </span>
            <span>Back to Cast &amp; Crew</span>
          </Link>
        </div>

        {/* Header */}
        <div className="mt-6 flex flex-col items-center text-center sm:mt-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eef0f3] text-[#141414]">
            <TheaterMasksIcon className="h-7 w-7" />
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#141414] sm:text-3xl">
            Cast
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Access your call details, scenes and schedule.
          </p>
        </div>

        {/* Selection Card */}
        <div className="mx-auto mt-6 w-full max-w-[520px] rounded-[26px] border border-slate-200/70 bg-white p-5 shadow-[0_8px_32px_rgba(15,23,42,0.05)] sm:p-7">
          <div className="text-center">
            <h2 className="text-lg font-bold tracking-tight text-[#141414] sm:text-xl">
              Select your name
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Choose your assigned name to view your call information.
            </p>
          </div>

          {/* Search input */}
          <div className="relative mt-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cast member..."
              aria-label="Search cast member"
              className="w-full rounded-xl border border-transparent bg-[#f3f4f6] py-2.5 pl-10 pr-4 text-sm text-[#141414] placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Cast List */}
          <div
            role="radiogroup"
            aria-label="Cast members"
            className="cast-scroll mt-4 max-h-[296px] space-y-2.5 overflow-y-auto pr-1"
          >
            {loading ? (
              <p className="py-8 text-center text-xs text-slate-400">
                Loading cast members...
              </p>
            ) : error ? (
              <p className="py-8 text-center text-xs text-rose-500">
                {error}. Make sure the server and MongoDB are running.
              </p>
            ) : filteredCast.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                {query
                  ? `No cast members match "${query}".`
                  : 'No cast members found in database.'}
              </p>
            ) : (
              filteredCast.map((member) => {
                const isSelected = member._id === selectedId;
                return (
                  <button
                    key={member._id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedId(member._id)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-2xl px-3.5 py-2.5 text-left transition-all ${
                      isSelected
                        ? 'border-[1.5px] border-[#141414] bg-white shadow-xs'
                        : 'border border-slate-200/80 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f1f3f5] text-xs font-semibold text-[#141414]">
                        {member.initials}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#141414]">
                          {member.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          as {member.role}
                        </p>
                      </div>
                    </div>

                    {/* Radio circle */}
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isSelected ? 'border-[#141414]' : 'border-slate-300'
                      }`}
                    >
                      {isSelected && (
                        <span className="h-2.5 w-2.5 rounded-full bg-[#141414]" />
                      )}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          {/* Continue Button */}
          <button
            type="button"
            disabled={!selectedId}
            onClick={handleContinue}
            className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#141414] px-6 py-3.5 text-sm font-medium text-white transition-all hover:bg-[#262626] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>Continue</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          {/* Complete Call Sheet Link */}
          <div className="mt-4 text-center">
            <Link
              to="/call-sheet"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#141414] underline decoration-slate-400 underline-offset-4 transition-colors hover:text-slate-600"
            >
              <Calendar className="h-3.5 w-3.5 text-slate-600" />
              <span>View Complete Call Sheet</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-slate-500" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
