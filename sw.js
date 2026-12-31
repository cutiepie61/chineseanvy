const C = 'hctrasua';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(["./", "app.js", "arena.js", "art.js", "battle.js", "cloud.js", "du-lieu.js", "exam.js", "hanzi-writer.min.js", "i18n.js", "index.html", "lesson.js", "path.js", "pen.js", "pics.js", "pron.js", "quiz.js", "rule.js", "slip.js", "sound.js", "start.js", "store.js", "style.css", "tieng-anh.js", "tone.js"])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.open(C).then(c => c.keys().then(k => Promise.all(k.filter(r => r.url.includes('?')).map(r => c.delete(r))))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), key = u.origin + u.pathname; if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(key, k)); } return r; }).catch(() => caches.open(C).then(c => c.match(key)).then(r => r || Response.error())));
});
