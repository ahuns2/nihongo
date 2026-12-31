// Keeps the app working offline. Bump VERSION whenever files change.
const VERSION = 'nihongo-14';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'js/app.js', 'js/core.js', 'js/lessons.js', 'js/reading.js', 'js/spaces.js', 'js/kana.js', 'js/numbers.js', 'js/audio.js', 'js/art.js', 'js/ui.js', 'vendor/ts-fsrs.mjs', 'data/dictionary.json', 'audio/manifest.json', 'icons/icon-180.png', 'icons/icon-192.png'];
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const cache = await caches.open(VERSION);
  await cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })));
  const clips = Object.values(await (await cache.match('audio/manifest.json')).json());
  // A clip's name changes whenever its sound does, so anything already on the phone can be kept. The rest load a few at a time.
  await Promise.all(Array.from({ length: 12 }, async () => {
    for (let f; (f = clips.pop());) {
      const url = 'audio/' + f, have = await caches.match(url);
      if (have) await cache.put(url, have); else await cache.add(url).catch(() => cache.add(url)).catch(() => {});
    }
  }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('nihongo-') && k !== VERSION) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Media players ask for byte ranges, which Safari needs answered as 206.
  e.respondWith((async () => {
    const hit = await caches.match(e.request, { ignoreSearch: true, cacheName: VERSION });
    if (!hit) return fetch(e.request);
    const range = e.request.headers.get('range')?.match(/bytes=(\d+)-(\d*)/);
    if (!range) return hit;
    const body = await hit.arrayBuffer(), from = +range[1], to = range[2] ? Math.min(+range[2], body.byteLength - 1) : body.byteLength - 1;
    return new Response(body.slice(from, to + 1), { status: 206, headers: { 'Content-Type': hit.headers.get('Content-Type') ?? 'audio/mpeg', 'Content-Range': `bytes ${from}-${to}/${body.byteLength}`, 'Content-Length': String(to - from + 1), 'Accept-Ranges': 'bytes' } });
  })());
});
