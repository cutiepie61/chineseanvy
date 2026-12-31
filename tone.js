// Lưu ý thanh điệu và câu ví dụ cho mọi từ: hình thanh của từng chữ, chỗ đổi thanh khi đọc liền, mẹo đọc theo từng cặp thanh.
const TONE = (() => {
  const NAME = ['Thanh nhẹ', 'Thanh 1', 'Thanh 2', 'Thanh 3', 'Thanh 4'], WAY = ['ngắn, nhẹ', 'cao, ngang', 'đi lên', 'xuống thấp', 'rơi nhanh'];
  // Khung 5 bậc cao độ: y nhỏ là cao. 'h' là nửa thanh 3, chỉ xuống thấp chứ không vòng lên
  const D = { 1: 'M6 9H50', 2: 'M6 25Q30 23 50 8', 3: 'M6 27C14 41 26 42 32 40S46 26 50 19', h: 'M6 28Q24 41 50 40', 4: 'M6 8L50 40', 0: 'M24 25H33' };
  const svg = k => `<svg viewBox="0 0 56 48" aria-hidden="true"><path class="g" d="M0 8H56M0 24H56M0 40H56"/><path class="t" d="${D[k]}"/></svg>`;
  const MK = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ' }, setT = (y, t) => [...y].map(c => { const k = Object.keys(MK).find(v => MK[v].includes(c)); return k ? MK[k][t - 1] : c; }).join('');
  const ONE = [
    '',
    'Giữ giọng cao và bằng từ đầu tới cuối, cao hơn tiếng không dấu của mình một chút. Đừng để cuối tiếng tụt xuống.',
    'Bắt đầu ở giữa rồi kéo lên cao, gần giống dấu sắc nhưng chậm hơn, như lúc hỏi lại “Hả?”.',
    'Đọc một mình thì xuống thật thấp rồi hơi vòng lên, gần giống dấu hỏi. Có chữ khác theo sau thì chỉ cần xuống thấp.',
    'Bắt đầu cao rồi rơi thẳng xuống, ngắn và dứt khoát. Đừng đọc thành dấu huyền vì dấu huyền bắt đầu thấp quá.'];
  const TWO = {
    11: 'Hai chữ cao bằng nhau. Chữ sau dễ bị tụt giọng, nhớ giữ nguyên độ cao.', 12: 'Giữ cao ở chữ đầu, hạ xuống giữa rồi mới kéo lên ở chữ sau.', 13: 'Chữ đầu cao và ngang, chữ sau thả hẳn xuống thấp.', 14: 'Chữ đầu giữ cao, chữ sau bắt đầu từ đúng độ cao đó rồi rơi xuống.',
    21: 'Chữ đầu kéo lên tới cao rồi giữ nguyên độ cao đó cho chữ sau.', 22: 'Đi lên hai lần. Hết chữ đầu thì hạ giọng về giữa rồi lên lại.', 23: 'Kéo lên ở chữ đầu rồi thả xuống thấp ở chữ sau.', 24: 'Lên rồi rơi, như vẽ một ngọn núi nhọn.',
    31: 'Chữ đầu chỉ xuống thấp, đừng vòng lên. Chữ sau bật lên cao và giữ ngang.', 32: 'Chữ đầu chỉ xuống thấp, đừng vòng lên. Chữ sau từ giữa kéo lên.', 34: 'Chữ đầu chỉ xuống thấp, đừng vòng lên. Chữ sau bắt đầu thật cao rồi rơi.',
    41: 'Chữ đầu rơi xuống, chữ sau nhảy ngay lên cao và giữ ngang.', 42: 'Chữ đầu rơi xuống, chữ sau từ giữa kéo lên.', 43: 'Chữ đầu rơi từ cao, chữ sau nằm hẳn ở đáy giọng.', 44: 'Cả hai chữ đều rơi. Hết chữ đầu phải nhấc giọng lên cao rồi rơi lần nữa.' };
  const LIGHT = { 1: 'hơi thấp', 2: 'ở giữa', 3: 'hơi cao', 4: 'thật thấp' };
  // -> [{c, y, t: thanh ghi trong pinyin, s: thanh khi đọc liền, half}]
  function parse(w) {
    const h = [...w[0]].filter(isHan), y = w[1].trim().split(/\s+/); if (!y[0]) return [];
    const er = h.length === y.length + 1 && h.at(-1) === '儿'; if (h.length !== y.length && !er) return [];
    const a = y.map((p, i) => ({ c: h[i] + (er && i === y.length - 1 ? '儿' : ''), y: p, t: toneOf(p), er: p === 'r' })); a.forEach(x => x.s = x.t);
    a.forEach((x, i) => { const n = a[i + 1], p = a[i - 1]; if (!n) return; if (x.c === '不' && x.t === 4 && n.t === 4) x.s = 2;
      if (x.c === '一' && x.t === 1 && !(p && '第十零二三四五六七八九初'.includes(p.c)) && !'二三四五六七八九十月号'.includes(n.c)) { if (!n.t && n.c !== '个') return; x.s = n.t === 4 || n.c === '个' ? 2 : 4; } });
    for (let i = a.length - 2; i >= 0; i--) if (a[i].t === 3 && a[i + 1].t === 3) a[i].s = 2;
    a.forEach((x, i) => x.half = x.s === 3 && i < a.length - 1); return a;
  }
  function tips(a) {
    const T = [], n = a.length, b = c => `<b lang="zh-CN">${esc(c)}</b>`;
    if (n === 1) { const x = a[0]; if (!x.t) return [`${b(x.c)} đọc thật ngắn và nhẹ, dính vào chữ đứng trước, không nhấn.`]; T.push(ONE[x.t]);
      if (x.c === '一') T.push('Đứng trước thanh 4 thì đọc yí, trước thanh 1, 2, 3 thì đọc yì. Đếm số và đọc ngày thì vẫn là yī.'); if (x.c === '不') T.push('Đứng trước một chữ thanh 4 thì đọc thành bú, ví dụ <span lang="zh-CN">不是</span> đọc bú shì.');
      if (x.t === 3) T.push('Gặp thêm một chữ thanh 3 ngay sau thì chữ này đổi thành thanh 2.'); return T; }
    const th = a.filter((x, i) => x.t === 3 && x.s === 2), one = a.filter(x => x.c === '一' && x.s !== x.t), no = a.filter(x => x.c === '不' && x.s !== x.t);
    if (th.length) T.push(`${n === 2 ? 'Hai' : 'Các'} thanh 3 đứng liền nhau: ${th.map(x => b(x.c)).join(', ')} đọc thành thanh 2.`);
    if (no.length) T.push(`${b('不')} đứng trước thanh 4 nên đọc thành bú.`);
    if (one.length) T.push(one.some(x => x.s === 2) ? `${b('一')} ở đây đọc thành yí.` : `${b('一')} đứng trước thanh 1, 2, 3 nên đọc thành yì.`);
    const er = a.find(x => x.er || (x.c.length > 1 && x.c.endsWith('儿'))); if (er) T.push(`${b('儿')} không đọc riêng: cong lưỡi ở cuối tiếng đứng trước.`);
    a.forEach((x, i) => { if (!x.er && !x.t && i && a[i - 1].t && !T.some(z => z.includes('là thanh nhẹ'))) T.push(`${b(x.c)} là thanh nhẹ: đọc ngắn, không nhấn, giọng ${LIGHT[a[i - 1].s]} sau ${NAME[a[i - 1].s].toLowerCase()}.`); });
    // Cặp thanh đáng chú ý nhất của từ: từ hai chữ lấy cặp duy nhất, từ dài lấy cặp dễ sai
    const P = []; for (let i = 0; i < n - 1; i++) if (a[i].s && a[i + 1].s && !(a[i].s === 3 && a[i + 1].s === 3)) P.push([a[i], a[i + 1], a[i].s * 10 + a[i + 1].s]);
    const HARD = [44, 31, 32, 34, 22, 11, 21, 41, 12, 42, 43, 14, 23, 24, 13], q = P.sort((x, z) => HARD.indexOf(x[2]) - HARD.indexOf(z[2]))[0];
    if (q && T.length < 3) T.push((n > 2 ? `${b(q[0].c + q[1].c)}: ` : '') + (n > 2 ? TWO[q[2]][0].toLowerCase() + TWO[q[2]].slice(1) : TWO[q[2]]));
    if (!q && a.some(x => x.half)) T.push('Thanh 3 ở đây chỉ cần xuống thấp, đừng vòng lên.');
    return T.slice(0, 3);
  }
  function html(w) {
    const a = parse(w); if (!a.length) return ''; const v = a.filter(x => !x.er), ch = v.some(x => x.s !== x.t);
    return `<section class="tnote" aria-label="Lưu ý thanh điệu"><h3>Lưu ý thanh điệu</h3><div class="tns">${v.map(x => `<div class="tn1 k${x.s}">${svg(x.half ? 'h' : x.s)}<b>${esc(x.s === x.t ? x.y : setT(x.y, x.s))}</b><span>${NAME[x.s]}</span><small>${x.half ? 'chỉ xuống thấp' : WAY[x.s]}</small></div>`).join('')}</div>${ch ? `<p class="tnr">Đọc liền thành <b>${esc(a.map(x => x.s === x.t ? x.y : setT(x.y, x.s)).join(' '))}</b></p>` : ''}<ul>${tips(a).map(t => `<li>${t}</li>`).join('')}</ul></section>`;
  }
  // Câu ví dụ: ưu tiên câu có đúng cách đọc của từ, rồi tới câu ngắn. OLD là câu trong bài học, NEW là ex.json
  let ALL = []; const memo = new Map(), flat = p => p.split(' ').map(numPy);
  const load = (old, ex) => { ALL = [...old, ...ex]; memo.clear(); };
  function find(w) {
    if (memo.has(w[0])) return memo.get(w[0]); const h = [...w[0]].filter(isHan).join(''), y = flat(w[1]), o = [], er = h.length !== y.length;
    for (const s of ALL) { if (!s[0].includes(w[0])) continue; const c = [...s[0]].filter(isHan), p = flat(s[1]), i = h ? c.join('').indexOf(h) : -1; let g = 1;
      if (i >= 0 && c.length === p.length && !er) { let ok = 0; for (let k = c.join('').indexOf(h); k >= 0; k = c.join('').indexOf(h, k + 1)) if (y.every((z, j) => z === p[k + j])) ok = 1; if (!ok) g = 3; }
      if (h.length === 1 && !segs(s[0]).includes(w[0])) g += 1; else if (h.length > 1 && !segs(s[0]).includes(w[0])) g += .5; o.push([g * 100 + Math.abs(s[0].length - 9), s]); }
    const r = [...new Map(o.sort((a, b) => a[0] - b[0]).filter((x, i, l) => x[0] < 300 || i === 0 || l[0][0] >= 300).map(x => [x[1][0], x[1]])).values()].slice(0, 6); memo.set(w[0], r); return r;
  }
  // Khối câu ví dụ, bấm để đổi sang câu khác
  function exBox(el, w, line) {
    const L = find(w); if (!L.length) { el.innerHTML = ''; return; } let i = 0;
    const f = say => { el.innerHTML = `<div class="exh"><h3>Ví dụ</h3>${L.length > 1 ? `<button class="btn" data-nx>Câu khác (${i + 1}/${L.length})</button>` : ''}</div>${line(L[i])}`; $('[data-nx]', el)?.addEventListener('click', () => { i = (i + 1) % L.length; f(); $('[data-nx]', el).focus(); }); }; f();
  }
  return { svg, parse, tips, html, load, find, exBox };
})();
