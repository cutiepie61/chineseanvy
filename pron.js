// Chữa phát âm: so từng chữ máy nghe được với câu mẫu, và vẽ đường thanh điệu từ bản thu.
const PRON = (() => {
  const CH = {}, ini = b => b.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?/)[0] || '', NAME = ['nhẹ', '1 (cao, ngang)', '2 (đi lên)', '3 (xuống thấp)', '4 (rơi nhanh)'];
  const learn = () => { for (const w of DICT.values()) { const y = w[1].split(' '), h = [...w[0]].filter(isHan); if (h.length === y.length) h.forEach((c, i) => (CH[c] ??= new Set()).add(numPy(y[i]))); } };
  const base = p => p.replace(/\d/, ''), tn = p => +(p.match(/\d/)?.[0] || 0);
  const near = (c, h, p) => { if (c === h) return 0; const s = CH[h]; if (!s) return 1; if ([...s].some(x => x === p || (base(x) === base(p) && (!tn(p) || !tn(x))))) return 0; return [...s].some(x => base(x) === base(p)) ? .4 : 1; };
  function tip(p, q) {
    const a = ini(base(p)), b = ini(base(q)), fa = base(p).slice(a.length), fb = base(q).slice(b.length), T = [];
    const I = { zh: 'cong lưỡi chạm vòm miệng', ch: 'cong lưỡi và bật hơi mạnh', sh: 'cong lưỡi, môi hơi tròn', z: 'lưỡi thẳng sau răng', c: 'lưỡi thẳng, bật hơi', s: 'lưỡi thẳng, miệng như cười', j: 'đầu lưỡi sau răng dưới, miệng cười, không bật hơi', q: 'như j nhưng bật hơi mạnh', x: 'đầu lưỡi sau răng dưới, hơi thoát nhẹ', r: 'cong lưỡi, rung nhẹ', p: 'bật hơi mạnh', t: 'bật hơi mạnh', k: 'bật hơi mạnh', b: 'không bật hơi', d: 'không bật hơi', g: 'không bật hơi', h: 'hơi từ cổ họng, nhẹ', f: 'răng trên chạm môi dưới', l: 'đầu lưỡi chạm vòm', n: 'hơi ra đằng mũi' };
    if (a !== b) T.push(`Âm đầu nghe như ${b || 'không có'}, cần ${a || 'bỏ âm đầu'}${I[a] ? ': ' + I[a] : ''}.`);
    if (fa !== fb) T.push(/n$/.test(fa) && /ng$/.test(fb) ? 'Cuối âm là n: đầu lưỡi chạm răng trên.' : /ng$/.test(fa) && /n$/.test(fb) ? 'Cuối âm là ng: miệng mở, hơi ra mũi.' : /v/.test(fa) ? 'Âm ü: giữ miệng nói i rồi chu môi.' : `Vần nghe như ${fb}, cần ${fa}.`);
    if (!T.length && tn(p) !== tn(q)) T.push(`Đúng vần, lệch thanh. Cần thanh ${NAME[tn(p)]}.`);
    return T.join(' ');
  }
  // Cách đọc gần nhất của chữ máy nghe được, và sai ở phần nào: âm đầu, vần hay thanh
  const heardPy = (h, p) => [...(CH[h] || [])].sort((x, y) => (base(y) === base(p)) - (base(x) === base(p)))[0], diff = (p, q) => { const a = ini(base(p)), b = ini(base(q)); return [a !== b && 'a', base(p).slice(a.length) !== base(q).slice(b.length) && 'v', base(p) === base(q) && tn(p) !== tn(q) && 't'].filter(Boolean); };
  function align(s, heard) {
    const t = [...s[0]].filter(isHan), y = s[1].split(' ').map(numPy), h = [...heard].filter(isHan), n = t.length, m = h.length, d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => i + j));
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + near(t[i - 1], h[j - 1], y[i - 1]));
    const o = []; let i = n, j = m; while (i) { if (j && Math.abs(d[i][j] - d[i - 1][j - 1] - near(t[i - 1], h[j - 1], y[i - 1])) < .01) { o.unshift({ c: t[i - 1], p: y[i - 1], h: h[j - 1], k: near(t[i - 1], h[j - 1], y[i - 1]) }); i--; j--; } else if (j && d[i][j] === d[i][j - 1] + 1) j--; else { o.unshift({ c: t[i - 1], p: y[i - 1], h: '', k: 1 }); i--; } }
    return o;
  }
  const score = a => Math.round(a.reduce((x, r) => x + 1 - r.k, 0) / Math.max(1, a.length) * 100);
  const best = (s, alts) => alts.map(x => align(s, x)).sort((a, b) => score(b) - score(a))[0];
  function html(s, a) {
    const ps = s[1].split(' '), bad = a.map((r, i) => ({ ...r, i })).filter(r => r.k);
    return `<div class="pf"><p class="pr">${a.map((r, i) => `<span class="${r.k === 0 ? 'ok' : r.k < 1 ? 'mid' : 'no'}"><small>${esc(ps[i])}</small><b lang="zh-CN">${r.c}</b></span>`).join('')}</p>${bad.length ? `<ul>${bad.slice(0, 4).map(r => { const q = r.h && [...(CH[r.h] || [])].sort((x, y) => (base(y) === base(r.p)) - (base(x) === base(r.p)))[0]; return `<li><b lang="zh-CN">${r.c}</b> ${esc(ps[r.i])}: ${r.h ? `máy nghe thành <span lang="zh-CN">${esc(r.h)}</span>. ${q ? esc(tip(r.p, q)) : ''}` : 'chưa nghe thấy, đọc rõ hơn chữ này.'} ${DICT.has(r.c) ? `<button class="btn round" data-say="${r.c}" aria-label="Nghe ${r.c}">${ART.ic('vol')}</button>` : ''}</li>`; }).join('')}</ul>` : '<p>Từng chữ đều rõ, chuẩn luôn!</p>'}</div>`;
  }
  // Cao độ giọng: tự tương quan trên khung 40 ms
  function pitch(buf) {
    const sr = buf.sampleRate, x = buf.getChannelData(0), N = Math.round(sr * .04), H = Math.round(sr * .012), st = Math.max(1, Math.round(sr / 11025)), o = []; let mx = 0; for (let i = 0; i < x.length; i += 16) mx = Math.max(mx, Math.abs(x[i]));
    for (let s = 0; s + N * 2 < x.length; s += H) {
      let e = 0; for (let i = 0; i < N; i += st) e += x[s + i] ** 2; e = Math.sqrt(e / (N / st)); if (e < mx * .06) { o.push(0); continue; }
      let bl = 0, bv = 0; const c = []; for (let l = Math.floor(sr / 480); l <= sr / 85; l += st) { let a = 0, p = 0, q = 0; for (let i = 0; i < N; i += st) { const u = x[s + i], v = x[s + i + l]; a += u * v; p += u * u; q += v * v; } const r = a / Math.sqrt(p * q + 1e-9); c.push([l, r]); if (r > bv) { bv = r; bl = l; } }
      const f = c.find((z, i) => z[1] > bv * .9 && z[1] >= (c[i - 1]?.[1] ?? 0) && z[1] >= (c[i + 1]?.[1] ?? 0)); o.push(bv > .55 ? sr / (f ? f[0] : bl) : 0);
    }
    const v = o.filter(Boolean).sort((a, b) => a - b); if (v.length < 4) return []; const md = v[v.length >> 1], z = o.map(f => f && f > md * .45 && f < md * 2.2 ? 12 * Math.log2(f / md) : null); while (z.length && z[0] === null) z.shift(); while (z.length && z.at(-1) === null) z.pop(); return z;
  }
  const path = (z, W, Hh) => { let d = '', pen = 0; z.forEach((v, i) => { if (v === null) { pen = 0; return; } const X = (8 + i / Math.max(1, z.length - 1) * (W - 16)).toFixed(1), Y = (Hh / 2 - Math.max(-9, Math.min(9, v)) * Hh / 20).toFixed(1); d += (pen ? 'L' : 'M') + X + ' ' + Y; pen = 1; }); return d; };
  async function compare(el, blob, text) {
    const cx = SND.ctx(), ref = await SND.clip(text).catch(() => null);
    try { const b64 = u => { const s = atob(u.split(',')[1]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; }; const mine = pitch(await cx.decodeAudioData(await blob.arrayBuffer())), good = ref ? pitch(await cx.decodeAudioData(b64(ref))) : []; if (!mine.length) { el.innerHTML = '<p>Bản thu nhỏ quá, chưa vẽ được đường thanh điệu. Lại gần micro hơn nha.</p>'; return; }
      el.innerHTML = `<svg viewBox="0 0 320 120" class="tg" role="img" aria-label="Đường thanh điệu của mẫu và của cậu"><path d="M0 60h320" class="z"/><path d="${path(good, 320, 120)}" class="a"/><path d="${path(mine, 320, 120)}" class="b"/></svg><p class="leg"><i class="a"></i>Giọng mẫu <i class="b"></i>Giọng của cậu</p><p class="mut">Hai đường lên xuống cùng chỗ là đúng thanh điệu. Cao hay thấp hơn mẫu không sao.</p>`;
    } catch { el.innerHTML = '<p>Trình duyệt này chưa vẽ được bản thu, nghe lại rồi tự so nha.</p>'; }
  }
  return { learn, near: heardPy, tip, diff, align, best, score, html, compare, pitch };
})();
