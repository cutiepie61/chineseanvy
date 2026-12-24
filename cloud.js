// Đồng bộ hai máy cho bản GitHub và bản không mạng, qua Firebase Realtime Database của người dùng.
// Địa chỉ kho và mã phòng chỉ nằm trong máy và trong link mời, không nằm trong mã nguồn.
const CLOUD = (() => {
  const HOST = /^https:\/\/[a-z0-9-]+(\.firebaseio\.com|\.[a-z0-9-]+\.firebasedatabase\.app)$/, LOCAL = /^http:\/\/localhost:\d+$/;
  const RULES = `{
  "rules": {
    "rooms": {
      "$r": {
        ".read": "$r.length >= 24",
        "$k": {
          "$id": {
            ".write": "$r.length >= 24 && $k.matches(/^(config|people|srs|notes)$/)",
            ".validate": "newData.isString() && newData.val().length < 400000"
          }
        }
      }
    }
  }
}`;
  const url = s => { try { const o = new URL(/^https?:/.test(s.trim()) ? s.trim() : 'https://' + s.trim()).origin; return HOST.test(o) || (LOCAL.test(o) && location.hostname === 'localhost') ? o : null; } catch { return null; } };
  const newCode = () => [...crypto.getRandomValues(new Uint8Array(28))].map(x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join('');
  const b64 = { en: s => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), de: s => atob(s.replace(/-/g, '+').replace(/_/g, '/')) };
  const ticket = r => 'phong-' + b64.en(r.u + '|' + r.c);
  function parse(s) { const m = (s || '').match(/phong-([\w-]+)/); if (!m) return null; try { const [u, c] = b64.de(m[1]).split('|'), o = url(u); return o && /^[a-z0-9]{24,64}$/.test(c) ? { u: o, c } : null; } catch { return null; } }
  const room = () => { const r = LS('room', null); return r && url(r.u) && r.c ? r : null; };
  const at = (r, p = '') => `${r.u}/rooms/${r.c}${p && '/' + p}.json`;
  // Ghi rồi đọc thử một dòng để biết kho đã mở khoá đúng chưa
  async function test(r) {
    try {
      const w = await fetch(at(r, 'config/test'), { method: 'PUT', body: JSON.stringify('ok') }); if (w.status === 401 || w.status === 403) return 'denied'; if (!w.ok) return 'bad';
      const g = await fetch(at(r)); if (!g.ok) return 'denied'; fetch(at(r, 'config/test'), { method: 'DELETE' }).catch(() => {});
      const bad = await fetch(`${r.u}/rooms.json?shallow=true`); return bad.ok ? 'open' : 'ok';
    } catch { return 'net'; }
  }
  // Cùng cách gọi với kho của trang Claude, để phần còn lại của trang không cần biết khác nhau
  function open() {
    const r = room(); if (!r) return null; let tree = null, es, fail = false, live = false; const subs = [], META = { fromCache: false, hasPendingWrites: false };
    const val = s => { try { return JSON.parse(s); } catch { return null; } }, part = p => p.split('/').reduce((o, k) => o?.[k], tree);
    const fire = () => tree && subs.forEach(s => s.run());
    const put = (p, d, merge) => { const k = p.split('/').filter(Boolean); if (merge) return Object.entries(d || {}).forEach(([x, v]) => put([...k, x].join('/'), v)); if (!k.length) { tree = d || {}; return; } let o = tree ??= {}; for (const x of k.slice(0, -1)) o = (o[x] && typeof o[x] === 'object') ? o[x] : (o[x] = {}); if (d === null) delete o[k.at(-1)]; else o[k.at(-1)] = d; };
    function listen() {
      es = new EventSource(at(r)); const on = m => e => { const x = val(e.data); if (!x) return; fail = false; live = true; put(x.path, x.data, m); fire(); }; es.addEventListener('put', on(false)); es.addEventListener('patch', on(true));
      const stop = why => { live = false; es.close(); fail = why; subs.forEach(s => s.err(why)); setTimeout(listen, 20000); };
      es.addEventListener('cancel', () => stop('denied')); es.onerror = async () => { live = false; if (es.readyState !== 2) { subs.forEach(s => s.err('retry')); return; } es.close(); const g = await fetch(at(r) + '?shallow=true').catch(() => null); stop(g && (g.status === 401 || g.status === 403) ? 'denied' : 'retry'); };
    }
    // Chỉ báo khi đúng dòng đó đổi, tránh vẽ lại trang thừa
    const sub = (get, f, err) => { let last; const s = { run: () => { const v = get(), k = JSON.stringify(v) ?? ''; if (k !== last || s.off) { last = k; s.off = false; f(v); } }, err: w => { s.off = true; err?.(w); } }; subs.push(s); if (fail) err?.(fail); if (tree) s.run(); };
    // Mất kết nối thì chưa ghi: đợi nối lại, gộp với bản của bạn kia rồi mới gửi
    const send = async (p, body, method = 'PUT') => { if (!live) throw { code: fail || 'retry' }; const w = await fetch(at(r, p), { method, body }); if (!w.ok) throw { code: w.status === 401 ? 'denied' : 'http' }; };
    const doc = p => ({ set: v => send(p, JSON.stringify(JSON.stringify(v))), delete: () => send(p, undefined, 'DELETE'), onSnapshot: (f, err) => sub(() => part(p) ?? null, v => { const d = v && val(v); f({ exists: !!d, data: () => d, metadata: META }); }, err) });
    const collection = c => { let n = 80; const q = { doc: i => doc(c + '/' + i), orderBy: () => q, limit: x => (n = x, q), onSnapshot: (f, err) => sub(() => part(c) || {}, o => f({ metadata: META, docs: Object.entries(o).map(([id, s]) => ({ id, d: val(s) })).filter(x => x.d).sort((a, b) => b.d.ts - a.d.ts).slice(0, n).map(x => ({ id: x.id, data: () => x.d })) }), err) }; return q; };
    listen(); return { doc, collection };
  }
  const join = r => { LSset('room', r); };
  return { RULES, url, newCode, ticket, parse, room, test, open, join, leave: () => LSset('room', null), get usable() { return !window.claude?.use; } };
})();
