import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import type { GenerateContentConfig, GenerateContentResponse } from '@google/genai';

export interface GeminiFallbackOptions {
  apiKey: string;
  contents: string;
  systemInstruction: string;
  responseSchema?: GenerateContentConfig['responseSchema'];
  responseMimeType?: string;
  /** Optional custom starting candidates (primarily for testing or overrides). */
  preferredModels?: string[];
  /** Per-attempt hard timeout in milliseconds (default 22000). */
  timeoutMs?: number;
  /** Hedged failover delay in milliseconds before launching the next healthy fallback in parallel (default 7500). */
  hedgeDelayMs?: number;
}

export interface GeminiAttemptRecord {
  model: string;
  status?: number;
  ok: boolean;
  durationMs: number;
  structured: boolean;
  error?: string;
}

export interface GeminiFallbackResult {
  text: string;
  modelUsed: string;
  fallbackUsed: boolean;
  structuredOutput: boolean;
  attempts: GeminiAttemptRecord[];
}

export class GeminiFallbackError extends Error {
  public readonly code: 'GEMINI_AUTH_ERROR' | 'GEMINI_QUOTA_EXCEEDED' | 'GEMINI_UPSTREAM_ERROR';
  public readonly httpStatus: number;
  public readonly attempts: GeminiAttemptRecord[];

  constructor(
    code: 'GEMINI_AUTH_ERROR' | 'GEMINI_QUOTA_EXCEEDED' | 'GEMINI_UPSTREAM_ERROR',
    httpStatus: number,
    message: string,
    attempts: GeminiAttemptRecord[]
  ) {
    super(message);
    this.name = 'GeminiFallbackError';
    this.code = code;
    this.httpStatus = httpStatus;
    this.attempts = attempts;
  }
}

/**
 * Default free-tier active Gemini text models ordered by quality & speed.
 * Strictly excludes deprecated models (1.5, 2.0, gemini-pro) and paid-only flagships.
 */
export const DEFAULT_GEMINI_MODELS = [
  'gemini-4-hydrogen',
  'gemini-3.5-flash-lite',
] as const;

/** Models that are prohibited (deprecated, unavailable 2.5 legacy, non-text, or paid-only). */
const BLOCKED_MODEL_PATTERNS: RegExp[] = [
  /^gemini-1\./i,
  /^gemini-2\./i,
  /^gemini-pro$/i,
  /^gemini-4-(neon|carbon|argon)$/i,
  /(image|tts|transcribe|live|omni|embedding|decision|nano-banana|lyria|genie|antigravity|deep-research|robotics|computer-use)/i,
];

/** Priority ranking for dynamically discovered active Gemini 3/4 text models. */
const DISCOVERY_PRIORITY: string[] = [
  'gemini-4-hydrogen',
  'gemini-3.5-flash-lite',
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-3.8-flash',
  'gemini-3.1-flash-lite',
  'gemini-3.7-flash',
];

const DISCOVERY_CACHE_TTL_MS = 5 * 60 * 1000;
const COOLDOWN_TRANSIENT_MS = 60 * 1000;
const COOLDOWN_NOT_FOUND_MS = 5 * 60 * 1000;

interface FallbackState {
  lastHealthyModel: string | null;
  cooldownUntil: Map<string, number>;
  discoveredModels: string[];
  discoveredAt: number;
}

const state: FallbackState = {
  lastHealthyModel: null,
  cooldownUntil: new Map<string, number>(),
  discoveredModels: [],
  discoveredAt: 0,
};

let sharedClient: GoogleGenAI | null = null;
let sharedClientKey: string | null = null;

function getClient(apiKey: string): GoogleGenAI {
  if (!sharedClient || sharedClientKey !== apiKey) {
    sharedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    sharedClientKey = apiKey;
  }
  return sharedClient;
}

export function isAllowedTextModel(rawName: string): boolean {
  const name = rawName.replace(/^models\//, '').trim();
  if (!name.startsWith('gemini-')) return false;
  return !BLOCKED_MODEL_PATTERNS.some((pattern) => pattern.test(name));
}

function rankDiscoveredModels(models: string[]): string[] {
  const unique = Array.from(new Set(models.filter(isAllowedTextModel)));
  return unique.sort((a, b) => {
    const idxA = DISCOVERY_PRIORITY.indexOf(a);
    const idxB = DISCOVERY_PRIORITY.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return b.localeCompare(a);
  });
}

async function discoverAvailableModels(ai: GoogleGenAI, forceRefresh = false): Promise<string[]> {
  const now = Date.now();
  if (!forceRefresh && state.discoveredModels.length > 0 && now - state.discoveredAt < DISCOVERY_CACHE_TTL_MS) {
    return state.discoveredModels;
  }

  try {
    const pager = await ai.models.list();
    const collected: string[] = [];
    for await (const model of pager) {
      const name = typeof model.name === 'string' ? model.name.replace(/^models\//, '') : '';
      const actions = Array.isArray(model.supportedActions) ? model.supportedActions : [];
      if (name && actions.includes('generateContent') && isAllowedTextModel(name)) {
        collected.push(name);
      }
    }
    const ranked = rankDiscoveredModels(collected);
    if (ranked.length > 0) {
      state.discoveredModels = ranked;
      state.discoveredAt = now;
    }
    return ranked;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.info('[GeminiFallback] Model discovery skipped:', msg);
    return state.discoveredModels;
  }
}

function extractErrorInfo(err: unknown): {
  status?: number;
  message: string;
  isAuthError: boolean;
  isNotFound: boolean;
  isQuotaError: boolean;
  isTimeout: boolean;
  isTransientNetworkOr5xx: boolean;
  isSchemaConfigError: boolean;
} {
  const anyErr = err as { status?: number; statusCode?: number; code?: number; message?: string; name?: string };
  const message = anyErr?.message || (err instanceof Error ? err.message : String(err));
  const rawStatus =
    typeof anyErr?.status === 'number'
      ? anyErr.status
      : typeof anyErr?.statusCode === 'number'
      ? anyErr.statusCode
      : typeof anyErr?.code === 'number'
      ? anyErr.code
      : undefined;

  const upper = message.toUpperCase();
  const status =
    rawStatus ??
    (upper.includes('404') || upper.includes('NOT_FOUND')
      ? 404
      : upper.includes('429') || upper.includes('RESOURCE_EXHAUSTED')
      ? 429
      : upper.includes('403') || upper.includes('PERMISSION_DENIED')
      ? 403
      : upper.includes('401') || upper.includes('UNAUTHENTICATED')
      ? 401
      : upper.includes('503') || upper.includes('UNAVAILABLE')
      ? 503
      : upper.includes('500') || upper.includes('INTERNAL')
      ? 500
      : undefined);

  const isAuthError =
    status === 401 ||
    status === 403 ||
    upper.includes('API_KEY_INVALID') ||
    upper.includes('PERMISSION_DENIED') ||
    upper.includes('UNAUTHENTICATED');

  const isNotFound = status === 404 || upper.includes('NOT_FOUND') || upper.includes('IS NOT FOUND');
  const isQuotaError = status === 429 || upper.includes('RESOURCE_EXHAUSTED') || upper.includes('QUOTA');
  const isTimeout =
    anyErr?.name === 'AbortError' ||
    upper.includes('TIMEOUT') ||
    upper.includes('TIMED OUT') ||
    upper.includes('ABORTED');

  const isTransientNetworkOr5xx =
    !isTimeout &&
    (status === 500 ||
      status === 502 ||
      status === 503 ||
      status === 504 ||
      upper.includes('ECONNRESET') ||
      upper.includes('ETIMEDOUT') ||
      upper.includes('FETCH FAILED') ||
      upper.includes('OVERLOADED') ||
      upper.includes('UNAVAILABLE'));

  const isSchemaConfigError =
    !isAuthError &&
    !isNotFound &&
    (status === 400 || upper.includes('INVALID_ARGUMENT')) &&
    (upper.includes('SCHEMA') ||
      upper.includes('JSON') ||
      upper.includes('THINKING') ||
      upper.includes('RESPONSE_MIME_TYPE'));

  return {
    status,
    message,
    isAuthError,
    isNotFound,
    isQuotaError,
    isTimeout,
    isTransientNetworkOr5xx,
    isSchemaConfigError,
  };
}

function buildConfigForModel(
  model: string,
  systemInstruction: string,
  abortSignal: AbortSignal,
  responseMimeType?: string,
  responseSchema?: GenerateContentConfig['responseSchema'],
  useStructured = true
): GenerateContentConfig {
  const config: GenerateContentConfig = {
    systemInstruction,
    abortSignal,
  };

  // Apply fast, supported thinkingLevel values per model family (never deprecated params)
  if (model === 'gemini-4-hydrogen') {
    config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
  } else if (model.includes('flash-lite')) {
    config.thinkingConfig = { thinkingLevel: ThinkingLevel.MINIMAL };
  } else if (model.startsWith('gemini-3.')) {
    config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
  }

  if (useStructured && responseMimeType) {
    config.responseMimeType = responseMimeType;
  }
  if (useStructured && responseSchema) {
    config.responseSchema = responseSchema;
  }

  return config;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isInCooldown(model: string): boolean {
  const until = state.cooldownUntil.get(model);
  if (!until) return false;
  if (Date.now() >= until) {
    state.cooldownUntil.delete(model);
    return false;
  }
  return true;
}

function markCooldown(model: string, durationMs: number): void {
  state.cooldownUntil.set(model, Date.now() + durationMs);
  if (state.lastHealthyModel === model) {
    state.lastHealthyModel = null;
  }
}

function buildOrderedCandidates(baseModels: string[], discovered: string[]): string[] {
  const allUnique = Array.from(new Set([...baseModels, ...discovered]));
  const healthy: string[] = [];
  const cooledDown: string[] = [];

  for (const m of allUnique) {
    if (isInCooldown(m)) {
      cooledDown.push(m);
    } else {
      healthy.push(m);
    }
  }

  // If the primary model is in cooldown but another model recently succeeded, try the last healthy model first
  const primary = baseModels[0];
  if (
    primary &&
    isInCooldown(primary) &&
    state.lastHealthyModel &&
    healthy.includes(state.lastHealthyModel)
  ) {
    const idx = healthy.indexOf(state.lastHealthyModel);
    healthy.splice(idx, 1);
    healthy.unshift(state.lastHealthyModel);
  }

  // Keep cooled-down models at the very end as a last resort if everything else fails
  return [...healthy, ...cooledDown];
}

export function getGeminiFallbackStatus(): {
  activeModel: string;
  fallbackChain: string[];
  discoveredModels: string[];
  cooldownModels: string[];
} {
  const now = Date.now();
  const cooldownModels: string[] = [];
  for (const [model, until] of state.cooldownUntil.entries()) {
    if (until > now) cooldownModels.push(model);
  }

  const ordered = buildOrderedCandidates([...DEFAULT_GEMINI_MODELS], state.discoveredModels);
  return {
    activeModel: state.lastHealthyModel ?? ordered[0] ?? DEFAULT_GEMINI_MODELS[0],
    fallbackChain: ordered,
    discoveredModels: [...state.discoveredModels],
    cooldownModels,
  };
}

/** Clears cached cooldown / healthy-model state (useful for tests). */
export function resetGeminiFallbackState(): void {
  state.lastHealthyModel = null;
  state.cooldownUntil.clear();
  state.discoveredModels = [];
  state.discoveredAt = 0;
}

/**
 * Invokes Gemini with hedged failover (so a slow primary never causes a timeout error),
 * automatic multi-model fallback, abortable timeouts, structured-output recovery,
 * cooldown tracking, and live available-model discovery.
 */
export async function generateWithGeminiFallback(
  options: GeminiFallbackOptions
): Promise<GeminiFallbackResult> {
  const ai = getClient(options.apiKey);
  const timeoutMs = options.timeoutMs ?? 22_000;
  const hedgeDelayMs = options.hedgeDelayMs ?? 7_500;
  const baseModels =
    options.preferredModels && options.preferredModels.length > 0
      ? options.preferredModels
      : [...DEFAULT_GEMINI_MODELS];
  const primaryModel = baseModels[0];
  const hasStructured = Boolean(options.responseSchema || options.responseMimeType);

  const attempts: GeminiAttemptRecord[] = [];
  const triedModels = new Set<string>();
  let discoveryLoaded = false;
  let sawQuotaError = false;

  const invokeModel = async (
    model: string,
    useStructured: boolean,
    externalController?: AbortController
  ): Promise<GenerateContentResponse> => {
    const controller = externalController ?? new AbortController();
    const timer = setTimeout(() => {
      controller.abort(new Error(`Request timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    try {
      const config = buildConfigForModel(
        model,
        options.systemInstruction,
        controller.signal,
        options.responseMimeType,
        options.responseSchema,
        useStructured
      );

      const effectiveContents = useStructured
        ? options.contents
        : `${options.contents}\n\nRespond clearly in concise plain text.`;

      return await ai.models.generateContent({
        model,
        contents: effectiveContents,
        config,
      });
    } finally {
      clearTimeout(timer);
    }
  };

  let queue = buildOrderedCandidates(baseModels, state.discoveredModels);

  // Fast hedged race for the first two healthy models:
  // Start queue[0]; if it hasn't replied within hedgeDelayMs, launch queue[1] in parallel
  // and return whichever finishes validly first (aborting the slower request cleanly).
  if (queue.length >= 2 && hedgeDelayMs > 0) {
    const firstModel = queue[0];
    const secondModel = queue[1];
    triedModels.add(firstModel);

    const firstController = new AbortController();
    const secondController = new AbortController();
    let hedgeLaunched = false;

    const runSingleForRace = async (
      model: string,
      controller: AbortController
    ): Promise<GeminiFallbackResult> => {
      const started = Date.now();
      try {
        const resp = await invokeModel(model, hasStructured, controller);
        const text = (resp.text ?? '').trim();
        if (!text) {
          throw new Error(`Model ${model} returned an empty response.`);
        }
        attempts.push({
          model,
          ok: true,
          durationMs: Date.now() - started,
          structured: hasStructured,
        });
        state.lastHealthyModel = model;
        state.cooldownUntil.delete(model);
        return {
          text,
          modelUsed: model,
          fallbackUsed: model !== primaryModel,
          structuredOutput: hasStructured,
          attempts,
        };
      } catch (err) {
        const info = extractErrorInfo(err);
        if (!controller.signal.aborted || info.isTimeout) {
          attempts.push({
            model,
            status: info.status,
            ok: false,
            durationMs: Date.now() - started,
            structured: hasStructured,
            error: info.message.slice(0, 240),
          });
        }
        if (info.isAuthError) {
          throw new GeminiFallbackError(
            'GEMINI_AUTH_ERROR',
            info.status === 403 ? 403 : 401,
            'Your Gemini API key was rejected or lacks permission. Please verify it in Settings > Secrets.',
            attempts
          );
        }
        if (info.isQuotaError) {
          sawQuotaError = true;
          markCooldown(model, COOLDOWN_TRANSIENT_MS);
        } else if (info.isNotFound) {
          markCooldown(model, COOLDOWN_NOT_FOUND_MS);
        } else if (info.isTimeout) {
          markCooldown(model, COOLDOWN_TRANSIENT_MS);
        }
        throw err;
      }
    };

    try {
      const result = await new Promise<GeminiFallbackResult>((resolve, reject) => {
        let settled = false;
        let pendingCount = 1;
        let lastErr: unknown = null;

        const finishSuccess = (res: GeminiFallbackResult, winner: 'first' | 'second') => {
          if (settled) return;
          settled = true;
          clearTimeout(hedgeTimer);
          if (winner === 'first') {
            secondController.abort(new Error('Primary completed first'));
          } else {
            firstController.abort(new Error('Fallback completed first'));
            console.info(`[GeminiFallback] Switched to ${res.modelUsed} while ${firstModel} was slow.`);
          }
          resolve(res);
        };

        const handleFailure = (err: unknown) => {
          if (settled) return;
          if (err instanceof GeminiFallbackError) {
            settled = true;
            clearTimeout(hedgeTimer);
            firstController.abort();
            secondController.abort();
            reject(err);
            return;
          }
          lastErr = err;
          pendingCount -= 1;

          // If first failed quickly before hedge fired, immediately launch second now
          if (!hedgeLaunched) {
            clearTimeout(hedgeTimer);
            launchSecond();
            return;
          }

          if (pendingCount <= 0) {
            settled = true;
            reject(lastErr);
          }
        };

        const launchSecond = () => {
          if (settled || hedgeLaunched) return;
          hedgeLaunched = true;
          triedModels.add(secondModel);
          pendingCount += 1;
          runSingleForRace(secondModel, secondController).then(
            (res) => finishSuccess(res, 'second'),
            (err) => handleFailure(err)
          );
        };

        const hedgeTimer = setTimeout(launchSecond, hedgeDelayMs);

        runSingleForRace(firstModel, firstController).then(
          (res) => finishSuccess(res, 'first'),
          (err) => handleFailure(err)
        );
      });

      return result;
    } catch (err) {
      if (err instanceof GeminiFallbackError) {
        throw err;
      }
      // Fall through to remaining candidates + dynamic discovery below
    }
  }

  // Remaining candidates + dynamic model discovery fallback loop
  for (let i = 0; i < queue.length; i += 1) {
    // If all static candidates were already tried by the hedged race, trigger dynamic discovery immediately
    if (i === queue.length - 1 && triedModels.has(queue[i]) && !discoveryLoaded) {
      discoveryLoaded = true;
      const discovered = await discoverAvailableModels(ai, true);
      const extras = discovered.filter((m) => !triedModels.has(m));
      if (extras.length > 0) {
        queue = [...queue, ...extras];
      }
      continue;
    }

    const model = queue[i];
    if (triedModels.has(model)) continue;
    triedModels.add(model);

    const maxRetries = 1; // Only retry fast 5xx/network blips; never retry timeouts on same model

    for (let retry = 0; retry <= maxRetries; retry += 1) {
      const started = Date.now();
      try {
        const response = await invokeModel(model, hasStructured);
        const text = (response.text ?? '').trim();

        if (!text) {
          throw new Error(`Model ${model} returned an empty response.`);
        }

        attempts.push({
          model,
          ok: true,
          durationMs: Date.now() - started,
          structured: hasStructured,
        });

        state.lastHealthyModel = model;
        state.cooldownUntil.delete(model);

        return {
          text,
          modelUsed: model,
          fallbackUsed: model !== primaryModel || attempts.length > 1,
          structuredOutput: hasStructured,
          attempts,
        };
      } catch (err) {
        const info = extractErrorInfo(err);
        attempts.push({
          model,
          status: info.status,
          ok: false,
          durationMs: Date.now() - started,
          structured: hasStructured,
          error: info.message.slice(0, 240),
        });

        // Auth/key errors fail identically on every model — fail fast.
        if (info.isAuthError) {
          throw new GeminiFallbackError(
            'GEMINI_AUTH_ERROR',
            info.status === 403 ? 403 : 401,
            'Your Gemini API key was rejected or lacks permission. Please verify it in Settings > Secrets.',
            attempts
          );
        }

        // If structured schema failed with 400 on this model, immediately retry plain text once on the same model.
        if (hasStructured && info.isSchemaConfigError) {
          const plainStarted = Date.now();
          try {
            const plainResp = await invokeModel(model, false);
            const plainText = (plainResp.text ?? '').trim();
            if (plainText) {
              attempts.push({
                model,
                ok: true,
                durationMs: Date.now() - plainStarted,
                structured: false,
              });
              state.lastHealthyModel = model;
              state.cooldownUntil.delete(model);
              return {
                text: plainText,
                modelUsed: model,
                fallbackUsed: model !== primaryModel || attempts.length > 1,
                structuredOutput: false,
                attempts,
              };
            }
          } catch (plainErr) {
            const plainInfo = extractErrorInfo(plainErr);
            attempts.push({
              model,
              status: plainInfo.status,
              ok: false,
              durationMs: Date.now() - plainStarted,
              structured: false,
              error: plainInfo.message.slice(0, 240),
            });
          }
          break;
        }

        if (info.isQuotaError) {
          sawQuotaError = true;
          markCooldown(model, COOLDOWN_TRANSIENT_MS);
          console.info(`[GeminiFallback] ${model} rate-limited (429); trying next model.`);
          break;
        }

        if (info.isNotFound) {
          markCooldown(model, COOLDOWN_NOT_FOUND_MS);
          console.info(`[GeminiFallback] ${model} unavailable (404); trying next model.`);
          break;
        }

        // Never retry a timed-out model synchronously — immediately advance to the next faster model
        if (info.isTimeout) {
          markCooldown(model, COOLDOWN_TRANSIENT_MS);
          console.info(`[GeminiFallback] ${model} exceeded timeout; trying next model.`);
          break;
        }

        // Fast 5xx / transient connection reset: one quick backoff retry before advancing
        if (info.isTransientNetworkOr5xx && retry < maxRetries) {
          await delay(350 + Math.floor(Math.random() * 150));
          continue;
        }

        markCooldown(model, COOLDOWN_TRANSIENT_MS);
        console.info(`[GeminiFallback] ${model} failed (${info.status ?? 'err'}); trying next model.`);
        break;
      }
    }

    // If we are about to exhaust static candidates, dynamically discover any other active Gemini models on this key
    if (i === queue.length - 1 && !discoveryLoaded) {
      discoveryLoaded = true;
      const discovered = await discoverAvailableModels(ai, true);
      const extras = discovered.filter((m) => !triedModels.has(m));
      if (extras.length > 0) {
        queue = [...queue, ...extras];
      }
    }
  }

  if (sawQuotaError) {
    throw new GeminiFallbackError(
      'GEMINI_QUOTA_EXCEEDED',
      429,
      'All available Gemini models are currently rate-limited on this API key. Please wait a moment or check your billing/quota in Settings > Secrets.',
      attempts
    );
  }

  const lastError = attempts[attempts.length - 1]?.error ?? 'No available Gemini model could complete the request.';
  throw new GeminiFallbackError(
    'GEMINI_UPSTREAM_ERROR',
    502,
    `No available Gemini model could complete the request (${lastError}).`,
    attempts
  );
}
