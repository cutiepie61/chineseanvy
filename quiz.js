// Tiện ích chữ Hán và bộ máy câu hỏi.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const H = s => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstElementChild; };
const isHan = c => c >= '\u4e00' && c <= '\u9fff', hanOnly = s => [...s].filter(isHan).join('');
const shuf = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; }, pick = (a, n) => shuf(a).slice(0, n);
const DICT = new Map(); let HL = new Set(); // HL: từ của trạm đang học, được tô màu trong câu
// Chữ kèm pinyin phía trên; bấm vào chữ nào thì hiện nghĩa của từ đó.
function ruby(z, p) { const a = p.split(' '), hl = {}; let i = 0; if (z.length > 1 && !DICT.has(z)) for (let k = 0; k < z.length;) { let n = 5; while (n > 1 && !(z.length >= k + n && DICT.has(z.slice(k, k + n)))) n--; if (HL.has(z.slice(k, k + n))) for (let j = 0; j < n; j++) hl[k + j] = 1; k += n; } return `<span class="zh" lang="zh-CN" data-z="${esc(z)}">` + [...z].map((c, k) => isHan(c) ? `<ruby data-k="${k}"${hl[k] ? ' class="hl"' : ''}>${c}<rt>${esc(a[i++] || '')}</rt></ruby>` : esc(c)).join('') + '</span>'; }
function wordAt(z, k) { for (let n = Math.min(6, z.length); n > 0; n--) for (let s = Math.max(0, k - n + 1); s <= k; s++) { const w = z.slice(s, s + n); if (w.length === n && DICT.has(w)) return DICT.get(w); } return null; }
// Pinyin của một câu ghép từ từ điển, và ô từ đủ ba dòng: pinyin, chữ Hán, nghĩa
const pyZ = z => segs(z).map(w => DICT.get(w)?.[1] || [...w].map(c => DICT.get(c)?.[1].split(' ')[0] || chPy(c)).join(' ')).join(' ');
let CHP = null; function chPy(c) { if (!CHP) { CHP = {}; for (const [z, w] of DICT) { const h = [...z].filter(isHan), y = w[1].split(' '); if (h.length === y.length) h.forEach((x, i) => CHP[x] ??= y[i]); } } return CHP[c] || ''; }
// Lời giảng có chữ Hán: thêm pinyin trên đầu từng chữ
const zhx = t => esc(t).replace(/[\u4e00-\u9fff]+/g, z => `<span class="zi">${ruby(z, pyZ(z)).replace(/ class="hl"/g, '')}</span>`);
const gloss = w => (w?.[2] || '').split(/[,;(]/)[0].trim();
const wchip = (z, py, m, at = '') => `<button type="button" class="wch" ${at}><i class="wpy">${esc(py)}</i><span lang="zh-CN">${esc(z)}</span><small>${esc(m)}</small></button>`;
function segs(z) { const o = []; for (let i = 0; i < z.length;) { if (!isHan(z[i])) { i++; continue; } let n = 5; while (n > 1 && !(DICT.has(z.slice(i, i + n)) && z.length >= i + n)) n--; o.push(z.slice(i, i + n)); i += n; } return o; }
const TM = { ā: 'a1', á: 'a2', ǎ: 'a3', à: 'a4', ē: 'e1', é: 'e2', ě: 'e3', è: 'e4', ī: 'i1', í: 'i2', ǐ: 'i3', ì: 'i4', ō: 'o1', ó: 'o2', ǒ: 'o3', ò: 'o4', ū: 'u1', ú: 'u2', ǔ: 'u3', ù: 'u4', ǖ: 'v1', ǘ: 'v2', ǚ: 'v3', ǜ: 'v4', ü: 'v' };
const numPy = s => s.toLowerCase().trim().split(/[\s']+/).map(y => { let t = ''; const b = [...y].map(c => { const m = TM[c]; if (!m) return c; if (m[1]) t = m[1]; return m[0]; }).join(''); return b + t; }).join('');
function pyCheck(inp, py) { const a = numPy(inp).replace(/[5\s]/g, '').replace(/u:/g, 'v'), b = numPy(py).replace(/5/g, ''); if (a === b) return 2; return a.replace(/\d/g, '') === b.replace(/\d/g, '') ? 1 : 0; }
const toneOf = y => +(numPy(y).match(/\d/)?.[0] || 0);
function sim(a, b) { a = hanOnly(a); b = hanOnly(b); const d = Array(b.length + 1).fill(0); for (const c of a) { let p = 0; for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = c === b[j - 1] ? p + 1 : Math.max(d[j], d[j - 1]); p = t; } } return b.length ? Math.round(d[b.length] / Math.max(b.length, a.length * .8) * 100) : 0; }
const STK = {}; const strokes = c => { const i = c.codePointAt(0) % 64; return (STK[i] ??= getJ(`strokes/${i}.json`).catch(e => { delete STK[i]; throw e; })).then(d => d[c]); };
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
function writer(el, c, size, o = {}) { return HanziWriter.create(el, c, { width: size, height: size, padding: 12, showOutline: true, strokeColor: css('--ink'), outlineColor: css('--line'), radicalColor: css('--pri'), drawingColor: css('--pri'), highlightColor: css('--bulb'), drawingWidth: 26, strokeAnimationSpeed: 1.3, delayBetweenStrokes: 130, charDataLoader: (ch, ok, bad) => strokes(ch).then(d => d ? ok(d) : bad()).catch(bad), ...o }); }

// Câu hỏi: {k:loại, sk:kỹ năng, w:từ, ...}
const Q = {
  mean: (w, pool) => ({ k: 'choice', sk: 'doc', w, big: w[0], pyT: w[1], hint: 'Từ này nghĩa là gì?', ans: w[2], opt: opts(w, pool, 2) }),
  listen: (w, pool) => ({ k: 'choice', sk: 'nghe', w, audio: w[0], hint: 'Nghe rồi chọn nghĩa đúng', ans: w[2], opt: opts(w, pool, 2) }),
  listenZh: (w, pool) => ({ k: 'choice', sk: 'nghe', w, audio: w[0], hint: 'Nghe rồi chọn chữ đúng', ans: w[0], opt: opts(w, pool, 0), zh: 1 }),
  rev: (w, pool) => ({ k: 'choice', sk: 'doc', w, big: w[2], vi: 1, hint: 'Chọn chữ Hán đúng', ans: w[0], opt: opts(w, pool, 0), zh: 1 }),
  py: w => ({ k: 'pin', sk: 'doc', w, big: w[0], hint: 'Đọc thế nào? Gõ pinyin kèm số thanh' }),
  stroke: w => ({ k: 'stroke', sk: 'viet', w, ch: pick([...w[0]].filter(isHan), 1)[0], hint: 'Viết chữ này theo đúng nét' }),
  order: s => ({ k: 'order', sk: 'viet', s, hint: 'Xếp thành câu đúng' }),
  say: s => ({ k: 'say', sk: 'noi', s, hint: 'Đọc to câu này' }),
  read: (q, t) => ({ k: 'choice', sk: 'doc', big: q[0], pyL: q[1], ans: q[2][q[3]], opt: shuf(q[2]), zh: 1, hint: 'Theo bài đọc phía trên', ctx: t })
};
function opts(w, pool, i) { const o = new Set([w[i]]); for (const x of pick(pool, 24)) { if (o.size > 3) break; if (x[i] && !o.has(x[i])) o.add(x[i]); } return shuf([...o]); }

// Mặc định người học tự bấm qua câu. Bật "Tự qua câu" thì trang tự chuyển sau 4 giây.
function autoNext(box, next) {
  const k = $('.qa', box); let t = 0; const set = () => { const on = LS('qauto', false); clearTimeout(t); k.setAttribute('aria-checked', on); k.innerHTML = `<i></i>Tự qua câu sau 4 giây`; box.classList.toggle('run', on); if (on) t = setTimeout(() => box.isConnected && next.click(), 4000); };
  k.onclick = () => { LSset('qauto', !LS('qauto', false)); SND.play('tap'); set(); }; set();
}

function runQuiz(el, qs, { done, onAns, onDraw, title = '', cta = 'Xem kết quả' }) {
  let i = 0, res = [];
  const answer = (ok, q, extra = '') => {
    res.push({ q, ok }); SND.play(ok >= .6 ? 'ok' : 'no'); if (ok >= .6) party(); onAns?.(q, ok >= .6);
    const w = q.w, s = q.s; const fb = H(`<div class="fb ${ok >= .6 ? 'good' : 'bad'}"><div><b>${ok >= .6 ? pick(['Đỉnh!', 'Chuẩn rồi!', '太绝了!', 'Quá xịn!'], 1)[0] : 'Chưa đúng, nhớ nè:'}</b> ${extra}${w ? `<p>${ruby(w[0], w[1])} <span>${esc(w[2])}</span></p>` : s ? `<p>${ruby(s[0], s[1])}<br><span>${esc(s[2])}</span></p>` : `<p lang="zh-CN">${esc(q.ans)}</p>`}${q.note && ok < .6 ? `<p class="gr">Ngữ pháp: ${esc(q.note)}</p>` : ''}</div><div class="fbr">${w || s ? `<button class="btn round" data-say="${esc((w || s)[0])}" aria-label="Nghe lại">${ART.ic('vol')}</button>` : ''}<button class="btn pri nx">${i + 1 < qs.length ? 'Câu tiếp' : cta} ${ART.ic('next')}</button></div><button class="qa" role="switch"></button></div>`);
    $('.qbody', el).append(fb); const b = $('.nx', fb); let gone = 0; b.onclick = () => { if (gone++) return; i++; draw(); }; if (ok >= .6 && q.k !== 'say') autoNext(fb, b); else $('.qa', fb).remove(); b.focus({ preventScroll: true }); fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  function draw() {
    if (i >= qs.length) { const g = res.filter(r => r.ok >= .6).length; el.innerHTML = ''; return done(res, g); }
    const q = qs[i]; onDraw?.(i); el.innerHTML = `<div class="quiz"><div class="qtop"><span>${esc(title)}</span><progress max="${qs.length}" value="${i}"></progress><b>${i + 1}/${qs.length}</b></div><div class="qbody"><p class="hint">${esc(q.hint)}</p></div></div>`;
    const b = $('.qbody', el);
    if (q.ctx) b.prepend(H(`<details open class="ctx"><summary>${esc(q.ctx.t)}</summary><p class="big-read">${q.ctx.l.map(l => ruby(l[0], l[1])).join('')}</p></details>`));
    if (q.audio) { const p = H(`<button class="btn round huge" aria-label="Nghe lại">${ART.ic('vol')}</button>`); p.onclick = () => SND.say(q.audio); b.append(p); SND.say(q.audio); }
    if (q.html) b.append(H(q.html));
    if (q.big) b.append(H(`<p ${q.pyT ? `data-py="${esc(q.pyT)}"` : ''} class="qbig ${q.vi ? 'vi' : ''} ${q.big.length > 6 ? 'long' : ''}" ${q.vi ? '' : 'lang="zh-CN"'}>${q.pyL ? ruby(q.big, q.pyL) : esc(q.big)}</p>`));
    if (q.k === 'choice') { const g = H('<div class="opts"></div>'); q.opt.forEach(o => { const x = H(`<button class="opt" ${q.zh ? 'lang="zh-CN"' : ''}>${q.zh && q.sk !== 'nghe' ? ruby(o, pyZ(o)) : esc(o)}</button>`); x.onclick = () => { $$('.opt', g).forEach((y, yi) => { y.disabled = true; if (q.opt[yi] === q.ans) y.classList.add('right'); }); const ok = o === q.ans; if (!ok) x.classList.add('wrong'); if (!q.audio && (q.w || q.s)) SND.say((q.w || q.s)[0]); answer(ok ? 1 : 0, q); }; g.append(x); }); b.append(g); }
    if (q.k === 'pin') { const f = H(`<form class="pin"><label for="pinIn">Ví dụ nǐ hǎo gõ là ni3hao3, thanh nhẹ không cần số, ü gõ là v</label><div><input id="pinIn" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn pri">Chấm</button></div></form>`); f.onsubmit = e => { e.preventDefault(); const v = $('input', f).value; if (!v.trim()) return; const r = pyCheck(v, q.w[1]); $('input', f).disabled = $('button', f).disabled = true; SND.say(q.w[0]); answer(r === 2 ? 1 : r ? .5 : 0, q, r === 1 ? 'Đúng vần, sai thanh điệu.' : ''); }; b.append(f); $('input', f).focus({ preventScroll: true }); }
    if (q.k === 'stroke') {
      b.append(H(`<p class="cue">${esc(q.w[1])} <span>${esc(q.w[2])}</span> <small>(viết chữ ${[...q.w[0]].length > 1 ? 'thứ ' + ([...q.w[0]].indexOf(q.ch) + 1) : 'này'})</small></p>`)); const box = H('<div class="grid9"></div>'); b.append(box); let miss = 0, over = false; SND.say(q.w[0]);
      const w = writer(box, q.ch, 260, { showCharacter: false, showOutline: false, onLoadCharDataError: () => { if (!over) { over = true; toast('Chưa tải được nét chữ này, câu này được bỏ qua.'); i++; draw(); } } });
      w.quiz({ showHintAfterMisses: 2, onMistake: () => miss++, onComplete: d => { if (over) return; over = true; answer(d.totalMistakes <= 3 ? 1 : d.totalMistakes <= 6 ? .6 : .3, q, `Sai ${d.totalMistakes} nét. ${d.totalMistakes ? PEN.why(q.ch)[0] || '' : ''}`); } });
      const h = H('<button class="btn">Cho xem mẫu</button>'); h.onclick = () => { if (over) return; over = true; w.cancelQuiz(); w.showOutline(); w.animateCharacter(); answer(0, q, PEN.why(q.ch)[0] || ''); h.remove(); }; b.append(h);
    }
    if (q.k === 'order') {
      const parts = segs(q.s[0]), pool = shuf(parts.map((t, n) => ({ t, n }))), pickd = []; b.append(H(`<p class="cue">${esc(q.s[2])}</p>`)); const line = H('<div class="line" aria-label="Câu của bạn"></div>'), bank = H('<div class="bank"></div>'), chk = H('<button class="btn pri" disabled>Chấm câu này</button>'); b.append(line, bank, chk);
      const re = () => { line.innerHTML = bank.innerHTML = ''; pickd.forEach((p, n) => { const x = H(`<button class="tile" lang="zh-CN">${ruby(p.t, pyZ(p.t))}</button>`); x.onclick = () => { pickd.splice(n, 1); re(); }; line.append(x); }); pool.filter(p => !pickd.includes(p)).forEach(p => { const x = H(`<button class="tile" lang="zh-CN">${ruby(p.t, pyZ(p.t))}</button>`); x.onclick = () => { SND.play('pop'); pickd.push(p); re(); }; bank.append(x); }); chk.disabled = pickd.length < pool.length; }; re();
      chk.onclick = () => { const ok = pickd.map(p => p.t).join('') === hanOnly(q.s[0]); $$('button', b).forEach(x => x.disabled = true); SND.say(q.s[0]); answer(ok ? 1 : 0, q); };
    }
    if (q.k === 'say') { b.append(H(`<div class="qbig long">${ruby(q.s[0], q.s[1])}</div>`), H(`<p class="cue">${esc(q.s[2])}</p>`)); sayBox(b, q.s, p => answer(p / 100, q, `Khớp ${p}%.`)); }
  }
  draw();
}
// Ô luyện nói: nghe mẫu, đọc, máy chấm từng chữ và chỉ cách sửa; không có micro thì tự chấm.
function sayBox(el, s, onScore, who, o = {}) {
  const r = H(`<div class="saybox"><button type="button" class="btn" data-a="hear">${ART.ic('vol')} Nghe mẫu</button><button type="button" class="btn" data-a="slow">${ART.ic('slow')} Chậm</button>${SND.canHear ? `<button type="button" class="btn pri" data-a="mic">${ART.ic('mic')} Đọc và chữa lỗi</button>` : ''}${SND.canRec && !o.noRec ? `<button type="button" class="btn" data-a="rec">${ART.ic('rec')} Thu và so thanh điệu</button>` : ''}${o.noMark ? '' : `<button type="button" class="btn" data-a="slip">${ART.ic('pen')} Ghi lỗi</button>`}<div class="out" aria-live="polite"></div></div>`), out = $('.out', r); let once = false;
  const self = () => { $('[data-a=mic]', r)?.remove(); out.innerHTML = '<p>Micro không dùng được ở đây. Mở trang bằng Chrome để máy chữa phát âm. Còn bây giờ đọc to lên, bạn kia làm giám khảo nha:</p><div class="self"><button type="button" class="btn" data-p="40">Còn vấp</button><button type="button" class="btn" data-p="75">Khá ổn</button><button type="button" class="btn" data-p="95">Như người bản xứ</button></div>'; $$('[data-p]', out).forEach(b => b.onclick = () => { const p = +b.dataset.p; out.innerHTML = `<p>Đã ghi: ${b.textContent}.</p>`; if (!once) { once = true; onScore?.(p); } if (!onScore) SND.play('ok'); o.after?.(p); }); };
  const listen = async () => { const b = $('[data-a=mic]', r); if (!b || b.classList.contains('live')) return; b.classList.add('live'); out.textContent = 'Đang nghe cậu nói…'; const h = await SND.hear(); if (!r.isConnected) return; b.classList.remove('live'); if (h.err === 'off') { self(); o.after?.(-2); return; } if (h.err) { out.textContent = 'Chưa nghe rõ. Bấm micro và nói to hơn chút nha.'; o.after?.(0); return; }
    const a = PRON.best(s, h.alts), p = PRON.score(a); out.innerHTML = `<p><b class="${p >= 60 ? 'g' : 'b'}">${p}%</b> đúng âm</p>${PRON.html(s, a)}`; const by = o.by || who || SLIP.who; if (by) SLIP.note(out, by, s, SLIP.judge(by, s, a, p)); if (onScore && !once) { once = true; onScore(p); } else if (!onScore) SND.play(p >= 60 ? 'ok' : 'no'); o.after?.(p); };
  r.onclick = async e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'hear') SND.say(s[0], { who }); if (a === 'slow') SND.say(s[0], { rate: .7, who }); if (a === 'mic') listen(); if (a === 'slip') SLIP.mark(r, o.by || who || SLIP.who, s);
    if (a === 'rec') { const x = await SND.record((u, blob) => { b.classList.remove('live'); b.lastChild.textContent = ' Thu lại'; $('audio', r)?.remove(); $('.tone1', r)?.remove(); const t = H('<div class="tone1"></div>'); r.append(H(`<audio controls src="${u}"></audio>`), t); PRON.compare(t, blob, s[0]); o.after?.(-1); }); if (x === 'on') { b.classList.add('live'); b.lastChild.textContent = ' Dừng thu'; } if (x === 'off') { b.remove(); toast('Micro không dùng được ở đây. Mở trang bằng Chrome nha.'); if (!SND.canHear) self(); } }
  };
  if (!SND.canHear && onScore) self(); el.append(r); r.listen = listen; return r;
}
