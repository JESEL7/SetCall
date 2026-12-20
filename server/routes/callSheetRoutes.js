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

// GET /api/callsheets — List all call sheets (scoped by managerId or assigned Cast/Crew user)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.user?.role === 'manager') {
      filter.managerId = req.user.id;
    } else if (req.user?.role === 'cast' || req.user?.role === 'crew') {
      const assigned = await CastCrew.find({
        $or: [
          { userId: req.user.id },
          { name: req.user.name, type: req.user.role },
        ],
      })
        .select('callSheetId')
        .lean();
      const assignedIds = assigned.map((m) => m.callSheetId).filter(Boolean);
      if (assignedIds.length === 0) {
        return res.json([]);
      }
      filter._id = { $in: assignedIds };
      if (req.query.managerId) {
        filter.managerId = req.query.managerId;
      }
    } else {
      return res.json([]);
    }

    if (req.query.productionTitle) {
      filter.productionTitle = req.query.productionTitle;
    }
    const sort = req.query.productionTitle
      ? { shootDay: 1, createdAt: 1 }
      : { createdAt: -1 };
    const sheets = await CallSheet.find(filter).sort(sort);
    res.json(sheets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function hydrateCallSheet(sheet) {
  const memberFilter = sheet.managerId
    ? { callSheetId: sheet._id }
    : { $or: [{ callSheetId: sheet._id }, { callSheetId: { $exists: false } }] };

  const members = await CastCrew.find(memberFilter)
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
router.get('/latest', async (req, res) => {
  try {
    const filter = req.user?.role === 'manager' ? { managerId: req.user.id } : {};
    const sheet = await CallSheet.findOne(filter).sort({ createdAt: -1 }).lean();
    if (!sheet) {
      return res.status(404).json({ error: 'No call sheets found' });
    }
    res.json(await hydrateCallSheet(sheet));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/callsheets/production/:title/hydrated — All hydrated call sheets for a production sorted by shootDay
router.get('/production/:title/hydrated', async (req, res) => {
  try {
    const productionTitle = decodeURIComponent(req.params.title);
    const filter = { productionTitle };
    if (req.user?.role === 'manager') {
      filter.managerId = req.user.id;
    } else if (req.query.managerId) {
      filter.managerId = req.query.managerId;
    }
    const sheets = await CallSheet.find(filter)
      .sort({ shootDay: 1, createdAt: 1 })
      .lean();
    if (sheets.length === 0) {
      return res.status(404).json({ error: 'Production not found' });
    }
    const hydrated = await Promise.all(sheets.map(hydrateCallSheet));
    res.json(hydrated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/callsheets/:id — Single hydrated call sheet by ID
router.get('/:id', async (req, res) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user?.role === 'manager') {
      filter.managerId = req.user.id;
    }
    const sheet = await CallSheet.findOne(filter).lean();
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
    const created = await CallSheet.create({
      ...req.body,
      managerId: req.user.id,
      managerName: req.user.name || req.body.managerName,
    });
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/callsheets/:id — Update a call sheet (shoot day info, scenes, schedule)
router.patch('/:id', async (req, res) => {
  try {
    const updated = await CallSheet.findOneAndUpdate(
      { _id: req.params.id, managerId: req.user.id },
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

// DELETE /api/callsheets/production/:title — Delete an entire production (all shoot days + linked cast/crew)
router.delete('/production/:title', async (req, res) => {
  try {
    const productionTitle = decodeURIComponent(req.params.title);
    const sheets = await CallSheet.find({
      productionTitle,
      managerId: req.user.id,
    })
      .select('_id')
      .lean();
    if (sheets.length === 0) {
      return res.status(404).json({ error: 'Production not found' });
    }
    const sheetIds = sheets.map((s) => s._id);
    await CastCrew.deleteMany({ callSheetId: { $in: sheetIds } });
    await CallSheet.deleteMany({ _id: { $in: sheetIds } });
    res.json({
      deleted: true,
      productionTitle,
      deletedSheets: sheetIds.length,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/callsheets/:id — Delete a single call sheet and its linked cast/crew
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await CallSheet.findOneAndDelete({
      _id: req.params.id,
      managerId: req.user.id,
    });
    if (!deleted) {
      return res.status(404).json({ error: 'Call sheet not found' });
    }
    await CastCrew.deleteMany({ callSheetId: req.params.id });
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
