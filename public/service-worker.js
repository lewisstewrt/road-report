const CACHE_NAME = "road-report-v3";

const FILES_TO_CACHE = [
    "/",
    "/index.html",
    "/manifest.json",
    "/icons/icon-192.png",
    "/icons/icon-512.png"
];

// Install runs once when a new version of this file is installed
self.addEventListener("install", (event) => {
    console.log("Service worker installing...");
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_CACHE))
    );
    self.skipWaiting(); // take over straight away instead of waiting for tabs to close
});

// Activate runs when this version takes over the old one
self.addEventListener("activate", (event) => {
    console.log("Service worker activated");
    event.waitUntil(
        caches.keys().then((names) =>
            Promise.all(
                names
                    .filter((name) => name !== CACHE_NAME) // any cache that isn't the current one
                    .map((name) => caches.delete(name))    // gets deleted
            )
        )
    );
    self.clients.claim(); // control open pages immediately
});

// Fetch runs for every request the app makes
// Network-first: try the internet, fall back to cache when offline
self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") return;
    if (!event.request.url.startsWith("http")) return; // ignore chrome extensions

    const url = new URL(event.request.url);
    if (url.pathname.startsWith("/api/")) return; // API requests go straight to the server, never the cache

    event.respondWith(
        fetch(event.request)
            .then((response) => {
                // online: save a fresh copy in the cache for offline use
                const copy = response.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
                return response;
            })
            .catch(() =>
                // offline: use the cached copy, or index.html as plan B
                caches.match(event.request).then((cached) => cached || caches.match("/index.html"))
            )
    );
});