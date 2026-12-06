// Praxis-App: Offline-Start. Immer zuerst das Neueste aus dem Netz, sonst die gespeicherte Kopie.
// Hier liegen nur Programmdateien – Patientendaten sind NIE im Cache, sondern verschlüsselt im App-Speicher.
const CACHE = 'praxis-app-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const r = await Promise.race([fetch(e.request, { cache: 'no-cache' }), new Promise((_, rej) => setTimeout(() => rej(new Error('langsam')), 4000))]);
      if (r && r.ok) cache.put(e.request, r.clone());
      return r;
    } catch {
      return (await cache.match(e.request)) || (await cache.match('./index.html')) || Response.error();
    }
  })());
});
