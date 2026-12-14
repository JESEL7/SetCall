import { Router } from 'express';
import CastCrew from '../models/CastCrew.js';

const router = Router();

// GET /api/cast-crew — List cast & crew (optional ?type=cast|crew, ?callSheetId=..., ?search=...)
router.get('/', async (req, res) => {
  try {
    const filter = {};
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

// GET /api/cast-crew/:id — Get single member details
router.get('/:id', async (req, res) => {
  try {
    const member = await CastCrew.findById(req.params.id).populate('callSheetId');
    if (!member) {
      return res.status(404).json({ error: 'Cast/Crew member not found' });
    }
    res.json(member);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/cast-crew — Add a cast or crew member
router.post('/', async (req, res) => {
  try {
    const created = await CastCrew.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/cast-crew/:id — Update a cast or crew member (e.g. callTime, status, role)
router.patch('/:id', async (req, res) => {
  try {
    const updated = await CastCrew.findByIdAndUpdate(
      req.params.id,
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
    const deleted = await CastCrew.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Cast/Crew member not found' });
    }
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
