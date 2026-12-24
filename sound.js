// Âm thanh: hiệu ứng, nhạc nền tự sinh, giọng đọc, nhận giọng, thu âm.
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem("bobapass."+k))??d}catch{return d}},LSset=(k,v)=>{try{localStorage.setItem("bobapass."+k,JSON.stringify(v))}catch{}};
let toastT;function toast(m){const t=document.getElementById("toast");t.textContent=m;t.className="on";clearTimeout(toastT);toastT=setTimeout(()=>t.className="",4200)}
// Đọc tệp dữ liệu: bản dùng không mạng có sẵn mọi thứ trong OFF
// Bản GitHub: PACK cho biết tệp dữ liệu nằm trong gói .js nào, nạp gói bằng thẻ script nên mở từ ổ đĩa cũng được
const PJ = {}, unit = u => PJ[u] ??= new Promise((f, g) => { const s = document.createElement('script'); s.src = u; s.onload = () => f(); s.onerror = () => { delete PJ[u]; s.remove(); g(u); }; document.head.append(s); });
const getJ = f => window.OFF?.[f] ? Promise.resolve(JSON.parse(window.OFF[f])) : window.PACK?.[f] ? unit(window.PACK[f]).then(() => JSON.parse(window.OFF[f])) : fetch(f).then(r => { if (!r.ok) throw r.status; return r.json(); });
const SND = (() => {
  let cx, out, mus, timer = 0, step = 0, nextT = 0;
  const pref = { sfx: true, music: false, ...LS('sndpref', {}) };
  const save = () => LSset('sndpref', pref);
  function ctx() {
    if (!cx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; cx = new A(); out = cx.createGain(); out.gain.value = .5; out.connect(cx.destination); mus = cx.createGain(); mus.gain.value = .32; mus.connect(cx.destination); }
    if (cx.state === 'suspended') cx.resume(); return cx;
  }
  function tone(f, t, d, type = 'sine', g = .25, to = out, slide) {
    const o = cx.createOscillator(), v = cx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .008); v.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(v).connect(to); o.start(t); o.stop(t + d + .05);
  }
  function noise(t, d, g, hp, to = out) {
    const n = cx.sampleRate * d | 0, b = cx.createBuffer(1, n, cx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = cx.createBufferSource(), f = cx.createBiquadFilter(), v = cx.createGain(); s.buffer = b; f.type = 'highpass'; f.frequency.value = hp; v.gain.value = g; s.connect(f).connect(v).connect(to); s.start(t);
  }
  const penta = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
  const fx = {
    tap: t => tone(660, t, .07, 'triangle', .12), pop: t => tone(300, t, .12, 'sine', .3, out, 900),
    ok: t => { tone(784, t, .16, 'triangle', .25); tone(1175, t + .09, .3, 'triangle', .25); }, no: t => { tone(260, t, .16, 'triangle', .22); tone(196, t + .12, .26, 'triangle', .22); },
    win: t => [0, 2, 4, 5, 7].forEach((n, i) => tone(penta[n], t + i * .1, .5, 'triangle', .22)), stamp: t => { tone(120, t, .2, 'sine', .7, out, 50); noise(t, .09, .3, 900); [4, 6, 8].forEach((n, i) => tone(penta[n], t + .2 + i * .07, .4, 'sine', .14)); },
    lampon: t => { noise(t, .03, .6, 2500); tone(1900, t + .05, .5, 'sine', .07); tone(120, t + .04, .25, 'sawtooth', .025); }, lampoff: t => { noise(t, .03, .6, 1800); tone(500, t + .03, .22, 'sine', .1, out, 140); },
    bell: t => { tone(1047, t, 1.2, 'sine', .22); tone(1319, t + .22, 1.4, 'sine', .2); }
  };
  const play = n => { if (!pref.sfx || !ctx()) return; fx[n](cx.currentTime + .005); };
  const bulb = i => { if (pref.sfx && ctx()) { const t = cx.currentTime; tone(penta[i % 10], t, .9, 'sine', .16); tone(penta[i % 10] * 2, t, .5, 'sine', .05); } };
  const chords = { light: [[262, 330, 392, 494], [220, 262, 330, 392], [175, 262, 330, 440], [196, 247, 294, 440]], dark: [[220, 262, 330, 494], [175, 220, 262, 330], [147, 220, 262, 349], [165, 196, 247, 370]] };
  function tick() {
    const dark = document.documentElement.dataset.mode === 'dark', b = 60 / (dark ? 68 : 82) / 2;
    while (nextT < cx.currentTime + .25) {
      const s = step % 8, ch = chords[dark ? 'dark' : 'light'][(step / 8 | 0) % 4], t = nextT + (s % 2 ? b * .18 : 0);
      if (s === 0) { ch.forEach((f, i) => tone(f, t + i * .03, b * 7.5, 'triangle', .07, mus)); tone(ch[0] / 2, t, b * 3, 'sine', .3, mus); }
      if (s === 4) tone(ch[0] / 2, t, b * 2.5, 'sine', .22, mus);
      if (s === 0 || s === 5) tone(110, t, .16, 'sine', .4, mus, 45); if (s === 2 || s === 6) noise(t, .12, .1, 1800, mus); noise(t, .03, .035, 6000, mus);
      if (Math.random() < (dark ? .28 : .42)) tone(penta[Math.random() * 7 | 0] * (dark ? .5 : 1), t, b * 3, 'sine', .11, mus);
      nextT += b; step++;
    }
  }
  function music(on) { pref.music = on; save(); clearInterval(timer); timer = 0; if (on && ctx()) { nextT = cx.currentTime + .1; timer = setInterval(tick, 60); } }
  document.addEventListener('visibilitychange', () => { if (!timer && !pref.music) return; if (document.hidden) { clearInterval(timer); timer = 0; } else if (pref.music && cx) music(true); });

  // Giọng đọc
  // Giọng nữ được ưu tiên; giọng nam đã biết tên thì không đưa vào danh sách.
  let voices = [], claudeTTS = null, tok = 0; const S = window.speechSynthesis;
  const FEM = /ting-?ting|mei-?jia|flo\b|sandy|shelley|grandma|xiao(xiao|yi|chen|han|meng|mo|qiu|rui|shuang|xuan|yan|you|zhen|bei|ni)|huihui|yaoyao|google|linh|hoai ?my|samantha|ava\b|allison|susan|victoria|karen|moira|tessa|kathy|zoe|nicky|serena|zira|jenny|aria|michelle|\bana\b|female/i;
  const MALE = /eddy|reed|rocko|grandpa|yun(xi|yang|jian|xia|ye|ze|hao|feng)|kangkang|li-?mu|nam ?minh|microsoft an\b|\balex\b|daniel|fred|ralph|albert|junior|aaron|arthur|gordon|rishi|\btom\b|evan|nathan|david|mark\b|guy|christopher|eric|roger|steffan|brian|andrew|ryan|william|\bmale/i;
  const ODD = /bad news|good news|bahh|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox|deranged|hysterical/i;
  const RANK = /xiaoxiao|hoai ?my|premium|enhanced|natural|ting-?ting|linh|samantha|ava\b/i, OK = { zh: v => /^(zh|cmn)[-_]?(CN|Hans)?/i.test(v.lang) && !/HK|TW|yue|Hant/i.test(v.lang), vi: v => /^vi/i.test(v.lang), en: v => /^en/i.test(v.lang) };
  const load = () => { voices = S ? S.getVoices().filter(v => !MALE.test(v.name) && !ODD.test(v.name)) : []; };
  const REC = { id: 'rec', name: 'Giọng thu sẵn, đều tốc độ', sure: true };
  const sys = lang => voices.filter(OK[lang]).sort((a, b) => FEM.test(b.name) - FEM.test(a.name) || RANK.test(b.name) - RANK.test(a.name)).map(v => ({ id: v.voiceURI, name: v.name.replace(/^Microsoft |\(.*?\)| Online| - .*$/g, '').trim(), sure: FEM.test(v.name), v }));
  const list = lang => lang === 'zh' ? [REC, ...sys(lang)] : sys(lang);
  const slot = (lang, who) => lang === 'zh' ? (who === 'an' ? 'an' : 'vy') : lang, want = (lang, who) => pref.v2?.[slot(lang, who)];
  const useRec = (lang, who) => lang === 'zh' && (want(lang, who) || 'rec') === 'rec';
  const chosen = (lang, who) => { const l = sys(lang); return (l.find(x => x.id === want(lang, who)) || l[0])?.v; };
  const picked = (lang, who) => useRec(lang, who) ? 'rec' : chosen(lang, who)?.voiceURI;
  // Giọng thu sẵn: audio/index.json cho biết câu nằm ở gói nào, mỗi gói là {câu: mp3 base64}
  let IDX = null; const PK = {}, el = new Audio();
  const index = () => IDX ??= getJ('audio/index.json').catch(() => (IDX = null, {}));
  const pack = n => PK[n] ??= getJ(`audio/${n}.json`).catch(e => { delete PK[n]; throw e; });
  async function clip(text, who) { const m = await index(), k = who === 'an' && m[text + '|1'] !== undefined ? text + '|1' : text; return m[k] === undefined ? null : 'data:audio/mpeg;base64,' + (await pack(m[k]))[k]; }
  // Hai cách phát: thẻ audio, và Web Audio khi máy chặn thẻ audio. Trả về done, stop (bị ngắt) hoặc fail.
  let src = null, endWeb = null;
  const cut = () => { const e = endWeb; endWeb = null; try { src?.stop(); } catch {} src = null; e?.('stop'); };
  const byEl = (u, r) => new Promise(f => {
    const t = setTimeout(() => { f('fail'); el.pause(); }, 2500);
    el.src = u; el.muted = false; el.volume = 1; el.preservesPitch = el.webkitPreservesPitch = true; el.defaultPlaybackRate = el.playbackRate = r;
    el.onplaying = () => clearTimeout(t); el.onended = () => f('done'); el.onpause = () => { if (el.paused && !el.ended) { clearTimeout(t); f('stop'); } }; el.onerror = () => { clearTimeout(t); f('fail'); };
    el.play().catch(e => { clearTimeout(t); f(e?.name === 'AbortError' ? 'stop' : 'fail'); });
  });
  // Đổi tốc độ mà giữ cao độ: ghép các khung chồng nhau ở chỗ khớp sóng nhất
  function stretch(b, r) {
    if (Math.abs(r - 1) < .03) return b;
    const x = b.getChannelData(0), sr = b.sampleRate, H = Math.round(sr * .02), N = H * 2, K = Math.round(sr * .01), n = Math.floor(x.length / r), y = new Float32Array(n + N); let prev = 0;
    for (let o = 0; o < n; o += H) {
      let p = Math.round(o * r);
      if (o) { let bs = -Infinity, bp = p; for (let q = Math.max(0, p - K); q <= p + K; q += 4) { let c = 0; for (let i = 0; i < H; i += 8) c += (x[prev + H + i] || 0) * (x[q + i] || 0); if (c > bs) { bs = c; bp = q; } } p = bp; }
      for (let i = 0; i < N; i++) y[o + i] += (x[p + i] || 0) * (o || i >= H ? .5 - .5 * Math.cos(2 * Math.PI * i / N) : 1);
      prev = p;
    }
    const z = cx.createBuffer(1, y.length, sr); z.copyToChannel(y, 0); return z;
  }
  async function byWeb(u, r, my) {
    if (!ctx()) return 'fail';
    try {
      if (cx.state !== 'running') await Promise.race([cx.resume(), new Promise(f => setTimeout(f, 400))]);
      if (cx.state !== 'running') return 'fail';
      const s = atob(u.split(',')[1]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
      const b = stretch(await new Promise((f, g) => cx.decodeAudioData(a.buffer, f, g)), r); if (my !== tok) return 'stop'; cut();
      return await new Promise(f => { src = cx.createBufferSource(); src.buffer = b; src.connect(cx.destination); endWeb = f; src.onended = () => { if (endWeb === f) { endWeb = null; f('done'); } }; src.start(); });
    } catch { return 'fail'; }
  }
  // Safari chỉ cho phát khi lệnh phát nằm ngay trong cú bấm, nên mở khoá loa ở cú bấm đầu tiên
  const HUSH = 'data:audio/wav;base64,UklGRjQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YRAAAAAAAAAAAAAAAAAAAAAAAAAA';
  let open = false; const unlock = () => { ctx(); if (open || !el.paused) return; el.src = HUSH; el.play().then(() => { open = true; }).catch(() => {}); };
  for (const k of ['pointerup', 'keydown', 'touchend', 'click']) document.addEventListener(k, unlock, true);
  // Kiểm tra tiếng: phát riêng từng cách để biết cách nào nghe được trên máy này
  async function probe(way, text = '奶茶') {
    hush(); const my = tok;
    if (way === 'fx') { if (!ctx()) return 'fail'; await Promise.race([cx.resume().catch(() => {}), new Promise(f => setTimeout(f, 400))]); if (cx.state !== 'running') return 'fail'; fx.win(cx.currentTime + .02); return 'done'; }
    if (way === 'sys') {
      await ready(); const v = chosen('zh', 'vy'); if (!S || !v) return 'none'; const q = new SpeechSynthesisUtterance(text); q.voice = v; q.lang = v.lang;
      return new Promise(f => { const t = setTimeout(() => f('fail'), 5000); q.onend = () => { clearTimeout(t); f('done'); }; q.onerror = () => { clearTimeout(t); f('fail'); }; S.speak(q); });
    }
    const u = await clip(text).catch(() => null); return u ? (way === 'web' ? byWeb : byEl)(u, 1, my) : 'load';
  }
  const allPacks = async cb => { const m = await index(), n = [...new Set(Object.values(m))]; let i = 0; for (const x of n) { await pack(x); cb(++i / n.length); } };
  const ready = () => voices.length || !S ? Promise.resolve() : new Promise(r => { const t = setTimeout(r, 1200); S.addEventListener?.('voiceschanged', () => { clearTimeout(t); load(); r(); }, { once: true }); });
  if (S) { load(); S.addEventListener?.('voiceschanged', load); }
  window.claude?.use?.('tts').then(t => claudeTTS = t).catch(() => {});
  const duck = d => { if (cx) mus.gain.setTargetAtTime(d ? .09 : .32, cx.currentTime, .15); };
  // 1x ở đây chậm hơn giọng máy bình thường để người học theo kịp; rate là hệ số thêm của từng bài tập.
  const PACE = .72, SPEAK = { zh: 'zh-CN', vi: 'vi-VN', en: 'en-US' }, NONE = { zh: 'tiếng Trung, thêm giọng "Chinese (China)"', vi: 'tiếng Việt, thêm giọng "Vietnamese"', en: 'tiếng Anh, thêm giọng "English"' }, told = {};
  async function say(text, { rate = 1, who, lang = 'zh' } = {}) {
    const my = ++tok; if (S) S.cancel(); el.pause(); cut(); duck(true); let ok = true;
    if (useRec(lang, who)) {
      const u = await clip(text, who).catch(() => null); if (my !== tok) return false;
      if (u) {
        const r = Math.max(.4, Math.min(1.6, (pref.rate || 1) * rate)), way = pref.out === 'web' ? [byWeb, byEl] : [byEl, byWeb];
        for (const f of way) { const x = await f(u, r, my); if (my !== tok) return false; if (x === 'done') { duck(false); return true; } if (x === 'stop') return false; }
        if (!told.rec) toast('Máy chặn giọng thu sẵn. Vào Góc mình, Cài đặt, bấm Kiểm tra tiếng nha.'); told.rec = 1;
      }
    }
    text = text.replace(/["“”]/g, ''); await ready(); if (my !== tok) return false;
    const v = chosen(lang, who), r = Math.max(.3, Math.min(1.6, (lang === 'zh' ? PACE : .9) * (pref.rate || 1) * rate));
    try {
      if (S && v) await new Promise(done => {
        const u = new SpeechSynthesisUtterance(text); u.lang = v.lang || SPEAK[lang]; u.voice = v; u.rate = r; u.pitch = lang === 'zh' && who === 'an' ? .9 : 1;
        const t = setTimeout(done, 2500 + text.length * (lang === 'zh' ? 450 : 130) / r); u.onend = u.onerror = () => { clearTimeout(t); done(); }; S.speak(u);
      });
      else if (claudeTTS) await claudeTTS.speak(text, { language: lang, rate: Math.max(.7, Math.min(1.5, r)), voice: who === 'an' ? 'glassy' : 'airy' });
      else { ok = false; if (!told[lang]) toast(`Máy này chưa có giọng ${NONE[lang]} trong Cài đặt của máy rồi mở lại trang.`); told[lang] = 1; }
    } catch (e) { if (my === tok && !/stopped|replaced|interrupted/.test(e?.code || '')) { ok = false; toast('Chưa phát được giọng đọc, bấm lại thử nha.'); } }
    if (my === tok) duck(false); return ok && my === tok;
  }
  const hush = () => { tok++; el.pause(); cut(); S?.cancel(); try { claudeTTS?.stop?.(); } catch {} duck(false); };

  // Nhận giọng và thu âm
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let srOK = !!SR, recOK = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  const hear = () => new Promise(res => {
    if (!srOK) return res({ err: 'off' }); const r = new SR(); r.lang = 'zh-CN'; r.interimResults = false; r.maxAlternatives = 3; let done = false; const fin = x => { if (!done) { done = true; clearTimeout(t); duck(false); res(x); } };
    const t = setTimeout(() => { try { r.stop(); } catch {} setTimeout(() => fin({ err: 'none' }), 1500); }, 9000);
    r.onresult = e => fin({ alts: [...e.results[0]].map(a => a.transcript) }); r.onerror = e => { if (/not-allowed|service|audio-capture/.test(e.error)) srOK = false; fin({ err: srOK ? 'none' : 'off' }); }; r.onend = () => fin({ err: 'none' });
    hush(); duck(true); try { r.start(); } catch { fin({ err: 'none' }); }
  });
  let mr, stream;
  async function record(onStop) {
    if (mr) { mr.stop(); return 'stop'; }
    try { hush(); stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { recOK = false; return 'off'; }
    const parts = []; mr = new MediaRecorder(stream); mr.ondataavailable = e => parts.push(e.data);
    mr.onstop = () => { stream.getTracks().forEach(t => t.stop()); const type = mr.mimeType; mr = null; const bl = new Blob(parts, { type }); onStop(URL.createObjectURL(bl), bl); }; mr.start(); const m = mr; setTimeout(() => m === mr && m.stop(), 30000); return 'on';
  }
  return { play, bulb, music, say, list, picked, clip, probe, allPacks, hush, hear, record, pref, save, ctx, get canHear() { return srOK; }, get canRec() { return recOK; } };
})();
