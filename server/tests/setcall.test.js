import test, { after, before, describe } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import callSheetRoutes from '../routes/callSheetRoutes.js';
import castCrewRoutes from '../routes/castCrewRoutes.js';
import authRoutes from '../routes/authRoutes.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import User from '../models/User.js';
import aiRoutes, {
  fallbackChatReply,
  fallbackParseCallSheet,
  to24h,
} from '../routes/aiRoutes.js';

dotenv.config();

describe('SetCall AI Helper Unit Tests', () => {
  test('to24h converts 12-hour AM/PM times to 24-hour HH:MM', () => {
    assert.equal(to24h('06:30 AM'), '06:30');
    assert.equal(to24h('12:00 PM'), '12:00');
    assert.equal(to24h('12:15 AM'), '00:15');
    assert.equal(to24h('04:30 PM'), '16:30');
  });

  test('fallbackParseCallSheet extracts shoot details, scenes, cast, and crew', () => {
    const sample = `
Shoot for Test Film on 2026-12-28 at Kovalam Beach. General call time 06:00 AM.

Scene 1: Ext. Beachfront - Morning jog, 6:30 AM (1.5 pages, est 1h 30m)
Scene 2: Int. Cafe - Conversation, 1:30 PM (2 pages, est 2h)

Cast needed:
Arjun Nair as Dev - call 6:00 AM
Meera Menon as Maya - call 8:00 AM

Crew needed:
Rahul Menon - Director of Photography (Camera) - call 5:30 AM
`;

    const parsed = fallbackParseCallSheet(sample);
    assert.equal(parsed.productionTitle, 'Test Film');
    assert.equal(parsed.date, '2026-12-28');
    assert.equal(parsed.location, 'Kovalam Beach');
    assert.equal(parsed.generalCallTime, '06:00');

    assert.equal(parsed.scenes.length, 2);
    assert.equal(parsed.scenes[0].sceneNumber, '1');
    assert.equal(parsed.scenes[0].time, '06:30');
    assert.equal(parsed.scenes[1].time, '13:30');

    assert.equal(parsed.cast.length, 2);
    assert.equal(parsed.cast[0].name, 'Arjun Nair');
    assert.equal(parsed.cast[0].role, 'Dev');
    assert.equal(parsed.cast[0].callTime, '06:00');

    assert.equal(parsed.crew.length, 1);
    assert.equal(parsed.crew[0].name, 'Rahul Menon');
    assert.equal(parsed.crew[0].department, 'Camera');
  });

  test('fallbackChatReply answers general call, time queries, and WhatsApp drafts', () => {
    const sheet = {
      productionTitle: 'Test Film',
      shootDay: 3,
      totalDays: 10,
      date: 'Mon, 28 Dec 2026',
      location: 'Kovalam Beach',
      generalCallTime: '06:00 AM',
      managerName: 'Jesel',
      scenes: [
        { sceneNumber: '1', description: 'Ext. Beach', time: '06:30 AM' },
      ],
    };
    const members = [
      { name: 'Arjun Nair', role: 'Dev', type: 'cast', callTime: '06:00 AM' },
    ];

    const general = fallbackChatReply('What is the general call time?', sheet, members);
    assert.match(general, /06:00 AM/);

    const byTime = fallbackChatReply('Who is called at 06:00 AM?', sheet, members);
    assert.match(byTime, /Arjun Nair/);

    const whatsapp = fallbackChatReply('Draft a WhatsApp call message', sheet, members);
    assert.match(whatsapp, /Test Film/);
    assert.match(whatsapp, /Kovalam Beach/);
  });
});

describe('SetCall API Integration Tests', { skip: !process.env.MONGO_URI }, () => {
  let server;
  let baseUrl;
  let createdSheetId;
  let createdMemberId;
  let managerToken;
  let castToken;
  const testEmails = [
    `__test_mgr_${Date.now()}@setcall.test`,
    `__test_cast_${Date.now()}@setcall.test`,
  ];

  before(async () => {
    await mongoose.connect(process.env.MONGO_URI);
    const app = express();
    app.use(express.json());
    app.get('/api/health', (_req, res) =>
      res.json({ status: 'ok', dbConnected: mongoose.connection.readyState === 1 })
    );
    const requireManagerOnWrite = (req, res, next) =>
      req.method === 'GET' ? next() : requireRole('manager')(req, res, next);
    app.use('/api/auth', authRoutes);
    app.use('/api/callsheets', requireAuth, requireManagerOnWrite, callSheetRoutes);
    app.use('/api/cast-crew', requireAuth, requireManagerOnWrite, castCrewRoutes);
    app.use('/api/ai', requireAuth, requireRole('manager'), aiRoutes);

    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });

    // Sign up test manager and cast users
    const mgrSignup = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Manager',
        email: testEmails[0],
        password: 'password123',
        role: 'manager',
      }),
    });
    const mgrData = await mgrSignup.json();
    managerToken = mgrData.token;

    const castSignup = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Cast',
        email: testEmails[1],
        password: 'password123',
        role: 'cast',
      }),
    });
    const castData = await castSignup.json();
    castToken = castData.token;
  });

  after(async () => {
    if (createdSheetId && managerToken) {
      await fetch(`${baseUrl}/api/callsheets/${createdSheetId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${managerToken}` },
      }).catch(() => {});
    }
    await User.deleteMany({ email: { $in: testEmails } }).catch(() => {});
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.disconnect();
  });

  test('GET /api/health returns ok and connected DB', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.dbConnected, true);
  });

  test('Auth enforces signup/login, 401 unauthenticated, and 403 role access', async () => {
    const unauthRes = await fetch(`${baseUrl}/api/callsheets`);
    assert.equal(unauthRes.status, 401);

    const dupRes = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Duplicate',
        email: testEmails[0],
        password: 'password123',
        role: 'manager',
      }),
    });
    assert.equal(dupRes.status, 409);

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmails[0], password: 'password123' }),
    });
    assert.equal(loginRes.status, 200);
    const loginBody = await loginRes.json();
    assert.equal(loginBody.user.role, 'manager');

    const forbiddenRes = await fetch(`${baseUrl}/api/callsheets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${castToken}`,
      },
      body: JSON.stringify({ productionTitle: 'Blocked' }),
    });
    assert.equal(forbiddenRes.status, 403);
  });

  test('POST /api/callsheets rejects missing required fields with 400', async () => {
    const res = await fetch(`${baseUrl}/api/callsheets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${managerToken}`,
      },
      body: JSON.stringify({ productionTitle: 'Incomplete' }),
    });
    assert.equal(res.status, 400);
  });

  test('CallSheet + CastCrew CRUD, time-order sorting, and cascade delete', async () => {
    // 1. Create call sheet with intentionally unsorted scenes
    const createRes = await fetch(`${baseUrl}/api/callsheets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${managerToken}`,
      },
      body: JSON.stringify({
        productionTitle: '__TEST_AUTOMATED_FILM__',
        shootDay: 1,
        totalDays: 5,
        date: 'Mon, 28 Dec 2026',
        location: 'Test Studio',
        generalCallTime: '06:00 AM',
        scenes: [
          { sceneNumber: '2', description: 'Afternoon scene', time: '01:30 PM' },
          { sceneNumber: '1', description: 'Morning scene', time: '07:00 AM' },
        ],
        schedule: [
          { time: '01:30 PM', title: 'Scene 2' },
          { time: '06:00 AM', title: 'General Call' },
        ],
      }),
    });
    assert.equal(createRes.status, 201);
    const sheet = await createRes.json();
    createdSheetId = sheet._id;

    // 2. Add a cast member linked to this call sheet
    const memberRes = await fetch(`${baseUrl}/api/cast-crew`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${managerToken}`,
      },
      body: JSON.stringify({
        name: 'Test Actor',
        type: 'cast',
        role: 'Hero',
        callTime: '06:30 AM',
        callSheetId: createdSheetId,
      }),
    });
    assert.equal(memberRes.status, 201);
    const member = await memberRes.json();
    createdMemberId = member._id;
    assert.equal(member.initials, 'TA');

    // 3. Hydrated GET /api/callsheets/:id returns scenes & schedule sorted by time
    const getRes = await fetch(`${baseUrl}/api/callsheets/${createdSheetId}`, {
      headers: { Authorization: `Bearer ${managerToken}` },
    });
    assert.equal(getRes.status, 200);
    const hydrated = await getRes.json();
    assert.equal(hydrated.scenes[0].sceneNumber, '1');
    assert.equal(hydrated.scenes[1].sceneNumber, '2');
    assert.equal(hydrated.schedule[0].time, '06:00 AM');
    assert.equal(hydrated.cast.length, 1);

    // 4. PATCH /api/cast-crew/:id updates callTime
    const patchRes = await fetch(`${baseUrl}/api/cast-crew/${createdMemberId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${managerToken}`,
      },
      body: JSON.stringify({ callTime: '07:15 AM' }),
    });
    assert.equal(patchRes.status, 200);
    const patched = await patchRes.json();
    assert.equal(patched.callTime, '07:15 AM');

    // 5. GET /api/cast-crew/:id populates callSheetId with sorted scenes
    const singleMemberRes = await fetch(`${baseUrl}/api/cast-crew/${createdMemberId}`, {
      headers: { Authorization: `Bearer ${managerToken}` },
    });
    assert.equal(singleMemberRes.status, 200);
    const populated = await singleMemberRes.json();
    assert.equal(populated.callSheetId.scenes[0].sceneNumber, '1');

    // 6. DELETE /api/callsheets/:id cascade-deletes linked CastCrew
    const delRes = await fetch(`${baseUrl}/api/callsheets/${createdSheetId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${managerToken}` },
    });
    assert.equal(delRes.status, 200);
    createdSheetId = null;

    const checkMemberRes = await fetch(`${baseUrl}/api/cast-crew/${createdMemberId}`, {
      headers: { Authorization: `Bearer ${managerToken}` },
    });
    assert.equal(checkMemberRes.status, 404);
  });

  test('AI endpoints validate empty inputs with 400', async () => {
    const parseRes = await fetch(`${baseUrl}/api/ai/parse-callsheet`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${managerToken}`,
      },
      body: JSON.stringify({ text: '   ' }),
    });
    assert.equal(parseRes.status, 400);

    const chatRes = await fetch(`${baseUrl}/api/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${managerToken}`,
      },
      body: JSON.stringify({ message: '' }),
    });
    assert.equal(chatRes.status, 400);
  });
});
