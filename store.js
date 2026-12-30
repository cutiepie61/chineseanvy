// Lưu tiến độ: máy này (localStorage) và đồng bộ chung (db) khi có.
const DAY = 864e5, today = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
const ISO = n => new Date(n * DAY).toISOString().slice(0, 10), fromISO = s => Math.round(Date.parse(s + 'T00:00:00Z') / DAY);
const STORE = (() => {
  const blank = () => ({ done: {}, tests: {}, xp: 0, days: {}, duels: {}, arena: {} });
  const st = { plan: LS('plan', {}), vy: { ...blank(), ...LS('vy', {}) }, an: { ...blank(), ...LS('an', {}) }, svy: LS('svy', {}), san: LS('san', {}), notes: LS('notes', []) };
  const path = { plan: 'config/plan', vy: 'people/vy', an: 'people/an', svy: 'srs/vy', san: 'srs/an' };
  const dirty = LS('dirty', {}), ready = {}, busy = {}, tm = {}; const live = { vy: null, an: null }; let db = null, status = 'local', subs = [];
  const say = s => { status = s; subs.forEach(f => f('status')); };
  const pack = k => k[0] === 's' ? { m: st[k] } : JSON.parse(JSON.stringify(st[k])), unpack = (k, d) => k[0] === 's' ? { ...(d.m || {}) } : k === 'plan' ? { ...d } : { ...blank(), ...JSON.parse(JSON.stringify(d)) };
  const empty = k => k === 'plan' ? !st.plan.start : k[0] === 's' ? !Object.keys(st[k]).length : !st[k].xp && !Object.keys(st[k].done).length;
  function merge(k, d) {
    const r = unpack(k, d), l = st[k]; if (k === 'plan') return { ...r, ...l };
    if (k[0] === 's') { for (const w in l) if (!r[w] || l[w][1] >= r[w][1]) r[w] = l[w]; return r; }
    for (const x in l.done) r.done[x] = { ...r.done[x], ...l.done[x] }; for (const c in l.tests) if (!r.tests[c] || l.tests[c].tot > r.tests[c].tot) r.tests[c] = l.tests[c];
    r.arena = { ...r.arena, ...l.arena }; if ((l.exam?.ts || 0) > (r.exam?.ts || 0)) r.exam = l.exam; for (const k in l.mock || {}) if (!r.mock?.[k] || l.mock[k][0] > r.mock[k][0]) (r.mock ||= {})[k] = l.mock[k]; for (const k in l.beg || {}) if (!r.beg?.[k] || l.beg[k][0] > r.beg[k][0]) (r.beg ||= {})[k] = l.beg[k]; for (const k in l.slip || {}) if (!r.slip?.[k] || l.slip[k].ts > r.slip[k].ts) (r.slip ||= {})[k] = l.slip[k]; r.duels = { ...l.duels, ...r.duels, ...l.duels }; r.days = { ...r.days, ...l.days }; r.xp = Math.max(r.xp, l.xp); return r;
  }
  function touch(k) { LSset(k, st[k]); dirty[k] = (dirty[k] || 0) + 1; LSset('dirty', dirty); clearTimeout(tm[k]); tm[k] = setTimeout(() => push(k), 1500); }
  async function push(k) {
    if (!db || !ready[k] || busy[k] || !dirty[k] || status === 'readonly') return; busy[k] = 1; const v = dirty[k];
    try { await db.doc(path[k]).set(pack(k)); if (dirty[k] === v) { delete dirty[k]; LSset('dirty', dirty); } say('sync'); }
    catch (e) { if (e?.code === 'invalid_argument') say('readonly'); else { say(e?.code === 'denied' ? 'denied' : 'retry'); clearTimeout(tm[k]); tm[k] = setTimeout(() => push(k), 15000); } }
    busy[k] = 0; if (dirty[k] && status === 'sync') push(k);
  }
  async function connect() {
    db = await window.claude?.use?.('db').catch(() => null) || (window.claude?.use ? null : CLOUD.open()); if (!db) return;
    say('wait'); const t = setTimeout(() => status === 'wait' && say('retry'), 10000);
    for (const k in path) db.doc(path[k]).onSnapshot(s => {
      if (s.metadata.fromCache || s.metadata.hasPendingWrites) return; clearTimeout(t); ready[k] = 1; if (status !== 'readonly') say('sync');
      if (s.exists) st[k] = dirty[k] ? merge(k, s.data()) : unpack(k, s.data()); else if (!empty(k) && !dirty[k]) dirty[k] = 1;
      LSset(k, st[k]); subs.forEach(f => f(k)); if (dirty[k]) push(k);
    }, e => { clearTimeout(t); say(e === 'denied' || e === 'retry' ? e : 'local'); });
    // Trận đấu hai máy: mỗi người chỉ ghi dòng của mình
    for (const w of ['vy', 'an']) db.doc('config/arena_' + w).onSnapshot(s => { if (s.metadata.fromCache) return; live[w] = s.exists ? s.data() : null; subs.forEach(f => f('arena')); }, () => {});
    db.collection('notes').orderBy('ts', 'desc').limit(80).onSnapshot(q => { if (q.metadata.fromCache) return; const mine = st.notes.filter(n => n.local); st.notes = q.docs.map(d => ({ id: d.id, ...d.data() })); LSset('notes', [...mine, ...st.notes]); subs.forEach(f => f('notes')); mine.forEach(({ local, id, ...n }) => db.collection('notes').doc(id).set(n).catch(() => {})); }, () => {});
  }
  async function note(who, text, zh) {
    const n = { who, text, zh: zh || '', ts: Date.now() }, id = 'n' + n.ts.toString(36) + Math.random().toString(36).slice(2, 6);
    if (db && status !== 'readonly') try { await db.collection('notes').doc(id).set(n); return true; } catch { }
    st.notes.unshift({ id, local: 1, ...n }); LSset('notes', st.notes); subs.forEach(f => f('notes')); return false;
  }
  async function delNote(id) { const n = st.notes.find(x => x.id === id); if (db && !n?.local) try { await db.collection('notes').doc(id).delete(); return; } catch { toast('Chưa xoá được, thử lại nha.'); return; } st.notes = st.notes.filter(x => x.id !== id); LSset('notes', st.notes); subs.forEach(f => f('notes')); }
  // Người vào sau theo lịch của phòng, không đè lịch riêng lên
  const follow = () => { delete dirty.plan; LSset('dirty', dirty); };
  const arena = (w, d) => db && status === 'sync' ? db.doc('config/arena_' + w).set(d) : Promise.reject({ code: 'retry' });
  return { st, live, arena, follow, touch, connect, note, delNote, on: f => subs.push(f), get status() { return status; } };
})();
