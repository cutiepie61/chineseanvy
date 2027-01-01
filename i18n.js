// Học bằng tiếng Anh: đổi nghĩa, lời giảng và nút bấm sang tiếng Anh. Tiếng Việt vẫn là bản gốc trong mã, bản dịch nằm ở data/en.json.
const I18N = (() => {
  const on = LS('lang', 'vi') === 'en', han = c => c >= '\u4e00' && c <= '\u9fff';
  const VI = /[ăâđêôơưĂÂĐÊÔƠƯạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹõĩũáàéèíìóòúùýã]/;
  // Chuỗi trông giống pinyin (là, má, bà) chỉ được dịch trong dữ liệu, không dịch ngoài trang
  const SURE = /[ăâđêôơưĂÂĐÊÔƠƯạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹõĩũ]|[^a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü ]/;
  const PY1 = /^(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+(?:n|ng|r)?$/; // một tiếng pinyin; ngày, trà, nhà thì không phải
  const VNO = /[ăâđêôơưĂÂĐÊÔƠƯạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹõĩũ]/;
  let MAP = new Map(), AMB = new Map(), PAT = []; const memo = new Map();
  const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), norm = s => s.replace(/\s+/g, ' ').trim(), cap = s => s && s[0].toUpperCase() + s.slice(1), low = s => s && s[0].toLowerCase() + s.slice(1);
  function init(d) {
    const P = new Map(), put = (v, e) => { if (/\{\d\}/.test(v)) P.has(v) || P.set(v, e); else if (SURE.test(v) || v.split(' ').some(w => !PY1.test(w))) MAP.has(v) || MAP.set(v, e); else AMB.has(v) || AMB.set(v, e); };
    for (const [v, e] of Object.entries(d)) { put(v, e); let a = v, b = e; // chỗ trống ở đầu hay cuối thường là hình vẽ hoặc thẻ riêng, nên nhận cả câu bỏ chỗ đó
      for (let m; (m = a.match(/^\{(\d)\}\s*/)) && b.startsWith(m[0].trim());) { a = a.slice(m[0].length); b = b.slice(m[0].trim().length).trim(); a && put(a, b); }
      for (let m; (m = a.match(/\s*\{(\d)\}$/)) && b.endsWith(m[0].trim());) { a = a.slice(0, -m[0].length).trim(); b = b.slice(0, -m[0].trim().length).trim(); a && put(a, b); } }
    PAT = [...P].map(([v, e]) => { const id = []; return { n: v.replace(/\{\d\}/g, '').length, r: new RegExp('^' + v.split(/(\{\d\})/).map(x => { const m = x.match(/^\{(\d)\}$/); if (!m) return rx(x); const i = id.indexOf(m[1]); if (i >= 0) return '\\' + (i + 1); id.push(m[1]); return '(.*?)'; }).join('') + '$'), id, e }; }).filter(p => p.n > 1).sort((a, b) => b.n - a.n);
  }
  function look(s, dp) {
    if (MAP.has(s)) return MAP.get(s); if (memo.has(s)) return memo.get(s); let o = null;
    if (VI.test(s) || /^[\p{L} ]*\d/u.test(s)) { for (const p of PAT) { const m = s.match(p.r); if (m) { o = p.e.replace(/\{(\d)\}/g, (_, i) => { const x = m[p.id.indexOf(i) + 1] ?? ''; return dp > 3 ? x : x.replace(norm(x), look(norm(x), dp + 1) ?? norm(x)); }); break; } }
      if (o === null && MAP.has(cap(s))) o = low(MAP.get(cap(s)));
      if (o === null && dp < 4) o = join(s, dp + 1); }
    if (memo.size > 6000) memo.clear(); memo.set(s, o); return o;
  }
  // Câu ghép từ nhiều mẩu ("Nét: ngang, sổ", "1. Phẩy"): dịch từng mẩu, chỉ nhận khi mẩu tiếng Việt nào cũng dịch được
  function join(s, dp) {
    const c = s.match(/^: (.+)$/); if (c) { const t = look(c[1], dp) ?? look(cap(c[1]), dp); return t === null ? null : ': ' + low(t); }
    const z = s.split(/(?<=[.!?]) /); if (z.length > 1) { const t = z.map(x => look(x, dp) ?? (VI.test(x) ? null : x)); if (!t.includes(null)) return t.join(' '); }
    const q = s.split(/^(\d+\. )|(, |: |; |\. | \(|\)|…$|\.$)/).filter(x => x); if (q.length < 2) return null; let any = 0;
    const r = q.map(x => { const t = look(x, dp) ?? MAP.get(x + '.')?.replace(/\.$/, '') ?? MAP.get(x + ':')?.replace(/:$/, '') ?? AMB.get(x) ?? (MAP.has(cap(x)) ? low(MAP.get(cap(x))) : null); if (t !== null) { any = 1; return t; } return VI.test(x) && VNO.test(x) && !NAME.test(x) ? null : x; });
    return any && !r.includes(null) ? r.join('') : null;
  }
  const NAME = /^(Quách Khánh Vy|Dương Thuỳ An)$/;
  const tr = s => { if (!on || !s) return s; const n = norm(s), t = look(n, 0); return t === null ? s : s.replace(s.trim(), () => t); };
  // Dữ liệu bài học: câu nào có sẵn tiếng Anh thì lấy, còn lại tra bảng dịch
  function deep(x) {
    if (!on || !x || typeof x !== 'object') return x;
    if (Array.isArray(x)) { const k = typeof x[0] === 'number' ? 1 : 0; if (typeof x[k] === 'string' && [...x[k]].some(han) && typeof x[k + 2] === 'string' && typeof x[k + 3] === 'string' && x[k + 3] && VI.test(x[k + 1]) && !VI.test(x[k + 3]) && !/^HSK/.test(x[k + 3])) x[k + 2] = x[k + 3]; }
    const py = Array.isArray(x) ? x.findIndex(s => typeof s === 'string' && [...s].some(han)) + 1 : -1; // ô ngay sau chữ Hán là pinyin
    for (const k in x) if (typeof x[k] === 'string') { if (+k !== py || VNO.test(x[k])) x[k] = AMB.get(x[k]) ?? tr(x[k]); } else deep(x[k]); return x;
  }
  const SKIP = 'script,style,textarea,ruby,.nt>p,[data-raw]', ATT = ['aria-label', 'placeholder', 'title', 'alt'];
  const text = n => { if (!n.nodeValue.trim() || n.parentElement?.closest(SKIP)) return; const t = tr(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; };
  const attr = e => { for (const a of ATT) if (e.hasAttribute(a)) { const v = e.getAttribute(a), t = tr(v); if (t !== v) e.setAttribute(a, t); } };
  function walk(n) { if (n.nodeType === 3) return text(n); if (n.nodeType !== 1) return; attr(n); const w = document.createTreeWalker(n, 5); let c; while (c = w.nextNode()) c.nodeType === 3 ? text(c) : attr(c); }
  function start(d) {
    init(d); document.documentElement.lang = 'en'; document.documentElement.classList.add('en'); walk(document.body);
    new MutationObserver(l => { for (const m of l) if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') text(m.target); else attr(m.target); }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATT });
  }
  // Nghĩa trong từ điển hay dài: giữ tối đa hai nghĩa đầu của mỗi nhóm, bỏ số lặp và phần chú thích học thuật
  const brief = e => { const o = []; for (const g of e.split(/;\s*/).slice(0, 2)) { const p = []; let d = 0, c = ''; for (const x of g + ',') { if (x === '(') d++; if (x === ')') d--; if (x === ',' && !d) { const t = c.trim(); if (t && !/^\d+$|[\u4e00-\u9fff]/.test(t)) p.push(t); c = ''; } else c += x; } const k = p.slice(0, 2); if (k.join(', ').length > 44) k.length = 1; if (k.length) o.push(k.join(', ')); } return o.join('; ').replace(/^classifier for/, 'measure word for').replace(/\bsth\b/g, 'something').replace(/\bsb\b/g, 'someone') || e; };
  const pick = () => `<div class="lgp"><h2>Học bằng tiếng nào <span lang="en-GB">/ Learn in</span></h2><div class="md" role="group" data-raw><button type="button" data-lg="vi" aria-pressed="${!on}">Tiếng Việt</button><button type="button" data-lg="en" aria-pressed="${on}">English</button></div></div>`;
  document.addEventListener('click', e => { const b = e.target.closest('[data-lg]'); if (!b || (b.dataset.lg === 'en') === on) return; LSset('lang', b.dataset.lg); location.reload(); });
  return { on, start, tr, deep, pick, look, brief };
})();
