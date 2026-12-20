import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  Clapperboard,
  Clock,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { GroupIcon, TheaterMasksIcon } from '../components/Icons';
import { MemberListSkeleton } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';

export default function MemberPortal({ type = 'cast' }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isCast = type === 'cast';

  const [managers, setManagers] = useState([]);
  const [selectedManagerId, setSelectedManagerId] = useState('');
  const [managerMenuOpen, setManagerMenuOpen] = useState(false);
  const [managersLoading, setManagersLoading] = useState(true);

  const [allSheets, setAllSheets] = useState([]);
  const [selectedTitle, setSelectedTitle] = useState('');
  const [selectedSheetId, setSelectedSheetId] = useState('');
  const [movieMenuOpen, setMovieMenuOpen] = useState(false);
  const [dayMenuOpen, setDayMenuOpen] = useState(false);
  const managerMenuRef = useRef(null);
  const movieMenuRef = useRef(null);
  const dayMenuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (managerMenuRef.current && !managerMenuRef.current.contains(e.target)) {
        setManagerMenuOpen(false);
      }
      if (movieMenuRef.current && !movieMenuRef.current.contains(e.target)) {
        setMovieMenuOpen(false);
      }
      if (dayMenuRef.current && !dayMenuRef.current.contains(e.target)) {
        setDayMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);
  const [sheetsLoading, setSheetsLoading] = useState(false);

  const [members, setMembers] = useState([]);
  const [membersLoading, setMembersLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [query, setQuery] = useState('');

  // Load available Production Managers
  useEffect(() => {
    let ignore = false;
    setManagersLoading(true);
    fetch('/api/auth/managers')
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load production managers');
        return res.json();
      })
      .then((list) => {
        if (ignore || !Array.isArray(list)) return;
        setManagers(list);
        if (list.length > 0) {
          setSelectedManagerId(list[0].id);
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setManagersLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Load available productions & call sheets ONLY for the selected Production Manager
  useEffect(() => {
    if (!selectedManagerId) {
      setAllSheets([]);
      setSelectedTitle('');
      setSelectedSheetId('');
      return;
    }
    let ignore = false;
    setSheetsLoading(true);
    setSelectedTitle('');
    setSelectedSheetId('');
    fetch(`/api/callsheets?managerId=${encodeURIComponent(selectedManagerId)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load productions');
        return res.json();
      })
      .then((list) => {
        if (ignore || !Array.isArray(list)) return;
        setAllSheets(list);
        if (list.length > 0) {
          setSelectedTitle(list[0].productionTitle);
          setSelectedSheetId(list[0]._id);
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setSheetsLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [selectedManagerId]);

  const productions = useMemo(() => {
    const map = new Map();
    for (const s of allSheets) {
      const title = s.productionTitle || 'Untitled Production';
      if (!map.has(title)) map.set(title, []);
      map.get(title).push(s);
    }
    return Array.from(map.entries()).map(([title, sheets]) => ({
      title,
      sheets: [...sheets].sort((a, b) => (a.shootDay || 1) - (b.shootDay || 1)),
    }));
  }, [allSheets]);

  const activeDays = useMemo(() => {
    const found = productions.find((p) => p.title === selectedTitle);
    return found ? found.sheets : [];
  }, [productions, selectedTitle]);

  // Load cast or crew ONLY for the selected callSheetId
  useEffect(() => {
    if (!selectedSheetId) {
      setMembers([]);
      setSelectedId('');
      return;
    }
    let ignore = false;
    setMembersLoading(true);
    setError('');
    setSelectedId('');
    fetch(
      `/api/cast-crew?type=${type}&callSheetId=${selectedSheetId}&managerId=${encodeURIComponent(
        selectedManagerId
      )}`
    )
      .then(async (res) => {
        if (!res.ok) throw new Error(`Failed to load ${type} members`);
        return res.json();
      })
      .then((data) => {
        if (!ignore && Array.isArray(data)) {
          setMembers(data);
          if (data.length > 0) setSelectedId(data[0]._id);
        }
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setMembersLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [type, selectedSheetId]);

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        (m.department || '').toLowerCase().includes(q)
    );
  }, [members, query]);

  const handleProductionChange = (newTitle) => {
    setSelectedTitle(newTitle);
    const found = productions.find((p) => p.title === newTitle);
    if (found && found.sheets.length > 0) {
      setSelectedSheetId(found.sheets[found.sheets.length - 1]._id);
    } else {
      setSelectedSheetId('');
    }
  };

  const handleContinue = () => {
    if (selectedId) {
      navigate(`/schedule/${selectedId}`);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <Navbar
        rightLabel={isCast ? 'CAST PORTAL' : 'CREW PORTAL'}
        rightLabelUppercase
      />

      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 pb-12 pt-6 sm:px-8 lg:px-10">
        {/* Horizontal 2-Column Portal Card */}
        <div className="animate-card stagger-1 mx-auto w-full max-w-6xl rounded-[26px] border border-slate-200/70 bg-white p-6 shadow-[0_8px_32px_rgba(15,23,42,0.05)] sm:p-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            {/* LEFT COLUMN: Portal Info + Movie & Shoot Day */}
            <div className="flex flex-col justify-between space-y-6 md:col-span-5">
              <div>
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#eef0f3] text-[#141414]">
                    {isCast ? (
                      <TheaterMasksIcon className="h-6 w-6" />
                    ) : (
                      <GroupIcon className="h-6 w-6" />
                    )}
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#141414]">
                      {isCast ? 'Cast' : 'Crew'}
                    </h1>
                    <p className="text-xs text-slate-500">
                      Access your call details, scenes &amp; schedule.
                    </p>
                  </div>
                </div>

                {/* Production Manager, Movie & Shoot Day */}
                <div className="mt-6 space-y-3.5">
                  <div ref={managerMenuRef} className="relative">
                    <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 uppercase">
                      <GroupIcon className="h-3 w-3" />
                      <span>Production Manager</span>
                    </label>
                    <button
                      type="button"
                      disabled={managersLoading || managers.length === 0}
                      onClick={() => {
                        setMovieMenuOpen(false);
                        setDayMenuOpen(false);
                        setManagerMenuOpen((prev) => !prev);
                      }}
                      aria-label="Select production manager"
                      className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-[#f8f9fb] px-3.5 py-2.5 text-left text-xs font-semibold text-[#141414] transition-colors hover:bg-white focus:border-[#141414] focus:outline-none disabled:opacity-50"
                    >
                      <span className="truncate">
                        {managersLoading
                          ? 'Loading managers...'
                          : managers.find((m) => m.id === selectedManagerId)?.name ||
                            'No production managers found'}
                      </span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 ${
                          managerMenuOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {managerMenuOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-20"
                          onClick={() => setManagerMenuOpen(false)}
                        />
                        <div className="animate-dropdown absolute left-0 top-full z-30 mt-1.5 w-full origin-top overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xl">
                          <div className="max-h-52 space-y-0.5 overflow-y-auto">
                            {managers.map((m) => {
                              const active = m.id === selectedManagerId;
                              return (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => {
                                    setManagerMenuOpen(false);
                                    setSelectedManagerId(m.id);
                                  }}
                                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                                    active
                                      ? 'bg-[#141414] font-semibold text-white'
                                      : 'text-slate-700 hover:bg-slate-100'
                                  }`}
                                >
                                  <span className="truncate">{m.name}</span>
                                  {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <div ref={movieMenuRef} className="relative">
                    <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 uppercase">
                      <Clapperboard className="h-3 w-3" />
                      <span>Movie / Production</span>
                    </label>
                    <button
                      type="button"
                      disabled={sheetsLoading || productions.length === 0}
                      onClick={() => {
                        setDayMenuOpen(false);
                        setMovieMenuOpen((prev) => !prev);
                      }}
                      aria-label="Select movie"
                      className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-[#f8f9fb] px-3.5 py-2.5 text-left text-xs font-semibold text-[#141414] transition-colors hover:bg-white focus:border-[#141414] focus:outline-none disabled:opacity-50"
                    >
                      <span className="truncate">
                        {selectedTitle || 'No productions found'}
                      </span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 ${
                          movieMenuOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {movieMenuOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-20"
                          onClick={() => setMovieMenuOpen(false)}
                        />
                        <div className="animate-dropdown absolute left-0 top-full z-30 mt-1.5 w-full origin-top overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xl">
                          <div className="max-h-52 space-y-0.5 overflow-y-auto">
                            {productions.map((p) => {
                              const active = p.title === selectedTitle;
                              return (
                                <button
                                  key={p.title}
                                  type="button"
                                  onClick={() => {
                                    setMovieMenuOpen(false);
                                    handleProductionChange(p.title);
                                  }}
                                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                                    active
                                      ? 'bg-[#f3f4f6] font-semibold text-[#141414]'
                                      : 'text-slate-700 hover:bg-slate-50'
                                  }`}
                                >
                                  <span className="truncate">{p.title}</span>
                                  {active && (
                                    <Check className="h-3.5 w-3.5 shrink-0 text-[#141414]" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <div ref={dayMenuRef} className="relative">
                    <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 uppercase">
                      <Calendar className="h-3 w-3" />
                      <span>Shoot Day</span>
                    </label>
                    <button
                      type="button"
                      disabled={sheetsLoading || activeDays.length === 0}
                      onClick={() => {
                        setMovieMenuOpen(false);
                        setDayMenuOpen((prev) => !prev);
                      }}
                      aria-label="Select shoot day"
                      className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-[#f8f9fb] px-3.5 py-2.5 text-left text-xs font-semibold text-[#141414] transition-colors hover:bg-white focus:border-[#141414] focus:outline-none disabled:opacity-50"
                    >
                      <span className="truncate">
                        {(() => {
                          const current = activeDays.find(
                            (d) => d._id === selectedSheetId
                          );
                          return current
                            ? `Day ${current.shootDay} · ${current.date}`
                            : 'Select day';
                        })()}
                      </span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 ${
                          dayMenuOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {dayMenuOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-20"
                          onClick={() => setDayMenuOpen(false)}
                        />
                        <div className="animate-dropdown absolute left-0 top-full z-30 mt-1.5 w-full origin-top overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xl">
                          <div className="max-h-52 space-y-0.5 overflow-y-auto">
                            {activeDays.map((d) => {
                              const active = d._id === selectedSheetId;
                              return (
                                <button
                                  key={d._id}
                                  type="button"
                                  onClick={() => {
                                    setDayMenuOpen(false);
                                    setSelectedSheetId(d._id);
                                  }}
                                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                                    active
                                      ? 'bg-[#f3f4f6] font-semibold text-[#141414]'
                                      : 'text-slate-700 hover:bg-slate-50'
                                  }`}
                                >
                                  <div className="truncate">
                                    <span className="font-medium text-[#141414]">
                                      Day {d.shootDay}
                                    </span>
                                    <span className="ml-1.5 text-[11px] text-slate-400">
                                      {d.date}
                                    </span>
                                  </div>
                                  {active && (
                                    <Check className="h-3.5 w-3.5 shrink-0 text-[#141414]" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {selectedSheetId && (
                <div className="border-t border-slate-100 pt-4">
                  <Link
                    to={`/call-sheet/${selectedSheetId}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#141414] underline decoration-slate-400 underline-offset-4 transition-colors hover:text-slate-600"
                  >
                    <Calendar className="h-3.5 w-3.5 text-slate-600" />
                    <span>View Complete Call Sheet</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-500" />
                  </Link>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: Logged-in Member Assignment & Schedule */}
            <div className="flex flex-col justify-between md:col-span-7 md:border-l md:border-slate-100 md:pl-8">
              <div>
                <h2 className="text-lg font-bold tracking-tight text-[#141414]">
                  Your Assignment
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Signed in as <span className="font-semibold text-[#141414]">{user?.name}</span> · Showing films assigned to you.
                </p>

                <div className="mt-5 space-y-3">
                  {managersLoading || sheetsLoading || membersLoading ? (
                    <MemberListSkeleton />
                  ) : error ? (
                    <p className="py-8 text-center text-xs text-rose-500">
                      {error}
                    </p>
                  ) : managers.length === 0 || allSheets.length === 0 || members.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-[#f8f9fb] px-5 py-10 text-center">
                      <p className="text-sm font-semibold text-[#141414]">
                        No shoots assigned to you yet
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Ask your Production Manager to add you to a call sheet.
                      </p>
                    </div>
                  ) : (
                    members.map((member) => {
                      const isSelected = member._id === selectedId;
                      return (
                        <button
                          key={member._id}
                          type="button"
                          onClick={() => setSelectedId(member._id)}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-2xl px-4 py-3.5 text-left transition-all ${
                            isSelected
                              ? 'border-[1.5px] border-[#141414] bg-white shadow-xs'
                              : 'border border-slate-200/80 bg-white hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-3.5">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f1f3f5] text-xs font-semibold text-[#141414]">
                              {member.initials}
                            </span>
                            <div>
                              <p className="text-sm font-semibold text-[#141414]">
                                {member.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {isCast
                                  ? `as ${member.role}`
                                  : `${member.role} · ${member.department}`}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 rounded-full bg-[#f3f4f6] px-3 py-1 text-xs font-semibold text-[#141414]">
                            <Clock className="h-3.5 w-3.5 text-slate-500" />
                            <span>{member.callTime}</span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Continue Button */}
              <button
                type="button"
                disabled={!selectedId}
                onClick={handleContinue}
                className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#141414] px-6 py-3.5 text-sm font-medium text-white transition-all hover:bg-[#262626] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>View My Call Sheet &amp; Schedule</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
