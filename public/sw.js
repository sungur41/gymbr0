const CACHE = 'antrenman-v56';
const ASSETS = [
  './',
  'index.html',
  'style.css',
  'supabase-lib.js',
  'supabase-config.js',
  'supabase-client.js',
  'data-layer.js',
  'local-journal.js',
  'history-tools.js',
  'lime-ranks.js',
  'group-chat.js',
  'exercises.js',
  'starter-programs.js',
  'program-recommender.js',
  'program-catalog-ui.js',
  'app.js',
  'manifest.webmanifest',
  'icon.svg',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
];
const STATIC_EXT_RE = /\.(?:css|js|svg|png|webmanifest)$/i;
const NAV_TIMEOUT_MS = 2500;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k.startsWith('antrenman-') && k !== CACHE).map(k => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

// API isteklerini asla önbelleğe alma; HTML önce ağ (2.5s timeout), statikler stale-while-revalidate.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  if (e.request.mode === 'navigate' || url.pathname === '/' || url.pathname === '/index.html') {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), NAV_TIMEOUT_MS) : null;

    e.respondWith(
      fetch(e.request, controller ? { signal: controller.signal } : undefined)
        .then(res => {
          if (timer) clearTimeout(timer);
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}));
          }
          return res;
        })
        .catch(() => {
          if (timer) clearTimeout(timer);
          return caches.match('index.html').then(hit => hit || caches.match('./'));
        })
    );
    return;
  }

  if (STATIC_EXT_RE.test(url.pathname)) {
    e.respondWith(
      caches.match(e.request, { ignoreSearch: true }).then(cached => {
        const netPromise = fetch(e.request).then(res => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
          }
          return res;
        });
        if (cached) {
          e.waitUntil(netPromise.catch(() => {}));
          return cached;
        }
        return netPromise;
      })
    );
    return;
  }

  e.respondWith(
    fetch(e.request).then(res => {
      if (res && res.ok && res.type === 'basic') {
        const copy = res.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {}));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
