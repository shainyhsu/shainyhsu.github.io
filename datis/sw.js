// D-ATIS offline shell (Sean 2026-12-30): cache the page itself so it opens
// without a network; the weather data lives in localStorage (page code).
// Network-first for navigations: a fresh page always wins online, the cached
// copy is only the offline fallback, so updates never stick on an old version.
// Only the viewer navigation is handled ('/' on the share Worker, '/datis/'
// on GitHub Pages); /mint and /api/ always go to the network untouched.
const CACHE = 'datis-shell-v1';
const SHELL = ['./', './index.html'];

self.addEventListener('install', (e) => {
  // cache each shell URL on its own: on the share Worker './' without a
  // signature answers 403, which must not fail the install (the signed
  // navigation response is cached by the fetch handler instead)
  e.waitUntil(caches.open(CACHE)
    .then((c) => Promise.all(SHELL.map((u) => fetch(u)
      .then((r) => (r.ok ? c.put(u, r) : null)).catch(() => null))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  const scope = new URL(self.registration.scope).pathname;
  if (url.pathname !== scope && url.pathname !== `${scope}index.html`) return;
  e.respondWith(fetch(e.request)
    .then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(scope, copy));
      }
      return res;
    })
    .catch(() => caches.match(scope, { ignoreSearch: true })));
});
