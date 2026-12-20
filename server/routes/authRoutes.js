import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import CastCrew from '../models/CastCrew.js';
import CallSheet from '../models/CallSheet.js';
import { requireAuth, signAuthToken } from '../middleware/auth.js';

const router = Router();
const VALID_ROLES = ['manager', 'cast', 'crew'];

function formatUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, role } = req.body || {};

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Full name is required.' });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ message: 'Email address is required.' });
    }
    if (!password || password.length < 6) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 6 characters.' });
    }
    if (!VALID_ROLES.includes(role)) {
      return res
        .status(400)
        .json({ message: 'Role must be manager, cast, or crew.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res
        .status(409)
        .json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role,
    });

    const token = signAuthToken(user);
    return res.status(201).json({ token, user: formatUser(user) });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Sign up failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signAuthToken(user);
    return res.json({ token, user: formatUser(user) });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Login failed' });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// GET /api/auth/managers — List Production Managers (for Cast/Crew, only managers who assigned them)
router.get('/managers', requireAuth, async (req, res) => {
  try {
    let managerFilter = { role: 'manager' };

    if (req.user?.role === 'cast' || req.user?.role === 'crew') {
      const assignedMembers = await CastCrew.find({
        $or: [
          { userId: req.user.id },
          { name: req.user.name, type: req.user.role },
        ],
      })
        .select('callSheetId managerId')
        .lean();

      const sheetIds = assignedMembers
        .map((m) => m.callSheetId)
        .filter(Boolean);
      const sheetManagers = sheetIds.length
        ? await CallSheet.find({ _id: { $in: sheetIds } })
            .distinct('managerId')
        : [];
      const memberManagers = assignedMembers
        .map((m) => m.managerId)
        .filter(Boolean);
      const allowedManagerIds = [...new Set([...sheetManagers, ...memberManagers].map(String))];

      if (allowedManagerIds.length === 0) {
        return res.json([]);
      }
      managerFilter = { _id: { $in: allowedManagerIds }, role: 'manager' };
    }

    const managers = await User.find(managerFilter)
      .select('_id name email')
      .sort({ name: 1 })
      .lean();
    res.json(
      managers.map((m) => ({
        id: String(m._id),
        name: m.name,
        email: m.email,
      }))
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/users?role=cast|crew — List registered users by role for assignment dropdowns
router.get('/users', requireAuth, async (req, res) => {
  try {
    const filter = {};
    if (req.query.role && VALID_ROLES.includes(req.query.role)) {
      filter.role = req.query.role;
    } else {
      filter.role = { $in: ['cast', 'crew'] };
    }
    const users = await User.find(filter)
      .select('_id name email role')
      .sort({ name: 1 })
      .lean();
    res.json(
      users.map((u) => ({
        id: String(u._id),
        name: u.name,
        email: u.email,
        role: u.role,
      }))
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
