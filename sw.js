/* Rival Eleven offline copy (sw.js): made by the Pages build from its template - do not edit */
/* build 1.3.0-6005ac581cbea405: a cache-first copy of the game's 12 files, each checked against its sha256 */
'use strict';
(function rivalElevenServiceWorker(BUILD, FILES) {
  const SCOPE = new URL('./', self.location.href);
  const PREFIX = 'rivaleleven:' + SCOPE.pathname + ':';
  const CACHE = PREFIX + BUILD;
  const INDEX = new URL('index.html', SCOPE).href;
  const INDEX_PATH = new URL(INDEX).pathname;
  const MSG_SKIP_WAITING = 'rivaleleven-skip-waiting';
  const MSG_BUILD = 'rivaleleven-build';
  const hex = (buf) => Array.from(new Uint8Array(buf), (b) => (b < 16 ? '0' : '') + b.toString(16)).join('');
  const sha256 = async (bytes) => hex(await crypto.subtle.digest('SHA-256', bytes));
  const ownOld = (name) => typeof name === 'string' && name.startsWith(PREFIX) && name !== CACHE;

  self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
      const fresh = !(await caches.has(CACHE));
      const cache = await caches.open(CACHE);
      try {
        await Promise.all(FILES.map(async ([file, want]) => {
          const url = new URL(file, SCOPE).href;
          const res = await fetch(new Request(url, { cache: 'no-cache', credentials: 'same-origin' }));
          if (!res.ok) throw new Error('offline copy: ' + file + ' answered HTTP ' + res.status);
          const got = await sha256(await res.clone().arrayBuffer());
          if (got !== want) throw new Error('offline copy: ' + file + ' is not the file of build ' + BUILD + ' (sha256 ' + got.slice(0, 12) + '..., expected ' + want.slice(0, 12) + '...)');
          await cache.put(url, res.redirected ? new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers }) : res);
        }));
      } catch (e) {
        if (fresh) await caches.delete(CACHE);
        throw e;
      }
    })());
  });

  self.addEventListener('message', (event) => {
    const m = event && event.data;
    if (!m || typeof m !== 'object') return;
    if (m.type === MSG_SKIP_WAITING) {
      const p = self.skipWaiting();
      if (event.waitUntil) event.waitUntil(p);
    } else if (m.type === MSG_BUILD) {
      const reply = { type: MSG_BUILD, build: BUILD };
      const port = event.ports && event.ports[0];
      if (port) port.postMessage(reply);
      else if (event.source && typeof event.source.postMessage === 'function') event.source.postMessage(reply);
    }
  });

  self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
      const names = await caches.keys();
      await Promise.all(names.filter(ownOld).map((n) => caches.delete(n)));
      await self.clients.claim();
    })());
  });

  self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET' || (req.cache === 'only-if-cached' && req.mode !== 'same-origin')) return;
    const url = new URL(req.url);
    if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const nav = req.mode === 'navigate';
      const page = nav && (url.pathname === SCOPE.pathname || url.pathname === INDEX_PATH);
      const hit = await cache.match(page ? INDEX : req, { ignoreSearch: page });
      if (hit) return hit;
      try {
        return await fetch(req);
      } catch (e) {
        const fallback = nav ? await cache.match(INDEX) : null;
        if (fallback) return fallback;
        throw e;
      }
    })());
  });
})("1.3.0-6005ac581cbea405", [
  ["apple-touch-icon.png","c724d6ccf03273ef49b3430e4a8ee54fa0d5836ceafc1b295f55948a644dd1d8"],
  ["favicon.png","06c9381c08b4bc9a2a93b4b63e7a069f5ffb19bc319bd2d0e3912223b52cc3de"],
  ["game.css","2f71cf1c0e30105ce714f35daef7c59e9e61df95e45e5e6d47694721b4c3a13d"],
  ["game.js","5adc1881ea37bb4dec897c5e9600240f59d1aefec46374cf0df40e5f2944c484"],
  ["icon-192.png","d08e19fb298bd6413d848cb450d0d7ffe92ab21acf3618547ac5cbcbf41389a5"],
  ["icon-512.png","903508a0d82e78b5136a9fe47dc154010bed9bdd13c0c58c9006c0104b0613d9"],
  ["index.html","89ae31f9e2c5f156a7afaac11a26f18c6e6c03fedd2feb5ab2064a2c9ffa25b7"],
  ["manifest.webmanifest","c25ccb6201c8b2406e6a2ed85f48c34033c5fa1d654520341670fa0ed3222a42"],
  ["people-model.js","61c396dd7a53bc77fb0473fcfba40fd22c6b294404d2044bdf87a97968a28f0b"],
  ["people-skin.js","4e113c009aa08fd19f5590786935b67c25043dd525e128f8449d1460a80bfe75"],
  ["sound-pack.js","aa970258df1697be67fd2d9e979b683299f3eeac2480f14c9696b1c9944ec57f"],
  ["three.LICENSE.txt","852e0e8699169bf9f6fdc6bda3e682d078dcbc738b5d33e74df594721bff271d"]
]);
