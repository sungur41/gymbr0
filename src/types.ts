export interface AssetsFetcher {
  fetch(input: Request | URL | string, init?: RequestInit): Promise<Response>;
}

export interface Env {
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  GEMINI_API_KEY: string;
  GEMINI_MODEL?: string;
  GEMINI_FALLBACK_MODEL?: string;
  GIPHY_API_KEY?: string;
  ASSETS: AssetsFetcher;
}

export interface WorkerExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}
