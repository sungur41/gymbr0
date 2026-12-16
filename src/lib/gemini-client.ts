import type { Env } from "../types";

export type GeminiErrorCode =
  | "MISSING_KEY"
  | "QUOTA"
  | "TIMEOUT"
  | "UPSTREAM"
  | "BAD_RESPONSE";

export class GeminiError extends Error {
  readonly status: number;
  readonly code: GeminiErrorCode;

  constructor(message: string, status: number, code: GeminiErrorCode) {
    super(message);
    this.name = "GeminiError";
    this.status = status;
    this.code = code;
  }
}

export interface GeminiConfig {
  apiKey: string;
  primaryModel: string;
  fallbackModel: string;
  models: string[];
}

const DEFAULT_PRIMARY_MODEL = "gemini-3.5-flash-lite";
const DEFAULT_FALLBACK_MODEL = "gemini-3.1-flash-lite";
const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

function getEnvVar(env: Env, key: "GEMINI_API_KEY" | "GEMINI_MODEL" | "GEMINI_FALLBACK_MODEL"): string {
  const val = env[key];
  return typeof val === "string" ? val.trim() : "";
}

export function getGeminiConfig(env: Env): GeminiConfig {
  const apiKey = getEnvVar(env, "GEMINI_API_KEY");
  const primaryModel = getEnvVar(env, "GEMINI_MODEL") || DEFAULT_PRIMARY_MODEL;
  const fallbackModel = getEnvVar(env, "GEMINI_FALLBACK_MODEL") || DEFAULT_FALLBACK_MODEL;
  const models =
    fallbackModel && fallbackModel !== primaryModel
      ? [primaryModel, fallbackModel]
      : [primaryModel];

  return {
    apiKey,
    primaryModel,
    fallbackModel,
    models,
  };
}

export function toUserFriendlyError(
  err: unknown,
  isEn: boolean
): { status: number; message: string } {
  if (err instanceof GeminiError) {
    switch (err.code) {
      case "MISSING_KEY":
        return {
          status: 503,
          message: isEn
            ? "GEMINI_API_KEY is not configured yet."
            : "GEMINI_API_KEY tanımlı değil. Sunucu ortam değişkenlerine Gemini API anahtarını ekle.",
        };
      case "QUOTA":
        return {
          status: 429,
          message: isEn
            ? "Free AI quota is temporarily busy. Please wait 1 minute and try again."
            : "Ücretsiz AI kullanım limiti şu an dolu. 1 dakika bekleyip tekrar dener misin?",
        };
      case "TIMEOUT":
        return {
          status: 504,
          message: isEn
            ? "AI request timed out. Please try again in a few seconds."
            : "AI yanıtı zaman aşımına uğradı. Birkaç saniye sonra tekrar dene.",
        };
      default:
        return {
          status: 502,
          message: isEn
            ? "AI service is temporarily unavailable. Please try again shortly."
            : "AI servisine şu an ulaşılamıyor. Birazdan tekrar dene.",
        };
    }
  }

  return {
    status: 502,
    message: isEn
      ? "AI service is temporarily unavailable. Please try again shortly."
      : "AI servisine şu an ulaşılamıyor. Birazdan tekrar dene.",
  };
}

function getThinkingLevel(model: string): "MINIMAL" | "LOW" | null {
  if (/^gemini-3\.5.*-lite/i.test(model)) return "MINIMAL";
  if (/^gemini-3\.1.*-lite/i.test(model)) return null;
  if (/^gemini-3/i.test(model)) return "LOW";
  return null;
}

function buildEndpointUrl(model: string, stream: boolean): string {
  const action = stream ? "streamGenerateContent?alt=sse" : "generateContent";
  return `${GEMINI_API_BASE}/${encodeURIComponent(model)}:${action}`;
}

interface GeminiRequestParams {
  systemPrompt: string;
  userPrompt: string;
  temperature: number;
  maxOutputTokens: number;
  responseMimeType?: string;
  thinkingLevel: "MINIMAL" | "LOW" | null;
}

function buildRequestBody(params: GeminiRequestParams): Record<string, unknown> {
  const generationConfig: Record<string, unknown> = {
    temperature: params.temperature,
    maxOutputTokens: params.maxOutputTokens,
  };

  if (params.responseMimeType) {
    generationConfig.responseMimeType = params.responseMimeType;
  }

  if (params.thinkingLevel) {
    generationConfig.thinkingConfig = {
      thinkingLevel: params.thinkingLevel,
      includeThoughts: false,
    };
  }

  return {
    systemInstruction: {
      parts: [{ text: params.systemPrompt }],
    },
    contents: [
      {
        role: "user",
        parts: [{ text: params.userPrompt }],
      },
    ],
    generationConfig,
  };
}

function extractGeminiErrorMessage(rawText: string): string {
  try {
    const parsed = JSON.parse(rawText) as {
      error?: { message?: string; status?: string };
    };
    if (parsed?.error?.message) {
      return parsed.error.message;
    }
  } catch {
    // Plain text error body; return snippet below.
  }
  return rawText.slice(0, 300);
}

function isThinkingConfigError(status: number, message: string): boolean {
  return (
    status === 400 &&
    /thinkingConfig|thinkingLevel|Unknown name/i.test(message)
  );
}

function classifyHttpError(status: number, message: string): GeminiError {
  if (status === 429) {
    return new GeminiError(message || "Gemini quota exceeded", 429, "QUOTA");
  }
  return new GeminiError(
    message || `Gemini HTTP ${status}`,
    status >= 400 && status < 600 ? status : 502,
    "UPSTREAM"
  );
}

function isFallbackEligible(err: GeminiError): boolean {
  if (err.code === "QUOTA" || err.code === "TIMEOUT" || err.code === "BAD_RESPONSE") return true;
  if (err.status === 404) return true;
  if (err.status >= 500 && err.status <= 599) return true;
  return err.code === "UPSTREAM" && err.status === 502;
}

interface GeminiPart {
  text?: unknown;
  thought?: unknown;
}

interface GeminiCandidatePayload {
  candidates?: Array<{
    content?: {
      parts?: GeminiPart[];
    };
  }>;
}

function extractPartsText(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "";
  const candidates = (payload as GeminiCandidatePayload).candidates;
  if (!Array.isArray(candidates) || candidates.length === 0) return "";

  const parts = candidates[0]?.content?.parts;
  if (!Array.isArray(parts)) return "";

  let out = "";
  for (const part of parts) {
    if (!part || part.thought === true) continue;
    if (typeof part.text === "string") {
      out += part.text;
    }
  }
  return out;
}

async function fetchGeminiOnce(
  model: string,
  apiKey: string,
  stream: boolean,
  reqParams: GeminiRequestParams,
  timeoutMs: number
): Promise<{ res: Response } | { error: GeminiError; rawErrorMessage: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(buildEndpointUrl(model, stream), {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(buildRequestBody(reqParams)),
      signal: controller.signal,
    });

    if (res.ok) {
      clearTimeout(timer);
      return { res };
    }

    const errBody = await res.text().catch(() => "");
    clearTimeout(timer);
    const errMsg = extractGeminiErrorMessage(errBody);
    return {
      error: classifyHttpError(res.status, errMsg),
      rawErrorMessage: errMsg,
    };
  } catch (err) {
    clearTimeout(timer);
    const errName =
      err && typeof err === "object" && "name" in err
        ? String((err as { name?: unknown }).name)
        : "";
    if (errName === "AbortError") {
      return {
        error: new GeminiError(
          `Gemini request timed out after ${timeoutMs}ms`,
          504,
          "TIMEOUT"
        ),
        rawErrorMessage: "timeout",
      };
    }
    const msg = err instanceof Error ? err.message : "Network error";
    return {
      error: new GeminiError(msg, 502, "UPSTREAM"),
      rawErrorMessage: msg,
    };
  }
}

async function callWithFallback(
  env: Env,
  opts: {
    stream: boolean;
    systemPrompt: string;
    userPrompt: string;
    temperature: number;
    maxOutputTokens: number;
    timeoutMs: number;
    responseMimeType?: string;
    modelsOverride?: string[];
  }
): Promise<{ res: Response; model: string }> {
  const config = getGeminiConfig(env);
  if (!config.apiKey) {
    throw new GeminiError("GEMINI_API_KEY is not configured", 503, "MISSING_KEY");
  }

  const models = opts.modelsOverride && opts.modelsOverride.length > 0
    ? opts.modelsOverride
    : config.models;

  const startedAt = Date.now();
  let lastError: GeminiError | null = null;

  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    const isPrimary = i === 0;
    const elapsed = Date.now() - startedAt;
    const attemptTimeoutMs = isPrimary
      ? opts.timeoutMs
      : Math.min(14000, Math.max(7000, 26000 - elapsed));

    const thinkingLevel = getThinkingLevel(model);
    const attemptStart = Date.now();

    let result = await fetchGeminiOnce(
      model,
      config.apiKey,
      opts.stream,
      {
        systemPrompt: opts.systemPrompt,
        userPrompt: opts.userPrompt,
        temperature: opts.temperature,
        maxOutputTokens: opts.maxOutputTokens,
        responseMimeType: opts.responseMimeType,
        thinkingLevel,
      },
      attemptTimeoutMs
    );

    // Retry the same model once without thinkingConfig if the model rejects it.
    if (
      "error" in result &&
      thinkingLevel !== null &&
      isThinkingConfigError(result.error.status, result.rawErrorMessage)
    ) {
      const retryElapsed = Date.now() - attemptStart;
      const retryTimeoutMs = Math.max(4000, attemptTimeoutMs - retryElapsed);
      result = await fetchGeminiOnce(
        model,
        config.apiKey,
        opts.stream,
        {
          systemPrompt: opts.systemPrompt,
          userPrompt: opts.userPrompt,
          temperature: opts.temperature,
          maxOutputTokens: opts.maxOutputTokens,
          responseMimeType: opts.responseMimeType,
          thinkingLevel: null,
        },
        retryTimeoutMs
      );
    }

    if ("res" in result) {
      return { res: result.res, model };
    }

    lastError = result.error;
    const hasNext = i + 1 < models.length;
    if (hasNext && isFallbackEligible(result.error)) {
      continue;
    }

    throw result.error;
  }

  throw (
    lastError ??
    new GeminiError("All configured Gemini models failed", 502, "UPSTREAM")
  );
}

export interface GenerateGeminiJsonOptions {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxOutputTokens?: number;
  timeoutMs?: number;
}

export async function generateGeminiJson(
  env: Env,
  opts: GenerateGeminiJsonOptions
): Promise<{ text: string; model: string }> {
  const config = getGeminiConfig(env);
  if (!config.apiKey) {
    throw new GeminiError("GEMINI_API_KEY is not configured", 503, "MISSING_KEY");
  }

  const startedAt = Date.now();
  const baseTimeoutMs = opts.timeoutMs ?? 18000;
  let lastError: GeminiError | null = null;

  for (let i = 0; i < config.models.length; i++) {
    const model = config.models[i];
    const elapsed = Date.now() - startedAt;
    const attemptTimeoutMs =
      i === 0
        ? baseTimeoutMs
        : Math.min(14000, Math.max(7000, 26000 - elapsed));

    try {
      const { res } = await callWithFallback(env, {
        stream: false,
        systemPrompt: opts.systemPrompt,
        userPrompt: opts.userPrompt,
        temperature: opts.temperature ?? 0.4,
        maxOutputTokens: opts.maxOutputTokens ?? 4096,
        timeoutMs: attemptTimeoutMs,
        responseMimeType: "application/json",
        modelsOverride: [model],
      });

      let payload: unknown;
      try {
        payload = await res.json();
      } catch {
        throw new GeminiError(
          "Invalid JSON payload from Gemini",
          502,
          "BAD_RESPONSE"
        );
      }

      const text = extractPartsText(payload).trim();
      if (!text) {
        throw new GeminiError(
          "Empty response text from Gemini",
          502,
          "BAD_RESPONSE"
        );
      }

      return { text, model };
    } catch (err) {
      if (err instanceof GeminiError) {
        lastError = err;
        if (i + 1 < config.models.length && isFallbackEligible(err)) {
          continue;
        }
      }
      throw err;
    }
  }

  throw (
    lastError ??
    new GeminiError("All configured Gemini models failed", 502, "UPSTREAM")
  );
}

export interface OpenGeminiStreamOptions {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxOutputTokens?: number;
  timeoutMs?: number;
}

const DEFAULT_STREAM_TIMEOUT_MS = 25_000;

async function readStreamWithDeadline(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  remainingMs: number
): Promise<ReadableStreamReadResult<Uint8Array>> {
  if (remainingMs <= 0) {
    throw new GeminiError("Gemini stream timed out", 504, "TIMEOUT");
  }

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      reader.read(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(
            new GeminiError(
              `Gemini stream timed out after ${remainingMs}ms`,
              504,
              "TIMEOUT"
            )
          );
        }, remainingMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

async function* iterateGeminiSse(
  body: ReadableStream<Uint8Array>,
  streamTimeoutMs = DEFAULT_STREAM_TIMEOUT_MS
): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  const deadline = Date.now() + streamTimeoutMs;
  let buffer = "";
  let dataLines: string[] = [];
  let completed = false;
  let receivedFinish = false;

  const flushEvent = (): string => {
    if (dataLines.length === 0) return "";
    const rawData = dataLines.join("\n").trim();
    dataLines = [];
    if (!rawData) return "";
    if (rawData === "[DONE]") { receivedFinish = true; return ""; }

    try {
      const parsed = JSON.parse(rawData);
      const reason = parsed?.candidates?.[0]?.finishReason;
      if (reason && reason !== "STOP") throw new Error("Incomplete response");
      if (reason === "STOP") receivedFinish = true;
      if (parsed?.error) throw new Error("Stream error");
      return extractPartsText(parsed);
    } catch {
      throw new GeminiError("Invalid AI stream", 502, "BAD_RESPONSE");
    }
  };

  try {
    while (true) {
      const { value, done } = await readStreamWithDeadline(
        reader,
        deadline - Date.now()
      );
      if (done) {
        completed = true;
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (line === "") {
          const delta = flushEvent();
          if (delta) yield delta;
          continue;
        }
        if (line.startsWith("data:")) {
          dataLines.push(line.slice(5).trimStart());
        }
      }
    }

    buffer += decoder.decode();
    if (buffer) {
      for (const line of buffer.split(/\r?\n/)) {
        if (line === "") {
          const delta = flushEvent();
          if (delta) yield delta;
        } else if (line.startsWith("data:")) {
          dataLines.push(line.slice(5).trimStart());
        }
      }
    }

    const trailing = flushEvent();
    if (trailing) yield trailing;
    if (!receivedFinish) throw new GeminiError("Incomplete AI stream", 502, "BAD_RESPONSE");
  } finally {
    if (!completed) {
      await reader.cancel().catch(() => {});
    }
    reader.releaseLock();
  }
}

export async function openGeminiTextStream(
  env: Env,
  opts: OpenGeminiStreamOptions
): Promise<{ model: string; stream: AsyncGenerator<string> }> {
  const { res, model } = await callWithFallback(env, {
    stream: true,
    systemPrompt: opts.systemPrompt,
    userPrompt: opts.userPrompt,
    temperature: opts.temperature ?? 0.5,
    maxOutputTokens: opts.maxOutputTokens ?? 1600,
    timeoutMs: opts.timeoutMs ?? 18000,
  });

  if (!res.body) {
    throw new GeminiError(
      "Missing response body from Gemini stream",
      502,
      "BAD_RESPONSE"
    );
  }

  return {
    model,
    stream: iterateGeminiSse(res.body),
  };
}
