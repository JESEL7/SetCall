import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Building2,
  Calendar,
  ChevronDown,
  ChevronRight,
  Download,
  FileText,
  Home,
  MapPin,
  Menu,
  Pencil,
  Plus,
  Search,
  Settings,
  Share2,
  User,
  X,
} from 'lucide-react';
import {
  ClapperboardIcon,
  GroupIcon,
  TheaterMasksIcon,
} from '../components/Icons';
import CreateCallSheetModal from '../components/CreateCallSheetModal';

const AVATAR_PALETTE = [
  'bg-amber-100 text-amber-900',
  'bg-rose-100 text-rose-900',
  'bg-sky-100 text-sky-900',
  'bg-emerald-100 text-emerald-900',
  'bg-indigo-100 text-indigo-900',
  'bg-violet-100 text-violet-900',
];

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'call-sheets', label: 'Call Sheets', icon: Calendar },
  { id: 'cast-crew', label: 'Cast & Crew', icon: GroupIcon },
  { id: 'scenes', label: 'Scenes', icon: ClapperboardIcon },
  { id: 'departments', label: 'Departments', icon: Building2 },
  { id: 'locations', label: 'Locations', icon: MapPin },
  { id: 'reports', label: 'Reports', icon: FileText },
];

export default function ProductionManagerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeNav, setActiveNav] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('cast');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState({});
  const [editingTimes, setEditingTimes] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  const fetchLatestCallSheet = () => {
    setLoading(true);
    setError('');
    fetch('/api/callsheets/latest')
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || 'Failed to load call sheet');
        }
        return res.json();
      })
      .then((sheet) => {
        setData(sheet);
      })
      .catch((err) => {
        setError(err.message);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchLatestCallSheet();
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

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

  const toggleSelectAll = () => {
    const allSelected =
      filteredPeople.length > 0 &&
      filteredPeople.every((p) => selectedIds[p._id]);
    const next = { ...selectedIds };
    filteredPeople.forEach((p) => {
      next[p._id] = !allSelected;
    });
    setSelectedIds(next);
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCallTimeChange = (id, value) => {
    setData((prev) => ({
      ...prev,
      [activeTab]: prev[activeTab].map((item) =>
        item._id === id ? { ...item, callTime: value } : item
      ),
    }));
  };

  const persistCallTime = async (id, callTime) => {
    try {
      const res = await fetch(`/api/cast-crew/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ callTime }),
      });
      if (!res.ok) throw new Error('Update failed');
      showToast('Call time saved');
    } catch {
      showToast('Could not save call time');
    }
  };

  const managerName = data?.managerName || 'Darsan P';
  const managerFirst = managerName.split(' ')[0];
  const managerInitials = managerName
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between px-3.5 py-5">
      <div>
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
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  setMobileMenuOpen(false);
                  if (item.id !== 'dashboard') {
                    showToast(`${item.label} section coming in the next step.`);
                  }
                }}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors ${
                  isActive
                    ? 'bg-[#1c1c1e] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#141414]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <button
        type="button"
        onClick={() => {
          setActiveNav('settings');
          setMobileMenuOpen(false);
          showToast('Settings coming in the next step.');
        }}
        className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors ${
          activeNav === 'settings'
            ? 'bg-[#1c1c1e] text-white'
            : 'text-slate-600 hover:bg-slate-100 hover:text-[#141414]'
        }`}
      >
        <Settings className="h-4 w-4 shrink-0" />
        <span>Settings</span>
      </button>
    </div>
  );

  const allChecked =
    filteredPeople.length > 0 &&
    filteredPeople.every((p) => selectedIds[p._id]);

  return (
    <div className="flex min-h-screen bg-[#f6f7f9] text-[#141414]">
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
        <header className="flex h-16 items-center justify-between border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur-sm sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => showToast('Production switcher')}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-medium text-[#141414] shadow-2xs transition-colors hover:bg-slate-50 sm:text-[13px]"
            >
              <span>{data?.productionTitle || 'SetCall Production'}</span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => showToast('No new notifications')}
              className="relative cursor-pointer rounded-full p-2 text-slate-600 transition-colors hover:bg-slate-100"
              aria-label="Notifications"
            >
              <Bell className="h-[18px] w-[18px]" />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>

            <button
              type="button"
              className="flex cursor-pointer items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-slate-100/80"
            >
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
              <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 sm:block" />
            </button>
          </div>
        </header>

        {/* Dashboard Body */}
        <main className="mx-auto w-full max-w-[1200px] flex-1 space-y-5 p-4 sm:p-7">
          {loading ? (
            <div className="flex h-64 items-center justify-center rounded-[20px] border border-slate-200/70 bg-white text-sm text-slate-500">
              Loading call sheet from database...
            </div>
          ) : error || !data ? (
            <div className="rounded-[20px] border border-slate-200/70 bg-white p-8 text-center">
              <h2 className="text-lg font-bold text-[#141414]">
                No Call Sheet Data Found
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {error || 'Connect MongoDB in server/.env and run npm run seed inside server/.'}
              </p>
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
                  <button
                    type="button"
                    onClick={() => showToast('Share link copied to clipboard')}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-[#141414] shadow-2xs transition-colors hover:bg-slate-50"
                  >
                    <Share2 className="h-3.5 w-3.5 text-slate-600" />
                    <span>Share Call Sheet</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-[#141414] shadow-2xs transition-colors hover:bg-slate-50"
                  >
                    <Download className="h-3.5 w-3.5 text-slate-600" />
                    <span>Download PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCreateModalOpen(true)}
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
                <div className="relative overflow-hidden rounded-[20px] bg-gradient-to-r from-[#18191c] via-[#222428] to-[#32353b] p-6 text-white shadow-sm lg:col-span-7">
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
                    Shoot Day {data.shootDay} of {data.totalDays}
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
                  <div className="flex flex-col items-center justify-center rounded-[18px] border border-slate-200/70 bg-white px-3 py-5 text-center shadow-2xs">
                    <User className="h-5 w-5 text-slate-600" />
                    <span className="mt-2.5 text-2xl font-bold tracking-tight text-[#141414]">
                      {data.stats?.total ?? 0}
                    </span>
                    <span className="mt-0.5 text-[11.5px] font-medium text-slate-500">
                      Total
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center rounded-[18px] border border-slate-200/70 bg-white px-3 py-5 text-center shadow-2xs">
                    <TheaterMasksIcon className="h-5 w-5 text-slate-600" />
                    <span className="mt-2.5 text-2xl font-bold tracking-tight text-[#141414]">
                      {data.stats?.cast ?? 0}
                    </span>
                    <span className="mt-0.5 text-[11.5px] font-medium text-slate-500">
                      Cast
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center rounded-[18px] border border-slate-200/70 bg-white px-3 py-5 text-center shadow-2xs">
                    <GroupIcon className="h-5 w-5 text-slate-600" />
                    <span className="mt-2.5 text-2xl font-bold tracking-tight text-[#141414]">
                      {data.stats?.crew ?? 0}
                    </span>
                    <span className="mt-0.5 text-[11.5px] font-medium text-slate-500">
                      Crew
                    </span>
                  </div>

                  <div className="flex flex-col items-center justify-center rounded-[18px] border border-slate-200/70 bg-white px-3 py-5 text-center shadow-2xs">
                    <ClapperboardIcon className="h-5 w-5 text-slate-600" />
                    <span className="mt-2.5 text-2xl font-bold tracking-tight text-[#141414]">
                      {data.stats?.scenes ?? 0}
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
                <section className="rounded-[20px] border border-slate-200/70 bg-white p-5 shadow-2xs sm:p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-slate-700" />
                      <h3 className="text-sm font-bold text-[#141414]">
                        Today&apos;s Schedule
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        showToast('Full schedule view coming next.')
                      }
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-slate-500 transition-colors hover:text-[#141414]"
                    >
                      <span>View Full Schedule</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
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
                <section className="rounded-[20px] border border-slate-200/70 bg-white p-5 shadow-2xs sm:p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ClapperboardIcon className="h-4 w-4 text-slate-700" />
                      <h3 className="text-sm font-bold text-[#141414]">
                        Scenes for Today ({data.scenes?.length ?? 0})
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => showToast('Scene manager coming next.')}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-slate-500 transition-colors hover:text-[#141414]"
                    >
                      <span>Manage Scenes</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-4 divide-y divide-slate-100">
                    {(data.scenes || []).map((scene) => (
                      <button
                        key={scene._id || scene.sceneNumber}
                        type="button"
                        onClick={() =>
                          showToast(
                            `Scene ${scene.sceneNumber}: ${scene.description}`
                          )
                        }
                        className="flex w-full cursor-pointer items-center justify-between py-2.5 text-left transition-colors hover:bg-slate-50/70"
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
                              Pages: {scene.pages} &nbsp;|&nbsp; Est.{' '}
                              {scene.estDuration}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      </button>
                    ))}
                  </div>
                </section>
              </div>

              {/* Bottom Card: Cast / Crew Table */}
              <section className="rounded-[20px] border border-slate-200/70 bg-white p-5 shadow-2xs sm:p-6">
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
                      Cast ({data.stats?.cast ?? 0})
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
                      Crew ({data.stats?.crew ?? 0})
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

                    <button
                      type="button"
                      onClick={() => setEditingTimes((prev) => !prev)}
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        editingTimes
                          ? 'border-[#141414] bg-[#141414] text-white'
                          : 'border-slate-200 bg-white text-[#141414] hover:bg-slate-50'
                      }`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>
                        {editingTimes ? 'Done Editing' : 'Edit Call Times'}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[640px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11.5px] font-medium text-slate-500">
                        <th className="w-9 py-2.5 pl-1">
                          <input
                            type="checkbox"
                            checked={allChecked}
                            onChange={toggleSelectAll}
                            aria-label="Select all"
                            className="h-3.5 w-3.5 cursor-pointer rounded border-slate-300 accent-[#141414]"
                          />
                        </th>
                        <th className="py-2.5">Name</th>
                        <th className="py-2.5">Character / Role</th>
                        <th className="py-2.5">Call Time</th>
                        <th className="py-2.5">Department</th>
                        <th className="py-2.5">Status</th>
                        <th className="w-8 py-2.5" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[13px]">
                      {filteredPeople.length === 0 ? (
                        <tr>
                          <td
                            colSpan={7}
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
                            <td className="py-3 pl-1">
                              <input
                                type="checkbox"
                                checked={Boolean(selectedIds[person._id])}
                                onChange={() => toggleSelectOne(person._id)}
                                aria-label={`Select ${person.name}`}
                                className="h-3.5 w-3.5 cursor-pointer rounded border-slate-300 accent-[#141414]"
                              />
                            </td>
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
                              {editingTimes ? (
                                <input
                                  type="text"
                                  value={person.callTime}
                                  onChange={(e) =>
                                    handleCallTimeChange(
                                      person._id,
                                      e.target.value
                                    )
                                  }
                                  onBlur={(e) =>
                                    persistCallTime(person._id, e.target.value)
                                  }
                                  className="w-24 rounded-lg border border-slate-300 px-2 py-1 text-xs font-semibold focus:border-[#141414] focus:outline-none"
                                />
                              ) : (
                                person.callTime
                              )}
                            </td>
                            <td className="py-3 text-slate-600">
                              {person.department}
                            </td>
                            <td className="py-3">
                              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                                {person.status}
                              </span>
                            </td>
                            <td className="py-3 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  showToast(`${person.name} — ${person.role}`)
                                }
                                className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                                aria-label={`Details for ${person.name}`}
                              >
                                <ChevronDown className="h-4 w-4" />
                              </button>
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
        onClose={() => setCreateModalOpen(false)}
        onCreated={() => {
          fetchLatestCallSheet();
          showToast('Call sheet created!');
        }}
        defaultProduction={data?.productionTitle}
      />

      {/* Subtle Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-full bg-[#141414] px-4 py-2 text-xs font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
