import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { Type } from '@google/genai';
import { CAMPUS_LOCATIONS, FLOOR_DIRECTORY } from './src/data/campusLocations.ts';
import { DEPARTMENTS, MASTER_INSTITUTION } from './src/data/departments.ts';
import { CAMPUS_EVENTS, CAMPUS_NOTICES } from './src/data/campusLife.ts';
import { calculateCampusRoute } from './src/engine/routeEngine.ts';
import {
  GeminiFallbackError,
  generateWithGeminiFallback,
  getGeminiFallbackStatus,
} from './src/server/geminiFallback.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

function buildCampusKnowledgeContext(): string {
  const verifiedRooms = CAMPUS_LOCATIONS.filter(
    (l) => l.verificationStatus === 'verified_blueprint'
  )
    .map(
      (l) =>
        `${l.id}|${l.name}|Rm:${l.roomCode ?? '-'}|F${l.floor}|${l.wing}|${l.subcategory}|${l.hours ?? 'Campus hrs'}|${l.accessible ? 'Acc' : 'Stairs'}`
    )
    .join('\n');

  const unverifiedRooms = CAMPUS_LOCATIONS.filter(
    (l) => l.verificationStatus !== 'verified_blueprint'
  )
    .map((l) => `${l.id}|${l.name}|UNVERIFIED: ${l.description}`)
    .join('\n');

  const deptList = DEPARTMENTS.map(
    (d) => `${d.code}:${d.name}(${d.faculty},F:${d.primaryFloors.join(',') || 'Verify'})`
  ).join('\n');

  const floorSummary = FLOOR_DIRECTORY.map(
    (f) => `F${f.floor}(${f.label}): ${f.summary}`
  ).join('\n');

  const eventsList = CAMPUS_EVENTS.map(
    (e) => `${e.title}[${e.category}] ${e.date} ${e.time} @ ${e.venueName} (sample)`
  ).join('\n');

  const noticesList = CAMPUS_NOTICES.map(
    (n) => `${n.title}[${n.category},${n.date}]: ${n.summary} (sample)`
  ).join('\n');

  return `INSTITUTION: ${MASTER_INSTITUTION.fullName} (${MASTER_INSTITUTION.shortName}), Est. ${MASTER_INSTITUTION.established}, ${MASTER_INSTITUTION.address}.
FLOORS:
${floorSummary}

VERIFIED ROOMS (id|name|room|floor|wing|type|hours|access):
${verifiedRooms}

UNVERIFIED (DO NOT INVENT ROOM NUMBERS):
${unverifiedRooms}

DEPARTMENTS:
${deptList}

CIRCULATION: Central Lift Bank (step-free, F0-F6, Central/A-Wing); Accessible Entrance Ramp (F0 next to Rm 004); Main Staircase A (by lifts, F0-F6); B-Wing Staircase (B/Central junction, F0-F6).

SAMPLE EVENTS:
${eventsList}

SAMPLE NOTICES:
${noticesList}`;
}

const CAMPUS_CONTEXT = buildCampusKnowledgeContext();

function parseOrbiModelJson(rawText: string): {
  reply?: string;
  suggestedLocationIds?: string[];
  routeToLocationId?: string;
  routePreference?: string;
} {
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned) as Record<string, unknown>;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return {
        reply: typeof parsed.reply === 'string' ? parsed.reply : undefined,
        suggestedLocationIds: Array.isArray(parsed.suggestedLocationIds)
          ? parsed.suggestedLocationIds.filter((v): v is string => typeof v === 'string')
          : undefined,
        routeToLocationId:
          typeof parsed.routeToLocationId === 'string' ? parsed.routeToLocationId : undefined,
        routePreference:
          typeof parsed.routePreference === 'string' ? parsed.routePreference : undefined,
      };
    }
  } catch {
    // Fall through to plain-text handling when a fallback model answered outside JSON schema
  }

  return {
    reply:
      cleaned ||
      "I couldn't process that right now. Please try asking about a verified campus room or facility.",
  };
}

app.get('/api/health', (_req, res) => {
  const fallbackStatus = getGeminiFallbackStatus();
  res.json({
    ok: true,
    geminiConfigured: Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    ),
    activeModel: fallbackStatus.activeModel,
    fallbackChain: fallbackStatus.fallbackChain,
  });
});

app.post('/api/orbi', async (req, res) => {
  try {
    const body = req.body as {
      message?: string;
      history?: Array<{ sender: string; text: string }>;
      language?: string;
      userContext?: {
        role?: string;
        departmentId?: string;
        defaultRoutePreference?: string;
        currentFloor?: number;
      };
    };

    const userMessage = typeof body?.message === 'string' ? body.message.trim() : '';
    if (!userMessage || userMessage.length > 1000) {
      res.status(400).json({ error: 'Please enter a valid question (1–1000 characters).' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'GEMINI_NOT_CONFIGURED',
        message: 'Live Gemini API key is not configured on the server.',
      });
      return;
    }

    const langMap: Record<string, string> = {
      en: 'English',
      mr: 'Marathi (keep official English institution/department names accurate)',
      hi: 'Hindi (keep official English institution/department names accurate)',
    };
    const replyLanguage = langMap[body.language ?? 'en'] ?? 'English';

    const historyText = (body.history ?? [])
      .slice(-6)
      .map((m) => `${m.sender === 'user' ? 'User' : 'ORBI'}: ${m.text}`)
      .join('\n');

    const systemInstruction = `You are ORBI, the intelligent smart-campus guide for CampusVerse at ${MASTER_INSTITUTION.fullName} (VPPCOEVA).
Personality: Helpful, clear, friendly, concise, professional, and architectural-wayfinding precise. Never robotic or childish.
Reply language: ${replyLanguage}.

STRICT ACCURACY RULES:
1. ONLY use verified room numbers, floor numbers, wings, and campus data provided below.
2. NEVER invent room numbers, floor numbers, department rooms, building connections, or timings.
3. If the user asks about a space marked UNVERIFIED or not present in the dataset, respond honestly (e.g., "I don't have verified information about that location yet.") and suggest the closest verified alternative (such as Reception 016, Seminar Hall 216, or Administration Office 011–013).
4. If the user asks for directions or lift/step-free access to a verified room, set routeToLocationId to that location's exact id (first column before |) and set routePreference ('fastest', 'step_free', or 'lift_accessible').
5. Mention sample/demonstration status clearly when discussing sample events or notices.
6. Keep answers crisp (2–4 concise sentences or short structured guidance).

USER CONTEXT:
Role: ${body.userContext?.role ?? 'student'}, Department: ${body.userContext?.departmentId ?? 'general'}, Preferred Route Mode: ${body.userContext?.defaultRoutePreference ?? 'fastest'}.

VERIFIED CAMPUS KNOWLEDGE BASE:
${CAMPUS_CONTEXT}`;

    const promptContents = historyText
      ? `Recent conversation:\n${historyText}\n\nCurrent user question: ${userMessage}`
      : userMessage;

    const result = await generateWithGeminiFallback({
      apiKey,
      contents: promptContents,
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: {
            type: Type.STRING,
            description: 'Concise, grounded response from ORBI.',
          },
          suggestedLocationIds: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Up to 3 matching exact location ids (first column before |) from the knowledge base.',
          },
          routeToLocationId: {
            type: Type.STRING,
            description:
              'Exact location id (first column before |) if user asked for directions or how to reach a place, else empty string.',
          },
          routePreference: {
            type: Type.STRING,
            description: 'One of fastest, step_free, or lift_accessible.',
          },
        },
        required: ['reply'],
      },
    });

    const parsed = parseOrbiModelJson(result.text);

    const validLocIds = new Set(CAMPUS_LOCATIONS.map((l) => l.id));
    const filteredIds = (parsed.suggestedLocationIds ?? [])
      .filter((id) => validLocIds.has(id))
      .slice(0, 3);

    const routeTargetId =
      parsed.routeToLocationId && validLocIds.has(parsed.routeToLocationId)
        ? parsed.routeToLocationId
        : undefined;

    const routePref =
      parsed.routePreference === 'step_free' || parsed.routePreference === 'lift_accessible'
        ? parsed.routePreference
        : 'fastest';

    // If a verified mapped route was requested, verify it against the real route graph
    let verifiedRouteSummary = '';
    if (routeTargetId) {
      const targetLoc = CAMPUS_LOCATIONS.find((l) => l.id === routeTargetId);
      if (targetLoc?.mapNodeId) {
        const calc = calculateCampusRoute('n-f0-entrance', targetLoc.mapNodeId, routePref);
        if (calc) {
          verifiedRouteSummary = `\n\nRoute from Main Entrance (${routePref.replace('_', ' ')}): ~${calc.totalDistanceMeters} m · ~${calc.estimatedMinutes} min.`;
        }
      }
    }

    res.json({
      reply: `${parsed.reply ?? ''}${verifiedRouteSummary}`.trim(),
      mode: 'gemini_live',
      modelUsed: result.modelUsed,
      fallbackUsed: result.fallbackUsed,
      suggestedLocationIds: filteredIds,
      suggestedRoute: routeTargetId
        ? {
            fromId: 'main-entrance',
            toId: routeTargetId,
            preference: routePref,
          }
        : undefined,
    });
  } catch (err: unknown) {
    if (err instanceof GeminiFallbackError) {
      console.error(
        `[ORBI API Error] ${err.code} (${err.httpStatus}) after ${err.attempts.length} attempt(s): ${err.message}`
      );
      res.status(err.httpStatus).json({
        error: err.code,
        message: err.message,
        attemptedModels: err.attempts.map((a) => a.model),
      });
      return;
    }

    const message = err instanceof Error ? err.message : 'Unexpected ORBI service error.';
    console.error('[ORBI API Error]', message);
    res.status(502).json({
      error: 'GEMINI_UPSTREAM_ERROR',
      message,
    });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  const setGlbHeaders = (res: express.Response, filePath: string) => {
    if (filePath.endsWith('.glb')) {
      res.setHeader('Content-Type', 'model/gltf-binary');
    }
  };

  if (!isProd) {
    app.use(
      express.static(path.resolve(__dirname, 'public'), {
        setHeaders: setGlbHeaders,
      })
    );
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, { setHeaders: setGlbHeaders }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`CampusVerse server running on http://0.0.0.0:${port}`);
  });
}

startServer();
