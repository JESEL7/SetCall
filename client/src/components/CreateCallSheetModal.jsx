import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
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
}) {
  const [productionTitle, setProductionTitle] = useState(defaultProduction);
  const [shootDay, setShootDay] = useState(defaultShootDay);
  const [totalDays, setTotalDays] = useState(28);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [location, setLocation] = useState('');
  const [generalCallTime, setGeneralCallTime] = useState('06:30');
  const [scenes, setScenes] = useState([
    { sceneNumber: '1', description: '', time: '08:00', pages: '1', estDuration: '1h' },
  ]);
  const [castRows, setCastRows] = useState([
    { name: '', role: '', callTime: '07:00' },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setProductionTitle(mode === 'new-film' ? '' : defaultProduction);
    setShootDay(mode === 'new-film' ? 1 : defaultShootDay);
    setLocation('');
    setGeneralCallTime('06:30');
    setScenes([
      { sceneNumber: '1', description: '', time: '08:00', pages: '1', estDuration: '1h' },
    ]);
    setCastRows([{ name: '', role: '', callTime: '07:00' }]);
  }, [isOpen, mode, defaultProduction, defaultShootDay]);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!location.trim() || !date || !generalCallTime) {
      setError('Please enter date, location, and general call time.');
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
          productionTitle: productionTitle.trim() || defaultProduction,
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

      // Save any filled cast members linked to this call sheet
      const validCast = castRows.filter((c) => c.name.trim() && c.role.trim());
      await Promise.all(
        validCast.map((c) =>
          fetch('/api/cast-crew', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: c.name.trim(),
              type: 'cast',
              role: c.role.trim(),
              department: 'Cast',
              callTime: formatTime12h(c.callTime),
              status: 'Confirmed',
              callSheetId: createdSheet._id,
            }),
          })
        )
      );

      onCreated(createdSheet);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-callsheet-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[24px] bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3f4f6] text-[#141414]">
              <ClapperboardIcon className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2
                id="create-callsheet-title"
                className="text-base font-bold text-[#141414]"
              >
                {mode === 'new-film'
                  ? 'Create New Film & Call Sheet'
                  : 'Create Call Sheet'}
              </h2>
              <p className="text-[11.5px] text-slate-500">
                {mode === 'new-film'
                  ? 'Start a new production and add its first shoot day.'
                  : 'Enter shoot day details, scenes, and cast call times.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-6 overflow-y-auto px-6 py-5"
        >
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Shoot Day Info */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Shoot Day Details
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Production Title *
                </label>
                <input
                  type="text"
                  required
                  value={productionTitle}
                  onChange={(e) => setProductionTitle(e.target.value)}
                  placeholder="e.g. Vikram (Feature Film)"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-[#141414] focus:border-[#141414] focus:outline-none"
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
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-[#141414] focus:border-[#141414] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  General Call Time *
                </label>
                <input
                  type="time"
                  required
                  value={generalCallTime}
                  onChange={(e) => setGeneralCallTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-[#141414] focus:border-[#141414] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">
                  Location *
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Hill View Studios"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-[#141414] focus:border-[#141414] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Shoot Day
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={shootDay}
                    onChange={(e) => setShootDay(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#141414] focus:border-[#141414] focus:outline-none"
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
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-[#141414] focus:border-[#141414] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Scenes */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Scenes
              </h3>
              <button
                type="button"
                onClick={addScene}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#f3f4f6] px-3 py-1 text-xs font-medium text-[#141414] hover:bg-slate-200"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Scene</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {scenes.map((scene, idx) => (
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
                    onChange={(e) => updateScene(idx, 'time', e.target.value)}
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
            </div>
          </div>

          {/* Cast */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Cast (Optional)
              </h3>
              <button
                type="button"
                onClick={addCastRow}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#f3f4f6] px-3 py-1 text-xs font-medium text-[#141414] hover:bg-slate-200"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Cast</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {castRows.map((cast, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-200/80 bg-[#fafafa] p-2.5"
                >
                  <input
                    type="text"
                    placeholder="Actor name"
                    value={cast.name}
                    onChange={(e) => updateCastRow(idx, 'name', e.target.value)}
                    className="col-span-4 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Character"
                    value={cast.role}
                    onChange={(e) => updateCastRow(idx, 'role', e.target.value)}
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
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-slate-200 px-5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-full bg-[#141414] px-5 py-2 text-xs font-medium text-white hover:bg-[#262626] disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save Call Sheet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
