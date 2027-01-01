// Luyện viết: tên từng nét, nét nào trước nét nào sau, lưu ý nét móc, chữa lỗi khi viết.
const PEN = (() => {
  let CH = {};
  // mã: [chữ, pinyin, tên Việt, cách kéo, lưu ý]
  const ST = {
    j: ['横', 'héng', 'Ngang', 'Kéo từ trái sang phải, hơi dốc lên.', 'Nhấn nhẹ lúc bắt đầu và lúc dừng, giữa nét đi đều.'],
    f: ['竖', 'shù', 'Sổ', 'Kéo thẳng từ trên xuống.', 'Giữ thật thẳng, vì nét sổ là xương sống của chữ.'],
    s: ['撇', 'piě', 'Phẩy', 'Từ trên kéo xéo xuống bên trái.', 'Cuối nét nhấc bút dần cho nhọn, đừng dừng cụt.'],
    l: ['捺', 'nà', 'Mác', 'Từ trên kéo xéo xuống bên phải.', 'Gần cuối ấn đậm rồi kéo ngang ra cho nhọn, như bàn chân.'],
    k: ['点', 'diǎn', 'Chấm', 'Chạm bút, nhấn xuống một chút rồi dừng.', 'Chấm có hướng, không phải một dấu tròn. Nhìn mẫu xem nó nghiêng trái hay phải.'],
    i: ['提', 'tí', 'Hất', 'Từ dưới trái hất nhanh lên bên phải.', 'Nhấn ở đầu, nhọn ở cuối. Ngược chiều với nét phẩy.'],
    c: ['横折', 'héngzhé', 'Ngang gập', 'Ngang sang phải rồi gập thẳng xuống.', 'Tới góc dừng một nhịp rồi mới xuống. Một nét liền, không nhấc bút.'],
    b: ['竖折', 'shùzhé', 'Sổ gập', 'Sổ xuống rồi gập ngang sang phải.', 'Một nét liền, góc vuông rõ ràng.'],
    B: ['竖弯', 'shùwān', 'Sổ cong', 'Sổ xuống rồi lượn cong sang phải.', 'Góc dưới tròn, cuối nét không có móc.'],
    g: ['竖钩', 'shùgōu', 'Sổ móc', 'Kéo thẳng xuống, tới đáy dừng lại rồi hất lên bên trái.', 'Móc ngắn và nhọn. Phải dừng một nhịp trước khi hất, đừng lượn tròn thành chữ J.'],
    t: ['弯钩', 'wāngōu', 'Cong móc', 'Kéo xuống hơi cong sang phải rồi hất lên bên trái.', 'Đầu nét và cuối nét nằm gần như thẳng hàng, bụng cong nhẹ.'],
    y: ['斜钩', 'xiégōu', 'Mác móc', 'Kéo dài xéo xuống bên phải, cuối nét hất thẳng lên.', 'Nét này dài và hơi cong, đừng để ngắn. Móc hướng lên trời, không hất sang trái.'],
    Y: ['卧钩', 'wògōu', 'Móc nằm', 'Lượn như cái võng sang phải, cuối nét hất lên vào trong.', 'Móc hướng về giữa chữ, gặp nhiều nhất trong 心.'],
    r: ['横折钩', 'héngzhégōu', 'Ngang gập móc', 'Ngang sang phải, gập xuống, cuối nét hất lên bên trái.', 'Góc trên dừng một nhịp, đáy dừng một nhịp, rồi mới hất móc vào trong.'],
    E: ['横钩', 'hénggōu', 'Ngang móc', 'Ngang sang phải, cuối nét móc ngắn xuống bên trái.', 'Móc rất ngắn. Kéo dài quá sẽ thành ngang phẩy.'],
    e: ['横撇', 'héngpiě', 'Ngang phẩy', 'Ngang ngắn sang phải rồi phẩy xuống bên trái.', 'Phần phẩy dài hơn phần ngang.'],
    u: ['竖弯钩', 'shùwāngōu', 'Sổ cong móc', 'Sổ xuống, lượn cong sang phải, cuối nét hất thẳng lên.', 'Góc dưới lượn tròn, móc hất thẳng đứng lên trên.'],
    o: ['横折弯钩', 'héngzhéwāngōu', 'Ngang gập cong móc', 'Ngang, gập xuống, lượn cong sang phải rồi hất lên.', 'Viết liền một nét, móc hất thẳng lên.'],
    O: ['横斜钩', 'héngxiégōu', 'Ngang mác móc', 'Ngang sang phải, kéo xéo dài xuống phải rồi hất lên.', 'Bụng cong vào trong, móc hất thẳng lên.'],
    z: ['竖折折钩', 'shùzhézhégōu', 'Sổ gập gập móc', 'Sổ ngắn, gập ngang phải, gập xuống, cuối nét hất lên trái.', 'Hai góc gập đều dừng một nhịp, móc hất vào trong.'],
    h: ['竖提', 'shùtí', 'Sổ hất', 'Sổ xuống rồi hất nhanh lên bên phải.', 'Hất sang phải, ngược hướng với sổ móc.'],
    n: ['撇折', 'piězhé', 'Phẩy gập', 'Phẩy xuống trái rồi gập sang phải.', 'Góc nhọn, viết liền một nét.'],
    m: ['撇点', 'piědiǎn', 'Phẩy chấm', 'Phẩy xuống trái rồi kéo xéo xuống phải.', 'Nét đầu của 女. Viết liền một nét.'],
    a: ['横折折撇', 'héngzhézhépiě', 'Ngang gập gập phẩy', 'Ngang, gập xuống, gập lại rồi phẩy ra.', 'Hay gặp ở 辶, viết liền như số 3 mềm.'],
    w: ['横撇弯钩', 'héngpiěwāngōu', 'Ngang phẩy cong móc', 'Ngang ngắn, phẩy vào, lượn cong ra rồi hất lên trái.', 'Cái tai của 阝, viết liền một nét như chữ B thiếu lưng.'],
    W: ['横折折折钩', 'héngzhézhézhégōu', 'Ngang gập ba lần móc', 'Ngang, gập xuống, ngang, gập xuống rồi hất móc.', 'Gặp trong 奶, 仍. Viết liền một nét, cuối cùng mới hất.'],
    p: ['横折提', 'héngzhétí', 'Ngang gập hất', 'Ngang, gập thẳng xuống rồi hất lên bên phải.', 'Nét thứ hai của 讠.'],
    v: ['横折弯', 'héngzhéwān', 'Ngang gập cong', 'Ngang, gập xuống rồi lượn sang phải.', 'Cuối nét không có móc.'],
    V: ['横折折', 'héngzhézhé', 'Ngang gập hai lần', 'Ngang, gập xuống, gập ngang.', 'Gặp trong 凹.'],
    x: ['竖折撇', 'shùzhépiě', 'Sổ gập phẩy', 'Sổ xéo xuống, gập ngang rồi phẩy vào.', 'Gặp trong 专, 传.'],
    q: ['横折折折', 'héngzhézhézhé', 'Ngang gập ba lần', 'Ngang rồi gập liên tiếp ba lần.', 'Gặp trong 凸.']
  };
  const HOOK = 'gtyYruoOzwWE';
  // Sáu luật thứ tự nét
  const RULE = [
    ['Ngang trước, sổ sau', 'Khi nét ngang và nét sổ cắt nhau, viết ngang trước.', '十木土'],
    ['Phẩy trước, mác sau', 'Hai nét xéo gặp nhau thì phẩy bên trái trước, mác bên phải sau.', '人八大'],
    ['Trên trước, dưới sau', 'Chữ nhiều tầng thì viết từ tầng trên xuống.', '三早是'],
    ['Trái trước, phải sau', 'Chữ ghép hai bên thì viết xong bên trái rồi mới qua bên phải.', '你好说'],
    ['Khung trước, ruột sau, đóng đáy cuối cùng', 'Chữ có khung kín: viết khung, viết ruột, rồi mới viết nét ngang đáy. Giống vào nhà rồi mới đóng cửa.', '国四日'],
    ['Giữa trước, hai bên sau. Bao dưới viết sau cùng', 'Chữ cân hai bên thì nét giữa trước. Chữ có 辶 ôm phía dưới thì viết ruột trước, 辶 sau cùng.', '小水这']
  ];
  // bộ: [tên, nghĩa, lưu ý]
  const RAD = {
    亻: ['nhân đứng', 'người', 'Phẩy trước, sổ sau. Nét sổ bắt đầu từ giữa nét phẩy.'], 女: ['nữ', 'phụ nữ', 'Nét phẩy chấm viết đầu tiên, nét ngang viết cuối cùng. Đứng bên trái thì viết hẹp, nét ngang không thò sang phải.'],
    口: ['khẩu', 'miệng, nói, ăn', 'Ba nét: sổ, ngang gập, ngang đóng đáy. Không vẽ một vòng.'], 讠: ['ngôn', 'lời nói', 'Hai nét: chấm, rồi ngang gập hất viết liền.'], 扌: ['thủ', 'tay, hành động', 'Ngang, sổ móc, hất. Móc hất sang trái, nét thứ ba hất lên phải.'],
    心: ['tâm', 'tim, cảm xúc', 'Chấm trái, móc nằm, chấm giữa, chấm phải. Đứng bên trái thì thành 忄.'], 忄: ['tâm đứng', 'tim, cảm xúc', 'Hai chấm hai bên trước, nét sổ giữa viết sau cùng.'], 日: ['nhật', 'mặt trời, ngày', 'Cao và hẹp. Nét ngang giữa trước, nét ngang đáy cuối cùng.'],
    月: ['nguyệt, nhục', 'trăng, hoặc bộ phận cơ thể', 'Phẩy, ngang gập móc, rồi hai nét ngang bên trong. Đáy để hở.'], 木: ['mộc', 'cây, gỗ', 'Ngang, sổ, phẩy, mác. Đứng bên trái thì nét mác rút ngắn thành chấm.'], 氵: ['thuỷ', 'nước', 'Chấm, chấm, hất. Nét thứ ba hất từ dưới lên, không phải chấm.'],
    火: ['hoả', 'lửa, nấu', 'Hai nét hai bên trước, rồi phẩy và mác. Ở đáy chữ thì thành 灬.'], 灬: ['hoả đáy', 'lửa, nấu', 'Bốn chấm từ trái sang phải. Chấm đầu nghiêng trái, ba chấm sau nghiêng phải.'], 艹: ['thảo', 'cỏ, cây', 'Một nét ngang dài, rồi hai nét sổ ngắn.'],
    辶: ['sước', 'đi, di chuyển', 'Luôn viết sau cùng. Nét mác cuối kéo dài để đỡ cả chữ.'], 彳: ['xích', 'bước đi, đường', 'Hai nét phẩy trước, sổ sau. Nhiều hơn 亻 đúng một nét phẩy.'], 足: ['túc', 'chân', 'Viết 口 trước. Đứng bên trái thì nét cuối là nét hất.'],
    车: ['xa', 'xe', 'Đứng một mình: nét sổ viết cuối. Đứng bên trái: sổ trước, nét cuối là nét hất.'], 门: ['môn', 'cửa', 'Chấm, sổ, ngang gập móc. Viết khung trước, ruột sau.'], 阝: ['phụ, ấp', 'bên trái là đồi núi, bên phải là làng, thành', 'Cái tai viết liền một nét trước, nét sổ sau.'],
    饣: ['thực', 'ăn uống', 'Phẩy, ngang móc, sổ hất. Nét cuối hất sang phải.'], 米: ['mễ', 'gạo, hạt', 'Hai nét chấm phẩy trên trước, rồi viết như 木.'], 禾: ['hoà', 'lúa, mùa màng', 'Nét phẩy trên đỉnh viết đầu tiên, phần dưới như 木.'],
    皿: ['mãnh', 'chén đĩa', 'Khung trước, hai sổ giữa, nét ngang đáy dài nhất viết cuối cùng.'], 刂: ['đao đứng', 'dao, cắt', 'Sổ ngắn trước, sổ móc dài sau. Móc hất sang trái.'], 刀: ['đao', 'dao, cắt', 'Ngang gập móc trước, phẩy sau.'], 犭: ['khuyển', 'thú vật', 'Phẩy, cong móc, phẩy. Nét cong móc hơi ưỡn bụng.'],
    宀: ['miên', 'mái nhà', 'Chấm giữa, chấm trái, ngang móc. Móc cuối rất ngắn.'], 纟: ['mịch', 'tơ, sợi', 'Hai nét phẩy gập, rồi một nét hất.'], 衤: ['y', 'quần áo', 'Có hai chấm bên phải. Ít hơn một chấm là 礻, bộ thần linh.'], 礻: ['thị', 'thần linh, chúc phúc', 'Chỉ một chấm bên phải. Thêm một chấm là 衤, bộ quần áo.'],
    目: ['mục', 'mắt', 'Giống 日 nhưng có hai nét ngang bên trong. Đóng đáy cuối cùng.'], 攵: ['phộc', 'hành động, đánh nhẹ', 'Phẩy, ngang, phẩy, mác. Khác 夂 ở chỗ có nét ngang riêng.'], 力: ['lực', 'sức lực', 'Ngang gập móc trước, phẩy sau. Đừng quên móc.'],
    土: ['thổ', 'đất', 'Nét ngang dưới dài hơn nét trên. Đứng bên trái thì nét dưới thành nét hất.'], 王: ['ngọc', 'ngọc, đồ quý', 'Hai ngang, sổ, rồi nét cuối. Đứng bên trái thì nét cuối là nét hất.'], 石: ['thạch', 'đá', 'Ngang, phẩy, rồi 口. Nét phẩy không thò lên trên nét ngang.'],
    钅: ['kim', 'kim loại, tiền', 'Phẩy, ba nét ngang, rồi sổ hất. Nét cuối hất sang phải.'], 竹: ['trúc', 'tre, bút, sách', 'Trên đầu chữ viết hẹp: phẩy, ngang, chấm, làm hai lần.'], 广: ['nghiễm', 'mái hiên, nhà rộng', 'Chấm, ngang, phẩy. Viết phần bao trước, ruột sau.'],
    走: ['tẩu', 'chạy, đi', 'Viết trọn 走 trước, kéo dài nét mác, rồi viết phần trên phải.']
  };
  // Chữ hay viết sai thứ tự
  const TRICK = {
    小: 'Sổ móc giữa trước, rồi nét trái, nét phải.', 水: 'Sổ móc giữa trước, rồi ngang phẩy bên trái, sau cùng là phẩy và mác bên phải.', 火: 'Hai nét nhỏ hai bên trước, phẩy và mác sau.', 山: 'Nét sổ giữa cao nhất viết trước, rồi sổ gập, rồi sổ phải.', 出: 'Nét sổ dài ở giữa xuyên từ trên xuống dưới, không phải hai chữ 山 chồng lên nhau.',
    女: 'Nét ngang viết cuối cùng.', 万: 'Ngang, ngang gập móc, nét phẩy viết cuối.', 方: 'Chấm, ngang, ngang gập móc, nét phẩy viết cuối.', 九: 'Phẩy trước. Ngược với 力 và 刀.', 七: 'Ngang trước, sổ cong móc sau.', 必: 'Đừng viết 心 rồi gạch chéo. Viết chấm trái, móc nằm, chấm trên, phẩy, chấm phải.',
    我: 'Nét thứ tư là nét hất, nét mác móc dài viết thứ năm, dấu chấm trên phải viết cuối.', 成: 'Nét mác móc viết sau ngang gập móc, dấu chấm trên phải viết cuối.', 车: 'Nét sổ dọc viết cuối cùng.', 马: 'Ba nét. Nét ngang dài viết cuối, không đóng kín đáy.', 长: 'Bốn nét. Nét thứ ba là sổ hất, viết liền.', 上: 'Ngoại lệ: nét sổ viết trước, rồi ngang ngắn, ngang đáy.',
    里: 'Khung trước, rồi nét sổ xuyên giữa, hai nét ngang dưới viết cuối.', 北: 'Bên trái: sổ, ngang, hất. Bên phải: phẩy, sổ cong móc.', 母: 'Hai chấm không viết liền nhau: chấm trên, ngang, rồi chấm dưới.', 年: 'Nét sổ dài giữa viết cuối cùng.', 来: 'Hai nét nhỏ phía trên viết trước nét ngang dài.', 有: 'Nét ngang trước, phẩy sau.', 右: 'Nét ngang trước, phẩy sau.', 左: 'Nét ngang trước, phẩy sau.', 在: 'Ngang, phẩy, sổ, rồi mới viết 土.',
    门: 'Dấu chấm viết đầu tiên.', 中: 'Nét sổ xuyên giữa viết cuối cùng.', 书: 'Nét sổ xuyên giữa viết thứ ba, chấm viết cuối.', 飞: 'Nét ngang mác móc viết đầu tiên, rồi phẩy, chấm.', 为: 'Chấm trên trước, rồi phẩy, ngang gập móc, chấm trong viết cuối.', 四: 'Hai nét bên trong viết trước, nét ngang đáy đóng cuối.', 非: 'Viết xong nửa trái rồi mới qua nửa phải.', 也: 'Ngang gập móc trước, sổ giữa, sổ cong móc viết cuối.', 再: 'Nét ngang dài phía dưới viết cuối cùng.', 东: 'Nét thứ hai là phẩy gập, viết liền. Sau đó mới tới sổ móc.', 了: 'Hai nét: nét trên, rồi nét móc. Không viết liền thành một.', 子: 'Nét ngang dài viết cuối cùng.', 五: 'Nét ngang đáy viết cuối cùng.', 半: 'Nét sổ giữa viết cuối cùng.'
  };
  const OUT = { 广: 1, 厂: 1, 尸: 1, 疒: 1, 户: 1, 气: 1, 勹: 1, 冂: 1, 虍: 1 };
  const codes = c => [...(CH[c]?.[0] || '')], name = k => ST[k] ? `${ST[k][2]}` : 'Nét';
  // Lời giải thích thứ tự nét cho một chữ
  function why(c) {
    const x = CH[c]; if (!x) return []; const [o, s, r] = x, a = [];
    if (TRICK[c]) a.push(TRICK[c]);
    else if (s === 'e' && r === '囗') a.push('Khung trước, ruột sau, nét ngang đáy đóng cuối cùng.');
    else if (r === '辶' || r === '廴') a.push(`Viết phần bên trong trước, ${r} viết sau cùng.`);
    else if (r === '走') a.push('Viết trọn 走 trước, phần trên phải viết sau.');
    else if (s === 'd' && r === '门') a.push('Khung 门 trước, ruột sau. Đáy để hở.');
    else if (s === 'd' && r === '匚') a.push('Nét ngang trên trước, rồi ruột, nét sổ gập viết cuối để đóng khung.');
    else if (s === 'd' && OUT[r]) a.push(`Phần bao ngoài ${r} viết trước, phần trong viết sau.`);
    else if (s === 'a') a.push('Viết xong bên trái rồi mới qua bên phải.');
    else if (s === 'h') a.push('Trái, giữa, phải theo thứ tự.');
    else if (s === 'b') a.push('Phần trên viết trước, phần dưới viết sau.');
    else if (s === 'g') a.push('Viết lần lượt từ tầng trên xuống tầng dưới.');
    else if (s === 'f') a.push('Phần trên trước, rồi dưới trái, dưới phải.');
    else if (s === 'c') { if (/^j[fg]/.test(o)) a.push('Ngang và sổ cắt nhau: ngang trước, sổ sau.'); if (/sl$/.test(o)) a.push('Phẩy trước, mác sau.'); }
    if (RAD[r] && r !== c) a.push(`Bộ ${r} (${RAD[r][0]}: ${RAD[r][1]}). ${RAD[r][2]}`);
    const h = [...new Set([...o].filter(k => HOOK.includes(k)))].slice(0, 2); if (h.length) a.push(`Nét có móc trong chữ này: ${h.map(k => `${name(k).toLowerCase()} (nét ${[...o].map((z, i) => z === k ? i + 1 : 0).filter(Boolean).join(', ')})`).join('; ')}.`);
    return a;
  }
  // Vẽ chữ tới nét thứ k, nét đang học tô màu, có chấm bắt đầu và mũi tên
  function svg(d, k, o = {}) {
    const m = d.medians[k], P = m?.map(p => p.join(' ')).join('L'), len = m ? m.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - m[i][0], p[1] - m[i][1]), 0) : 0; let ar = '';
    if (m && !o.plain) { const z = m.at(-1), y = m.at(-2), a = Math.atan2(z[1] - y[1], z[0] - y[0]) * 180 / Math.PI; ar = `<path d="M${P}" class="ln" style="--L:${Math.round(len)}"/><path d="M-6 34L52 0L-6 -34Z" class="hd" transform="translate(${z[0]} ${z[1]}) rotate(${a.toFixed(0)})"/><circle cx="${m[0][0]}" cy="${m[0][1]}" r="36" class="dt"/><text x="${m[0][0]}" y="${-m[0][1] + 17}" transform="scale(1,-1)" class="nb">${k + 1}</text>`; }
    return `<svg viewBox="0 0 1024 1024" class="ks" ${o.size ? `width="${o.size}" height="${o.size}"` : ''} aria-hidden="true"><g transform="scale(1,-1) translate(0,-900)">${d.strokes.map((s, i) => `<path d="${s}" class="${i === k ? 'now' : i < k || k < 0 ? 'was' : 'next'}"/>`).join('')}${ar}</g></svg>`;
  }
  // Máy nhìn nét vừa viết rồi nói sai chỗ nào
  function diagnose(c, d, n, pts, back) {
    const K = codes(c), k = K[n], s = ST[k], nm = s ? s[2].toLowerCase() : 'nét này'; if (back) return `Đúng nét nhưng ngược chiều. ${s ? s[3] : ''}`;
    if (pts?.length > 1) { const a = pts[0], z = pts.at(-1), D = m => Math.hypot(a.x - m[0][0], a.y - m[0][1]) + Math.hypot(z.x - m.at(-1)[0], z.y - m.at(-1)[1]); let best = n; d.medians.forEach((m, i) => { if (i > n && D(m) < D(d.medians[best]) * .5 && D(m) < 260) best = i; }); if (best !== n) return `Đó là nét ${best + 1}, chưa tới lượt. Viết nét ${n + 1} trước: ${nm}. ${s ? s[3] : ''}`; }
    return `Nét ${n + 1} là ${nm}. ${s ? s[3] : ''}`;
  }
  // Nét móc viết xong mà không hất thì nhắc
  function noHook(k, pts) {
    if (!HOOK.includes(k) || !pts || pts.length < 4) return false; const z = pts.at(-1), ys = pts.map(p => p.y);
    if (k === 'E') return pts[0].y - z.y < 18 && Math.max(...ys) - z.y < 24; return z.y - Math.min(...ys) < 24;
  }

  // Khung luyện một từ: xem từng nét, viết theo mẫu, viết không nhìn
  function box(b, w, onDone, o = {}) {
    const cs = [...w[0]].filter(isHan); let c = 0, wr = null;
    const draw = async () => {
      const ch = cs[c]; b.innerHTML = `<div class="pen2">${cs.length > 1 ? `<div class="row mid">${cs.map((x, i) => `<button class="tile ${i === c ? 'sel' : ''}" lang="zh-CN" data-i="${i}">${ruby(x, (Array.isArray(w) && w[1]?.split(' ')[i]) || pyZ(x))}</button>`).join('')}</div>` : ''}<div class="pg"><div><div class="grid9" id="pgr"></div><div class="row mid"><button class="btn round" data-p="-1" aria-label="Nét trước">${ART.ic('prev')}</button><button class="btn" data-play>${ART.ic('go')} Xem cả chữ</button><button class="btn round" data-p="1" aria-label="Nét sau">${ART.ic('next')}</button></div></div><div class="pi"><div class="pn" aria-live="polite"></div><ol class="sl"></ol></div></div><div class="row mid"><button class="btn pri" data-q="0">${ART.ic('pen')} Viết theo mẫu</button><button class="btn" data-q="1">Viết không nhìn</button></div><div class="key wy"></div></div>`;
      $$('[data-i]', b).forEach(x => x.onclick = () => { c = +x.dataset.i; draw(); });
      const g = $('#pgr', b), pn = $('.pn', b), sl = $('.sl', b); let d; try { d = await strokes(ch); } catch { } if (!g.isConnected) return; if (!d) { pn.textContent = 'Chưa tải được nét chữ này, thử lại sau nha.'; return; }
      const K = codes(ch), N = d.strokes.length; let k = 0, run = 0;
      const wy = why(ch); $('.wy', b).innerHTML = `<h3>Thứ tự viết chữ <span lang="zh-CN">${ch}</span></h3><ul>${wy.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; $('.wy', b).hidden = !wy.length;
      sl.innerHTML = d.strokes.map((_, i) => `<li><button data-s="${i}">${i + 1}. ${name(K[i])}</button></li>`).join('');
      const info = i => { const s = ST[K[i]]; pn.innerHTML = `<h3>Nét ${i + 1}/${N}: ${s ? `${s[2]} <span lang="zh-CN">${s[0]}</span> <small>${s[1]}</small>` : ''}</h3>${s ? `<p>${s[3]}</p><p class="${HOOK.includes(K[i]) ? 'hook' : 'mut'}">${HOOK.includes(K[i]) ? 'Lưu ý móc: ' : ''}${s[4]}</p>` : ''}`; $$('.sl button', b).forEach((x, n) => { x.classList.toggle('on', n === i); x.classList.toggle('past', n < i); }); const on = $('.sl .on', b); if (on) sl.scrollLeft = on.offsetLeft - 60; };
      const show = i => { k = Math.max(0, Math.min(N - 1, i)); if (wr) { wr.cancelQuiz(); wr = null; } g.innerHTML = svg(d, k); info(k); $('[data-p="-1"]', b).disabled = !k; $('[data-p="1"]', b).disabled = k === N - 1; };
      $$('[data-p]', b).forEach(x => x.onclick = () => { run++; SND.play('tap'); show(k + +x.dataset.p); }); sl.onclick = e => { const x = e.target.closest('[data-s]'); if (x) { run++; SND.play('tap'); show(+x.dataset.s); } };
      $('[data-play]', b).onclick = async () => { const my = ++run; for (let i = 0; i < N; i++) { if (my !== run || !g.isConnected) return; show(i); await new Promise(r => setTimeout(r, 1000)); } if (my === run && g.isConnected) g.innerHTML = svg(d, -1, { plain: 1 }); };
      $$('[data-q]', b).forEach(x => x.onclick = () => {
        run++; const blind = x.dataset.q === '1'; let hooks = 0, warn = ''; g.innerHTML = ''; wr = writer(g, ch, 260, { showCharacter: false, showOutline: !blind }); const next = i => { if (i < N) { blind ? pn.innerHTML = `<h3>Nét ${i + 1}/${N}</h3><p>${warn || 'Tự nhớ và viết.'}</p>` : (info(i), warn && pn.prepend(H(`<p class="gr">${warn}</p>`))); $$('.sl button', b).forEach((z, n) => { z.classList.toggle('on', n === i && !blind); z.classList.toggle('past', n < i); }); } }; $('.sl', b).hidden = blind; next(0);
        wr.quiz({ showHintAfterMisses: blind ? 3 : 2, onMistake: m => { SND.play('no'); pn.innerHTML = `<h3>Nét ${m.strokeNum + 1}/${N}</h3><p class="gr">${blind && m.mistakesOnStroke < 2 ? 'Chưa đúng, thử nhớ lại xem.' : diagnose(ch, d, m.strokeNum, m.drawnPath?.points, m.isBackwards)}</p>`; },
          onCorrectStroke: m => { SND.play('tap'); warn = ''; if (noHook(K[m.strokeNum], m.drawnPath?.points)) { hooks++; warn = `Nét vừa rồi có móc mà cậu chưa hất. ${ST[K[m.strokeNum]][3]}`; } next(m.strokeNum + 1); },
          onComplete: m => { SND.play(m.totalMistakes < 4 ? 'ok' : 'pop'); party(); $('.sl', b).hidden = false; pn.innerHTML = `<h3>${m.totalMistakes ? `Xong! Sai ${m.totalMistakes} lần.` : 'Hoàn hảo, đúng hết thứ tự!'}</h3><p>${hooks ? `Có ${hooks} nét móc chưa hất rõ, viết lại lần nữa nha.` : blind ? 'Nhớ thật rồi đó.' : 'Giờ thử Viết không nhìn.'}</p>${c + 1 < cs.length ? '<button class="btn pri" data-nx>Chữ tiếp theo</button>' : ''}`; $('[data-nx]', pn)?.addEventListener('click', () => { c++; draw(); }); o.xp?.(m); onDone?.(ch, m); } });
      });
      show(0);
    }; draw();
  }

  // Đố: nét tiếp theo là nét gì
  async function guess(chars, n = 6) {
    const o = []; for (const c of shuf(chars.filter(x => CH[x] && codes(x).length > 2))) { if (o.length >= n) break; const d = await strokes(c).catch(() => null); if (!d) continue; const K = codes(c), i = 1 + Math.random() * (K.length - 1) | 0, a = name(K[i]), alt = [...new Set([...K, 'j', 'f', 's', 'k', 'g', 'l', 'c'].map(name))].filter(x => x !== a); o.push({ k: 'choice', sk: 'viet', html: `<div class="gs">${svg(d, i - 1, { plain: 1, size: 190 })}</div>`, hint: `Đã viết ${i} nét của chữ ${c}. Nét tiếp theo là gì?`, ans: a, opt: shuf([a, ...pick(alt, 3)]), s: [c, DICT.get(c)?.[1] || '', `Nét ${i + 1}: ${a.toLowerCase()}. ${ST[K[i]]?.[3] || ''}`] }); } return o;
  }
  // Bài học về nét, luật hoặc bộ thủ, theo mã trong lộ trình (S:, R:, B:)
  async function lesson(b, code, words, go) {
    const [t, v] = code.split(':'), common = [...new Set(words.flatMap(w => [...w[0]]).filter(c => CH[c]))]; let h = '', list = [], title = '';
    if (t === 'S') {
      title = 'Nét cơ bản'; const cards = []; for (const k of v) { const ex = common.filter(c => codes(c).includes(k)).sort((a, z) => codes(a).length - codes(z).length).slice(0, 3); list.push(...ex); const ds = await Promise.all(ex.map(c => strokes(c).catch(() => null))), s = ST[k]; cards.push(`<article class="sc"><div class="sx">${ds.map((d, i) => d ? `<button data-ch="${ex[i]}" aria-label="Luyện chữ ${ex[i]}">${svg(d, codes(ex[i]).indexOf(k), { size: 92 })}</button>` : '').join('')}</div><h3>${s[2]} <span lang="zh-CN">${s[0]}</span> <small>${s[1]}</small></h3><p>${s[3]}</p><p class="${HOOK.includes(k) ? 'hook' : 'mut'}">${s[4]}</p></article>`); }
      h = `<div class="scs">${cards.join('')}</div>`;
    } else if (t === 'R') {
      const r = RULE[+v]; title = r[0]; list = [...r[2]]; const ds = await Promise.all(list.map(c => strokes(c).catch(() => null))); h = `<p>${r[1]}</p><div class="rx">${ds.map((d, i) => d ? `<div><button data-ch="${list[i]}" aria-label="Luyện chữ ${list[i]}">${svg(d, -1, { plain: 1, size: 88 })}</button><ol>${codes(list[i]).map(k => `<li>${name(k)}</li>`).slice(0, 7).join('')}${codes(list[i]).length > 7 ? '<li>…</li>' : ''}</ol></div>` : '').join('')}</div>`;
    } else {
      const r = RAD[v], al = { 心: ['心', '忄'], 火: ['火', '灬'], 刂: ['刂', '刀'], 广: ['广', '疒'], 衤: ['衤', '礻'], 王: ['王', '玉'] }[v] || [v], ws = words.filter(w => [...w[0]].some(c => al.includes(CH[c]?.[2]))).slice(0, 8); title = `Bộ ${v}, ${r[0]}`; list = [...new Set(ws.flatMap(w => [...w[0]].filter(c => al.includes(CH[c]?.[2]))))].slice(0, 6);
      const ds = await Promise.all(list.map(c => strokes(c).catch(() => null)));
      h = `<div class="rad"><b lang="zh-CN">${v}</b><div><p><b>Nghĩa:</b> ${r[1]}. Thấy bộ này là đoán được chữ có liên quan.</p><p class="hook">${r[2]}</p>${al[1] && RAD[al[1]] ? `<p><b lang="zh-CN">${al[1]}</b> ${RAD[al[1]][0]}: ${RAD[al[1]][2]}</p>` : ''}</div></div><div class="rx">${ds.map((d, i) => { const w = ws.find(w => w[0].includes(list[i])); return d ? `<div><button data-ch="${list[i]}" aria-label="Luyện chữ ${list[i]}">${svg(d, -1, { plain: 1, size: 88 })}</button><p><span lang="zh-CN">${esc(w[0])}</span> ${esc(w[1])}<br>${esc(w[2].split(/[,;(]/)[0])}</p></div>` : ''; }).join('')}</div>`;
    }
    if (!b.isConnected) return; b.innerHTML = `<div class="wl1"><h3>${title}</h3><p class="mut">Bấm vào một chữ để xem từng nét và luyện viết.</p>${h}<div class="row"><button class="btn pri" data-gs>Đố nét tiếp theo</button></div><div class="wlb"></div></div>`; const z = $('.wlb', b);
    $$('[data-ch]', b).forEach(x => x.onclick = () => { const c = x.dataset.ch, w = DICT.get(c) || words.find(w => w[0].includes(c)); SND.play('tap'); z.innerHTML = '<div class="panel"></div>'; box($('.panel', z), [c, w?.[0] === c ? w[1] : '', ''], () => go?.()); z.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
    $('[data-gs]', b).onclick = async () => { const q = await guess([...new Set([...list, ...pick(common.filter(c => codes(c).length < 10), 8)])], 5); runQuiz(z, q, { title: 'Nét tiếp theo', done: (r, n) => { go?.(n); z.innerHTML = `<p class="cue">Đúng ${n}/${r.length} câu. ${n === r.length ? 'Nắm luật rồi đó!' : 'Bấm vào chữ phía trên xem lại từng nét nha.'}</p>`; } }); z.scrollIntoView({ block: 'nearest' }); };
  }
  const label = code => { const [t, v] = code.split(':'); return t === 'S' ? 'Nét: ' + [...v].map(k => ST[k][2].toLowerCase()).slice(0, 3).join(', ') + (v.length > 3 ? '…' : '') : t === 'R' ? (I18N.on ? 'Rule: ' + I18N.tr(RULE[+v][0]).split(/[,.]/)[0].toLowerCase() : 'Luật: ' + RULE[+v][0].split(',')[0].toLowerCase() + ', ' + RULE[+v][0].split(',')[1].trim().split('.')[0]) : `Bộ ${v}, ${I18N.tr(RAD[v][1]).split(',')[0]}`; };
  return { init: d => { CH = d; }, box, guess, lesson, label, why, codes, ST, RULE, RAD, has: c => !!CH[c], name };
})();
