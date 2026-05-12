// ─────────────────────────────────────────────────────────────
// Materna service worker
// Provides offline shell navigation and basic caching.
// Clinical data is never cached — always requires live server.
// ─────────────────────────────────────────────────────────────

const CACHE_NAME = "materna-shell-v1";

// Static assets to pre-cache (app shell)
const SHELL_ASSETS = [
  "/offline",
  "/manifest.webmanifest",
];

// Routes that are always network-first (clinical data, AI calls)
const NETWORK_ONLY_PATTERNS = [
  "/api/",
  "/dashboard",
  "/cases",
  "/settings",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(SHELL_ASSETS).catch(() => {
        // Non-fatal — offline page may not be available at install time
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== "GET") return;

  // Skip cross-origin requests
  if (url.origin !== self.location.origin) return;

  // Network-only for clinical data routes
  const isNetworkOnly = NETWORK_ONLY_PATTERNS.some((pattern) =>
    url.pathname.startsWith(pattern)
  );
  if (isNetworkOnly) {
    event.respondWith(
      fetch(request).catch(() => {
        return caches.match("/offline") || new Response("Offline", { status: 503 });
      })
    );
    return;
  }

  // Cache-first for static assets (_next/static)
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          const toCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, toCache));
          return response;
        });
      })
    );
    return;
  }

  // Network-first with offline fallback for everything else
  event.respondWith(
    fetch(request).catch(() => {
      return caches.match(request) || caches.match("/offline");
    })
  );
});
