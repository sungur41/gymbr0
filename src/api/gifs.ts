import type { Env } from "../types";
import {
  jsonResponse,
  resolveSupabaseContext,
  unauthorizedResponse,
} from "../lib/supabase-server";

interface GiphyImageVariant {
  url?: string;
  width?: string;
  height?: string;
}

interface GiphyApiItem {
  id?: string;
  title?: string;
  images?: {
    fixed_width?: GiphyImageVariant;
    fixed_width_small?: GiphyImageVariant;
    downsized?: GiphyImageVariant;
  };
}

interface GiphyApiResponse {
  data?: GiphyApiItem[];
}

export interface GifResultItem {
  id: string;
  title: string;
  gif_url: string;
  preview_url: string;
  width: number | null;
  height: number | null;
}

function toSafeHttps(url: unknown): string {
  if (typeof url !== "string") return "";
  const trimmed = url.trim();
  return /^https:\/\//i.test(trimmed) ? trimmed : "";
}

export async function handleGifs(req: Request, env: Env): Promise<Response> {
  if (req.method !== "GET") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const ctx = await resolveSupabaseContext(req, env);
  if (!ctx) return unauthorizedResponse();

  const apiKey = (env.GIPHY_API_KEY || "").trim();
  if (!apiKey) {
    return jsonResponse(
      { error: "GIPHY_API_KEY tanımlı değil." },
      503
    );
  }

  const url = new URL(req.url);
  const query = (url.searchParams.get("q") || "").trim().slice(0, 80);

  const endpoint = query
    ? "https://api.giphy.com/v1/gifs/search"
    : "https://api.giphy.com/v1/gifs/trending";

  const params = new URLSearchParams({
    api_key: apiKey,
    limit: "18",
    rating: "pg-13",
  });
  if (query) {
    params.set("q", query);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(`${endpoint}?${params.toString()}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      return jsonResponse(
        { error: `GIPHY upstream error (${res.status})` },
        502
      );
    }

    const payload = (await res.json()) as GiphyApiResponse;
    const rawList = Array.isArray(payload?.data) ? payload.data : [];

    const gifs: GifResultItem[] = [];
    for (const item of rawList) {
      const imgs = item?.images;
      const gifUrl =
        toSafeHttps(imgs?.fixed_width?.url) ||
        toSafeHttps(imgs?.downsized?.url);
      if (!gifUrl) continue;

      const previewUrl =
        toSafeHttps(imgs?.fixed_width_small?.url) || gifUrl;

      const w = Number(imgs?.fixed_width?.width);
      const h = Number(imgs?.fixed_width?.height);

      gifs.push({
        id: String(item.id || gifUrl),
        title: typeof item.title === "string" ? item.title.trim().slice(0, 120) : "GIF",
        gif_url: gifUrl,
        preview_url: previewUrl,
        width: Number.isFinite(w) && w > 0 ? w : null,
        height: Number.isFinite(h) && h > 0 ? h : null,
      });
    }

    return jsonResponse({ gifs });
  } catch (err) {
    clearTimeout(timer);
    const isAbort = err instanceof Error && err.name === "AbortError";
    return jsonResponse(
      { error: isAbort ? "GIPHY request timed out." : "Could not load GIFs." },
      isAbort ? 504 : 502
    );
  }
}
