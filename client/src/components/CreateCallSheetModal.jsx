import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Sparkles, Trash2, X } from 'lucide-react';
import { ClapperboardIcon } from './Icons';

function formatDateLabel(isoDate) {
  if (!isoDate) return '';
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatTime12h(time24) {
  if (!time24 || !time24.includes(':')) return time24;
  const [hStr, mStr] = time24.split(':');
  let h = parseInt(hStr, 10);
  const period = h >= 12 ? 'PM' : 'AM';
  if (h === 0) h = 12;
  else if (h > 12) h -= 12;
  return `${String(h).padStart(2, '0')}:${mStr} ${period}`;
}

export default function CreateCallSheetModal({
  isOpen,
  onClose,
  onCreated,
  mode = 'new-day',
  defaultProduction = '',
  defaultShootDay = 1,
  initialAiData = null,
  previousDayNumber = null,
  previousCast = [],
  previousCrew = [],
}) {
  const [activeSection, setActiveSection] = useState('scenes');
  const [productionTitle, setProductionTitle] = useState(defaultProduction);
  const [shootDay, setShootDay] = useState(defaultShootDay);
  const [totalDays, setTotalDays] = useState(28);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [location, setLocation] = useState('');
  const [generalCallTime, setGeneralCallTime] = useState('06:30');
  const [scenes, setScenes] = useState([
    {
      sceneNumber: '1',
      description: '',
      time: '08:00',
      pages: '1',
      estDuration: '1h',
    },
  ]);
  const [castRows, setCastRows] = useState([
    { userId: '', name: '', role: '', callTime: '07:00' },
  ]);
  const [crewRows, setCrewRows] = useState([
    { userId: '', name: '', role: '', department: 'Camera', callTime: '06:30' },
  ]);
  const [availableUsers, setAvailableUsers] = useState({ cast: [], crew: [] });
  const [submitting, setSubmitting] = useState(false);
  const [copyPreviousTeam, setCopyPreviousTeam] = useState(false);
  const [aiText, setAiText] = useState('');
  const [aiParsing, setAiParsing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    fetch('/api/auth/users')
      .then((res) => (res.ok ? res.json() : []))
      .then((list) => {
        if (!Array.isArray(list)) return;
        setAvailableUsers({
          cast: list.filter((u) => u.role === 'cast'),
          crew: list.filter((u) => u.role === 'crew'),
        });
      })
      .catch(() => {});

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const applyParsedFields = (parsed) => {
    if (parsed.productionTitle) setProductionTitle(parsed.productionTitle);
    if (parsed.date && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date)) {
      setDate(parsed.date);
    }
    if (parsed.location) setLocation(parsed.location);
    if (
      parsed.generalCallTime &&
      /^\d{2}:\d{2}$/.test(parsed.generalCallTime)
    ) {
      setGeneralCallTime(parsed.generalCallTime);
    }
    if (Array.isArray(parsed.scenes) && parsed.scenes.length > 0) {
      setScenes(
        parsed.scenes.map((s, idx) => ({
          sceneNumber: s.sceneNumber || String(idx + 1),
          description: s.description || '',
          time: /^\d{2}:\d{2}$/.test(s.time) ? s.time : '08:00',
          pages: s.pages || '1',
          estDuration: s.estDuration || '1h',
        }))
      );
    }
    if (Array.isArray(parsed.cast) && parsed.cast.length > 0) {
      setCastRows(
        parsed.cast.map((c) => ({
          name: c.name || '',
          role: c.role || '',
          callTime: /^\d{2}:\d{2}$/.test(c.callTime) ? c.callTime : '07:00',
        }))
      );
    }
    if (Array.isArray(parsed.crew) && parsed.crew.length > 0) {
      setCrewRows(
        parsed.crew.map((c) => ({
          name: c.name || '',
          role: c.role || '',
          department: c.department || 'Production',
          callTime: /^\d{2}:\d{2}$/.test(c.callTime) ? c.callTime : '06:30',
        }))
      );
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setAiText('');
    setCopyPreviousTeam(false);
    setActiveSection('scenes');
    setProductionTitle(mode === 'new-film' ? '' : defaultProduction);
    setShootDay(mode === 'new-film' ? 1 : defaultShootDay);
    setLocation('');
    setGeneralCallTime('06:30');
    setScenes([
      {
        sceneNumber: '1',
        description: '',
        time: '08:00',
        pages: '1',
        estDuration: '1h',
      },
    ]);
    setCastRows([{ name: '', role: '', callTime: '07:00' }]);
    setCrewRows([
      { name: '', role: '', department: 'Camera', callTime: '06:30' },
    ]);

    if (initialAiData) {
      applyParsedFields(initialAiData);
    }
  }, [isOpen, mode, defaultProduction, defaultShootDay, initialAiData]);

  if (!isOpen) return null;

  const addScene = () => {
    setScenes((prev) => [
      ...prev,
      {
        sceneNumber: String(prev.length + 1),
        description: '',
        time: '10:00',
        pages: '1',
        estDuration: '1h',
      },
    ]);
  };

  const removeScene = (idx) => {
    setScenes((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateScene = (idx, field, value) => {
    setScenes((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s))
    );
  };

  const addCastRow = () => {
    setCastRows((prev) => [...prev, { name: '', role: '', callTime: '07:00' }]);
  };

  const removeCastRow = (idx) => {
    setCastRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateCastRow = (idx, field, value) => {
    setCastRows((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, [field]: value } : c))
    );
  };

  const addCrewRow = () => {
    setCrewRows((prev) => [
      ...prev,
      { name: '', role: '', department: 'Production', callTime: '06:30' },
    ]);
  };

  const removeCrewRow = (idx) => {
    setCrewRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateCrewRow = (idx, field, value) => {
    setCrewRows((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, [field]: value } : c))
    );
  };

  const handleAiFill = async () => {
    if (!aiText.trim() || aiParsing) return;
    setError('');
    setAiParsing(true);
    try {
      const res = await fetch('/api/ai/parse-callsheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: aiText }),
      });
      const raw = await res.text();
      let parsed = {};
      try {
        parsed = raw ? JSON.parse(raw) : {};
      } catch {
        throw new Error(
          'Server returned an invalid response. Is the backend running?'
        );
      }
      if (!res.ok) throw new Error(parsed.error || 'AI parsing failed');
      applyParsedFields(parsed);
    } catch (err) {
      setError(err.message);
    } finally {
      setAiParsing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (
      !productionTitle.trim() ||
      !location.trim() ||
      !date ||
      !generalCallTime
    ) {
      setError(
        'Please enter production title, date, location, and general call time.'
      );
      return;
    }

    const formattedScenes = scenes
      .filter((s) => s.sceneNumber.trim() && s.description.trim())
      .map((s) => ({
        sceneNumber: s.sceneNumber.trim(),
        description: s.description.trim(),
        time: formatTime12h(s.time),
        pages: s.pages.trim() || '1',
        estDuration: s.estDuration.trim() || '1h',
      }));

    const formattedCallTime = formatTime12h(generalCallTime);

    const schedule = [
      {
        time: formattedCallTime,
        title: 'General Call / Report to Set',
        subtitle: '',
      },
      ...formattedScenes.map((s) => ({
        time: s.time,
        title: `Scene ${s.sceneNumber}`,
        subtitle: `(${s.description})`,
      })),
    ];

    setSubmitting(true);
    try {
      const res = await fetch('/api/callsheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productionTitle: productionTitle.trim(),
          shootDay: Number(shootDay) || 1,
          totalDays: Number(totalDays) || 1,
          date: formatDateLabel(date),
          location: location.trim(),
          generalCallTime: formattedCallTime,
          scenes: formattedScenes,
          schedule,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Failed to create call sheet');
      }

      const createdSheet = await res.json();

      const validCast = castRows
        .filter((c) => c.name.trim() && c.role.trim())
        .map((c) => ({
          userId: c.userId || undefined,
          name: c.name.trim(),
          type: 'cast',
          role: c.role.trim(),
          department: 'Cast',
          callTime: formatTime12h(c.callTime),
          status: 'Confirmed',
          callSheetId: createdSheet._id,
        }));

      const validCrew = crewRows
        .filter((c) => c.name.trim() && c.role.trim())
        .map((c) => ({
          userId: c.userId || undefined,
          name: c.name.trim(),
          type: 'crew',
          role: c.role.trim(),
          department: c.department.trim() || 'Production',
          callTime: formatTime12h(c.callTime),
          status: 'Confirmed',
          callSheetId: createdSheet._id,
        }));

      const copiedMembers = copyPreviousTeam
        ? [...previousCast, ...previousCrew].map((m) => ({
            userId: m.userId || undefined,
            name: m.name,
            type: m.type,
            role: m.role,
            department:
              m.department || (m.type === 'cast' ? 'Cast' : 'Production'),
            callTime: m.callTime,
            status: 'Confirmed',
            callSheetId: createdSheet._id,
          }))
        : [];

      await Promise.all(
        [...copiedMembers, ...validCast, ...validCrew].map(async (payload) => {
          const castRes = await fetch('/api/cast-crew', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          if (!castRes.ok) {
            const body = await castRes.json().catch(() => ({}));
            throw new Error(body.error || 'Failed to save cast/crew member');
          }
        })
      );

      onCreated(createdSheet);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 p-3 backdrop-blur-[2px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-callsheet-title"
    >
      <div className="animate-modal flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-2xl">
        {/* Pinned Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f3f4f6] text-[#141414]">
              <ClapperboardIcon className="h-5 w-5" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  id="create-callsheet-title"
                  className="text-base font-bold tracking-tight text-[#141414]"
                >
                  {mode === 'new-film'
                    ? 'Create New Film'
                    : 'Create Call Sheet'}
                </h2>
                <span className="rounded-full bg-[#f3f4f6] px-2.5 py-0.5 text-[10.5px] font-semibold text-slate-600">
                  {mode === 'new-film' ? 'New Production' : `Day ${shootDay}`}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Enter shoot day details on the left and switch between Scenes,
                Cast, and Crew on the right.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Horizontal 2-Column Body */}
        <form
          id="create-callsheet-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5"
        >
          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* LEFT COLUMN: AI Helper + Shoot Day Details */}
            <div className="space-y-5 lg:col-span-5">
              {/* AI Helper */}
              <div className="rounded-2xl border border-slate-200/90 bg-[#fafafa] p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#141414]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>AI Helper — Paste Scene List</span>
                  </div>
                  <button
                    type="button"
                    disabled={!aiText.trim() || aiParsing}
                    onClick={handleAiFill}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#141414] px-3 py-1 text-[11px] font-medium text-white transition-colors hover:bg-[#262626] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>{aiParsing ? 'Parsing...' : 'Auto-Fill'}</span>
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={aiText}
                  onChange={(e) => setAiText(e.target.value)}
                  placeholder="Paste plain text (location, call time, scenes, cast, crew)..."
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#141414] placeholder:text-slate-400 focus:border-[#141414] focus:outline-none"
                />
              </div>

              {/* Shoot Day Details */}
              <div className="space-y-3">
                <h3 className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  Shoot Day Details
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Production Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={productionTitle}
                      onChange={(e) => setProductionTitle(e.target.value)}
                      placeholder="e.g. Vikram (Feature Film)"
                      className="w-full rounded-xl border border-slate-200 bg-[#fafafa] px-3.5 py-2 text-sm text-[#141414] focus:border-[#141414] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-[#fafafa] px-3 py-2 text-xs text-[#141414] focus:border-[#141414] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      General Call *
                    </label>
                    <input
                      type="time"
                      required
                      value={generalCallTime}
                      onChange={(e) => setGeneralCallTime(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-[#fafafa] px-3 py-2 text-xs text-[#141414] focus:border-[#141414] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Location *
                    </label>
                    <input
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Hill View Studios"
                      className="w-full rounded-xl border border-slate-200 bg-[#fafafa] px-3.5 py-2 text-sm text-[#141414] focus:border-[#141414] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Shoot Day
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={shootDay}
                      onChange={(e) => setShootDay(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-[#fafafa] px-3 py-2 text-xs text-[#141414] focus:border-[#141414] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Total Days
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={totalDays}
                      onChange={(e) => setTotalDays(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-[#fafafa] px-3 py-2 text-xs text-[#141414] focus:border-[#141414] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Tabbed Workspace for Scenes / Cast / Crew */}
            <div className="flex flex-col lg:col-span-7 lg:border-l lg:border-slate-100 lg:pl-6">
              {mode === 'new-day' &&
                previousCast.length + previousCrew.length > 0 && (
                  <label className="mb-3.5 flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200/80 bg-[#fafafa] px-3.5 py-2 text-xs font-medium text-[#141414]">
                    <input
                      type="checkbox"
                      checked={copyPreviousTeam}
                      onChange={(e) => setCopyPreviousTeam(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-[#141414]"
                    />
                    <span>
                      Copy Cast &amp; Crew from Day {previousDayNumber} (
                      {previousCast.length} cast, {previousCrew.length} crew)
                    </span>
                  </label>
                )}

              {/* Pill Tabs + Add Button */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center rounded-full bg-[#f1f3f5] p-1">
                  <button
                    type="button"
                    onClick={() => setActiveSection('scenes')}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      activeSection === 'scenes'
                        ? 'bg-[#141414] text-white shadow-2xs'
                        : 'text-slate-600 hover:text-[#141414]'
                    }`}
                  >
                    Scenes ({scenes.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('cast')}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      activeSection === 'cast'
                        ? 'bg-[#141414] text-white shadow-2xs'
                        : 'text-slate-600 hover:text-[#141414]'
                    }`}
                  >
                    Cast ({castRows.filter((c) => c.name.trim()).length || castRows.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('crew')}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      activeSection === 'crew'
                        ? 'bg-[#141414] text-white shadow-2xs'
                        : 'text-slate-600 hover:text-[#141414]'
                    }`}
                  >
                    Crew ({crewRows.filter((c) => c.name.trim()).length || crewRows.length})
                  </button>
                </div>

                {activeSection === 'scenes' && (
                  <button
                    type="button"
                    onClick={addScene}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#f3f4f6] px-3 py-1.5 text-xs font-medium text-[#141414] hover:bg-slate-200"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Scene</span>
                  </button>
                )}
                {activeSection === 'cast' && (
                  <button
                    type="button"
                    onClick={addCastRow}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#f3f4f6] px-3 py-1.5 text-xs font-medium text-[#141414] hover:bg-slate-200"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Cast</span>
                  </button>
                )}
                {activeSection === 'crew' && (
                  <button
                    type="button"
                    onClick={addCrewRow}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#f3f4f6] px-3 py-1.5 text-xs font-medium text-[#141414] hover:bg-slate-200"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Crew</span>
                  </button>
                )}
              </div>

              {/* Tab Content */}
              <div className="max-h-[380px] flex-1 space-y-2.5 overflow-y-auto pr-1">
                {activeSection === 'scenes' &&
                  scenes.map((scene, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-200/80 bg-[#fafafa] p-2.5"
                    >
                      <input
                        type="text"
                        placeholder="#"
                        value={scene.sceneNumber}
                        onChange={(e) =>
                          updateScene(idx, 'sceneNumber', e.target.value)
                        }
                        className="col-span-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold focus:border-[#141414] focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Short description (e.g. Int. House – Day)"
                        value={scene.description}
                        onChange={(e) =>
                          updateScene(idx, 'description', e.target.value)
                        }
                        className="col-span-6 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                      />
                      <input
                        type="time"
                        value={scene.time}
                        onChange={(e) =>
                          updateScene(idx, 'time', e.target.value)
                        }
                        className="col-span-3 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeScene(idx)}
                        disabled={scenes.length === 1}
                        className="col-span-1 flex cursor-pointer justify-center text-slate-400 hover:text-rose-600 disabled:opacity-30"
                        aria-label="Remove scene"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}

                {activeSection === 'cast' &&
                  castRows.map((cast, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-200/80 bg-[#fafafa] p-2.5"
                    >
                      <select
                        value={cast.userId || ''}
                        onChange={(e) => {
                          const selected = availableUsers.cast.find(
                            (u) => u.id === e.target.value
                          );
                          setCastRows((prev) =>
                            prev.map((c, i) =>
                              i === idx
                                ? {
                                    ...c,
                                    userId: selected?.id || '',
                                    name: selected?.name || '',
                                  }
                                : c
                            )
                          );
                        }}
                        className="col-span-4 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                      >
                        <option value="">
                          {availableUsers.cast.length === 0
                            ? 'No registered cast users'
                            : 'Select cast user...'}
                        </option>
                        {availableUsers.cast.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name} ({u.email})
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Character"
                        value={cast.role}
                        onChange={(e) =>
                          updateCastRow(idx, 'role', e.target.value)
                        }
                        className="col-span-4 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                      />
                      <input
                        type="time"
                        value={cast.callTime}
                        onChange={(e) =>
                          updateCastRow(idx, 'callTime', e.target.value)
                        }
                        className="col-span-3 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeCastRow(idx)}
                        disabled={castRows.length === 1}
                        className="col-span-1 flex cursor-pointer justify-center text-slate-400 hover:text-rose-600 disabled:opacity-30"
                        aria-label="Remove cast"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}

                {activeSection === 'crew' &&
                  crewRows.map((crew, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-200/80 bg-[#fafafa] p-2.5"
                    >
                      <select
                        value={crew.userId || ''}
                        onChange={(e) => {
                          const selected = availableUsers.crew.find(
                            (u) => u.id === e.target.value
                          );
                          setCrewRows((prev) =>
                            prev.map((c, i) =>
                              i === idx
                                ? {
                                    ...c,
                                    userId: selected?.id || '',
                                    name: selected?.name || '',
                                  }
                                : c
                            )
                          );
                        }}
                        className="col-span-3 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                      >
                        <option value="">
                          {availableUsers.crew.length === 0
                            ? 'No registered crew users'
                            : 'Select crew user...'}
                        </option>
                        {availableUsers.crew.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name} ({u.email})
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Role (e.g. Gaffer)"
                        value={crew.role}
                        onChange={(e) =>
                          updateCrewRow(idx, 'role', e.target.value)
                        }
                        className="col-span-3 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Dept (e.g. Lighting)"
                        value={crew.department}
                        onChange={(e) =>
                          updateCrewRow(idx, 'department', e.target.value)
                        }
                        className="col-span-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                      />
                      <input
                        type="time"
                        value={crew.callTime}
                        onChange={(e) =>
                          updateCrewRow(idx, 'callTime', e.target.value)
                        }
                        className="col-span-3 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeCrewRow(idx)}
                        disabled={crewRows.length === 1}
                        className="col-span-1 flex cursor-pointer justify-center text-slate-400 hover:text-rose-600 disabled:opacity-30"
                        aria-label="Remove crew"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </form>

        {/* Pinned Footer */}
        <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-slate-100 bg-white px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full border border-slate-200 px-5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="create-callsheet-form"
            disabled={submitting}
            className="cursor-pointer rounded-full bg-[#141414] px-6 py-2 text-xs font-medium text-white shadow-xs hover:bg-[#262626] disabled:opacity-50"
          >
            {submitting
              ? 'Saving...'
              : mode === 'new-film'
                ? 'Create Film'
                : 'Save Call Sheet'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
