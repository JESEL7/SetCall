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

function formatAiError(err) {
  const raw = err?.message || 'AI request failed';
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.error?.message) {
      return parsed.error.message;
    }
  } catch {
    // Not JSON
  }
  return raw;
}

async function generateWithRetry(ai, params) {
  const models = ['gemini-3.5-flash-lite', 'gemini-2.5-flash-lite'];
  let lastErr;
  for (const model of models) {
    try {
      return await ai.models.generateContent({ ...params, model });
    } catch (err) {
      lastErr = err;
      const msg = err?.message || '';
      const isTransient = msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('429');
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
  },
  required: [
    'productionTitle',
    'date',
    'location',
    'generalCallTime',
    'scenes',
    'cast',
  ],
};

// POST /api/ai/parse-callsheet — Parse plain text into structured call sheet fields
router.post('/parse-callsheet', async (req, res) => {
  try {
    const { text } = req.body || {};
    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Please paste some text to parse.' });
    }

    const ai = getGeminiClient();
    const response = await generateWithRetry(ai, {
      contents: `Extract film call sheet information from the plain text below.
Return times in 24-hour HH:MM format (e.g. "06:30", "14:00").
If a field is not mentioned, return an empty string (or empty array).
If a scene time is missing, infer a sensible time or use "08:00".
If a cast call time is missing, use "07:00".

TEXT:
${text}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: parseSchema,
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (err) {
    res.status(500).json({ error: formatAiError(err) });
  }
});

// POST /api/ai/chat — Grounded SetCall AI assistant
router.post('/chat', async (req, res) => {
  try {
    const { message, history = [], callSheetId } = req.body || {};
    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const sheet = callSheetId
      ? await CallSheet.findById(callSheetId).lean()
      : await CallSheet.findOne().sort({ createdAt: -1 }).lean();

    let contextText = 'No call sheet is currently loaded.';
    if (sheet) {
      const members = await CastCrew.find({
        $or: [{ callSheetId: sheet._id }, { callSheetId: { $exists: false } }],
      }).lean();

      contextText = JSON.stringify(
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
      );
    }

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

    res.json({ reply: response.text || 'No response generated.' });
  } catch (err) {
    res.status(500).json({ error: formatAiError(err) });
  }
});

export default router;

