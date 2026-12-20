import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Check,
  ChevronDown,
  Download,
  Home,
  MapPin,
  Menu,
  Pencil,
  Plus,
  Search,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  ClapperboardIcon,
  GroupIcon,
  TheaterMasksIcon,
} from '../components/Icons';
import { pdf } from '@react-pdf/renderer';
import CreateCallSheetModal from '../components/CreateCallSheetModal';
import EditCallSheetModal from '../components/EditCallSheetModal';
import CallSheetPdf from '../components/CallSheetPdf';
import AiAssistantDrawer from '../components/AiAssistantDrawer';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import CountUp from '../components/CountUp';
import { DashboardSkeleton } from '../components/Skeleton';
import { useAuth } from '../context/AuthContext';

const AVATAR_PALETTE = [
  'bg-amber-100 text-amber-900',
  'bg-rose-100 text-rose-900',
  'bg-sky-100 text-sky-900',
  'bg-emerald-100 text-emerald-900',
  'bg-indigo-100 text-indigo-900',
  'bg-violet-100 text-violet-900',
];

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: Home, to: '/manager' },
  { id: 'cast-crew', label: 'Cast & Crew', icon: GroupIcon, to: '/cast-crew' },
];

export default function ProductionManagerDashboard() {
  const [data, setData] = useState(null);
  const [allSheets, setAllSheets] = useState([]);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [daySwitcherOpen, setDaySwitcherOpen] = useState(false);
  const [pdfMenuOpen, setPdfMenuOpen] = useState(false);
  const switcherRef = useRef(null);
  const daySwitcherRef = useRef(null);
  const pdfMenuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target)) {
        setSwitcherOpen(false);
      }
      if (
        daySwitcherRef.current &&
        !daySwitcherRef.current.contains(e.target)
      ) {
        setDaySwitcherOpen(false);
      }
      if (pdfMenuRef.current && !pdfMenuRef.current.contains(e.target)) {
        setPdfMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('cast');
  const [searchQuery, setSearchQuery] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [createMode, setCreateMode] = useState('new-day');
  const [aiParsedData, setAiParsedData] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingSheet, setDeletingSheet] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [toast, setToast] = useState('');

  const ACTIVE_SHEET_KEY = 'setcall-active-sheet-id';

  const loadCallSheets = async (targetId = undefined) => {
    setLoading(true);
    setError('');
    try {
      const listRes = await fetch('/api/callsheets');
      const list = listRes.ok ? await listRes.json() : [];
      const sheetsList = Array.isArray(list) ? list : [];
      setAllSheets(sheetsList);

      const resolvedId =
        targetId !== undefined
          ? targetId
          : sessionStorage.getItem(ACTIVE_SHEET_KEY);

      const existsInList =
        resolvedId && sheetsList.some((s) => s._id === resolvedId);

      if (!existsInList) {
        sessionStorage.removeItem(ACTIVE_SHEET_KEY);
        setData(null);
        return;
      }

      sessionStorage.setItem(ACTIVE_SHEET_KEY, resolvedId);
      const res = await fetch(`/api/callsheets/${resolvedId}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Failed to load call sheet');
      }
      const sheet = await res.json();
      setData(sheet);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCallSheets();
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const confirmDeleteAction = async () => {
    if (!deleteTarget || deletingSheet) return;
    setDeletingSheet(true);
    try {
      if (deleteTarget.kind === 'production') {
        const res = await fetch(
          `/api/callsheets/production/${encodeURIComponent(deleteTarget.title)}`,
          { method: 'DELETE' }
        );
        if (!res.ok) throw new Error('Delete failed');
        const wasActive = deleteTarget.title === data?.productionTitle;
        setDeleteTarget(null);
        setSwitcherOpen(false);
        if (wasActive) {
          sessionStorage.removeItem(ACTIVE_SHEET_KEY);
          setData(null);
        }
        await loadCallSheets(wasActive ? null : data?._id);
        showToast(`Deleted "${deleteTarget.title}"`);
      } else {
        const sheet = deleteTarget.sheet;
        const res = await fetch(`/api/callsheets/${sheet._id}`, {
          method: 'DELETE',
        });
        if (!res.ok) throw new Error('Delete failed');
        setDeleteTarget(null);
        setSwitcherOpen(false);
        const wasActive = sheet._id === data?._id;
        if (wasActive) sessionStorage.removeItem(ACTIVE_SHEET_KEY);
        await loadCallSheets(wasActive ? null : data?._id);
        showToast('Call sheet deleted');
      }
    } catch {
      showToast('Could not complete delete');
    } finally {
      setDeletingSheet(false);
    }
  };

  const handleDownloadDayPdf = async (targetSheet = data) => {
    if (!targetSheet || downloadingPdf) return;
    setPdfMenuOpen(false);
    setDownloadingPdf(true);
    try {
      const blob = await pdf(<CallSheetPdf sheets={[targetSheet]} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug = (targetSheet.productionTitle || 'SetCall')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      a.href = url;
      a.download = `${slug}-day-${targetSheet.shootDay || 1}-call-sheet.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(`Downloaded Day ${targetSheet.shootDay} PDF`);
    } catch {
      showToast('Failed to generate PDF');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleDownloadAllDaysPdf = async () => {
    if (!data?.productionTitle || downloadingPdf) return;
    setPdfMenuOpen(false);
    setDownloadingPdf(true);
    try {
      const res = await fetch(
        `/api/callsheets/production/${encodeURIComponent(data.productionTitle)}/hydrated`
      );
      if (!res.ok) throw new Error('Failed to load production days');
      const sheets = await res.json();
      const blob = await pdf(<CallSheetPdf sheets={sheets} />).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug = data.productionTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      a.href = url;
      a.download = `${slug}-all-days-call-sheets.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast(`Downloaded All ${sheets.length} Days PDF`);
    } catch {
      showToast('Failed to generate combined PDF');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const productionGroups = useMemo(() => {
    const map = new Map();
    for (const s of allSheets) {
      const title = s.productionTitle || 'Untitled Production';
      if (!map.has(title)) map.set(title, []);
      map.get(title).push(s);
    }
    return Array.from(map.entries()).map(([title, sheets]) => {
      const sorted = [...sheets].sort(
        (a, b) => (a.shootDay || 1) - (b.shootDay || 1)
      );
      return {
        title,
        sheets: sorted,
        latestSheet: sorted[sorted.length - 1],
      };
    });
  }, [allSheets]);

  const activeProductionDays = useMemo(() => {
    if (!data?.productionTitle) return [];
    const group = productionGroups.find((g) => g.title === data.productionTitle);
    return group ? group.sheets : [];
  }, [productionGroups, data?.productionTitle]);

  const nextShootDay = useMemo(() => {
    if (activeProductionDays.length === 0) return 1;
    return (
      Math.max(...activeProductionDays.map((s) => Number(s.shootDay) || 1)) + 1
    );
  }, [activeProductionDays]);

  const people = useMemo(() => {
    if (!data) return [];
    return activeTab === 'cast' ? data.cast || [] : data.crew || [];
  }, [data, activeTab]);

  const filteredPeople = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return people;
    return people.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q)
    );
  }, [people, searchQuery]);

  const { user } = useAuth();
  const managerName = user?.name || data?.managerName || 'Production Manager';
  const managerFirst = managerName.split(' ')[0];
  const managerInitials = managerName
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const SidebarContent = () => (
    <div className="flex h-full flex-col px-3.5 py-5">
      <Link
        to="/"
        className="mb-7 flex items-center gap-2.5 px-2.5 text-[#141414] transition-opacity hover:opacity-80"
      >
        <ClapperboardIcon className="h-5 w-5" />
        <span className="text-[17px] font-bold tracking-tight">SetCall</span>
      </Link>

      <p className="mb-2.5 px-2.5 text-[11px] font-medium text-slate-400">
        Production
      </p>

      <nav className="space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === 'dashboard';
          return (
            <Link
              key={item.id}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors ${
                isActive
                  ? 'bg-[#1c1c1e] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#141414]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-transparent text-[#141414]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-56 shrink-0 border-r border-slate-200/80 bg-white lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header Bar */}
        <header className="relative z-40 flex h-16 items-center justify-between border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur-sm sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div ref={switcherRef} className="relative">
              <button
                type="button"
                onClick={() => setSwitcherOpen((prev) => !prev)}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-medium text-[#141414] shadow-2xs transition-colors hover:bg-slate-50 sm:text-[13px]"
              >
                <span>{data?.productionTitle || 'Select Production'}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                    switcherOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {switcherOpen && (
                <div className="animate-dropdown absolute left-0 top-full z-50 mt-2 w-72 origin-top overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xl">
                    <p className="px-3 py-1.5 text-[10.5px] font-semibold tracking-wider text-slate-400 uppercase">
                      Switch Production
                    </p>
                    {productionGroups.length === 0 ? (
                      <p className="px-3 py-2 text-xs text-slate-400">
                        No productions available
                      </p>
                    ) : (
                      productionGroups.map((group) => {
                        const isSelected = group.title === data?.productionTitle;
                        return (
                          <div
                            key={group.title}
                            className={`flex items-center justify-between rounded-xl px-3 py-2 transition-colors ${
                              isSelected
                                ? 'bg-[#f3f4f6] font-semibold text-[#141414]'
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setSwitcherOpen(false);
                                if (!isSelected && group.latestSheet) {
                                  loadCallSheets(group.latestSheet._id);
                                }
                              }}
                              className="flex-1 cursor-pointer text-left"
                            >
                              <p className="text-xs font-medium text-[#141414]">
                                {group.title}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {group.sheets.length}{' '}
                                {group.sheets.length === 1
                                  ? 'call sheet'
                                  : 'call sheets'}
                              </p>
                            </button>

                            <div className="flex items-center gap-1.5">
                              {isSelected && (
                                <Check className="h-3.5 w-3.5 shrink-0 text-[#141414]" />
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSwitcherOpen(false);
                                  setDeleteTarget({
                                    kind: 'production',
                                    title: group.title,
                                    count: group.sheets.length,
                                  });
                                }}
                                className="cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                                aria-label={`Delete production ${group.title}`}
                                title="Delete production"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}

                    <div className="mt-1 border-t border-slate-100 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSwitcherOpen(false);
                          setCreateMode('new-film');
                          setCreateModalOpen(true);
                        }}
                        className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#141414] transition-colors hover:bg-slate-100"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Create New Film</span>
                      </button>
                    </div>
                  </div>
              )}
            </div>

            {/* Shoot Day Switcher (View Older / Newer Days) */}
            {data && (
              <div ref={daySwitcherRef} className="relative">
                <button
                  type="button"
                  onClick={() => setDaySwitcherOpen((prev) => !prev)}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-medium text-[#141414] shadow-2xs transition-colors hover:bg-slate-50"
                >
                  <Calendar className="h-3.5 w-3.5 text-slate-500" />
                  <span>Day {data.shootDay}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                      daySwitcherOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {daySwitcherOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setDaySwitcherOpen(false)}
                    />
                    <div className="animate-dropdown absolute left-0 top-full z-50 mt-2 w-64 origin-top overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xl">
                      <p className="px-3 py-1.5 text-[10.5px] font-semibold tracking-wider text-slate-400 uppercase">
                        Shoot Days ({activeProductionDays.length})
                      </p>
                      <div className="max-h-60 space-y-0.5 overflow-y-auto">
                        {activeProductionDays.map((sheet) => {
                          const isSelected = sheet._id === data._id;
                          return (
                            <div
                              key={sheet._id}
                              className={`flex items-center justify-between rounded-xl px-3 py-2 transition-colors ${
                                isSelected
                                  ? 'bg-[#f3f4f6] font-semibold text-[#141414]'
                                  : 'text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setDaySwitcherOpen(false);
                                  if (!isSelected) {
                                    loadCallSheets(sheet._id);
                                  }
                                }}
                                className="flex-1 cursor-pointer text-left"
                              >
                                <p className="text-xs font-medium text-[#141414]">
                                  Day {sheet.shootDay}
                                </p>
                                <p className="text-[11px] text-slate-400">
                                  {sheet.date} &middot; {sheet.location}
                                </p>
                              </button>

                              <div className="flex items-center gap-1.5">
                                {isSelected && (
                                  <Check className="h-3.5 w-3.5 shrink-0 text-[#141414]" />
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDaySwitcherOpen(false);
                                    setDeleteTarget({ kind: 'sheet', sheet });
                                  }}
                                  className="cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                                  aria-label={`Delete Day ${sheet.shootDay}`}
                                  title="Delete call sheet"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-1 border-t border-slate-100 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setDaySwitcherOpen(false);
                            setCreateMode('new-day');
                            setCreateModalOpen(true);
                          }}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#141414] transition-colors hover:bg-slate-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add Shoot Day (Day {nextShootDay})</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1c1c1e] text-[11px] font-semibold text-white">
                {managerInitials}
              </span>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold leading-tight text-[#141414]">
                  {managerName}
                </p>
                <p className="text-[10.5px] leading-tight text-slate-400">
                  Production Manager
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Body */}
        <main className="mx-auto w-full max-w-[1200px] flex-1 space-y-5 p-4 sm:p-7">
          {loading ? (
            <DashboardSkeleton />
          ) : error ? (
            <div className="animate-card rounded-[20px] border border-slate-200/70 bg-white p-8 text-center">
              <h2 className="text-lg font-bold text-[#141414]">
                Could Not Load Call Sheet
              </h2>
              <p className="mt-1 text-xs text-slate-500">{error}</p>
            </div>
          ) : !data ? (
            <div className="animate-card flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/90 text-[#141414] shadow-xs">
                <ClapperboardIcon className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-xl font-bold tracking-tight text-[#141414]">
                Select a production
              </h2>
              <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-500">
                Choose a production from the{' '}
                <span className="font-semibold text-[#141414]">
                  Select Production
                </span>{' '}
                dropdown at the top, or create a new film.
              </p>

              <button
                type="button"
                onClick={() => {
                  setCreateMode('new-film');
                  setCreateModalOpen(true);
                }}
                className="mt-6 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#141414] px-5 py-2.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#262626]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create New Film</span>
              </button>
            </div>
          ) : (
            <>
              {/* Greeting + Action Buttons */}
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-[#141414] sm:text-[26px]">
                    Good morning, {managerFirst}.
                  </h1>
                  <p className="mt-0.5 text-xs text-slate-500 sm:text-[13px]">
                    Manage your shoot, call sheets and team in one place.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div ref={pdfMenuRef} className="relative">
                    <button
                      type="button"
                      disabled={downloadingPdf}
                      onClick={() => setPdfMenuOpen((prev) => !prev)}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-[#141414] shadow-2xs transition-colors hover:bg-slate-50 disabled:opacity-50"
                    >
                      <Download className="h-3.5 w-3.5 text-slate-600" />
                      <span>
                        {downloadingPdf ? 'Generating...' : 'Download PDF'}
                      </span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                          pdfMenuOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {pdfMenuOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-30"
                          onClick={() => setPdfMenuOpen(false)}
                        />
                        <div className="animate-dropdown absolute right-0 top-full z-40 mt-2 w-56 origin-top-right overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xl">
                          <button
                            type="button"
                            onClick={() => handleDownloadDayPdf(data)}
                            className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-[#141414] transition-colors hover:bg-slate-100"
                          >
                            <span>Export Day {data.shootDay} PDF</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleDownloadAllDaysPdf}
                            className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-[#141414] transition-colors hover:bg-slate-100"
                          >
                            <span>
                              Export All Days ({activeProductionDays.length})
                            </span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setEditModalOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-[#141414] shadow-2xs transition-colors hover:bg-slate-50"
                  >
                    <Pencil className="h-3.5 w-3.5 text-slate-600" />
                    <span>Edit Call Sheet</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCreateMode('new-day');
                      setCreateModalOpen(true);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#141414] px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#262626]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Create Call Sheet</span>
                  </button>
                </div>
              </div>

              {/* Hero Banner + 4 Stat Cards */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                {/* Dark Shoot Day Banner */}
                <div className="animate-card stagger-1 relative overflow-hidden rounded-[20px] bg-gradient-to-r from-[#18191c] via-[#222428] to-[#32353b] p-6 text-white shadow-sm lg:col-span-7">
                  <svg
                    viewBox="0 0 180 180"
                    fill="currentColor"
                    className="pointer-events-none absolute -bottom-5 right-2 h-40 w-40 -rotate-12 text-white/[0.08] sm:right-6"
                    aria-hidden="true"
                  >
                    <g transform="rotate(-16 20 55)">
                      <rect x="20" y="34" width="130" height="22" rx="4" />
                      <path
                        d="M36 34 L50 56 M66 34 L80 56 M96 34 L110 56 M126 34 L140 56"
                        stroke="#222428"
                        strokeWidth="8"
                      />
                    </g>
                    <rect x="20" y="64" width="130" height="86" rx="8" />
                  </svg>

                  <p className="text-xs font-medium text-slate-300">
                    {data.productionTitle}
                  </p>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-[28px]">
                    Shoot Day <CountUp value={data.shootDay} /> of{' '}
                    <CountUp value={data.totalDays} />
                  </h2>

                  <div className="mt-5 flex flex-wrap items-center gap-5 text-xs text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      <span>{data.date}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span>{data.location}</span>
                    </span>
                  </div>
                </div>

                {/* 4 Stat Cards */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-5">
                  <div className="animate-card stagger-1 flex flex-col items-center justify-center rounded-[18px] border border-slate-200/70 bg-white px-3 py-5 text-center shadow-2xs transition-transform duration-200 hover:-translate-y-0.5">
                    <User className="h-5 w-5 text-slate-600" />
                    <span className="mt-2.5 text-2xl font-bold tracking-tight text-[#141414]">
                      <CountUp value={data.stats?.total ?? 0} />
                    </span>
                    <span className="mt-0.5 text-[11.5px] font-medium text-slate-500">
                      Total
                    </span>
                  </div>

                  <div className="animate-card stagger-2 flex flex-col items-center justify-center rounded-[18px] border border-slate-200/70 bg-white px-3 py-5 text-center shadow-2xs transition-transform duration-200 hover:-translate-y-0.5">
                    <TheaterMasksIcon className="h-5 w-5 text-slate-600" />
                    <span className="mt-2.5 text-2xl font-bold tracking-tight text-[#141414]">
                      <CountUp value={data.stats?.cast ?? 0} />
                    </span>
                    <span className="mt-0.5 text-[11.5px] font-medium text-slate-500">
                      Cast
                    </span>
                  </div>

                  <div className="animate-card stagger-3 flex flex-col items-center justify-center rounded-[18px] border border-slate-200/70 bg-white px-3 py-5 text-center shadow-2xs transition-transform duration-200 hover:-translate-y-0.5">
                    <GroupIcon className="h-5 w-5 text-slate-600" />
                    <span className="mt-2.5 text-2xl font-bold tracking-tight text-[#141414]">
                      <CountUp value={data.stats?.crew ?? 0} />
                    </span>
                    <span className="mt-0.5 text-[11.5px] font-medium text-slate-500">
                      Crew
                    </span>
                  </div>

                  <div className="animate-card stagger-4 flex flex-col items-center justify-center rounded-[18px] border border-slate-200/70 bg-white px-3 py-5 text-center shadow-2xs transition-transform duration-200 hover:-translate-y-0.5">
                    <ClapperboardIcon className="h-5 w-5 text-slate-600" />
                    <span className="mt-2.5 text-2xl font-bold tracking-tight text-[#141414]">
                      <CountUp value={data.stats?.scenes ?? 0} />
                    </span>
                    <span className="mt-0.5 text-[11.5px] font-medium text-slate-500">
                      Scenes
                    </span>
                  </div>
                </div>
              </div>

              {/* Middle Row: Today's Schedule + Scenes for Today */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {/* Today's Schedule */}
                <section className="animate-card stagger-3 rounded-[20px] border border-slate-200/70 bg-white p-5 shadow-2xs sm:p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-slate-700" />
                      <h3 className="text-sm font-bold text-[#141414]">
                        Today&apos;s Schedule
                      </h3>
                    </div>
                  </div>

                  <div className="relative mt-5 space-y-4 pl-5">
                    <div
                      className="absolute bottom-2 left-[5px] top-2 w-px bg-slate-200"
                      aria-hidden="true"
                    />

                    {(data.schedule || []).map((item) => (
                      <div
                        key={item._id || item.time}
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
                </section>

                {/* Scenes for Today */}
                <section className="animate-card stagger-4 rounded-[20px] border border-slate-200/70 bg-white p-5 shadow-2xs sm:p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ClapperboardIcon className="h-4 w-4 text-slate-700" />
                      <h3 className="text-sm font-bold text-[#141414]">
                        Scenes for Today (
                        <CountUp value={data.scenes?.length ?? 0} />)
                      </h3>
                    </div>
                  </div>

                  <div className="mt-4 divide-y divide-slate-100">
                    {(data.scenes || []).map((scene) => (
                      <div
                        key={scene._id || scene.sceneNumber}
                        className="flex w-full items-center justify-between py-2.5 text-left"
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
                              {scene.time} &nbsp;|&nbsp; Pages: {scene.pages} &nbsp;|&nbsp; Est.{' '}
                              {scene.estDuration}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Bottom Card: Cast / Crew Table */}
              <section className="animate-card stagger-5 rounded-[20px] border border-slate-200/70 bg-white p-5 shadow-2xs sm:p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="inline-flex w-fit items-center rounded-full bg-[#f1f3f5] p-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab('cast')}
                      className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                        activeTab === 'cast'
                          ? 'bg-[#141414] text-white shadow-2xs'
                          : 'text-slate-600 hover:text-[#141414]'
                      }`}
                    >
                      Cast (<CountUp value={data.stats?.cast ?? 0} />)
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('crew')}
                      className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                        activeTab === 'crew'
                          ? 'bg-[#141414] text-white shadow-2xs'
                          : 'text-slate-600 hover:text-[#141414]'
                      }`}
                    >
                      Crew (<CountUp value={data.stats?.crew ?? 0} />)
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative flex-1 sm:w-56 sm:flex-none">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search people..."
                        aria-label="Search people"
                        className="w-full rounded-full border border-slate-200 bg-white py-1.5 pl-8.5 pr-3.5 text-xs text-[#141414] placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[540px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11.5px] font-medium text-slate-500">
                        <th className="py-2.5">Name</th>
                        <th className="py-2.5">Character / Role</th>
                        <th className="py-2.5">Call Time</th>
                        <th className="py-2.5">Department</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[13px]">
                      {filteredPeople.length === 0 ? (
                        <tr>
                          <td
                            colSpan={4}
                            className="py-8 text-center text-xs text-slate-400"
                          >
                            {searchQuery
                              ? `No results match "${searchQuery}".`
                              : 'No records found.'}
                          </td>
                        </tr>
                      ) : (
                        filteredPeople.map((person, index) => (
                          <tr
                            key={person._id}
                            className="transition-colors hover:bg-slate-50/70"
                          >
                            <td className="py-3">
                              <div className="flex items-center gap-3">
                                <span
                                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                                    AVATAR_PALETTE[
                                      index % AVATAR_PALETTE.length
                                    ]
                                  }`}
                                >
                                  {person.initials}
                                </span>
                                <span className="font-semibold text-[#141414]">
                                  {person.name}
                                </span>
                              </div>
                            </td>
                            <td className="py-3 text-slate-600">
                              {person.role}
                            </td>
                            <td className="py-3 font-semibold text-[#141414] tabular-nums">
                              {person.callTime}
                            </td>
                            <td className="py-3 text-slate-600">
                              {person.department}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </main>
      </div>

      {/* Create Call Sheet Modal */}
      <CreateCallSheetModal
        isOpen={createModalOpen}
        onClose={() => {
          setCreateModalOpen(false);
          setAiParsedData(null);
        }}
        onCreated={(created) => {
          setAiParsedData(null);
          loadCallSheets(created?._id);
          showToast(
            createMode === 'new-film'
              ? `Created ${created?.productionTitle || 'new film'}!`
              : 'Call sheet created!'
          );
        }}
        mode={createMode}
        defaultProduction={data?.productionTitle}
        defaultShootDay={nextShootDay}
        initialAiData={aiParsedData}
        previousDayNumber={data?.shootDay}
        previousCast={data?.cast || []}
        previousCrew={data?.crew || []}
      />

      {/* Edit Call Sheet Modal */}
      <EditCallSheetModal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        callSheet={data}
        onUpdated={() => {
          loadCallSheets(data?._id);
          showToast('Call sheet updated!');
        }}
        onDeleted={() => {
          sessionStorage.removeItem(ACTIVE_SHEET_KEY);
          setData(null);
          loadCallSheets(null);
          showToast('Call sheet deleted');
        }}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title={
          deleteTarget?.kind === 'production'
            ? 'Delete Production?'
            : 'Delete Call Sheet?'
        }
        message={
          deleteTarget?.kind === 'production'
            ? `This will permanently delete "${deleteTarget.title}" (${deleteTarget.count} ${deleteTarget.count === 1 ? 'call sheet' : 'call sheets'}) and all linked cast & crew.`
            : deleteTarget?.sheet
              ? `This will permanently delete "${deleteTarget.sheet.productionTitle} — Day ${deleteTarget.sheet.shootDay}" and its linked cast & crew.`
              : ''
        }
        confirmLabel="Delete"
        loading={deletingSheet}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteAction}
      />

      {/* AI Assistant Chatbot */}
      <AiAssistantDrawer
        callSheetId={data?._id}
        productionTitle={data?.productionTitle}
        onApplyParsedData={(parsed) => {
          setAiParsedData(parsed);
          setCreateMode(parsed.productionTitle ? 'new-film' : 'new-day');
          setCreateModalOpen(true);
        }}
      />

      {/* Subtle Toast */}
      {toast && (
        <div className="fixed bottom-16 right-5 z-50 rounded-full bg-[#141414] px-4 py-2 text-xs font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
