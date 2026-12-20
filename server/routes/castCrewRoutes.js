import { Router } from 'express';
import CastCrew from '../models/CastCrew.js';

const router = Router();

// GET /api/cast-crew — List cast & crew (optional ?type=cast|crew, ?callSheetId=..., ?managerId=..., ?search=...)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.user?.role === 'manager') {
      filter.managerId = req.user.id;
    } else if (req.user?.role === 'cast' || req.user?.role === 'crew') {
      filter.$or = [
        { userId: req.user.id },
        { name: req.user.name, type: req.user.role },
      ];
      if (req.query.managerId) {
        filter.managerId = req.query.managerId;
      }
    } else {
      return res.json([]);
    }

    if (req.query.type === 'cast' || req.query.type === 'crew') {
      filter.type = req.query.type;
    }
    if (req.query.callSheetId) {
      filter.callSheetId = req.query.callSheetId;
    }
    if (req.query.search) {
      const regex = new RegExp(req.query.search, 'i');
      filter.$or = [{ name: regex }, { role: regex }, { department: regex }];
    }

    const members = await CastCrew.find(filter).sort({ name: 1 });
    res.json(members);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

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

// GET /api/cast-crew/:id — Get single member details with time-sorted call sheet
router.get('/:id', async (req, res) => {
  try {
    const member = await CastCrew.findById(req.params.id)
      .populate('callSheetId')
      .lean();
    if (!member) {
      return res.status(404).json({ error: 'Cast/Crew member not found' });
    }
    if (member.callSheetId) {
      member.callSheetId.scenes = [...(member.callSheetId.scenes || [])].sort(
        (a, b) => toMinutes(a.time) - toMinutes(b.time)
      );
      member.callSheetId.schedule = [
        ...(member.callSheetId.schedule || []),
      ].sort((a, b) => toMinutes(a.time) - toMinutes(b.time));
    }
    res.json(member);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/cast-crew — Add a cast or crew member
router.post('/', async (req, res) => {
  try {
    const created = await CastCrew.create({
      ...req.body,
      managerId: req.user.id,
    });
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/cast-crew/:id — Update a cast or crew member (e.g. callTime, status, role)
router.patch('/:id', async (req, res) => {
  try {
    const updated = await CastCrew.findOneAndUpdate(
      { _id: req.params.id, managerId: req.user.id },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ error: 'Cast/Crew member not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/cast-crew/:id — Remove a cast or crew member
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await CastCrew.findOneAndDelete({
      _id: req.params.id,
      managerId: req.user.id,
    });
    if (!deleted) {
      return res.status(404).json({ error: 'Cast/Crew member not found' });
    }
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
