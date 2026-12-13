// Supabase & API configuration.
// In production on Cloudflare Workers, SUPABASE_URL and SUPABASE_ANON_KEY environment
// secrets populate /api/config automatically, so leaving SUPABASE_CONFIG empty is safe.
// For future Capacitor mobile builds, set window.__GYMBR0_API_BASE__ to the live Worker URL.
window.__GYMBR0_API_BASE__ =
  typeof window.__GYMBR0_API_BASE__ === 'string' ? window.__GYMBR0_API_BASE__ : '';

window.getApiUrl = function (path) {
  var base =
    typeof window.__GYMBR0_API_BASE__ === 'string'
      ? window.__GYMBR0_API_BASE__.trim().replace(/\/+$/, '')
      : '';
  var cleanPath = String(path || '');
  if (cleanPath && cleanPath.charAt(0) !== '/') {
    cleanPath = '/' + cleanPath;
  }
  return base ? base + cleanPath : cleanPath;
};

window.SUPABASE_CONFIG = {
  url: '',
  anonKey: '',
};
