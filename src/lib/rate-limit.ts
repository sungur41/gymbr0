import type { WorkerExecutionContext } from "../types";

export interface CfCache {
  match(request: Request | string): Promise<Response | undefined>;
  put(request: Request | string, response: Response): Promise<void>;
}

interface MemBucket {
  count: number;
  resetAt: number;
}

const memCounters = new Map<string, MemBucket>();

export function getDefaultCache(): CfCache | null {
  try {
    const storage = (globalThis as unknown as { caches?: { default?: CfCache } }).caches;
    if (
      storage &&
      storage.default &&
      typeof storage.default.match === "function" &&
      typeof storage.default.put === "function"
    ) {
      return storage.default;
    }
  } catch {
    // ignore if Cache API is unavailable
  }
  return null;
}

function pruneMemCounters(nowMs: number): void {
  if (memCounters.size <= 500) return;
  for (const [k, v] of memCounters) {
    if (v.resetAt <= nowMs) {
      memCounters.delete(k);
    }
  }
}

export interface RateLimitOptions {
  key: string;
  limit: number;
  windowSec: number;
  ctx?: WorkerExecutionContext;
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSec: number;
}

export async function checkRateLimit(opts: RateLimitOptions): Promise<RateLimitResult> {
  const nowMs = Date.now();
  const windowMs = opts.windowSec * 1000;
  const bucket = Math.floor(nowMs / windowMs);
  const resetAt = (bucket + 1) * windowMs;
  const retryAfterSec = Math.max(1, Math.ceil((resetAt - nowMs) / 1000));
  const memKey = `${opts.key}:${bucket}`;

  let memCount = 0;
  const existingMem = memCounters.get(memKey);
  if (existingMem && existingMem.resetAt > nowMs) {
    memCount = existingMem.count;
  }

  let cacheCount = 0;
  const cache = getDefaultCache();
  const cacheUrl = `https://cache.gymbr0.local/rl/${encodeURIComponent(opts.key)}/${bucket}`;
  if (cache) {
    try {
      const hit = await cache.match(cacheUrl);
      if (hit) {
        const parsed = Number(await hit.text());
        if (Number.isFinite(parsed) && parsed > 0) {
          cacheCount = parsed;
        }
      }
    } catch {
      // ignore cache read errors
    }
  }

  const current = Math.max(memCount, cacheCount);
  if (current >= opts.limit) {
    memCounters.set(memKey, { count: current, resetAt });
    return { allowed: false, retryAfterSec };
  }

  const next = current + 1;
  pruneMemCounters(nowMs);
  memCounters.set(memKey, { count: next, resetAt });

  if (cache) {
    const putPromise = cache
      .put(
        cacheUrl,
        new Response(String(next), {
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": `public, max-age=${retryAfterSec}`,
          },
        })
      )
      .catch(() => {});
    if (opts.ctx && typeof opts.ctx.waitUntil === "function") {
      opts.ctx.waitUntil(putPromise);
    }
  }

  return { allowed: true, retryAfterSec };
}
