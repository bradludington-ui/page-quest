// Page Quest service worker: what makes the app open with no internet.
// Files with a version number (?v=) and the icons come from the cache first, so they are instant and work offline.
// The app page tries the network first, so an update arrives the next time the app opens, and falls back to the saved
// copy when the iPad is offline or the network takes more than 3 seconds. Nothing off this site is touched.
//
// Two numbers to keep right on every release (tools/check.mjs fails when either is wrong):
//   CACHE      raise it, so every iPad drops the files it saved from the release before.
//   the ?v=    each must be the number index.html asks for. A different number is a different address: the file is
//              downloaded and stored a second time, and the copy saved here is never read.
const CACHE = 'page-quest-v95';
// Needed to open at all. If one cannot be fetched the install fails, the old worker carries on, and the next visit tries again.
const CORE = ['./', 'manifest.webmanifest', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png'];
// Everything else the app can ask for, saved on install so that it works offline too. One that fails is fetched when it is first used.
const REST = [
  'fonts/lexend-latin.woff2?v=1', 'fonts/baloo2-latin.woff2?v=1',
  'cheer.js?v=5',
  ...['g3', 'g3geo', 'g3x', 'g3y', 'g3frac', 'g3xmas', 'g5x', 'g5y', 'g5xmas'].map(f => `math/${f}.js?v=10`),
  ...['bowling', 'golf', 'hoops', 'penalty', 'baseball', 'joust', 'hockey', 'fishing', 'stack', 'space', 'rings', 'rollball', 'balloons', 'draw', 'ttt', 'four', 'checkers', 'wordguess'].map(g => `games/${g}.js?v=4`),
  'lib/jsQR.js?v=1'];

self.addEventListener('install', e => {
  // cache: 'reload' goes past the browser's own copy (GitHub Pages lets it keep one for 10 minutes), so a new release
  // cannot save a file from before it
  const get = u => new Request(u, {cache: 'reload'});
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(get)).then(() => Promise.all(REST.map(u => c.add(get(u)).catch(() => {}))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // Only this app's old caches go. Every page under the same github.io name shares one set of caches, and another
  // project's are not this worker's to delete.
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('page-quest-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const store = caches.open(CACHE);
  // A good answer is saved for next time, and the worker is kept running until it has been written.
  const save = res => {
    if (res && res.ok){ const copy = res.clone(), put = store.then(c => c.put(req, copy)).catch(() => {}); try { e.waitUntil(put); } catch (err) {} }
    return res;
  };
  // The saved copy: this exact address first, then the same file under any ?v= number (an older copy beats none).
  const saved = () => store.then(c => c.match(req).then(r => r || c.match(req, {ignoreSearch: true})));
  // Files that never change once published (a ?v= number, the icons) come straight from the iPad.
  if (url.search.includes('v=') || url.pathname.includes('/icons/')){
    e.respondWith(store.then(c => c.match(req)).then(r => r || fetch(req).then(save)).catch(saved).then(r => r || Response.error()));
    return;
  }
  // The app page: the network first so updates arrive, but on slow Wi-Fi the saved copy is used after 3 seconds
  // (the fresh copy still lands in the cache for next time, which is why the worker waits for it). An error page from
  // the host is not shown while a saved copy exists, and the app page stands in only for a page: offline, a missing
  // script used to be answered with the app's HTML.
  const nav = req.mode === 'navigate', page = () => nav ? store.then(c => c.match('./')) : null;
  const net = fetch(req).then(save);
  e.waitUntil(net.catch(() => {}));
  e.respondWith((async () => {
    try {
      const first = await Promise.race([net, new Promise(r => setTimeout(() => r(null), 3000))]);
      if (first && (first.ok || first.type === 'opaqueredirect')) return first;   // a redirect (no trailing /) is followed
      return (await saved()) || (await page()) || first || await net;   // slow or an error: the saved copy, else wait
    } catch (err) {
      return (await saved()) || (await page()) || new Response('Offline', {status: 503});
    }
  })());
});
