// Lộ trình: 8 trạm, mỗi trạm 6 bài, mỗi bài học trong 2 ngày. Ngày 13 ôn cả 6 bài, ngày 14 kiểm tra.
const PATH = (X, T) => {
  const ic = ART.ic, NM = X.NAME, row = l => X.line(l), OTHER = w => w === 'vy' ? 'an' : 'vy';
  const dayOf = (c, n, half = 0) => (c - 1) * 14 + (n - 1) * 2 + 1 + half, gramAt = (l, w) => X.M.gram[l.g[w === 'an' ? 1 : 0]];
  const at = (c, n) => ({ ...X.M.path[c - 1].b[n - 1], c, n, a: dayOf(c, n), z: dayOf(c, n, 1) });
  function of(d) { const i = X.inC(d), n = Math.min(6, Math.ceil(i / 2)); return { ...at(X.cyc(d), n), half: i > 12 ? 2 : (i + 1) % 2 }; }
  // Bốn phần của một bài, lấy từ những việc đã đánh dấu trong hai ngày đó
  const PART = [['pen', 'Chữ'], ['gram', 'Ngữ pháp'], ['talk', 'Câu đời thường'], ['trans', 'Luyện tập']];
  const got = (l, w = X.who) => { const a = X.st[w].done[l.a] || {}, z = X.st[w].done[l.z] || {}; return PART.map(([k]) => !!(k === 'pen' ? a.pen || z.pen : k === 'trans' ? z.trans : a[k])); };
  const where = d => { const l = of(d); return l.half === 2 ? (X.isTest(d) ? 'Ngày kiểm tra của trạm' : 'Ngày ôn cả 6 bài') : `Bài ${l.n}: ${l.t}`; };
  const ticks = l => got(l).map((x, i) => `<i class="${x ? 'ok' : ''}">${x ? ic('check') : ''}${PART[i][1]}</i>`).join('');

  // Tình huống giao tiếp: nghe, hiểu, xếp câu, đọc to, rồi đóng vai
  function talk(b, l, ws, done) {
    const pool = X.M.path[l.c - 1].b.flatMap(x => x.l); b.innerHTML = `<p class="hint">Tình huống: ${esc(l.t)}</p>${l.l.map(row).join('')}<div class="row"><button class="btn pri" data-ex>Luyện 4 câu này</button><button class="btn" data-all>${ic('vol')} Nghe cả đoạn</button></div><div class="tx"></div><div class="key"><h3>Đóng vai</h3><p>${esc(l.p)}</p></div>`; const z = $('.tx', b);
    $('[data-all]', b).onclick = async () => { const my = X.stop(); for (const s of l.l) if (my !== X.token() || !b.isConnected || !await SND.say(s[0])) break; };
    $('[data-ex]', b).onclick = () => {
      const S = shuf(l.l), hear = s => ({ k: 'choice', sk: 'nghe', s, audio: s[0], hint: 'Nghe rồi chọn nghĩa', ans: s[2], opt: shuf([s[2], ...pick(pool.filter(x => x[2] !== s[2]), 3).map(x => x[2])]) }), back = s => ({ k: 'choice', sk: 'doc', s, big: s[2], vi: 1, zh: 1, hint: 'Câu này nói sao?', ans: s[0], opt: shuf([s[0], ...pick(pool.filter(x => x[0] !== s[0]), 3).map(x => x[0])]) });
      const long = S.filter(s => segs(s[0]).length > 2), q = [hear(S[0]), hear(S[1]), back(S[2]), back(S[3]), ...long.slice(0, 2).map(Q.order), ...S.slice(0, 2).map(Q.say)];
      runQuiz(z, q.map((x, i) => ({ ...x, hint: ws.length > 1 ? `${NM[ws[i % 2]]}: ${x.hint}` : x.hint })), { title: l.t, done: (r, n) => { X.addXp(n); z.innerHTML = `<p class="cue">Đúng ${n}/${r.length} câu. Giờ gấp phần chữ lại, đóng vai thử nha.</p>`; done?.(); } }); z.scrollIntoView({ block: 'nearest' });
    };
  }
  // Luyện viết các từ đang học, mỗi chữ có tên nét và thứ tự
  function words(b, items, onDone) {
    if (!items.length) { b.innerHTML = '<p class="mut">Hôm nay không có từ mới.</p>'; return; } let k = 0; b.innerHTML = `<div class="chips">${items.map(({ w, x }, i) => `<button data-w="${i}"><i class="wpy">${esc(x[1])}</i><span lang="zh-CN">${esc(x[0])}</span><small>${esc(gloss(x))}</small>${w ? `<small>${NM[w]}</small>` : ''}</button>`).join('')}</div><div class="cue pw"></div><div class="pb"></div>`;
    const f = () => { const x = items[k].x; $$('[data-w]', b).forEach((e, i) => e.setAttribute('aria-pressed', i === k)); $('.pw', b).innerHTML = `${ruby(x[0], x[1])} <span>${esc(x[2])}</span>`; PEN.box($('.pb', b), x, onDone, { xp: () => X.addXp(2) }); }; $$('[data-w]', b).forEach(e => e.onclick = () => { k = +e.dataset.w; SND.say(items[k].x[0]); f(); }); f();
  }
  const known = (c, ws) => ws.flatMap(w => X.D[w].slice(0, X.off(Math.min(8, c + 1) + 1)));

  function lessonView(b, l, back) {
    let p = LS('lpart', 0), g = got(l); const w = X.who, tick = (k, d) => { X.mark(k, 0, true, d); $$('.stp li', b).forEach((e, i) => got(l)[i] && !e.classList.contains('on') && e.classList.add('past')); };
    const draw = () => {
      g = got(l); LSset('lpart', p); b.innerHTML = `<button class="btn" data-bk>${ic('prev')} Lộ trình</button><h2 class="lt">Bài ${l.n}: ${esc(l.t)} <small>Trạm ${l.c} ${X.CITY[l.c - 1][1]}, ngày ${l.a} và ${l.z}</small></h2><ol class="stp four">${PART.map((x, i) => `<li class="${i === p ? 'on' : g[i] ? 'past' : ''}"><button data-p="${i}">${i + 1}<span>${x[1]}</span></button></li>`).join('')}</ol><section class="cls"><div class="lb"></div></section><div class="row between"><button class="btn" data-p="${p - 1}" ${p ? '' : 'disabled'}>${ic('prev')} Phần trước</button><button class="btn pri" data-nx>${p < 3 ? 'Phần tiếp theo' : l.n < 6 ? 'Sang bài sau' : 'Xong trạm này'} ${ic('next')}</button></div>`;
      $('[data-bk]', b).onclick = back; $$('[data-p]', b).forEach(e => e.onclick = () => { p = +e.dataset.p; SND.hush(); draw(); }); $('[data-nx]', b).onclick = () => { SND.hush(); SND.play('tap'); if (p < 3) { p++; draw(); } else { p = 0; if (l.n < 6) { l = at(l.c, l.n + 1); LSset('les', [l.c, l.n]); draw(); } else back(); } scrollTo({ top: 0, behavior: 'smooth' }); };
      const z = $('.lb', b);
      if (p === 0) PEN.lesson(z, l.w, known(l.c, [w]), () => tick('pen', l.a));
      if (p === 1) { const a = gramAt(l, w), o = gramAt(l, OTHER(w)); z.innerHTML = `${T.gramH(a)}<button class="btn pri" data-q>Làm bài tập</button><div class="gy"></div><details><summary>Xem phần của ${NM[OTHER(w)]}: ${esc(o.t)}</summary>${T.gramH(o)}</details>`; $('[data-q]', z).onclick = () => runQuiz($('.gy', z), T.gramQs([a]), { title: a.t, done: (r, n) => { X.addXp(n * 2); tick('gram', l.a); $('.gy', z).innerHTML = `<p class="cue">Đúng ${n}/${r.length} câu.</p>`; } }); }
      if (p === 2) talk(z, l, [w], () => tick('talk', l.a));
      if (p === 3) T.transRun(z, [...shuf(gramAt(l, w).l).slice(0, 2), ...shuf(l.l).slice(0, 2)], () => { tick('trans', l.z); z.innerHTML = '<p class="cue">Xong bài này rồi. Kể lại tình huống bằng lời của mình cho bạn kia nghe nha.</p>'; });
    }; draw();
  }
  function view(b, d) {
    const cur = of(d), sel = LS('les', null); if (sel && X.M.path[sel[0] - 1]?.b[sel[1] - 1]) { return lessonView(b, at(...sel), () => { LSset('les', null); LSset('lpart', 0); X.render(); scrollTo(0, 0); }); }
    b.innerHTML = `<section class="panel"><h2>Học theo thứ tự này là đủ</h2><ol class="how"><li><b>Ngày lẻ học bài mới:</b> từ mới, chữ, ngữ pháp, câu đời thường.</li><li><b>Ngày chẵn luyện bài đó:</b> dịch câu, đóng phim, ôn từ cũ.</li><li><b>Ngày 13</b> ôn cả 6 bài của trạm, <b>ngày 14</b> kiểm tra.</li><li>Buổi nào cũng kết thúc bằng một trận thách đấu.</li></ol></section>
    ${X.CITY.map((x, i) => { const c = i + 1, P = X.M.path[i], L = P.b.map((_, n) => at(c, n + 1)), done = L.filter(l => got(l).every(Boolean)).length; return `<details class="panel sta" ${c === cur.c ? 'open' : ''}><summary><b>Trạm ${c}, ${x[1]}: ${esc(P.t)}</b><span>${done}/6 bài xong</span></summary><p>${esc(P.e)}</p><ol class="les">${L.map(l => `<li class="${l.c === cur.c && l.n === cur.n && cur.half < 2 ? 'now' : ''}"><button data-l="${l.c},${l.n}"><b>${l.n}. ${esc(l.t)}</b><small>Ngày ${l.a} và ${l.z}${l.c === cur.c && l.n === cur.n && cur.half < 2 ? ', đang học' : ''}</small><span>${esc(PEN.label(l.w))}</span><span>Vy: ${esc(gramAt(l, 'vy').t)}. An: ${esc(gramAt(l, 'an').t)}</span><em>${ticks(l)}</em></button></li>`).join('')}</ol></details>`; }).join('')}`;
    $$('[data-l]', b).forEach(e => e.onclick = () => { LSset('les', e.dataset.l.split(',').map(Number)); LSset('lpart', 0); SND.play('tap'); X.render(); scrollTo(0, 0); });
  }
  // Thẻ ở trang chính: đang ở đâu, hôm nay học gì
  const card = d => { const l = of(d), P = X.M.path[l.c - 1]; return `<section class="panel here"><div><p class="hint">Trạm ${l.c}: ${esc(P.t)}</p><h2>${esc(where(d))}</h2>${l.half < 2 ? `<p>${l.half ? 'Hôm nay luyện lại bài hôm qua' : 'Hôm nay học bài mới'}. ${esc(PEN.label(l.w))}. Ngữ pháp: ${esc(gramAt(l, X.who).t.replace(/^./, c => c.toLowerCase()))}.</p>` : `<p>${X.isTest(d) ? 'Ôn nhanh rồi làm bài kiểm tra đủ nghe, nói, đọc, viết.' : 'Xem lại 6 tình huống và 6 điểm ngữ pháp, mai kiểm tra.'}</p>`}</div><button class="btn" id="pathB">Xem cả lộ trình ${ic('next')}</button></section>`; };
  return { of, at, gramAt, talk, words, known, view, card, where };
};
