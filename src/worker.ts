import type { Env, WorkerExecutionContext } from "./types";
import { handleCorsPreflight, withCors } from "./lib/cors";
import { jsonResponse } from "./lib/supabase-server";
import { handleConfig } from "./api/config";
import { handleAnalyze } from "./api/analyze";
import { handleGenerateProgram } from "./api/generate-program";
import { handleGifs } from "./api/gifs";

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: WorkerExecutionContext
  ): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/")) {
      if (request.method === "OPTIONS") {
        return handleCorsPreflight(request);
      }

      let response: Response;
      try {
        switch (url.pathname) {
          case "/api/config":
            response = handleConfig(request, env);
            break;
          case "/api/analyze":
            response = await handleAnalyze(request, env, ctx);
            break;
          case "/api/generate-program":
            response = await handleGenerateProgram(request, env, ctx);
            break;
          case "/api/gifs":
            response = await handleGifs(request, env, ctx);
            break;
          default:
            response = jsonResponse(
              { error: "İstenen API uç noktası bulunamadı." },
              404
            );
            break;
        }
      } catch {
        response = jsonResponse(
          { error: "Sunucu tarafında beklenmeyen bir hata oluştu." },
          500
        );
      }

      return withCors(request, response);
    }

    return env.ASSETS.fetch(request);
  },
};
