/* Keeps one thing: the offline screen. Dashboard pages and data are private and are never stored.
   Bump the number in CACHE after editing offline.html or its picture. */
const CACHE = "offline-v4";
const OFFLINE = "/offline.html";
const PICTURE = "/crew/moon-asleep.webp";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll([OFFLINE, PICTURE].map((url) => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (new URL(event.request.url).pathname === PICTURE) {
    event.respondWith(fetch(event.request).catch(() => caches.match(PICTURE)));
    return;
  }
  if (event.request.mode !== "navigate" || event.request.method !== "GET") return;
  event.respondWith(fetch(event.request).catch(() => caches.match(OFFLINE)));
});
