import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Calendar, Clock, MapPin, Plus, Trash2, X } from 'lucide-react';
import { ClapperboardIcon } from './Icons';
import ConfirmDeleteModal from './ConfirmDeleteModal';

export default function EditCallSheetModal({
  isOpen,
  onClose,
  callSheet,
  onUpdated,
  onDeleted,
}) {
  const [activeSection, setActiveSection] = useState('members');
  const [productionTitle, setProductionTitle] = useState('');
  const [shootDay, setShootDay] = useState(1);
  const [totalDays, setTotalDays] = useState(1);
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [generalCallTime, setGeneralCallTime] = useState('');
  const [scenes, setScenes] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [members, setMembers] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [deletedMemberIds, setDeletedMemberIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !callSheet) return;
    setError('');
    setConfirmDelete(false);
    setActiveSection('members');
    setProductionTitle(callSheet.productionTitle || '');
    setShootDay(callSheet.shootDay || 1);
    setTotalDays(callSheet.totalDays || 1);
    setDate(callSheet.date || '');
    setLocation(callSheet.location || '');
    setGeneralCallTime(callSheet.generalCallTime || '');
    setScenes(
      (callSheet.scenes || []).map((s) => ({
        sceneNumber: s.sceneNumber || '',
        description: s.description || '',
        time: s.time || '',
        pages: s.pages || '1',
        estDuration: s.estDuration || '1h',
      }))
    );
    setSchedule(
      (callSheet.schedule || []).map((item) => ({
        time: item.time || '',
        title: item.title || '',
        subtitle: item.subtitle || '',
      }))
    );
    const combined = [
      ...(callSheet.cast || []),
      ...(callSheet.crew || []),
    ].map((m) => ({
      _id: m._id,
      userId: m.userId || '',
      name: m.name || '',
      type: m.type || 'cast',
      role: m.role || '',
      department: m.department || (m.type === 'crew' ? 'Production' : 'Cast'),
      callTime: m.callTime || '07:00 AM',
      status: m.status || 'Confirmed',
    }));
    setMembers(combined);
    setDeletedMemberIds([]);

    fetch('/api/auth/users')
      .then((res) => (res.ok ? res.json() : []))
      .then((list) => {
        if (Array.isArray(list)) setAvailableUsers(list);
      })
      .catch(() => {});
  }, [isOpen, callSheet]);

  if (!isOpen || !callSheet) return null;

  const updateScene = (idx, field, value) => {
    setScenes((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s))
    );
  };

  const addScene = () => {
    setScenes((prev) => [
      ...prev,
      {
        sceneNumber: String(prev.length + 1),
        description: '',
        time: '09:00 AM',
        pages: '1',
        estDuration: '1h',
      },
    ]);
  };

  const removeScene = (idx) => {
    setScenes((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateScheduleItem = (idx, field, value) => {
    setSchedule((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const addScheduleItem = () => {
    setSchedule((prev) => [
      ...prev,
      { time: '09:00 AM', title: '', subtitle: '' },
    ]);
  };

  const removeScheduleItem = (idx) => {
    setSchedule((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateMember = (idx, field, value) => {
    setMembers((prev) =>
      prev.map((m, i) => {
        if (i !== idx) return m;
        const next = { ...m, [field]: value };
        if (
          field === 'type' &&
          value === 'cast' &&
          m.department === 'Production'
        ) {
          next.department = 'Cast';
        } else if (
          field === 'type' &&
          value === 'crew' &&
          m.department === 'Cast'
        ) {
          next.department = 'Production';
        }
        return next;
      })
    );
  };

  const addMember = () => {
    setMembers((prev) => [
      ...prev,
      {
        name: '',
        type: 'cast',
        role: '',
        department: 'Cast',
        callTime: generalCallTime || '07:00 AM',
        status: 'Confirmed',
      },
    ]);
  };

  const removeMember = (idx) => {
    const target = members[idx];
    if (target?._id) {
      setDeletedMemberIds((prev) => [...prev, target._id]);
    }
    setMembers((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (
      !productionTitle.trim() ||
      !date.trim() ||
      !location.trim() ||
      !generalCallTime.trim()
    ) {
      setError(
        'Production title, date, location, and general call time are required.'
      );
      return;
    }

    const cleanScenes = scenes
      .filter((s) => s.sceneNumber.trim() && s.description.trim())
      .map((s) => ({
        sceneNumber: s.sceneNumber.trim(),
        description: s.description.trim(),
        time: s.time.trim() || generalCallTime.trim(),
        pages: s.pages.trim() || '1',
        estDuration: s.estDuration.trim() || '1h',
      }));

    const cleanSchedule = schedule
      .filter((item) => item.time.trim() && item.title.trim())
      .map((item) => ({
        time: item.time.trim(),
        title: item.title.trim(),
        subtitle: item.subtitle.trim(),
      }));

    setSubmitting(true);
    try {
      const res = await fetch(`/api/callsheets/${callSheet._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productionTitle: productionTitle.trim(),
          shootDay: Number(shootDay) || 1,
          totalDays: Number(totalDays) || 1,
          date: date.trim(),
          location: location.trim(),
          generalCallTime: generalCallTime.trim(),
          scenes: cleanScenes,
          schedule: cleanSchedule,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Failed to update call sheet');
      }

      const updatedSheet = await res.json();

      const validMembers = members.filter(
        (m) => m.name.trim() && m.role.trim()
      );

      await Promise.all([
        ...deletedMemberIds.map((id) =>
          fetch(`/api/cast-crew/${id}`, { method: 'DELETE' })
        ),
        ...validMembers.map((m) => {
          const payload = {
            userId: m.userId || undefined,
            name: m.name.trim(),
            type: m.type,
            role: m.role.trim(),
            department:
              m.department.trim() ||
              (m.type === 'cast' ? 'Cast' : 'Production'),
            callTime: m.callTime.trim() || generalCallTime.trim(),
            status: m.status,
            callSheetId: callSheet._id,
          };
          if (m._id) {
            return fetch(`/api/cast-crew/${m._id}`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });
          }
          return fetch('/api/cast-crew', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
        }),
      ]);

      onUpdated(updatedSheet);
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
      aria-labelledby="edit-callsheet-title"
    >
      <div className="animate-modal flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-2xl">
        {/* Pinned Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f3f4f6] text-[#141414]">
              <ClapperboardIcon className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="edit-callsheet-title"
                className="text-base font-bold tracking-tight text-[#141414]"
              >
                Edit Call Sheet
              </h2>
              <p className="text-xs text-slate-500">
                Update shoot details on the left and switch between Cast &amp;
                Crew, Scenes, and Schedule on the right.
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
          id="edit-callsheet-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5"
        >
          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* LEFT COLUMN: Shoot Day Details */}
            <section className="space-y-3.5 lg:col-span-4">
              <h3 className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                Shoot Day Details
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Production / Film Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={productionTitle}
                    onChange={(e) => setProductionTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-[#fafafa] px-3.5 py-2 text-sm text-[#141414] focus:border-[#141414] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-700">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    <span>Date *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    placeholder="Fri, 13 Dec 2026"
                    className="w-full rounded-xl border border-slate-200 bg-[#fafafa] px-3 py-2 text-xs text-[#141414] focus:border-[#141414] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-700">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>General Call *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={generalCallTime}
                    onChange={(e) => setGeneralCallTime(e.target.value)}
                    placeholder="06:30 AM"
                    className="w-full rounded-xl border border-slate-200 bg-[#fafafa] px-3 py-2 text-xs text-[#141414] focus:border-[#141414] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="col-span-2">
                  <label className="mb-1 flex items-center gap-1 text-xs font-medium text-slate-700">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    <span>Location *</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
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
            </section>

            {/* RIGHT COLUMN: Tabbed Workspace for Cast & Crew / Scenes / Schedule */}
            <section className="flex flex-col lg:col-span-8 lg:border-l lg:border-slate-100 lg:pl-6">
              {/* Pill Tabs + Add Button */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center rounded-full bg-[#f1f3f5] p-1">
                  <button
                    type="button"
                    onClick={() => setActiveSection('members')}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      activeSection === 'members'
                        ? 'bg-[#141414] text-white shadow-2xs'
                        : 'text-slate-600 hover:text-[#141414]'
                    }`}
                  >
                    Cast &amp; Crew ({members.length})
                  </button>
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
                    onClick={() => setActiveSection('schedule')}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      activeSection === 'schedule'
                        ? 'bg-[#141414] text-white shadow-2xs'
                        : 'text-slate-600 hover:text-[#141414]'
                    }`}
                  >
                    Schedule ({schedule.length})
                  </button>
                </div>

                {activeSection === 'members' && (
                  <button
                    type="button"
                    onClick={addMember}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#f3f4f6] px-3 py-1.5 text-xs font-medium text-[#141414] hover:bg-slate-200"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Cast / Crew</span>
                  </button>
                )}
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
                {activeSection === 'schedule' && (
                  <button
                    type="button"
                    onClick={addScheduleItem}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#f3f4f6] px-3 py-1.5 text-xs font-medium text-[#141414] hover:bg-slate-200"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Item</span>
                  </button>
                )}
              </div>

              {/* Tab Content */}
              <div className="max-h-[420px] flex-1 space-y-2.5 overflow-y-auto pr-1">
                {activeSection === 'members' &&
                  (members.length === 0 ? (
                    <p className="rounded-2xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-400">
                      No cast or crew added yet. Click &ldquo;Add Cast /
                      Crew&rdquo; above.
                    </p>
                  ) : (
                    members.map((member, idx) => (
                      <div
                        key={member._id || `new-${idx}`}
                        className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-200/80 bg-[#fafafa] p-2.5 sm:grid-cols-12 sm:items-end"
                      >
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-[10.5px] font-medium text-slate-500">
                            Type
                          </label>
                          <select
                            value={member.type}
                            onChange={(e) =>
                              updateMember(idx, 'type', e.target.value)
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium focus:border-[#141414] focus:outline-none"
                          >
                            <option value="cast">Cast</option>
                            <option value="crew">Crew</option>
                          </select>
                        </div>

                        <div className="sm:col-span-3">
                          <label className="mb-1 block text-[10.5px] font-medium text-slate-500">
                            Name
                          </label>
                          <select
                            value={member.userId || ''}
                            onChange={(e) => {
                              const rolePool = availableUsers.filter(
                                (u) => u.role === member.type
                              );
                              const selected = rolePool.find(
                                (u) => u.id === e.target.value
                              );
                              setMembers((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        userId: selected?.id || '',
                                        name: selected?.name || '',
                                      }
                                    : item
                                )
                              );
                            }}
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium focus:border-[#141414] focus:outline-none"
                          >
                            <option value="">
                              {member.name
                                ? `${member.name} (unlinked)`
                                : `Select ${member.type} user...`}
                            </option>
                            {availableUsers
                              .filter((u) => u.role === member.type)
                              .map((u) => (
                                <option key={u.id} value={u.id}>
                                  {u.name} ({u.email})
                                </option>
                              ))}
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-[10.5px] font-medium text-slate-500">
                            {member.type === 'cast' ? 'Character' : 'Role'}
                          </label>
                          <input
                            type="text"
                            placeholder={
                              member.type === 'cast' ? 'Rahul' : 'Gaffer'
                            }
                            value={member.role}
                            onChange={(e) =>
                              updateMember(idx, 'role', e.target.value)
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-[10.5px] font-medium text-slate-500">
                            Dept
                          </label>
                          <input
                            type="text"
                            value={member.department}
                            onChange={(e) =>
                              updateMember(idx, 'department', e.target.value)
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-[10.5px] font-medium text-slate-500">
                            Call Time
                          </label>
                          <input
                            type="text"
                            placeholder="07:00 AM"
                            value={member.callTime}
                            onChange={(e) =>
                              updateMember(idx, 'callTime', e.target.value)
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold focus:border-[#141414] focus:outline-none"
                          />
                        </div>

                        <div className="flex justify-end sm:col-span-1 sm:justify-center sm:pb-1">
                          <button
                            type="button"
                            onClick={() => removeMember(idx)}
                            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            aria-label="Remove member"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  ))}

                {activeSection === 'scenes' &&
                  scenes.map((scene, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-200/80 bg-[#fafafa] p-2.5 sm:grid-cols-12 sm:items-end"
                    >
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[10.5px] font-medium text-slate-500">
                          Scene #
                        </label>
                        <input
                          type="text"
                          value={scene.sceneNumber}
                          onChange={(e) =>
                            updateScene(idx, 'sceneNumber', e.target.value)
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold focus:border-[#141414] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="mb-1 block text-[10.5px] font-medium text-slate-500">
                          Description
                        </label>
                        <input
                          type="text"
                          value={scene.description}
                          onChange={(e) =>
                            updateScene(idx, 'description', e.target.value)
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[10.5px] font-medium text-slate-500">
                          Time
                        </label>
                        <input
                          type="text"
                          value={scene.time}
                          onChange={(e) =>
                            updateScene(idx, 'time', e.target.value)
                          }
                          placeholder="08:00 AM"
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-1">
                        <label className="mb-1 block text-[10.5px] font-medium text-slate-500">
                          Pages
                        </label>
                        <input
                          type="text"
                          value={scene.pages}
                          onChange={(e) =>
                            updateScene(idx, 'pages', e.target.value)
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[10.5px] font-medium text-slate-500">
                          Est.
                        </label>
                        <input
                          type="text"
                          value={scene.estDuration}
                          onChange={(e) =>
                            updateScene(idx, 'estDuration', e.target.value)
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                        />
                      </div>
                      <div className="flex justify-end sm:col-span-1 sm:justify-center sm:pb-1">
                        <button
                          type="button"
                          onClick={() => removeScene(idx)}
                          className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          aria-label="Remove scene"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}

                {activeSection === 'schedule' &&
                  schedule.map((item, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-200/80 bg-[#fafafa] p-2.5 sm:grid-cols-12 sm:items-end"
                    >
                      <div className="sm:col-span-3">
                        <label className="mb-1 block text-[10.5px] font-medium text-slate-500">
                          Time
                        </label>
                        <input
                          type="text"
                          value={item.time}
                          onChange={(e) =>
                            updateScheduleItem(idx, 'time', e.target.value)
                          }
                          placeholder="06:30 AM"
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold focus:border-[#141414] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="mb-1 block text-[10.5px] font-medium text-slate-500">
                          Title
                        </label>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) =>
                            updateScheduleItem(idx, 'title', e.target.value)
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <label className="mb-1 block text-[10.5px] font-medium text-slate-500">
                          Subtitle
                        </label>
                        <input
                          type="text"
                          value={item.subtitle}
                          onChange={(e) =>
                            updateScheduleItem(idx, 'subtitle', e.target.value)
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#141414] focus:outline-none"
                        />
                      </div>
                      <div className="flex justify-end sm:col-span-1 sm:justify-center sm:pb-1">
                        <button
                          type="button"
                          onClick={() => removeScheduleItem(idx)}
                          className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          aria-label="Remove schedule item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          </div>
        </form>

        {/* Pinned Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 bg-white px-6 py-4">
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-rose-200 px-4 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete Call Sheet</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-slate-200 px-5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="edit-callsheet-form"
              disabled={submitting || deleting}
              className="cursor-pointer rounded-full bg-[#141414] px-6 py-2 text-xs font-medium text-white shadow-xs hover:bg-[#262626] disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>

      <ConfirmDeleteModal
        isOpen={confirmDelete}
        title="Delete Call Sheet?"
        message={`This will permanently delete "${callSheet.productionTitle} — Day ${callSheet.shootDay}" and its linked cast & crew.`}
        confirmLabel="Delete Call Sheet"
        loading={deleting}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          setDeleting(true);
          setError('');
          try {
            const res = await fetch(`/api/callsheets/${callSheet._id}`, {
              method: 'DELETE',
            });
            if (!res.ok) {
              const body = await res.json().catch(() => ({}));
              throw new Error(body.error || 'Delete failed');
            }
            setConfirmDelete(false);
            onDeleted?.(callSheet._id);
            onClose();
          } catch (err) {
            setError(err.message);
            setConfirmDelete(false);
          } finally {
            setDeleting(false);
          }
        }}
      />
    </div>,
    document.body
  );
}
