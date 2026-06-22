/* ============================================================================
   REMEMBER — Service Worker
   Caches the app shell for fast loads & basic offline access.
   Network-first for data (Supabase calls go straight to network, never cached).
   ============================================================================ */

const CACHE_NAME = "remember-shell-v1";
const SHELL_FILES = [
  "./index.html",
  "./css/styles.css",
  "./js/theme-config.js",
  "./js/supabase-client.js",
  "./js/data.js",
  "./js/components.js",
  "./js/modals.js",
  "./js/router.js",
  "./js/screens/login.js",
  "./js/screens/today.js",
  "./js/screens/leads.js",
  "./js/screens/lead_detail.js",
  "./js/screens/thoughts.js",
  "./js/screens/sales.js",
  "./js/screens/analytics.js",
  "./js/screens/settings.js",
  "./manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Never cache Supabase API/auth calls — always go to network.
  if (url.hostname.includes("supabase.co")) return;

  // App shell: cache-first, fall back to network.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).catch(() => caches.match("./index.html"));
    })
  );
});
