/* Keeps a copy of the page so it opens with no signal.
   Always tries the network first, so changes to the site show up right away. */
const CACHE = 'under-his-cover';
const PAGES = ['take-a-breath', 'good-morning', 'fear', 'anxiety', 'grief', 'money', 'addiction', 'loneliness', 'failure', 'affirmations', 'armor-of-god', 'salvation', 'psalm-91', 'series', 'follow-the-light', 'verse-games', 'steps-to-the-gate', 'falling-words', 'music', 'my-story', 'next-step'];
const FILES = ['./', ...PAGES, 'styles.css', 'script.js', 'series.js', 'daily.js', 'verses.js', 'bible.js', 'games.js', 'songs.js', 'manifest.webmanifest', 'assets/newsreader.woff2', 'assets/kaleb.jpg', 'assets/covers/under-his-cover.jpg', 'favicon.ico', 'assets/icon-96.png', 'assets/icon-192.png'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  // Songs come in pieces and are too big to keep on someone's phone. The browser handles those itself.
  if (request.url.includes('.mp3')) return;
  event.respondWith(answer(request));
});

async function answer(request) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(request, { ignoreSearch: true })
    || (request.mode === 'navigate' && await cache.match('./'));
  const fresh = fetch(request).then(async (response) => {
    if (response.ok) await cache.put(request, response.clone());
    return response;
  });
  if (!saved) return fresh;
  // On a weak signal, stop waiting after 4 seconds and use the saved copy.
  const tooSlow = new Promise((resolve) => setTimeout(resolve, 4000, saved));
  return Promise.race([fresh.catch(() => saved), tooSlow]);
}
