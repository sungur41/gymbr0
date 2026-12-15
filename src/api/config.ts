import type { Env } from "../types";
import { jsonResponse } from "../lib/supabase-server";

export function handleConfig(req: Request, env: Env): Response {
  try {
    if (req.method !== "GET") {
      return jsonResponse({ error: "Bu istek yöntemi desteklenmiyor." }, 405);
    }

    const supabaseUrl = (env.SUPABASE_URL || "").trim();
    const supabaseAnonKey = (env.SUPABASE_ANON_KEY || "").trim();

    if (!supabaseUrl || !supabaseAnonKey) {
      return jsonResponse(
        { supabaseUrl: "", supabaseAnonKey: "" },
        200,
        { "cache-control": "no-store" }
      );
    }

    return jsonResponse(
      { supabaseUrl, supabaseAnonKey },
      200,
      { "cache-control": "public, max-age=3600, stale-while-revalidate=86400" }
    );
  } catch {
    return jsonResponse(
      { error: "Yapılandırma bilgisi okunamadı." },
      500
    );
  }
}
