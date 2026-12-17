/* Dina's Place service worker: works offline after the first visit.
   Pages/code are fetched fresh when online (so your edits show up), pictures and sounds come from the cache. */
const VERSION = 'dinas-place-v18';
const SHELL = ['./', 'index.html', 'style.css', 'script.js', 'content.js', 'manifest.webmanifest', 'favicon.ico', 'favicon.png',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'fonts/fredoka.woff2', 'fonts/quicksand.woff2'];
// the pictures needed to open the cottage offline (the rest is saved as you look around)
const CORE = ['yard-default', 'yard-default-night', 'shop-default', 'shop-default-night', 'studio-day', 'studio-night', 'yard-xmas', 'yard-xmas-night']
  .map(n => `images/${n}.webp`).concat(['page-bg', 'title-banner', 'footer-banner', 'icon-yard', 'icon-shop', 'icon-studio', 'icon-day', 'icon-night',
  'icon-headphones', 'icon-board', 'icon-cat', 'icon-door', 'icon-mail', 'sound-on', 'sound-off', 'arrow-left', 'arrow-right', 'sign', 'sign-xmas', 'xmas-sign', 'portrait']
  .map(n => `images/${n}.webp`)).concat(['images/badge-pixel.png', 'audio/bell.mp3', 'audio/meow.mp3']);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.allSettled([...SHELL, ...CORE].map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isCode = req.mode === 'navigate' || /\.(html|js|css|webmanifest)$/.test(new URL(req.url).pathname);
  if (/\.mp4$/.test(new URL(req.url).pathname)) return;      // big videos: let the browser stream them, never cache
  if (isCode) {                                   // network first, cache as backup
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
  } else {                                        // pictures, fonts, sounds: cache first, fill in as you browse
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok && res.status === 200) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    })));
  }
});
