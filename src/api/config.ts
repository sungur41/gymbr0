import type { Env } from "../types";
import { jsonResponse } from "../lib/supabase-server";

export function handleConfig(req: Request, env: Env): Response {
  if (req.method !== "GET") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const supabaseUrl = (env.SUPABASE_URL || "").trim();
  const supabaseAnonKey = (env.SUPABASE_ANON_KEY || "").trim();

  return jsonResponse({
    supabaseUrl,
    supabaseAnonKey,
  });
}
