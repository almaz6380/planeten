// Planeten-Fusion Service-Worker: macht das Spiel installierbar und offline spielbar.
const VERSION = "planeten-v1";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-180.png", "./icons/icon-192.png", "./icons/icon-512.png"];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    await (await caches.open(VERSION)).addAll(SHELL);
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== VERSION) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  // Seite selbst: erst Netz (damit Updates ankommen), sonst gespeicherte Version
  if (req.mode === "navigate") {
    event.respondWith((async () => {
      try { const res = await fetch(req); (await caches.open(VERSION)).put("./index.html", res.clone()); return res; }
      catch { return (await caches.match("./index.html")) || Response.error(); }
    })());
    return;
  }
  event.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
