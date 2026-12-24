const C = 'hctrasua';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(["./", "app.js", "art.js", "cloud.js", "du-lieu.js", "hanzi-writer.min.js", "index.html", "lesson.js", "pron.js", "quiz.js", "sound.js", "store.js", "style.css"])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
