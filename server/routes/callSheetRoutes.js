import { Router } from 'express';
import CallSheet from '../models/CallSheet.js';
import CastCrew from '../models/CastCrew.js';

const router = Router();

// Helper to parse 12h time strings (e.g., "06:30 AM", "01:00 PM") for chronological sorting
function toMinutes(timeStr = '') {
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return Number.MAX_SAFE_INTEGER;
  let hours = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const period = match[3]?.toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + mins;
}

// GET /api/callsheets — List all call sheets (newest first)
router.get('/', async (_req, res) => {
  try {
    const sheets = await CallSheet.find().sort({ createdAt: -1 });
    res.json(sheets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function hydrateCallSheet(sheet) {
  const members = await CastCrew.find({
    $or: [{ callSheetId: sheet._id }, { callSheetId: { $exists: false } }],
  })
    .sort({ callTime: 1 })
    .lean();

  const sortedScenes = [...(sheet.scenes || [])].sort(
    (a, b) => toMinutes(a.time) - toMinutes(b.time)
  );
  const sortedSchedule = [...(sheet.schedule || [])].sort(
    (a, b) => toMinutes(a.time) - toMinutes(b.time)
  );

  const cast = members
    .filter((m) => m.type === 'cast')
    .sort((a, b) => toMinutes(a.callTime) - toMinutes(b.callTime));
  const crew = members
    .filter((m) => m.type === 'crew')
    .sort((a, b) => toMinutes(a.callTime) - toMinutes(b.callTime));

  return {
    ...sheet,
    scenes: sortedScenes,
    schedule: sortedSchedule,
    cast,
    crew,
    stats: {
      total: cast.length + crew.length,
      cast: cast.length,
      crew: crew.length,
      scenes: sortedScenes.length,
    },
  };
}

// GET /api/callsheets/latest — Active/latest call sheet with sorted scenes & cast/crew
router.get('/latest', async (_req, res) => {
  try {
    const sheet = await CallSheet.findOne().sort({ createdAt: -1 }).lean();
    if (!sheet) {
      return res.status(404).json({ error: 'No call sheets found' });
    }
    res.json(await hydrateCallSheet(sheet));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/callsheets/:id — Single hydrated call sheet by ID
router.get('/:id', async (req, res) => {
  try {
    const sheet = await CallSheet.findById(req.params.id).lean();
    if (!sheet) {
      return res.status(404).json({ error: 'Call sheet not found' });
    }
    res.json(await hydrateCallSheet(sheet));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/callsheets — Create a new call sheet
router.post('/', async (req, res) => {
  try {
    const created = await CallSheet.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/callsheets/:id — Update a call sheet (shoot day info, scenes, schedule)
router.patch('/:id', async (req, res) => {
  try {
    const updated = await CallSheet.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ error: 'Call sheet not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/callsheets/:id — Delete a call sheet
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await CallSheet.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Call sheet not found' });
    }
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
