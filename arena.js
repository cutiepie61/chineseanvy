// Đấu trường: chọn trò, chọn cách chơi, gửi lời thách giữa hai máy và chốt kết quả.
// Trò gốc là Thách đấu trà sữa: trả lời đúng thì ly của bạn kia vơi đi.
const ARENA = (X, T) => {
  const ic = ART.ic, NM = X.NAME, OT = w => w === 'vy' ? 'an' : 'vy', W = ['vy', 'an'];
  const BET = ['Người thua mua trà sữa cho người thắng.', 'Người thua hát một câu tiếng Trung.', 'Người thua khen người thắng 3 câu bằng tiếng Trung.', 'Người thua làm người mẫu cho người thắng trang điểm.', 'Người thua gọi món bằng tiếng Trung lần tới.', 'Người thua nói 我错了 với giọng thật dễ thương.', 'Người thua chép 5 từ mới, mỗi từ 3 lần.', 'Người thắng chọn bộ đồ cho người thua mặc ngày mai.', 'Người thua kể một chuyện xấu hổ, có ít nhất 3 từ tiếng Trung.', 'Người thua diễn lại đoạn phim hôm nay một mình, đủ hai vai.', 'Người thua gửi tin nhắn thoại tiếng Trung chúc ngủ ngon.', 'Người thắng được chọn phim xem cuối tuần.'];
  let run = 0, M = null, seen = '';
  const live = () => STORE.status === 'sync', fresh = f => Math.abs(Date.now() - f.ts) < 3e5;
  const all = () => { const o = {}; for (const w of W) for (const [k, v] of Object.entries(X.st[w].arena || {})) if (Array.isArray(v)) o[k] ??= v; return o; }, tally = () => Object.values(all()).reduce((a, [v, n]) => { if (v > n) a[0]++; else if (n > v) a[1]++; return a; }, [0, 0]);
  function save(id, hp, ws) { for (const w of ws) { const a = X.st[w].arena ||= {}; a[id] = [hp.vy, hp.an]; const k = Object.keys(a).sort(); for (const x of k.slice(0, -100)) delete a[x]; } X.mark('game', ws.length > 1 ? 1 : 0); ws.forEach(w => STORE.touch(w)); }

  // Câu hỏi: từ hôm nay, ngữ pháp và câu đời thường của bài đang học
  const word = (w, d) => { const n = X.wordsOf(d, w), old = X.D[w].slice(0, Math.max(30, X.off(X.cyc(d)))); return pick(n.length && Math.random() < .7 ? n : old, 1)[0]; };
  const vocab = (w, d, i = Math.random() * 4 | 0) => Q[['mean', 'listen', 'rev', 'listenZh'][i % 4]](word(w, d), X.D[w].slice(0, 900));
  const gram = (w, d) => { const g = T.gramOf(d, w); return T.GQ(g, pick(g.l, 1)[0]); };
  const talk = d => { const l = T.path.of(d), P = X.M.path[l.c - 1].b.flatMap(x => x.l), s = pick(l.half === 2 ? P : l.l, 1)[0]; return { k: 'choice', sk: 'nghe', s, audio: s[0], hint: 'Nghe rồi chọn nghĩa', ans: s[2], opt: shuf([s[2], ...pick(P.filter(x => x[2] !== s[2]), 3).map(x => x[2])]) }; };
  const order = (w, d) => { const l = T.path.of(d), S = [...T.gramOf(d, w).l, ...l.l].filter(s => segs(s[0]).length > 2 && hanOnly(s[0]).length < 13); return S.length ? Q.order(pick(S, 1)[0]) : gram(w, d); };
  const write = (w, d) => { const ws = [...X.wordsOf(d, w), ...X.D[w].slice(0, 60)], c = ws.flatMap(x => [...x[0]].filter(k => PEN.has(k) && PEN.codes(k).length > 2 && PEN.codes(k).length < 11).map(ch => ({ x, ch }))), a = pick(c.slice(0, 30), 1)[0]; return a ? { ...Q.stroke(a.x), ch: a.ch } : vocab(w, d); };

  const B = BATTLE(X, { gen: { vocab, gram, talk, order, write } });
  const GAME = { quiz: ['Thách đấu trà sữa', '5 hiệp: giành câu, đối đầu, viết chữ, đọc to, đặt cược.'], tug: ['Kéo co', 'Hai người cùng trả lời thật nhanh, đúng là dây nhích về phía mình.'], rain: ['Mưa trân châu', 'Chạm đúng chữ trước khi nó rơi vào ly. Đúng 3 viên thì ném trân châu đen sang bên kia.'], caro: ['Caro chữ Hán', 'Trả lời đúng mới chiếm được ô. 4 ô liền là thắng, có 2 lượt cướp ô.'] };

  // Hai ly trên cùng, vơi dần theo sát thương
  const hud = (t, hp) => `<div class="hud">${W.map(w => `<div class="hp ${w}" data-hp="${w}">${ART.cup(hp[w])}<div><b>${NM[w]}</b><span>${hp[w]}%</span></div></div>`).join(`<p class="ht" aria-live="polite">${t}</p>`)}</div>`;
  function pour(b, w, v, old) { const e = $(`[data-hp="${w}"]`, b); if (!e || v === old) return; const lv = $('.lv', e); $('span', e).textContent = v + '%'; if (lv) lv.setAttribute('y', 166 - v * 1.16); $$('circle', e).forEach((c, i) => { if (i >= Math.round(v / 6) * 2) c.style.opacity = 0; }); const f = H(`<em class="dmg">${v - old}</em>`); e.append(f); setTimeout(() => f.remove(), 1300); e.classList.remove('hurt'); void e.offsetWidth; e.classList.add('hurt'); }

  const MODE = { one: ['Chung một máy', 'Hai người ngồi cạnh hoặc đối diện nhau.'], live: ['Mỗi người một máy', 'Gửi lời thách, máy kia bấm nhận là vào trận.'], bot: ['Tập với máy', 'Một mình cũng chơi được, không tính vào tổng số trận.'] };
  function lobby(b, d) {
    run++; if (M && M.st === 'wait') return waiting(b); if (M && M.st === 'ready') return play(b); M?.close?.(); M = null;
    const [v, n] = tally(); let bet = LS('bet', X.realDay() % BET.length) % BET.length, mode = LS('gm', LS('both', true) ? 'one' : 'live'); if (!MODE[mode]) mode = 'one'; const off = mode === 'live' && !live();
    b.innerHTML = `<div class="hall"><div class="hs"><span class="av">${ART.girl('vy')}</span><b>${v}</b><div><span>Tổng trận thắng</span><p>${v === n ? (v ? 'Đang ngang nhau!' : 'Chưa ai mở hàng.') : `${NM[v > n ? 'vy' : 'an']} đang dẫn ${Math.abs(v - n)} trận.`}</p></div><b>${n}</b><span class="av">${ART.girl('an')}</span></div>
      <div class="md" role="group" aria-label="Cách chơi">${Object.entries(MODE).map(([k, x]) => `<button data-md="${k}" aria-pressed="${k === mode}">${x[0]}</button>`).join('')}</div><p class="mut mdn">${off ? 'Cả hai cần vào chung phòng trước: Góc mình, Cài đặt, Học chung hai máy.' : MODE[mode][1]}</p>
      <div class="gcs">${Object.entries(GAME).map(([k, x]) => `<button class="gc ${k}" data-g="${k}" ${off ? 'disabled' : ''}><span class="gp">${B.pic(k)}</span><b>${x[0]}</b><span>${x[1]}</span></button>`).join('')}</div>
      <div class="bet"><div><p class="hint">Kèo hôm nay</p><p data-bet>${BET[bet]}</p></div><button class="btn" data-nb>Đổi kèo</button></div></div>`;
    $$('[data-md]', b).forEach(x => x.onclick = () => { LSset('gm', x.dataset.md); SND.play('tap'); lobby(b, d); });
    $('[data-nb]', b).onclick = () => { bet = (bet + 1) % BET.length; LSset('bet', bet); SND.play('pop'); $('[data-bet]', b).textContent = BET[bet]; };
    $$('[data-g]', b).forEach(x => x.onclick = () => { const g = x.dataset.g; SND.play('bell'); if (mode === 'live') return invite(b, d, bet, g); if (mode === 'one' && g === 'quiz') return local(b, d, BET[bet]); M = { id: Date.now().toString(36), g, mode, me: X.who, foe: OT(X.who), bet, d, first: Math.random() < .5 ? 'vy' : 'an' }; play(b); });
  }

  // Chung một máy: 5 hiệp
  async function local(b, d, bet) {
    const my = ++run, hp = { vy: 100, an: 100 }, card = { vy: { x2: 1, sw: 1 }, an: { x2: 1, sw: 1 } }, ok = () => my === run && b.isConnected, ko = () => !hp.vy || !hp.an, nap = t => new Promise(r => setTimeout(r, t));
    b.innerHTML = `${hud('', hp)}<div class="az"></div>`; b.scrollIntoView({ block: 'start' }); const az = $('.az', b), say = t => { $('.ht', b).innerHTML = t; };
    const hurt = (w, n) => { const o = hp[w]; hp[w] = Math.max(0, o - n); pour(b, w, hp[w], o); }, best = () => W.slice().sort((a, z) => hp[a] - hp[z]);
    const intro = async (n, t, p) => { say(`Hiệp ${n}`); SND.play('stamp'); az.innerHTML = `<div class="ri"><p class="hint">Hiệp ${n}/5</p><h2>${t}</h2><p>${p}</p><button class="btn pri">Vào hiệp</button></div>`; $('button', az).focus({ preventScroll: true }); await new Promise(r => $('button', az).onclick = r); };
    // Một lượt: có hai thẻ dùng một lần, nhân đôi và đổi câu
    async function turn(w, make, dmg) {
      for (; ;) {
        let x2 = false, t0 = Date.now(), t = 99; az.innerHTML = `<div class="tn ${w}"><b>Lượt của ${NM[w]}</b><button class="btn" data-x2 ${card[w].x2 ? '' : 'disabled'}>Nhân đôi</button><button class="btn" data-sw ${card[w].sw ? '' : 'disabled'}>Đổi câu</button></div><div class="aq"></div>`;
        const r = await new Promise(res => { $('[data-x2]', az).onclick = e => { x2 = true; card[w].x2 = 0; SND.play('pop'); e.target.disabled = true; e.target.classList.add('pri'); e.target.textContent = 'Đang nhân đôi'; }; $('[data-sw]', az).onclick = () => { card[w].sw = 0; if (x2) card[w].x2 = 1; SND.hush(); res('sw'); }; runQuiz($('.aq', az), [make()], { title: `${NM[w]} đánh ${NM[OT(w)]}`, cta: 'Tiếp', onAns: () => { t = (Date.now() - t0) / 1000; $$('.tn .btn', az).forEach(x => x.disabled = true); }, done: q => res(q[0] || { ok: 0 }) }); });
        if (r === 'sw') continue; if (!ok()) return; const n = Math.round(dmg(r.ok, t) * (x2 ? 2 : 1)); if (n > 0) hurt(OT(w), n); else if (n < 0) hurt(w, -n); return;
      }
    }
    const quick = (o, t) => o >= .6 ? 5 + (t < 6 ? 3 : t < 12 ? 2 : t < 20 ? 1 : 0) : 0;
    const R = [
      ['Giành câu', '6 câu, cả hai cùng thấy. Vy cột trái, An cột phải.', async () => { for (let i = 0; i < 6 && ok() && !ko(); i++) { const w = await new Promise(r => T.raceQ(az, i % 3 === 2 ? talk(d) : vocab(W[i % 2], d, i), [`Vy`, `An`], r)); if (!ok()) return; if (w) { hurt(OT(w), 6); await nap(400); } } }],
      ['Đối đầu', 'Mỗi người 3 câu của bài đang học. Trả lời dưới 6 giây được thêm sát thương.', async () => { const o = best(); for (let i = 0; i < 6 && ok() && !ko(); i++) { const w = o[i % 2], k = i >> 1; await turn(w, () => k === 0 ? gram(w, d) : k === 1 ? talk(d) : order(w, d), quick); } }],
      ['Viết chữ', 'Mỗi người viết một chữ, không có nét mờ. Nhớ nét nào trước và đừng quên móc.', async () => { for (const w of best()) if (ok() && !ko()) await turn(w, () => write(w, d), o => o >= 1 ? 12 : o >= .6 ? 7 : 0); }],
      ['Đọc to', 'Đọc càng chuẩn, ly bên kia càng vơi.', async () => { const l = T.path.of(d); for (const w of best()) if (ok() && !ko()) await turn(w, () => Q.say(pick(l.l, 1)[0]), o => o * 10); }],
      ['Đặt cược', 'Câu cuối. Người đang thua được cược trước.', async () => { for (const w of best()) { if (!ok() || ko()) return; const f = Math.min(20, Math.max(5, hp[w])); az.innerHTML = `<div class="ri"><h2>${NM[w]} cược bao nhiêu?</h2><p>Đúng thì ly của ${NM[OT(w)]} mất chừng đó, sai thì ly của mình mất.</p><div class="row mid">${[5, 10, 20].filter(x => x <= f).map(x => `<button class="btn pri" data-b="${x}">${x}%</button>`).join('')}</div></div>`; const n = await new Promise(r => $$('[data-b]', az).forEach(x => x.onclick = () => { SND.play('pop'); r(+x.dataset.b); })); if (!ok()) return; await turn(w, () => Math.random() < .5 ? gram(w, d) : vocab(w, d), o => o >= .6 ? n : -n); } }]
    ];
    for (let i = 0; i < R.length; i++) { if (!ok() || ko()) break; await intro(i + 1, R[i][0], R[i][1]); if (!ok()) return; await R[i][2](); }
    if (!ok()) return; await nap(600); if (ok()) finish(b, d, Date.now().toString(36), hp, bet, W);
  }
  function finish(b, d, id, hp, bet, ws, o = {}) {
    if (ws.length) save(id, hp, ws); else X.mark('game', 0); SND.play('win'); party(); const w = hp.vy === hp.an ? null : hp.vy > hp.an ? 'vy' : 'an', [v, n] = tally(), S = o.show || hp, u = o.unit ? ` <small>${o.unit}</small>` : '%', bot = !ws.length, g = o.g || 'quiz'; M = null;
    b.innerHTML = `<div class="panel duel"><div>${ART.girl('vy', w === 'an' ? '' : 'win')}<b>${S.vy}${u}</b></div><div><p class="hint">${GAME[g][0]}</p><h2>${w ? bot && w !== X.who ? 'Máy thắng ván này!' : `${NM[w]} thắng!` : 'Hoà rồi!'}</h2>${bot ? '<p>Ván tập, không tính vào tổng số trận.</p>' : `<p class="bet">${w ? esc(bet) : 'Mỗi đứa tự mua một ly, mai đấu lại.'}</p><p>Tổng số trận thắng: Vy ${v}, An ${n}</p>`}<div class="row mid"><button class="btn pri" data-again>Chơi tiếp</button>${LS('cls2', {}).d && location.hash !== '#class' ? '<button class="btn" data-cls>Về giờ học</button>' : ''}</div></div><div>${ART.girl('an', w === 'vy' ? '' : 'win')}<b>${S.an}${u}</b></div></div>`; b.scrollIntoView({ block: 'start' }); $('[data-again]', b).onclick = () => lobby(b, d); $('[data-cls]', b)?.addEventListener('click', () => X.go('class'));
  }

  // Mỗi người một máy: gửi lời thách qua phòng chung, mỗi bên chỉ ghi dòng của mình
  const N = 12, send = o => STORE.arena(M.me, { id: M.id, ts: Date.now(), ...o });
  async function push(o) { if (!M || M.bot) return; M.out = o; if (M.busy) return; const m = M; m.busy = 1; while (m.out && m === M) { const x = m.out; m.out = null; try { await send(x); } catch { m.out ??= x; await new Promise(r => setTimeout(r, 2000)); } } m.busy = 0; }
  async function invite(b, d, bet, g) { M = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), me: X.who, foe: OT(X.who), bet, d, g, mode: 'live', first: X.who, st: 'wait' }; try { await send({ st: 'invite', bet, d, g }); } catch { M = null; toast('Chưa gửi được lời thách, kiểm tra mạng rồi thử lại nha.'); return; } SND.play('bell'); if (b.isConnected) waiting(b); }
  function waiting(b) { M.box = b; b.innerHTML = `<div class="panel ri"><h2>Đã gửi lời thách tới ${NM[M.foe]}</h2><p>${NM[M.foe]} mở trang ở máy kia và chọn tên ${NM[M.foe]} là thấy lời mời. Lời mời có hiệu lực 5 phút.</p><p class="bet">${GAME[M.g][0]}. ${BET[M.bet]}</p><button class="btn">Huỷ lời thách</button></div>`; $('button', b).onclick = () => { const m = M; STORE.arena(m.me, { id: m.id, st: 'off', ts: Date.now() }).catch(() => { }); M = null; lobby(b, X.day()); }; }
  const enter = () => { M.st = 'ready'; $('#dask').hidden = true; if (M.box?.isConnected) play(M.box); else X.go('play', 'arena'); };
  function ask(f, w) {
    const e = $('#dask'), g = GAME[f.g] ? f.g : 'quiz'; seen = f.id; e.innerHTML = `<p><b>${NM[w]} thách đấu ${GAME[g][0]}!</b> ${BET[f.bet] || BET[0]}</p><div class="row"><button class="btn pri">Nhận kèo</button><button class="btn">Để sau</button></div>`; e.hidden = false; SND.play('bell'); const [y, n] = $$('button', e);
    y.onclick = () => { run++; M = { id: f.id, me: X.who, foe: w, bet: f.bet, d: f.d, g, mode: 'live', first: w, st: 'ready' }; enter(); }; n.onclick = () => { e.hidden = true; STORE.arena(X.who, { id: f.id, st: 'no', ts: Date.now() }).catch(() => { }); };
  }
  function on() {
    const me = X.who, w = OT(me), f = STORE.live[w], mine = STORE.live[me]; if (!me || !f) return;
    if (M && M.me === me) {
      if (f.id === M.id) { if (f.st === 'off' && M.st === 'play') { const { box, d, close } = M; M = null; run++; close?.(); toast(`${NM[w]} đã thoát trận.`); if (box?.isConnected) lobby(box, d); return; } if (f.st === 'no' && M.st === 'wait') { const b = M.box; M = null; toast(`${NM[w]} đang bận, hẹn lát nữa nha.`); if (b?.isConnected) lobby(b, X.day()); } else if (f.st === 'play') { M.f = f; M.at = Date.now(); if (M.st === 'wait') enter(); else M.upd?.(); } return; }
      // Hai bên cùng thách một lúc: theo lời mời gửi trước
      if (M.st === 'wait' && f.st === 'invite' && fresh(f) && f.id < M.id) { M.id = f.id; M.bet = f.bet; M.d = f.d; M.g = GAME[f.g] ? f.g : 'quiz'; M.first = w; seen = f.id; return enter(); }
    }
    if (!M && f.st === 'play' && !f.fin && !f.i && fresh(f) && mine?.id === f.id && mine.st === 'invite') { M = { id: f.id, me, foe: w, bet: mine.bet, d: mine.d, g: GAME[mine.g] ? mine.g : 'quiz', mode: 'live', first: me, st: 'ready', f }; return enter(); }
    if (f.st === 'invite' && fresh(f) && f.id !== seen && (!M || M.st === 'wait' && f.id > M.id)) { if (!M) ask(f, w); } else if (f.st !== 'invite' && !$('#dask').hidden && f.id === seen) $('#dask').hidden = true;
  }
  function play(b) {
    const m = M; m.bot = m.mode === 'bot'; m.box = b; m.at = Date.now(); if (m.g === 'quiz') return race12(b); run++; m.st = 'play';
    m.push = o => M === m && m.mode === 'live' && push({ st: 'play', ...o }); m.leave = () => { if (M !== m) return; if (m.mode === 'live') STORE.arena(m.me, { id: m.id, st: 'off', ts: Date.now() }).catch(() => { }); M = null; if (b.isConnected) lobby(b, m.d); };
    m.end = (s, o) => { if (M === m) finish(b, m.d, m.id, s, BET[m.bet] || BET[0], m.mode === 'one' ? W : m.mode === 'live' ? [m.me] : [], { ...o, g: m.g }); }; m.push({ n: 0 }); B.games[m.g](b, m);
  }
  // Thách đấu trà sữa khi mỗi người một máy: mỗi bên 12 câu vừa sức mình
  async function race12(b) {
    const my = ++run, m = M, d = m.d, w = m.me, hp = { vy: 100, an: 100 }; m.st = 'play'; m.box = b; m.at = Date.now(); let dmg = 0, i = 0, t0 = 0, fin = false, ended = false; const ok = () => my === run && b.isConnected && M === m;
    push({ st: 'play', i: 0, dmg: 0 }); b.innerHTML = `${hud('Sẵn sàng', hp)}<div class="az"></div>`; b.scrollIntoView({ block: 'start' }); const az = $('.az', b);
    m.upd = () => { if (!ok() || ended) return; const f = m.f || {}, a = Math.max(0, 100 - (f.dmg || 0)), z = Math.max(0, 100 - dmg); if (a !== hp[w]) { const o = hp[w]; hp[w] = a; pour(b, w, a, o); } if (z !== hp[m.foe]) { const o = hp[m.foe]; hp[m.foe] = z; pour(b, m.foe, z, o); } $('.ht', b).textContent = `${NM[m.foe]}: ${f.fin ? 'xong rồi' : `câu ${Math.min(N, (f.i || 0) + 1)}/${N}`}`; if (fin && f.fin) end(); };
    const end = () => { if (ended) return; ended = true; const h = { ...hp }, bet = BET[m.bet] || BET[0]; setTimeout(() => ok() && finish(b, d, m.id, h, bet, m.bot ? [] : [w]), 900); };
    for (const n of [3, 2, 1]) { if (!ok()) return; az.innerHTML = `<p class="cd" aria-live="assertive">${n}</p>`; SND.play('pop'); await new Promise(r => setTimeout(r, 800)); } if (!ok()) return; SND.play('bell');
    const K = ['v', 'v', 'g', 't', 'v', 'o', 'g', 'w', 't', 'v', 'o', 'g'], qs = K.map((k, n) => k === 'v' ? vocab(w, d, n) : k === 'g' ? gram(w, d) : k === 't' ? talk(d) : k === 'o' ? order(w, d) : write(w, d)); t0 = Date.now();
    if (m.bot) (async () => { const f = { i: 0, dmg: 0 }; while (ok() && f.i < N) { await new Promise(r => setTimeout(r, 6500 + Math.random() * 5000)); f.i++; if (Math.random() < .72) f.dmg += 6; if (f.i === N) f.fin = 1; m.f = { ...f }; m.upd(); } })();
    runQuiz(az, qs, { title: 'Càng nhanh càng đau', cta: 'Xong', onDraw: () => t0 = Date.now(), onAns: (q, good) => { const t = (Date.now() - t0) / 1000; i++; if (good) dmg += 5 + (t < 6 ? 3 : t < 12 ? 2 : t < 20 ? 1 : 0); push({ st: 'play', i, dmg, ...(i === N ? { fin: 1 } : {}) }); m.upd(); }, done: () => {
      if (!ok()) return; fin = true; push({ st: 'play', i: N, dmg, fin: 1 }); az.innerHTML = `<div class="ri"><h2>Cậu xong rồi!</h2><p>Đang đợi ${NM[m.foe]} làm nốt.</p><button class="btn" hidden>Chốt kết quả luôn</button></div>`; const c = $('button', az); c.onclick = end; const iv = setInterval(() => { if (!ok() || ended) return clearInterval(iv); if (Date.now() - m.at > 45000) c.hidden = false; }, 1000); m.upd();
    } }); m.upd();
  }
  document.body.append(H('<div id="dask" role="alertdialog" aria-label="Lời thách đấu" hidden></div>'));
  return { lobby, on, tally };
};
