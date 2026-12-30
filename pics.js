// Tranh nhỏ tự vẽ: đồ vật cho câu nghe chọn tranh, và hình trên thẻ luyện tập.
const PICS = (() => {
  const P = 'var(--pri)', S = 'var(--sup)', B = 'var(--bulb)', I = 'var(--ink)', C = 'var(--card)', U = 'var(--roofb)', G = 'var(--leaf)', W = 'var(--water)', st = (c = I, w = 3) => `stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  const T = {
    奶茶: `<path d="M36 6l6 2-5 14h-6z" fill="${P}"/><path d="M16 22h32l-4 34q0 4-5 4H25q-5 0-5-4z" fill="${S}"/><path d="M13 18h38v7H13z" fill="${I}"/><g fill="${I}"><circle cx="26" cy="53" r="3.500"/><circle cx="34" cy="53" r="3.500"/><circle cx="30" cy="45" r="3.500"/><circle cx="38" cy="45" r="3.500"/></g>`,
    书: `<path d="M32 16q-10-7-24-5v38q14-2 24 5 10-7 24-5V11q-14-2-24 5z" fill="${U}"/><path d="M32 18q-8-5-19-4v31q11 0 19 4 8-4 19-4V14q-11-1-19 4z" fill="${C}"/><path d="M32 18v31M18 22l9 2M18 30l9 2M46 22l-9 2M46 30l-9 2" fill="none" ${st(I, 2)}/>`,
    手机: `<rect x="19" y="5" width="26" height="54" rx="6" fill="${I}"/><rect x="22" y="11" width="20" height="38" rx="2" fill="${W}"/><circle cx="32" cy="54" r="2" fill="${C}"/>`,
    猫: `<path d="M14 10l10 9h16l10-9 1 24q0 20-19 20T13 34z" fill="${S}"/><circle cx="25" cy="33" r="3" fill="${I}"/><circle cx="39" cy="33" r="3" fill="${I}"/><path d="M30 39h4l-2 3zM32 42q-4 5-7 1M32 42q4 5 7 1M8 36l10 1M8 43l10-2M56 36l-10 1M56 43l-10-2" fill="none" ${st(I, 2)}/>`,
    狗: `<path d="M18 14h28q5 10 3 26-3 14-17 14T15 40q-2-16 3-26z" fill="${C}" ${st(S, 2)}/><path d="M18 13Q6 14 7 32q1 9 8 6 1-16 6-24zM46 13q12 1 11 19-1 9-8 6-1-16-6-24z" fill="${S}"/><circle cx="25" cy="29" r="3" fill="${I}"/><circle cx="39" cy="29" r="3" fill="${I}"/><ellipse cx="32" cy="38" rx="5" ry="4" fill="${I}"/><path d="M28 45q4 9 8 0z" fill="${P}"/>`,
    苹果: `<path d="M32 20q-8-7-17 0-9 12 1 29 6 9 16 5 10 4 16-5 10-17 1-29-9-7-17 0z" fill="${P}"/><path d="M32 20q0-8 5-13" fill="none" ${st()}/><path d="M36 14q4-9 14-8-1 10-14 8z" fill="${G}"/>`,
    水: `<path d="M16 10h32l-4 46q0 3-4 3H24q-4 0-4-3z" fill="${C}" ${st(I, 3)}/><path d="M19 28q6-5 13 0t13 0l-2 27H21z" fill="${W}"/>`,
    飞机: `<path d="M58 30q0-5-7-5H38L24 7h-6l7 18H14l-6-7H4l4 13-4 13h4l6-7h11l-7 18h6l14-18h13q7 0 7-7z" fill="${U}"/><circle cx="48" cy="31" r="2" fill="${C}"/><circle cx="41" cy="31" r="2" fill="${C}"/>`,
    衣服: `<path d="M22 8l-16 10 6 13 7-3v28h26V28l7 3 6-13L42 8q-10 9-20 0z" fill="${B}"/><path d="M22 8q10 9 20 0M19 28V20M45 28v-8" fill="none" ${st(I, 2)}/>`,
    裙子: `<path d="M22 10h20l12 42q-22 9-44 0z" fill="${P}"/><path d="M22 10h20v7H22z" fill="${I}"/><path d="M27 20l-6 32M37 20l6 32M32 20v35" ${st(I, 1.5)}/>`,
    帽子: `<path d="M16 38q0-24 16-24t16 24z" fill="${S}"/><path d="M4 42q28-12 56 0-2 9-28 9T4 42z" fill="${S}"/><path d="M16 38q16-6 32 0v-7q-16-6-32 0z" fill="${P}"/>`,
    花: `<path d="M32 34v26M32 50q-10 0-12-8 11-1 12 8zM32 54q10 0 12-8-11-1-12 8z" fill="${G}" ${st('var(--leaf)', 3)}/><g fill="${P}"><circle cx="32" cy="11" r="8"/><circle cx="22" cy="19" r="8"/><circle cx="42" cy="19" r="8"/><circle cx="26" cy="30" r="8"/><circle cx="38" cy="30" r="8"/></g><circle cx="32" cy="22" r="6" fill="${B}"/>`,
    米饭: `<path d="M10 32q2-18 22-18t22 18z" fill="${C}" ${st('var(--line)', 2)}/><path d="M6 32h52q-2 22-19 24H25Q8 54 6 32z" fill="${P}"/><path d="M22 24l3 1M31 20l3 1M39 25l3-1" ${st('var(--sup)', 2)}/>`,
    面条: `<path d="M14 6l22 26M22 4l18 28" ${st(S, 3)}/><path d="M14 32q5-10 10 0 5-10 10 0 5-10 10 0 4-8 8 0" fill="none" ${st(B, 4)}/><path d="M6 32h52q-2 22-19 24H25Q8 54 6 32z" fill="${U}"/>`,
    鱼: `<path d="M6 32q14-19 34-10l16-10q-5 20 0 40L40 42Q20 51 6 32z" fill="${W}"/><circle cx="18" cy="30" r="3" fill="${I}"/><path d="M28 24q6 8 0 16" fill="none" ${st(I, 2)}/>`,
    电脑: `<rect x="10" y="10" width="44" height="32" rx="4" fill="${I}"/><rect x="14" y="14" width="36" height="24" fill="${W}"/><path d="M4 46h56l-4 8H8z" fill="${S}"/>`,
    伞: `<path d="M32 8Q8 10 5 34q7-6 14 0 6-6 13 0 7-6 13 0 7-6 14 0Q56 10 32 8z" fill="${P}"/><path d="M32 8v44q0 6 6 6t6-6M32 8V4" fill="none" ${st()}/>`,
    出租车: `<path d="M8 40l4-3 6-13q2-4 6-4h16q4 0 6 4l6 13 4 3v10H8z" fill="${B}"/><path d="M21 25h9v11H16zM34 25h9l5 11H34z" fill="${W}"/><path d="M26 13h12v7H26z" fill="${I}"/><circle cx="19" cy="50" r="6" fill="${I}"/><circle cx="45" cy="50" r="6" fill="${I}"/>`,
    椅子: `<path d="M18 6h28v26H18z" fill="${S}"/><path d="M14 32h36v7H14zM16 39h5v20h-5zM43 39h5v20h-5z" fill="${I}"/>`,
    床: `<path d="M6 14v42M58 34v22" ${st(I, 5)}/><path d="M8 34h50v13H8z" fill="${P}"/><path d="M10 25h15q4 0 4 9H10z" fill="${C}" ${st('var(--sup)', 2)}/>`,
    鞋: `<path d="M8 18q8 8 16 0 6 16 28 20 6 2 6 10H6q-2-16 2-30z" fill="${P}"/><path d="M6 48h52v6H6z" fill="${I}"/><path d="M27 29l7-5M33 33l6-5" ${st(C, 3)}/>`,
    蛋糕: `<path d="M8 32h48v24H8z" fill="${B}"/><path d="M8 32q0-9 9-9h30q9 0 9 9 0 9-6 8t-6-4q-1 9-7 8t-6-8q-1 6-6 6t-6-6q-1 5-6 4t-5-8z" fill="${P}"/><path d="M32 22V12" ${st(U, 4)}/><path d="M32 3q5 6 0 9-5-3 0-9z" fill="${B}"/>`,
    口红: `<path d="M24 26V14q0-3 8-9 8 4 8 9v12z" fill="${P}"/><path d="M22 26h20v9H22z" fill="${B}"/><path d="M18 35h28v24H18z" fill="${I}"/>`,
    火车: `<path d="M16 6h32q6 0 6 8v28q0 8-8 8H18q-8 0-8-8V14q0-8 6-8z" fill="${P}"/><path d="M16 14h32v14H16z" fill="${W}"/><circle cx="20" cy="39" r="4" fill="${B}"/><circle cx="44" cy="39" r="4" fill="${B}"/><path d="M20 50l-7 9M44 50l7 9M16 56h32" ${st()}/>`
  };
  const pic = k => `<svg viewBox="0 0 64 64" class="pic1" role="img" aria-label="Tranh">${T[k]}</svg>`;
  // Hình trên thẻ luyện tập
  const key = (x, y, r, t, f = C) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-19" y="-19" width="38" height="42" rx="9" fill="${I}"/><rect x="-19" y="-22" width="38" height="40" rx="9" fill="${f}" ${st(I, 2.5)}/><text y="7" text-anchor="middle" font-size="24" font-weight="700" fill="${f === C ? I : '#4a1a29'}" font-family="Noto Sans SC,PingFang SC,sans-serif">${t}</text></g>`;
  const A = {
    words: key(44, 60, -10, '茶') + key(88, 44, 9, '买', B), speak: `<path d="M30 24h60q14 0 14 14v14q0 14-14 14H62L44 82V66H30q-14 0-14-14V38q0-14 14-14z" fill="${C}" ${st(I, 2.5)}/><path d="M36 45v0M48 38v14M60 32v26M72 38v14M84 45v0" ${st(P, 6)}/>`, read: `<g transform="translate(18 10) scale(1.35)">${T.书}</g>`, gram: key(32, 58, -8, '我') + key(66, 46, 3, '在') + key(98, 60, 10, '学', B),
    pen: `<rect x="22" y="14" width="62" height="62" rx="10" fill="${C}" ${st(I, 2.5)}/><path d="M53 14v62M22 45h62" stroke="var(--line)" stroke-width="2"/><path d="M53 25v38q-1 6-9 1" fill="none" ${st(P, 6)}/><path d="M38 40l-6 12M68 40l7 11" ${st(I, 5)}/><path d="M110 8l-20 34-9 14 1-17L101 4z" fill="${B}" ${st(I, 2.5)}/>`, listen: `<path d="M26 56V44q0-30 34-30t34 30v12" fill="none" ${st(I, 7)}/><rect x="16" y="46" width="20" height="32" rx="9" fill="${P}" ${st(I, 2.5)}/><rect x="84" y="46" width="20" height="32" rx="9" fill="${P}" ${st(I, 2.5)}/><path d="M50 58v8M60 52v20M70 58v8" ${st(I, 5)}/>`,
    slip: `<rect x="18" y="10" width="62" height="72" rx="9" fill="${C}" ${st(I, 2.5)}/><path d="M30 30h38M30 46h24M30 62h30" ${st('var(--line)', 5)}/><path d="M30 46h24" ${st(P, 5)}/><rect x="80" y="26" width="22" height="36" rx="11" fill="${P}" ${st(I, 2.5)}/><path d="M73 48q0 22 18 22t18-22M91 70v12" fill="none" ${st(I, 4)}/>`,
    review: `<path d="M94 46a34 34 0 1 1-10-24" fill="none" ${st(I, 7)}/><path d="M88 6v20H68z" fill="${I}"/><path d="M46 46l10 11 20-22" fill="none" ${st(P, 8)}/>`, chat: `<path d="M16 18h52q10 0 10 10v14q0 10-10 10H36L22 64V52h-6Q8 52 8 42V28q0-10 8-10z" fill="${C}" ${st(I, 2.5)}/><path d="M56 40h46q10 0 10 10v12q0 10-10 10v12L88 72H56q-10 0-10-10V50q0-10 10-10z" fill="${B}" ${st(I, 2.5)}/><path d="M62 56v0M79 56v0M96 56v0" ${st('#4a1a29', 7)}/>`
  };
  return { T, pic, has: Object.keys(T), art: k => `<svg viewBox="0 0 120 92" aria-hidden="true">${A[k]}</svg>` };
})();
