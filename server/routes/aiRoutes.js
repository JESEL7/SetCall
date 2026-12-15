import { Router } from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import CallSheet from '../models/CallSheet.js';
import CastCrew from '../models/CastCrew.js';

const router = Router();

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server/.env');
  }
  return new GoogleGenAI({ apiKey });
}

function to24h(timeStr = '') {
  const m = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!m) return '';
  let h = parseInt(m[1], 10);
  const min = m[2];
  const period = m[3]?.toUpperCase();
  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return `${String(h).padStart(2, '0')}:${min}`;
}

function fallbackParseCallSheet(text = '') {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let productionTitle = '';
  let date = '';
  let location = '';
  let generalCallTime = '';
  const scenes = [];
  const cast = [];
  const crew = [];

  const titleMatch = text.match(/shoot\s+for\s+(.+?)(?:\s+on\s+\d{4}-\d{2}-\d{2}|\s+at\s+|[.\n])/i);
  if (titleMatch) productionTitle = titleMatch[1].trim();

  const dateMatch = text.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (dateMatch) date = dateMatch[1];

  const locMatch = text.match(/\bat\s+([^.\n]+?)(?:\.|\n|$)/i);
  if (locMatch) location = locMatch[1].trim();

  const genCallMatch = text.match(/general\s+call(?:\s+time)?\s*[:\-]?\s*(\d{1,2}:\d{2}\s*(?:AM|PM)?)/i);
  if (genCallMatch) generalCallTime = to24h(genCallMatch[1]);

  let mode = '';
  for (const line of lines) {
    if (/^cast\b/i.test(line)) {
      mode = 'cast';
      continue;
    }
    if (/^crew\b/i.test(line)) {
      mode = 'crew';
      continue;
    }

    // Scene line: "Scene 1: Ext. Beach - Morning, 6:30 AM (1.5 pages, est 1h 30m)"
    const sceneMatch = line.match(/^scene\s+(\w+)\s*[:\-]\s*(.+)$/i);
    if (sceneMatch) {
      const sceneNumber = sceneMatch[1];
      let rest = sceneMatch[2];
      const pagesMatch = rest.match(/([\d.]+)\s*pages?/i);
      const estMatch = rest.match(/est\.?\s*([^,)]+)/i);
      const timeMatch = rest.match(/(\d{1,2}:\d{2}\s*(?:AM|PM)?)/i);
      rest = rest
        .replace(/\([^)]*\)/g, '')
        .replace(/,?\s*\d{1,2}:\d{2}\s*(?:AM|PM)?/gi, '')
        .trim()
        .replace(/[,\-]+$/, '')
        .trim();
      scenes.push({
        sceneNumber,
        description: rest || `Scene ${sceneNumber}`,
        time: timeMatch ? to24h(timeMatch[1]) || '08:00' : '08:00',
        pages: pagesMatch ? pagesMatch[1] : '1',
        estDuration: estMatch ? estMatch[1].trim() : '1h',
      });
      continue;
    }

    if (mode === 'cast' || /\bas\b/i.test(line)) {
      const castMatch = line.match(
        /^(.+?)\s+as\s+(.+?)(?:\s*[-–,]\s*(?:call\s*)?(\d{1,2}:\d{2}\s*(?:AM|PM)?))?$/i
      );
      if (castMatch) {
        cast.push({
          name: castMatch[1].trim(),
          role: castMatch[2].trim(),
          callTime: castMatch[3] ? to24h(castMatch[3]) || '07:00' : '07:00',
        });
        continue;
      }
    }

    if (mode === 'crew') {
      const crewMatch = line.match(
        /^(.+?)\s*[-–]\s*(.+?)(?:\(([^)]+)\))?(?:\s*[-–,]\s*(?:call\s*)?(\d{1,2}:\d{2}\s*(?:AM|PM)?))?$/i
      );
      if (crewMatch) {
        crew.push({
          name: crewMatch[1].trim(),
          role: crewMatch[2].trim(),
          department: crewMatch[3]?.trim() || 'Production',
          callTime: crewMatch[4] ? to24h(crewMatch[4]) || '06:30' : '06:30',
        });
      }
    }
  }

  return {
    productionTitle,
    date,
    location,
    generalCallTime,
    scenes,
    cast,
    crew,
  };
}

function fallbackChatReply(message = '', sheet, members = []) {
  if (!sheet) {
    return 'No call sheet is currently selected. Please select or create a production first.';
  }

  const q = message.toLowerCase();
  const cast = members.filter((m) => m.type === 'cast');
  const crew = members.filter((m) => m.type === 'crew');

  if (q.includes('whatsapp') || q.includes('sms') || q.includes('draft') || q.includes('message')) {
    const lines = [
      `*${sheet.productionTitle} — Day ${sheet.shootDay} Call Sheet*`,
      `Date: ${sheet.date}`,
      `Location: ${sheet.location}`,
      `General Call: ${sheet.generalCallTime}`,
      '',
      '*Scenes:*',
      ...(sheet.scenes || []).map(
        (s) => `• Scene ${s.sceneNumber} (${s.time}): ${s.description}`
      ),
    ];
    if (cast.length > 0) {
      lines.push('', '*Cast Call Times:*');
      cast.forEach((c) => lines.push(`• ${c.name} (${c.role}): ${c.callTime}`));
    }
    return lines.join('\n');
  }

  if (q.includes('general call')) {
    return `The general call time for **${sheet.productionTitle}** (Day ${sheet.shootDay}) is **${sheet.generalCallTime}**.`;
  }

  const timeQuery = q.match(/(\d{1,2}:\d{2}\s*(?:am|pm)?)/i);
  if (timeQuery) {
    const target = timeQuery[1].toLowerCase();
    const matched = members.filter((m) =>
      m.callTime.toLowerCase().includes(target)
    );
    if (matched.length === 0) {
      return `No cast or crew members have a call time at **${timeQuery[1].toUpperCase()}** on Day ${sheet.shootDay}.`;
    }
    return `Called at **${timeQuery[1].toUpperCase()}**:\n${matched
      .map((m) => `* **${m.name}** (${m.role})`)
      .join('\n')}`;
  }

  const sceneSummary = (sheet.scenes || [])
    .map((s) => `* **${s.time}** — Scene ${s.sceneNumber}: ${s.description}`)
    .join('\n');

  return [
    `**${sheet.productionTitle}** — Day ${sheet.shootDay} of ${sheet.totalDays}`,
    `* **Date:** ${sheet.date}`,
    `* **Location:** ${sheet.location}`,
    `* **General Call Time:** ${sheet.generalCallTime}`,
    `* **Manager:** ${sheet.managerName || 'Jesel'}`,
    `* **Team:** ${cast.length} Cast, ${crew.length} Crew`,
    sceneSummary ? `\n**Scenes:**\n${sceneSummary}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

async function generateWithRetry(ai, params) {
  const attempts = [
    { model: 'gemini-3.8-flash', delayMs: 0 },
    { model: 'gemini-3.5-flash-lite', delayMs: 0 },
    { model: 'gemini-3.5-flash-lite', delayMs: 1200 },
  ];
  let lastErr;
  for (const { model, delayMs } of attempts) {
    if (delayMs > 0) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
    try {
      const config = { ...(params.config || {}) };
      if (model === 'gemini-3.8-flash' && params.fast) {
        config.thinkingConfig = { thinkingLevel: 'LOW' };
      }
      const call = ai.models.generateContent({
        contents: params.contents,
        config,
        model,
      });
      const timeoutMs = model === 'gemini-3.8-flash' ? 8000 : 12000;
      return await Promise.race([
        call,
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('503 Model timeout')), timeoutMs)
        ),
      ]);
    } catch (err) {
      lastErr = err;
      const msg = err?.message || '';
      const isTransient =
        msg.includes('503') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('429') ||
        msg.includes('404') ||
        msg.includes('NOT_FOUND') ||
        msg.includes('timeout');
      if (!isTransient) throw err;
    }
  }
  throw lastErr;
}

const parseSchema = {
  type: Type.OBJECT,
  properties: {
    productionTitle: {
      type: Type.STRING,
      description: 'Film or production title if mentioned, otherwise empty string',
    },
    date: {
      type: Type.STRING,
      description: 'ISO date YYYY-MM-DD if mentioned, otherwise empty string',
    },
    location: {
      type: Type.STRING,
      description: 'Shoot location or venue if mentioned, otherwise empty string',
    },
    generalCallTime: {
      type: Type.STRING,
      description: '24-hour HH:MM format e.g. 06:30, or empty string',
    },
    scenes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          sceneNumber: { type: Type.STRING },
          description: { type: Type.STRING },
          time: {
            type: Type.STRING,
            description: '24-hour HH:MM format e.g. 08:00',
          },
          pages: { type: Type.STRING },
          estDuration: { type: Type.STRING },
        },
        required: ['sceneNumber', 'description', 'time'],
      },
    },
    cast: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          role: {
            type: Type.STRING,
            description: 'Character name',
          },
          callTime: {
            type: Type.STRING,
            description: '24-hour HH:MM format e.g. 07:00',
          },
        },
        required: ['name', 'role', 'callTime'],
      },
    },
    crew: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          role: {
            type: Type.STRING,
            description: 'Job title e.g. Director of Photography, Gaffer',
          },
          department: {
            type: Type.STRING,
            description: 'Department e.g. Camera, Direction, Lighting, Sound',
          },
          callTime: {
            type: Type.STRING,
            description: '24-hour HH:MM format e.g. 06:30',
          },
        },
        required: ['name', 'role', 'department', 'callTime'],
      },
    },
  },
  required: [
    'productionTitle',
    'date',
    'location',
    'generalCallTime',
    'scenes',
    'cast',
    'crew',
  ],
};

// POST /api/ai/parse-callsheet — Parse plain text into structured call sheet fields
router.post('/parse-callsheet', async (req, res) => {
  const { text } = req.body || {};
  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Please paste some text to parse.' });
  }

  try {
    const ai = getGeminiClient();
    const response = await generateWithRetry(ai, {
      fast: true,
      contents: `Extract film call sheet information from the plain text below.
Return times in 24-hour HH:MM format (e.g. "06:30", "14:00").
If a field is not mentioned, return an empty string (or empty array).
If a scene time is missing, infer a sensible time or use "08:00".
If a cast call time is missing, use "07:00".

TEXT:
${text}`,
      config: {
        temperature: 0.1,
        responseMimeType: 'application/json',
        responseSchema: parseSchema,
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch {
    // Seamless local fallback if Gemini API is temporarily unavailable (503/429)
    return res.json(fallbackParseCallSheet(text));
  }
});

// POST /api/ai/chat — Grounded SetCall AI assistant
router.post('/chat', async (req, res) => {
  const { message, history = [], callSheetId } = req.body || {};
  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  let sheet = null;
  let members = [];

  try {
    sheet = callSheetId
      ? await CallSheet.findById(callSheetId).lean()
      : await CallSheet.findOne().sort({ createdAt: -1 }).lean();

    if (sheet) {
      members = await CastCrew.find({
        $or: [{ callSheetId: sheet._id }, { callSheetId: { $exists: false } }],
      }).lean();
    }
  } catch (dbErr) {
    return res.status(500).json({ error: dbErr.message });
  }

  const contextText = sheet
    ? JSON.stringify(
        {
          productionTitle: sheet.productionTitle,
          shootDay: sheet.shootDay,
          totalDays: sheet.totalDays,
          date: sheet.date,
          location: sheet.location,
          generalCallTime: sheet.generalCallTime,
          managerName: sheet.managerName,
          scenes: sheet.scenes,
          schedule: sheet.schedule,
          cast: members.filter((m) => m.type === 'cast'),
          crew: members.filter((m) => m.type === 'crew'),
        },
        null,
        2
      )
    : 'No call sheet is currently loaded.';

  try {
    const ai = getGeminiClient();
    const contents = [
      ...history.slice(-8).map((h) => ({
        role: h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: h.content }],
      })),
      { role: 'user', parts: [{ text: message }] },
    ];

    const response = await generateWithRetry(ai, {
      contents,
      config: {
        temperature: 0.3,
        systemInstruction: `You are SetCall AI, an experienced 1st AD / Production Assistant for the SetCall call sheet app.
Guidelines for high-quality responses:
- Base every answer strictly on the ACTIVE CALL SHEET DATA below. Never invent scenes, cast, crew, or times.
- Be concise, structured, and easy to scan on a phone.
- When summarizing a shoot day, include: Production & Day, Date & Location, General Call Time, Manager, key Schedule/Scenes in chronological order, and Cast/Crew headcount (mention if cast/crew is not yet added).
- When asked to draft a WhatsApp/SMS call message, format it cleanly with line breaks so it can be copied and sent immediately.
- Use simple **bold** labels and short bullet points where helpful; avoid long paragraphs.

ACTIVE CALL SHEET DATA:
${contextText}`,
      },
    });

    return res.json({ reply: response.text || fallbackChatReply(message, sheet, members) });
  } catch {
    // Seamless grounded fallback if Gemini API is temporarily unavailable (503/429)
    return res.json({ reply: fallbackChatReply(message, sheet, members) });
  }
});

export { to24h, fallbackParseCallSheet, fallbackChatReply };
export default router;
