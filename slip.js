// Sổ lỗi phát âm: mỗi người một sổ. Máy nghe sai chữ nào thì tự ghi, bạn kia nghe thấy cũng ghi được.
const SLIP = (() => {
  let X = null; const NM = { vy: 'Vy', an: 'An' }, OT = w => w === 'vy' ? 'an' : 'vy', ic = k => ART.ic(k), OK = 3, MAX = 150, KIND = { t: 'Thanh điệu', a: 'Âm đầu', v: 'Vần' };
  const book = w => X.st[w].slip ||= {}, live = w => Object.entries(book(w)).filter(([, e]) => !e.x), open = w => live(w).filter(([, e]) => e.g < OK).sort((a, b) => b[1].n - a[1].n || b[1].ts - a[1].ts), done = w => live(w).filter(([, e]) => e.g >= OK).sort((a, b) => b[1].ts - a[1].ts);
  const keep = w => { const b = book(w), k = Object.keys(b); if (k.length > MAX) k.sort((a, z) => (b[z].x || b[z].g >= OK) - (b[a].x || b[a].g >= OK) || b[a].ts - b[z].ts).slice(0, k.length - MAX).forEach(z => delete b[z]); X.keep(w); };
  // Bản thu chỉ nằm trên máy này: giữ lần đầu và lần mới nhất của mỗi từ
  let DB = null; const db = () => DB ??= new Promise((ok, no) => { const r = indexedDB.open('bobapass-giong', 1); r.onupgradeneeded = () => r.result.createObjectStore('r'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const tx = (m, f) => db().then(d => new Promise((ok, no) => { const t = d.transaction('r', m), q = f(t.objectStore('r')); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); })).catch(() => undefined);
  const recs = async (w, z) => ({ a: await tx('readonly', s => s.get(`${w}|${z}|1`)), b: await tx('readonly', s => s.get(`${w}|${z}|2`)) });
  const saveRec = async (w, z, blob) => { const o = await recs(w, z), v = { b: blob, ts: Date.now() }; await tx('readwrite', s => s.put(v, `${w}|${z}|${o.a ? 2 : 1}`)); }, dropRec = (w, z) => tx('readwrite', s => { s.delete(`${w}|${z}|1`); return s.delete(`${w}|${z}|2`); });
  async function hearRec(blob) {
    SND.hush(); const c = SND.ctx(); try { const b = await c.decodeAudioData(await blob.arrayBuffer()), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); await new Promise(r => { s.onended = r; s.start(); setTimeout(r, b.duration * 1000 + 600); }); }
    catch { const u = URL.createObjectURL(blob), a = new Audio(u); await new Promise(r => { a.onended = a.onerror = r; a.play().catch(r); }); URL.revokeObjectURL(u); }
  }
  // Từ chứa chữ thứ i (chỉ đếm chữ Hán) của câu
  function word(s, i) {
    const at = [...s[0]].map((c, k) => isHan(c) ? k : -1).filter(k => k >= 0), k = at[i], ys = s[1].split(' '); let p = 0; for (const g of segs(s[0])) { const n = [...g].length; if (i < p + n) { const d = DICT.get(g), y = ys.slice(p, p + n).join(' '), one = !d && n < 2 ? s[0][k] : g; return { z: one, p: y, v: d?.[2] || (hanOnly(s[0]) === g ? s[2] : ''), c: i - p, i0: p, n }; } p += n; } return null;
  }
  const mean = (z, e) => I18N.on && DICT.get(z)?.[2] || e.v;
  function add(w, s, i, o = {}) {
    const x = word(s, i); if (!x) return null; const b = book(w), e = b[x.z], old = e && !e.x ? e : null; b[x.z] = { p: x.p, v: x.v, c: [...new Set([...(old?.c || []), x.c])], n: (old?.n || 0) + 1, g: 0, ts: Date.now(), h: o.h || '', t: o.t || '', k: o.k?.length ? o.k : old?.k || [], by: o.by || 'may', ...(hanOnly(s[0]) !== x.z ? { s: s.slice(0, 3) } : old?.s ? { s: old.s } : {}) }; keep(w); return x.z;
  }
  const good = (w, z) => { const e = book(w)[z]; if (!e || e.x || e.g >= OK) return 0; e.g++; e.ts = Date.now(); keep(w); return e.g; }, bad = (w, z) => { const e = book(w)[z]; if (!e) return; e.n++; e.g = 0; e.ts = Date.now(); keep(w); }, drop = (w, z) => { book(w)[z] = { x: 1, g: OK, n: 0, ts: Date.now() }; dropRec(w, z); keep(w); };
  // Kết quả máy chấm một câu: ghi chữ sai, cộng điểm cho từ trong sổ đã đọc đúng
  function judge(w, s, a, score) {
    const out = { bad: [], fixed: [] }; if (!X) return out; if (score >= 30) for (const [i, r] of a.entries()) if (r.k && r.h && out.bad.length < 4) { const q = PRON.near(r.h, r.p), z = add(w, s, i, { h: r.h, t: q ? PRON.tip(r.p, q) : '', k: q ? PRON.diff(r.p, q) : [] }); if (z && !out.bad.includes(z)) out.bad.push(z); }
    let p = 0; for (const g of segs(s[0])) { const n = [...g].length; if (a.slice(p, p + n).every(r => r.k === 0) && !out.bad.includes(g)) { const k = good(w, g); if (k) out.fixed.push([g, k]); } p += n; } return out;
  }
  // Dòng báo dưới kết quả chấm; hai người chung máy thì đổi được chủ sổ
  function note(el, w, s, r) {
    if (!r.bad.length && !r.fixed.length) return; const n = H('<div class="sln"></div>'), before = {}; let me = w;
    const draw = () => { n.innerHTML = `${r.bad.length ? `<p>Đã ghi <b lang="zh-CN">${r.bad.map(esc).join('、')}</b> vào sổ lỗi của ${NM[me]}.</p><button type="button" class="btn" data-mv>Người đọc là ${NM[OT(me)]}</button>` : ''}${r.fixed.map(([z, k]) => `<p><b lang="zh-CN">${esc(z)}</b> <span class="pyl">${esc(pyZ(z))}</span> đúng ${k}/${OK} lần${k >= OK ? ', sửa xong rồi!' : '.'}</p>`).join('')}`; $('[data-mv]', n)?.addEventListener('click', () => { const to = OT(me); r.bad.forEach(z => { const e = book(me)[z], o = book(to)[z]; if (!e) return; book(to)[z] = o && !o.x ? { ...e, n: o.n + 1, ts: Date.now() } : { ...e, n: 1, ts: Date.now() }; if (e.n > 1) { e.n--; e.ts = Date.now(); } else book(me)[z] = { x: 1, g: OK, n: 0, ts: Date.now() }; }); keep(me); keep(to); me = to; draw(); }); }; draw(); el.append(n);
  }
  // Bạn kia nghe rồi chấm: bấm chữ đọc sai
  function mark(el, w, s) {
    if ($('.slm', el)) return $('.slm', el).remove(); const hz = [...s[0]].filter(isHan), ys = s[1].split(' '), pickd = new Set(), kd = new Set(); let me = w; const n = H('<div class="slm"></div>'); el.append(n);
    const draw = () => { n.innerHTML = `<p><b>${NM[me]} đọc sai chữ nào?</b></p><div class="row mid">${hz.map((c, i) => `<button type="button" class="slc" data-i="${i}" aria-pressed="${pickd.has(i)}"><small>${esc(ys[i] || '')}</small><span lang="zh-CN">${c}</span></button>`).join('')}</div><p>Sai ở đâu? Không chắc thì bỏ qua.</p><div class="row mid">${Object.entries(KIND).map(([k, t]) => `<button type="button" class="btn" data-k="${k}" aria-pressed="${kd.has(k)}">${t}</button>`).join('')}</div><div class="row mid"><button type="button" class="btn pri" data-ok ${pickd.size ? '' : 'disabled'}>Ghi vào sổ của ${NM[me]}</button><button type="button" class="btn" data-mv>Người đọc là ${NM[OT(me)]}</button></div>`;
      $$('[data-i]', n).forEach(b => b.onclick = () => { const i = +b.dataset.i; pickd.has(i) ? pickd.delete(i) : pickd.add(i); SND.play('tap'); draw(); }); $$('[data-k]', n).forEach(b => b.onclick = () => { const k = b.dataset.k; kd.has(k) ? kd.delete(k) : kd.add(k); draw(); }); $('[data-mv]', n).onclick = () => { me = OT(me); draw(); }; $('[data-ok]', n).onclick = () => { const z = [...new Set([...pickd].map(i => add(me, s, i, { by: 'ban', k: [...kd] })))]; SND.play('stamp'); n.innerHTML = `<p>Đã ghi <b lang="zh-CN">${z.map(esc).join('、')}</b> vào sổ lỗi của ${NM[me]}.</p>`; }; }; draw(); n.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  const zhs = (z, e) => { const ys = e.p.split(' '); return `<span class="slw" lang="zh-CN">${[...z].map((c, i) => `<ruby class="${e.c?.includes(i) ? 'bad' : ''}">${c}<rt>${esc(ys[i] || '')}</rt></ruby>`).join('')}</span>`; }, why = e => e.by === 'ban' ? `Bạn kia nghe thấy sai${e.k?.length ? ' ở ' + e.k.map(k => KIND[k].toLowerCase()).join(', ') : ''}.` : e.h ? `Máy nghe thành <span lang="zh-CN">${esc(e.h)}</span>. ${esc(e.t || '')}` : '';

  let own = null;
  function view(b) {
    const w = own || X.who, L = open(w), D = done(w), cnt = {}; for (const [, e] of live(w)) for (const k of e.k || []) cnt[k] = (cnt[k] || 0) + 1; const top = Object.entries(cnt).sort((a, z) => z[1] - a[1]);
    b.innerHTML = `<div class="md">${['vy', 'an'].map(p => `<button data-w="${p}" aria-pressed="${p === w}">Sổ của ${NM[p]} (${open(p).length})</button>`).join('')}</div>${L.length ? `<section class="panel slt"><div><h2>${L.length} từ cần sửa</h2><p>${top.length ? `Hay sai nhất: ${top.map(([k, n]) => `${KIND[k].toLowerCase()} (${n})`).join(', ')}.` : 'Đọc đúng 3 lần thì từ đó được gạch khỏi sổ.'}</p></div><button class="btn pri big" data-go1>Luyện ${Math.min(10, L.length)} từ ${ic('next')}</button></section><div class="sll">${L.map(([z, e]) => row(z, e)).join('')}</div>` : `<section class="panel"><h2>${D.length ? 'Sửa hết rồi!' : 'Sổ còn trống'}</h2><p>Khi luyện nói, bấm "Đọc và chữa lỗi": máy nghe sai chữ nào thì chữ đó tự vào đây. Ngồi cạnh nhau thì bấm "Ghi lỗi" để chấm cho nhau.</p><button class="btn pri" data-sh>Đi luyện nói</button></section>`}${D.length ? `<details class="panel"><summary>Đã sửa được ${D.length} từ</summary><div class="sll">${D.map(([z, e]) => row(z, e)).join('')}</div></details>` : ''}<p class="mut">Máy cũng có lúc nghe nhầm. Từ nào cậu chắc là đọc đúng thì bấm dấu x để bỏ. Danh sách đồng bộ giữa hai máy, còn bản thu giọng chỉ nằm trên máy đã thu.</p>`;
    $$('[data-w]', b).forEach(x => x.onclick = () => { own = x.dataset.w; SND.play('tap'); view(b); }); $('[data-go1]', b)?.addEventListener('click', () => train(b, w, L.slice(0, 10).map(x => x[0]))); $('[data-sh]', b)?.addEventListener('click', () => X.go('speak', 'shadow')); $$('[data-t]', b).forEach(x => x.onclick = () => train(b, w, [x.dataset.t])); $$('[data-d]', b).forEach(x => x.onclick = () => { drop(w, x.dataset.d); view(b); });
  }
  const dots = e => `<span class="sld" role="img" aria-label="Đúng ${Math.min(OK, e.g)} trên ${OK} lần">${[0, 1, 2].map(i => `<i class="${i < e.g ? 'on' : ''}"></i>`).join('')}</span>`;
  const row = (z, e) => `<article class="slr"><button class="btn round" data-say="${esc(z)}" aria-label="Nghe ${esc(z)}">${ic('vol')}</button><button class="slb" data-t="${esc(z)}">${zhs(z, e)}<span><b>${esc(mean(z, e))}</b><small>${why(e)}</small><small>Sai ${e.n} lần ${dots(e)}</small></span></button><button class="btn round" data-d="${esc(z)}" aria-label="Bỏ ${esc(z)} khỏi sổ">${ic('x')}</button></article>`;

  // Luyện từng từ: nghe mẫu, đọc cho máy chấm, thu giọng rồi nghe nối tiếp để so
  function train(b, w, L) {
    let i = 0; const st = {}; const draw = async () => {
      const z = L[i], e = book(w)[z]; if (!e || e.x) { if (++i < L.length) return draw(); return end(); } SND.hush();
      b.innerHTML = `<div class="slx"><div class="mkt"><button class="btn round" data-x aria-label="Về sổ lỗi">${ic('x')}</button><progress max="${L.length}" value="${i}"></progress><b>${i + 1}/${L.length}</b></div><section class="bcard"><p class="cue">${NM[w]} đọc</p><p class="slz">${zhs(z, e)}</p><p class="bv">${esc(mean(z, e))}</p>${why(e) ? `<p class="bt1">${why(e)}</p>` : ''}<div class="sbx"></div>${e.s ? `<details><summary>Đọc cả câu</summary><div class="sent"><button class="btn round" data-say="${esc(e.s[0])}" aria-label="Nghe câu">${ic('vol')}</button><div>${ruby(e.s[0], e.s[1])}<p>${esc(e.s[2] || '')}</p></div></div></details>` : ''}</section>
        <section class="panel slv"><h3>So giọng</h3><div class="rl"></div></section><section class="panel slj"><p><b>${NM[OT(w)]} nghe thấy sao?</b> ${dots(e)}</p><div class="row"><button class="btn" data-g>${ic('check')} Đúng rồi</button><button class="btn" data-b>${ic('x')} Còn sai</button></div></section><div class="bf"><button class="btn" data-pv ${i ? '' : 'disabled'}>Quay lại</button><span></span><button class="btn pri big" data-nx>${i + 1 < L.length ? 'Từ tiếp theo' : 'Xong'}</button></div></div>`;
      const upd = () => { const d = $('.slj .sld', b); if (d) d.outerHTML = dots(book(w)[z]); }; sayBox($('.sbx', b), [z, e.p, mean(z, e)], null, undefined, { by: w, noMark: 1, noRec: 1, after: upd });
      $('[data-x]', b).onclick = () => { SND.hush(); view(b); }; $('[data-pv]', b).onclick = () => { i--; draw(); }; $('[data-nx]', b).onclick = () => { SND.play('tap'); if (++i < L.length) { draw(); scrollTo(0, 0); } else end(); };
      $('[data-g]', b).onclick = () => { const k = good(w, z); SND.play('ok'); upd(); if (k >= OK) { party(); toast(`${z} sửa xong rồi!`); } }; $('[data-b]', b).onclick = () => { bad(w, z); SND.play('pop'); upd(); toast('Không sao, nghe mẫu chậm rồi đọc lại nha.'); };
      voice($('.rl', b), w, z); SND.say(z);
    };
    async function voice(el, w, z) {
      const r = await recs(w, z); if (!el.isConnected) return; const last = r.b || r.a, day = t => new Date(t).toLocaleDateString('vi-VN');
      el.innerHTML = `<div class="row"><button class="btn ${last ? '' : 'pri'}" data-r>${ic('rec')} <span>${last ? 'Thu lại' : 'Thu giọng mình'}</span></button>${last ? `<button class="btn pri" data-c>${ic('vol')} Nghe mẫu rồi giọng mình</button>` : ''}${r.b ? `<button class="btn" data-f>Lần đầu, ${day(r.a.ts)}</button><button class="btn" data-l>Mới nhất, ${day(r.b.ts)}</button>` : ''}</div><div class="tone1"></div>${last ? '' : '<p class="mut">Thu xong sẽ nghe được mẫu và giọng mình nối tiếp nhau. Bản thu đầu tiên được giữ lại để sau này nghe xem tiến bộ tới đâu.</p>'}`; if (last) PRON.compare($('.tone1', el), last.b, z);
      const R = $('[data-r]', el); R.onclick = async () => { const x = await SND.record(async (u, blob) => { URL.revokeObjectURL(u); await saveRec(w, z, blob); if (!el.isConnected) return; await voice(el, w, z); $('[data-c]', el)?.click(); }); if (x === 'on') { R.classList.add('live'); $('span', R).textContent = 'Dừng thu'; } if (x === 'off') toast('Chưa dùng được micro. Cho phép micro trong trình duyệt rồi thử lại nha.'); };
      $('[data-c]', el)?.addEventListener('click', async () => { if (await SND.say(z) && el.isConnected) hearRec(last.b); }); $('[data-f]', el)?.addEventListener('click', () => hearRec(r.a.b)); $('[data-l]', el)?.addEventListener('click', () => hearRec(r.b.b));
    }
    const end = () => { SND.hush(); X.addXp(L.length); const ok = L.filter(z => (book(w)[z]?.g || 0) >= OK).length; view(b); toast(ok ? `Vừa sửa xong ${ok} từ!` : 'Luyện xong một vòng. Mai đọc lại cho chắc nha.'); }; draw();
  }
  return { init: x => X = x, judge, note, mark, view, open: w => X ? open(w).length : 0, get who() { return X?.who; } };
})();
