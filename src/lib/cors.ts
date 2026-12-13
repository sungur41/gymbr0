const STATIC_ALLOWED_ORIGINS = new Set([
  "capacitor://localhost",
  "ionic://localhost",
  "https://localhost",
  "http://localhost",
]);

const LOCALHOST_PORT_RE = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;
const WORKERS_DEV_RE = /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.workers\.dev$/i;

export function isAllowedOrigin(origin: string, requestOrigin: string): boolean {
  if (!origin) return false;
  if (origin === requestOrigin) return true;
  if (STATIC_ALLOWED_ORIGINS.has(origin)) return true;
  if (LOCALHOST_PORT_RE.test(origin)) return true;
  if (WORKERS_DEV_RE.test(origin)) return true;
  return false;
}

function getRequestOrigin(req: Request): string {
  try {
    return new URL(req.url).origin;
  } catch {
    return "";
  }
}

export function handleCorsPreflight(req: Request): Response {
  const origin = (req.headers.get("origin") || "").trim();
  const requestOrigin = getRequestOrigin(req);

  if (origin && !isAllowedOrigin(origin, requestOrigin)) {
    return new Response(null, { status: 403 });
  }

  const headers = new Headers({
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type, Accept",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  });

  if (origin) {
    headers.set("Access-Control-Allow-Origin", origin);
  }

  return new Response(null, { status: 204, headers });
}

export function withCors(req: Request, res: Response): Response {
  const origin = (req.headers.get("origin") || "").trim();
  const requestOrigin = getRequestOrigin(req);

  if (!origin || !isAllowedOrigin(origin, requestOrigin)) {
    return res;
  }

  const headers = new Headers(res.headers);
  headers.set("Access-Control-Allow-Origin", origin);
  headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Authorization, Content-Type, Accept");

  const existingVary = headers.get("Vary");
  if (!existingVary) {
    headers.set("Vary", "Origin");
  } else if (!existingVary.toLowerCase().split(",").map((s) => s.trim()).includes("origin")) {
    headers.set("Vary", `${existingVary}, Origin`);
  }

  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}
