import { LanguageCode, OrbiMessage, RoutePreference, UserPreferences } from '../types/campus';
import { CAMPUS_LOCATIONS, getFloorLabel } from '../data/campusLocations';
import { DEPARTMENTS } from '../data/departments';
import { CAMPUS_EVENTS, CAMPUS_FAQS, CAMPUS_NOTICES } from '../data/campusLife';
import { calculateCampusRoute } from '../engine/routeEngine';

export interface OrbiResponsePayload {
  text: string;
  mode: 'gemini_live' | 'local_fallback' | 'error';
  modelUsed?: string;
  fallbackUsed?: boolean;
  suggestedLocationIds?: string[];
  suggestedRoute?: {
    fromId?: string;
    toId: string;
    preference?: RoutePreference;
  };
  errorDetail?: string;
}

/**
 * Honest local-data fallback assistant used strictly when offline or when server-side Gemini is unavailable.
 * Grounded exclusively in verified blueprint rooms, A* route engine, and local campus datasets.
 */
export function runLocalOrbiAssistant(
  query: string,
  prefs: UserPreferences
): OrbiResponsePayload {
  const q = query.toLowerCase().trim();
  const wantsLift =
    q.includes('lift') || q.includes('elevator') || q.includes('step-free') || q.includes('step free') || q.includes('wheelchair') || q.includes('accessible');
  const pref: RoutePreference = wantsLift
    ? 'lift_accessible'
    : prefs.defaultRoutePreference;

  // 1. Check for events / activities
  if (q.includes('event') || q.includes('hackathon') || q.includes('exhibition') || q.includes('workshop') || q.includes('fest') || q.includes('happening')) {
    const upcoming = CAMPUS_EVENTS.slice(0, 3)
      .map((e) => `• ${e.title} (${e.date}, ${e.time}) — ${e.venueName}`)
      .join('\n');
    return {
      text: `Here are upcoming sample Campus Life events at VPPCOEVA:\n${upcoming}\n\nOpen Campus Life to browse all ${CAMPUS_EVENTS.length} events or register your seat.`,
      mode: 'local_fallback',
      suggestedLocationIds: ['room-216', 'room-411-412', 'room-019'],
    };
  }

  // 2. Check for notices / scholarships / exam updates
  if (q.includes('notice') || q.includes('announcement') || q.includes('scholarship')) {
    const relevant = CAMPUS_NOTICES.slice(0, 2)
      .map((n) => `• ${n.title} (${n.date}): ${n.summary}`)
      .join('\n');
    return {
      text: `Latest sample campus notices:\n${relevant}\n\nFor official verification, visit Administration Office (Rooms 011–013) on the Ground Floor.`,
      mode: 'local_fallback',
      suggestedLocationIds: ['room-011-012', 'room-003'],
    };
  }

  // 3. Check for washroom / water / restroom
  if (q.includes('washroom') || q.includes('toilet') || q.includes('restroom') || q.includes('water')) {
    return {
      text: 'Washrooms and drinking water points are verified on every floor (Ground through Sixth Floor) adjacent to both the Central Lift Lobby and the B-Wing junction.',
      mode: 'local_fallback',
      suggestedLocationIds: ['washrooms-all'],
      suggestedRoute: { fromId: 'main-entrance', toId: 'washrooms-all', preference: pref },
    };
  }

  // 4. Direct room number or keyword match against verified + unverified campus locations
  const scored = CAMPUS_LOCATIONS.map((loc) => {
    let score = 0;
    const haystack = `${loc.name} ${loc.roomCode ?? ''} ${loc.subcategory} ${loc.description} ${loc.wing}`.toLowerCase();
    if (loc.roomCode && q.includes(loc.roomCode.toLowerCase())) score += 10;
    const tokens = q.split(/\s+/).filter((t) => t.length > 2 && !['where', 'how', 'reach', 'find', 'show', 'the', 'using', 'near', 'nearest', 'room', 'get'].includes(t));
    for (const token of tokens) {
      if (loc.name.toLowerCase().includes(token)) score += 5;
      else if (loc.subcategory.toLowerCase().includes(token)) score += 4;
      else if (haystack.includes(token)) score += 2;
    }
    // Special aliases
    if (q.includes('placement') && loc.id === 'room-215') score += 8;
    if (q.includes('exam') && loc.id === 'room-003') score += 8;
    if (q.includes('canteen') || q.includes('food') || q.includes('cafeteria')) {
      if (loc.id === 'room-006b') score += 8;
    }
    if (q.includes('library') && (loc.id === 'room-113' || loc.id === 'room-616')) score += 7;
    if (q.includes('principal') && (loc.id === 'room-010' || loc.id === 'room-615')) score += 7;
    if (q.includes('first aid') || q.includes('medical')) {
      if (loc.id === 'room-018') score += 8;
    }
    if (q.includes('computer') && (loc.id === 'room-019' || loc.id === 'room-301-303')) score += 6;
    if (q.includes('auditorium') && (loc.id === 'unv-auditorium' || loc.id === 'room-216')) score += 7;
    if (q.includes('seminar') && (loc.id === 'room-216' || loc.id === 'room-602')) score += 7;
    if (q.includes('drawing') && loc.id === 'room-402-403') score += 8;
    if (q.includes('workshop') && loc.id === 'room-001') score += 7;
    if (q.includes('lift') && loc.id === 'central-lifts') score += 6;
    return { loc, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length > 0) {
    const top = scored[0].loc;
    const topIds = scored.slice(0, 3).map((s) => s.loc.id);

    if (top.verificationStatus !== 'verified_blueprint') {
      const altNote =
        top.id === 'unv-auditorium'
          ? ' For verified indoor halls in the main building, Seminar Hall 216 (2nd Floor, A-Wing) and Seminar Hall 602 (6th Floor, B-Wing) are mapped.'
          : '';
      return {
        text: `I don't have a blueprint-verified room number for ${top.name} yet. ${top.description}${altNote}`,
        mode: 'local_fallback',
        suggestedLocationIds: top.id === 'unv-auditorium' ? ['room-216', 'room-602'] : [top.id, 'room-016'],
      };
    }

    let routeSnippet = '';
    if (top.mapNodeId && top.id !== 'main-entrance') {
      const route = calculateCampusRoute('n-f0-entrance', top.mapNodeId, pref);
      if (route) {
        const modeLabel = pref === 'lift_accessible' ? 'lift-accessible' : pref === 'step_free' ? 'step-free' : 'fastest';
        routeSnippet = `\n\nEstimated ${modeLabel} route from Main Entrance: ~${route.totalDistanceMeters} m (~${route.estimatedMinutes} min). ${
          wantsLift ? 'Uses the step-free Central Lift Bank between Central Wing and A-Wing.' : ''
        }`;
      }
    }

    return {
      text: `${top.name}${top.roomCode ? ` (Room ${top.roomCode})` : ''} is verified on ${getFloorLabel(top.floor)}, ${top.wing}${top.areaSqm ? ` (${top.areaSqm} sq.m)` : ''}. ${top.description}${routeSnippet}`,
      mode: 'local_fallback',
      suggestedLocationIds: topIds,
      suggestedRoute: top.mapNodeId
        ? { fromId: 'main-entrance', toId: top.id, preference: pref }
        : undefined,
    };
  }

  // 5. Check departments
  const matchedDept = DEPARTMENTS.find(
    (d) =>
      q.includes(d.code.toLowerCase()) ||
      q.includes(d.shortName.toLowerCase()) ||
      q.includes(d.name.toLowerCase())
  );
  if (matchedDept) {
    const floorText =
      matchedDept.primaryFloors.length > 0
        ? `Primary floors: ${matchedDept.primaryFloors.map((f) => getFloorLabel(f)).join(', ')}.`
        : 'Located within the VPP Education Complex.';
    return {
      text: `${matchedDept.name} (${matchedDept.code}, Est. ${matchedDept.established}): ${matchedDept.description} ${floorText} Note: ${matchedDept.verificationNote}`,
      mode: 'local_fallback',
      suggestedLocationIds: matchedDept.hodOfficeRoomId ? [matchedDept.hodOfficeRoomId] : ['room-016'],
    };
  }

  // 6. Check FAQs
  const matchedFaq = CAMPUS_FAQS.find((f) =>
    f.q
      .toLowerCase()
      .split(/\s+/)
      .some((w) => w.length > 4 && q.includes(w))
  );
  if (matchedFaq) {
    return {
      text: matchedFaq.a,
      mode: 'local_fallback',
    };
  }

  // 7. Honest unknown response — never fabricate!
  return {
    text: "I don't have verified information about that location or query yet. Try asking for a verified room (such as Central Library 113, Exam Section 003, Placement Cell 215, Canteen 006-B, or Seminar Hall 216), or visit Reception & Waiting Area (Room 016, Ground Floor A-Wing).",
    mode: 'local_fallback',
    suggestedLocationIds: ['room-016', 'room-113', 'room-215'],
  };
}

export async function sendOrbiMessage(
  message: string,
  history: OrbiMessage[],
  prefs: UserPreferences,
  isOffline: boolean
): Promise<OrbiResponsePayload> {
  if (isOffline) {
    return runLocalOrbiAssistant(message, prefs);
  }

  try {
    const response = await fetch('/api/orbi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        history: history.slice(-6).map((m) => ({ sender: m.sender, text: m.text })),
        language: prefs.language as LanguageCode,
        userContext: {
          role: prefs.role,
          departmentId: prefs.departmentId,
          defaultRoutePreference: prefs.defaultRoutePreference,
        },
      }),
    });

    if (!response.ok) {
      const errData = (await response.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };
      const fallback = runLocalOrbiAssistant(message, prefs);
      let errorDetail: string;
      if (errData.error === 'GEMINI_NOT_CONFIGURED') {
        errorDetail =
          'Live Gemini API key is not configured in Settings > Secrets — answered using Local Directory Mode.';
      } else if (errData.error === 'GEMINI_AUTH_ERROR') {
        errorDetail =
          'Your Gemini API key was rejected or lacks permission (check Settings > Secrets) — answered using Local Directory Mode.';
      } else if (errData.error === 'GEMINI_QUOTA_EXCEEDED') {
        errorDetail =
          'All available Gemini models reached their rate limit (you can check quota in Settings > Secrets) — answered using Local Directory Mode.';
      } else {
        errorDetail = `Live AI temporarily unavailable (${errData.message ?? response.status}) — answered using Local Directory Mode.`;
      }
      return {
        ...fallback,
        errorDetail,
      };
    }

    const data = (await response.json()) as {
      reply: string;
      mode: 'gemini_live';
      modelUsed?: string;
      fallbackUsed?: boolean;
      suggestedLocationIds?: string[];
      suggestedRoute?: {
        fromId?: string;
        toId: string;
        preference?: RoutePreference;
      };
    };

    return {
      text: data.reply,
      mode: 'gemini_live',
      modelUsed: data.modelUsed,
      fallbackUsed: data.fallbackUsed,
      suggestedLocationIds: data.suggestedLocationIds,
      suggestedRoute: data.suggestedRoute,
    };
  } catch {
    const fallback = runLocalOrbiAssistant(message, prefs);
    return {
      ...fallback,
      errorDetail: 'Network unreachable — answered using cached Local Directory Mode.',
    };
  }
}
