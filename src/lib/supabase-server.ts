import type { Env } from "../types";

export type ExerciseType = "compound" | "iso";

export interface WorkoutExercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  type: ExerciseType;
  note: string;
  doubleWeight?: boolean;
}

export interface WorkoutDay {
  id: string;
  name: string;
  focus: string;
  exercises: WorkoutExercise[];
}

export interface WorkoutProgram {
  version: number;
  name: string;
  description: string;
  days: WorkoutDay[];
}

export interface SupabaseUserInfo {
  id: string;
}

export interface SupabaseRestClient {
  select<T>(
    table: string,
    query: string,
    opts?: { countExact?: boolean }
  ): Promise<{ data: T[]; count: number | null; error: Error | null }>;
  upsert(
    table: string,
    row: Record<string, unknown>,
    onConflict: string
  ): Promise<{ error: Error | null }>;
}

export interface SupabaseRequestContext {
  supabase: SupabaseRestClient;
  user: SupabaseUserInfo;
}

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): Response {
  const headers = new Headers({
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  if (extraHeaders) {
    for (const [key, value] of Object.entries(extraHeaders)) {
      headers.set(key, value);
    }
  }
  return new Response(JSON.stringify(data), {
    status,
    headers,
  });
}

export async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 10_000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

export function unauthorizedResponse(msg = "Oturum gerekli."): Response {
  return jsonResponse({ error: msg }, 401);
}

function toAsciiSnakeCase(input: string, fallback: string): string {
  const mapped = input
    .replace(/ğ/g, "g")
    .replace(/Ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/Ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/Ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/İ/g, "i")
    .replace(/ö/g, "o")
    .replace(/Ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/Ç/g, "c")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 48);

  return mapped || fallback;
}

function sanitizeExercise(raw: unknown, index: number): WorkoutExercise | null {
  if (!raw || typeof raw !== "object") return null;
  const ex = raw as Record<string, unknown>;

  const name = typeof ex.name === "string" ? ex.name.trim().slice(0, 100) : "";
  if (!name) return null;

  const rawId = typeof ex.id === "string" ? ex.id.trim() : "";
  const id = toAsciiSnakeCase(rawId || name, `ex_${index + 1}`);

  const rawSets = Number(ex.sets);
  const sets = Number.isFinite(rawSets)
    ? Math.min(10, Math.max(1, Math.round(rawSets)))
    : 3;

  const rawReps =
    typeof ex.reps === "string"
      ? ex.reps.trim()
      : typeof ex.reps === "number" && Number.isFinite(ex.reps)
        ? String(Math.round(ex.reps))
        : "";
  const reps = (rawReps || "8-12").slice(0, 24);

  const type: ExerciseType = ex.type === "iso" ? "iso" : "compound";
  const note = typeof ex.note === "string" ? ex.note.trim().slice(0, 240) : "";

  return {
    id,
    name,
    sets,
    reps,
    type,
    note,
    ...(ex.doubleWeight === true ? { doubleWeight: true } : {}),
  };
}

export function sanitizeProgram(raw: unknown): WorkoutProgram | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;

  if (!Array.isArray(obj.days) || obj.days.length < 1 || obj.days.length > 7) {
    return null;
  }

  const name =
    typeof obj.name === "string" && obj.name.trim()
      ? obj.name.trim().slice(0, 100)
      : "";
  if (!name) return null;

  const description =
    typeof obj.description === "string" ? obj.description.trim().slice(0, 300) : "";

  const days: WorkoutDay[] = [];
  for (let dIdx = 0; dIdx < obj.days.length; dIdx++) {
    const rawDay = obj.days[dIdx];
    if (!rawDay || typeof rawDay !== "object") return null;
    const d = rawDay as Record<string, unknown>;

    if (!Array.isArray(d.exercises) || d.exercises.length < 1 || d.exercises.length > 20) {
      return null;
    }

    const exercises: WorkoutExercise[] = [];
    for (let eIdx = 0; eIdx < d.exercises.length; eIdx++) {
      const cleanEx = sanitizeExercise(d.exercises[eIdx], eIdx);
      if (!cleanEx || exercises.some(ex => ex.id === cleanEx.id)) return null;
      exercises.push(cleanEx);
    }

    const dayIdRaw = typeof d.id === "string" ? d.id.trim() : "";
    const id = toAsciiSnakeCase(dayIdRaw, `d${dIdx + 1}`);
    if (days.some(day => day.id === id)) return null;
    const dayName =
      typeof d.name === "string" && d.name.trim()
        ? d.name.trim().slice(0, 60)
        : `${dIdx + 1}. Gün`;
    const focus = typeof d.focus === "string" ? d.focus.trim().slice(0, 120) : "";

    days.push({
      id,
      name: dayName,
      focus,
      exercises,
    });
  }

  if (days.length < 1 || days.length > 7) return null;

  return {
    version: 4,
    name,
    description,
    days,
  };
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.get("authorization") || req.headers.get("Authorization");
  if (!authHeader) return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1].trim();
  return token || null;
}

function parseContentRangeCount(header: string | null): number | null {
  if (!header) return null;
  const slashIdx = header.lastIndexOf("/");
  if (slashIdx < 0) return null;
  const totalStr = header.slice(slashIdx + 1).trim();
  if (!totalStr || totalStr === "*") return null;
  const n = Number(totalStr);
  return Number.isFinite(n) ? n : null;
}

function createSupabaseRestClient(
  baseUrl: string,
  anonKey: string,
  token: string
): SupabaseRestClient {
  const cleanBase = baseUrl.replace(/\/+$/, "");

  return {
    async select<T>(
      table: string,
      query: string,
      opts?: { countExact?: boolean }
    ): Promise<{ data: T[]; count: number | null; error: Error | null }> {
      try {
        const headers: Record<string, string> = {
          apikey: anonKey,
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        };
        if (opts?.countExact) {
          headers.Prefer = "count=exact";
        }
        const url = `${cleanBase}/rest/v1/${encodeURIComponent(table)}${query ? `?${query}` : ""}`;
        const res = await fetchWithTimeout(url, { method: "GET", headers }, 10_000);
        if (!res.ok) {
          const text = await res.text().catch(() => "");
          return {
            data: [],
            count: null,
            error: new Error(`Supabase REST GET ${table} failed (${res.status}): ${text.slice(0, 200)}`),
          };
        }
        const rows = (await res.json()) as T[];
        const count = opts?.countExact
          ? parseContentRangeCount(res.headers.get("content-range"))
          : null;
        return {
          data: Array.isArray(rows) ? rows : [],
          count,
          error: null,
        };
      } catch (err) {
        return {
          data: [],
          count: null,
          error: err instanceof Error ? err : new Error(String(err)),
        };
      }
    },

    async upsert(
      table: string,
      row: Record<string, unknown>,
      onConflict: string
    ): Promise<{ error: Error | null }> {
      try {
        const url = `${cleanBase}/rest/v1/${encodeURIComponent(table)}?on_conflict=${encodeURIComponent(onConflict)}`;
        const res = await fetchWithTimeout(
          url,
          {
            method: "POST",
            headers: {
              apikey: anonKey,
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
              Prefer: "resolution=merge-duplicates,return=minimal",
            },
            body: JSON.stringify(row),
          },
          10_000
        );
        if (!res.ok) {
          const text = await res.text().catch(() => "");
          return {
            error: new Error(`Supabase REST UPSERT ${table} failed (${res.status}): ${text.slice(0, 200)}`),
          };
        }
        return { error: null };
      } catch (err) {
        return {
          error: err instanceof Error ? err : new Error(String(err)),
        };
      }
    },
  };
}

interface SupabaseAuthUserPayload {
  id?: string;
}

export async function resolveSupabaseContext(
  req: Request,
  env: Env
): Promise<SupabaseRequestContext | null> {
  const supabaseUrl = (env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const supabaseAnonKey = (env.SUPABASE_ANON_KEY || "").trim();
  if (!supabaseUrl || !supabaseAnonKey) return null;

  const token = extractBearerToken(req);
  if (!token) return null;

  try {
    const res = await fetchWithTimeout(
      `${supabaseUrl}/auth/v1/user`,
      {
        method: "GET",
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${token}`,
        },
      },
      8000
    );
    if (!res.ok) return null;

    const userData = (await res.json()) as SupabaseAuthUserPayload;
    if (!userData || typeof userData.id !== "string" || !userData.id) return null;

    return {
      supabase: createSupabaseRestClient(supabaseUrl, supabaseAnonKey, token),
      user: {
        id: userData.id,
      },
    };
  } catch {
    return null;
  }
}
