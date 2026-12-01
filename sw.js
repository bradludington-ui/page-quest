// Page Quest service worker. Versioned files (?v=), fonts and icons come from the cache first; the app page tries the
// network first so updates arrive, and uses the saved copy when the iPad is offline or the network takes over 3 seconds.
const CACHE = 'page-quest-v87';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png'];
// Break Zone games: cached on install so they also work offline
const GAMES = ['bowling', 'golf', 'hoops', 'penalty', 'baseball', 'joust', 'hockey', 'fishing', 'stack', 'space', 'rings', 'rollball', 'balloons', 'draw', 'ttt', 'four', 'checkers', 'wordguess'].map(g => 'games/' + g + '.js?v=3').concat(['lib/jsQR.js?v=1', 'math/g3.js?v=8', 'math/g3geo.js?v=8', 'math/g3x.js?v=8', 'math/g3y.js?v=8', 'math/g3frac.js?v=8', 'math/g3xmas.js?v=8', 'math/g5.js?v=8', 'math/g5x.js?v=8', 'math/g5y.js?v=8', 'math/g5xmas.js?v=8', 'cheer.js?v=4']);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).then(() => Promise.all(GAMES.map(u => c.add(u).catch(() => {}))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const cacheable = url.origin === location.origin || url.hostname.endsWith('fonts.googleapis.com') || url.hostname.endsWith('fonts.gstatic.com');
  if (!cacheable) return;
  const save = res => { if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; };
  const cached = () => caches.match(req, {ignoreSearch: !url.search}).then(r => r || caches.match(req, {ignoreSearch: true}));
  // Files that never change once published (a ?v= number, font files, icons) come straight from the iPad: instant and offline.
  if (url.search.includes('v=') || url.hostname.endsWith('fonts.gstatic.com') || url.pathname.includes('/icons/')){
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(save)).catch(cached));
    return;
  }
  // The app page and the font list: the network first so updates arrive, but on slow Wi-Fi the saved copy is used
  // after 3 seconds (the fresh copy still lands in the cache for next time).
  e.respondWith((async () => {
    const net = fetch(req).then(save);
    try {
      const first = await Promise.race([net, new Promise(r => setTimeout(() => r(null), 3000))]);
      if (first) return first;
      return (await cached()) || await net;    // slow network: the saved copy if there is one, else keep waiting
    } catch (err) {
      return (await cached()) || (await caches.match('index.html')) || new Response('Offline', {status: 503});
    }
  })());
});
