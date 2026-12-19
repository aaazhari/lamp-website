/* Farm Hunt — illustrated farm world (SVG, 2000×1500 world units). Original art. */
(function () {
  const W = 2000, H = 1500;
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const R = rng(11);
  const f = (n) => Math.round(n * 10) / 10;

  const defs = `<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fc3ff"/><stop offset="1" stop-color="#cdf1ff"/></linearGradient>
  <radialGradient id="sunG"><stop offset="0" stop-color="#fffbd0"/><stop offset=".45" stop-color="#ffe066"/><stop offset=".62" stop-color="#ffd23f" stop-opacity=".55"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient>
  <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6e05f"/><stop offset="1" stop-color="#6cbd44"/></linearGradient>
  <linearGradient id="barnG" x1="0" x2="1"><stop offset="0" stop-color="#f25a43"/><stop offset="1" stop-color="#cf3b2b"/></linearGradient>
  <linearGradient id="roofG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a2f25"/><stop offset="1" stop-color="#7c231c"/></linearGradient>
  <linearGradient id="siloG" x1="0" x2="1"><stop offset="0" stop-color="#e9edf2"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#b9c2cc"/></linearGradient>
  <linearGradient id="waterG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fd0f0"/><stop offset="1" stop-color="#2f9fd6"/></linearGradient>
  <linearGradient id="hayG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd966"/><stop offset="1" stop-color="#e9ae2e"/></linearGradient>
  <linearGradient id="pathG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0d29a"/><stop offset="1" stop-color="#e4b876"/></linearGradient>
  <radialGradient id="sh"><stop offset="0" stop-color="#2a5a16" stop-opacity=".38"/><stop offset="1" stop-color="#2a5a16" stop-opacity="0"/></radialGradient>
  <radialGradient id="glowRing"><stop offset=".55" stop-color="#fff3a0" stop-opacity="0"/><stop offset=".8" stop-color="#fff3a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient>
  </defs>`;

  const shadow = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#sh)"/>`;
  const cloud = (x, y, s) => `<g transform="translate(${x},${y}) scale(${s})" class="cloud" opacity=".95"><ellipse cx="0" cy="10" rx="70" ry="26" fill="#fff"/><circle cx="-30" cy="0" r="30" fill="#fff"/><circle cx="12" cy="-12" r="40" fill="#fff"/><circle cx="48" cy="4" r="26" fill="#fff"/><ellipse cx="0" cy="22" rx="66" ry="10" fill="#dff4ff"/></g>`;

  function tuft(x, y, s, c) { return `<path d="M${x - 8 * s},${y} q${3 * s},${-14 * s} ${6 * s},${-2 * s} q${2 * s},${-16 * s} ${5 * s},0 q${3 * s},${-13 * s} ${6 * s},${1 * s}" stroke="${c}" stroke-width="${2.6 * s}" fill="none" stroke-linecap="round"/>`; }
  function flower(x, y, c) { return `<g transform="translate(${x},${y})"><circle cx="-4" cy="0" r="3.6" fill="${c}"/><circle cx="4" cy="0" r="3.6" fill="${c}"/><circle cx="0" cy="-4" r="3.6" fill="${c}"/><circle cx="0" cy="4" r="3.6" fill="${c}"/><circle r="2.6" fill="#ffd23f"/></g>`; }

  function fence(x1, y1, x2, y2, n) {
    let g = `<g class="fence">`;
    g += `<line x1="${x1}" y1="${y1 - 22}" x2="${x2}" y2="${y2 - 22}" stroke="#a8693a" stroke-width="7" stroke-linecap="round"/>`;
    g += `<line x1="${x1}" y1="${y1 - 8}" x2="${x2}" y2="${y2 - 8}" stroke="#b97a45" stroke-width="7" stroke-linecap="round"/>`;
    for (let i = 0; i <= n; i++) { const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t; g += `<rect x="${f(x - 5)}" y="${f(y - 38)}" width="10" height="42" rx="3" fill="#c8874f" stroke="#8a5229" stroke-width="2"/>`; }
    return g + `</g>`;
  }

  function oliveTree(x, y, s, branch) {
    let g = `<g transform="translate(${x},${y}) scale(${s})">` + shadow(0, 4, 120, 26);
    g += `<path d="M-14,0 C-18,-40 -6,-70 -22,-110 C-30,-130 -10,-150 0,-160 C8,-140 26,-128 18,-100 C10,-70 22,-40 16,0 Z" fill="#8a5e3b" stroke="#5e3d24" stroke-width="3"/>`;
    g += `<path d="M-6,-20 C-2,-50 8,-60 2,-90" stroke="#6b4529" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (branch) g += `<path d="M-10,-120 C-50,-128 -90,-140 -150,-150" stroke="#8a5e3b" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M-110,-144 c-8,-14 -2,-26 6,-30" stroke="#8a5e3b" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    const blobs = [[-70, -170, 62, 44], [0, -205, 78, 52], [70, -168, 64, 46], [-30, -140, 70, 36], [40, -135, 66, 34], [-95, -130, 40, 28], [100, -132, 40, 28]];
    blobs.forEach(([bx, by, rx, ry], i) => { g += `<ellipse cx="${bx}" cy="${by}" rx="${rx}" ry="${ry}" fill="${i % 2 ? '#8aa65a' : '#7f9c50'}"/>`; });
    blobs.forEach(([bx, by, rx, ry]) => { g += `<ellipse cx="${bx - rx * .25}" cy="${by - ry * .35}" rx="${rx * .55}" ry="${ry * .45}" fill="#a3bd6e" opacity=".9"/>`; });
    for (let i = 0; i < 26; i++) { const lx = -120 + R() * 240, ly = -235 + R() * 120, a = R() * 180; g += `<ellipse cx="${f(lx)}" cy="${f(ly)}" rx="9" ry="3.2" fill="${R() > .5 ? '#c3d690' : '#6d8a42'}" transform="rotate(${f(a)} ${f(lx)} ${f(ly)})"/>`; }
    for (let i = 0; i < 14; i++) { g += `<circle cx="${f(-100 + R() * 200)}" cy="${f(-220 + R() * 100)}" r="4" fill="#4b3a5c"/>`; }
    return g + `</g>`;
  }

  function barn(x, y) {
    let g = `<g transform="translate(${x},${y})">` + shadow(0, 360, 260, 34);
    // body
    g += `<path d="M-180,350 L-180,90 L-120,10 L0,-70 L120,10 L180,90 L180,350 Z" fill="url(#barnG)" stroke="#8f2a20" stroke-width="5"/>`;
    for (let i = -160; i <= 160; i += 26) g += `<line x1="${i}" y1="${i < -110 || i > 110 ? 100 : 30}" x2="${i}" y2="348" stroke="#c4392a" stroke-width="2" opacity=".55"/>`;
    // roof
    g += `<path d="M-205,100 L-130,0 L0,-92 L130,0 L205,100 L180,100 L120,22 L0,-62 L-120,22 L-180,100 Z" fill="url(#roofG)" stroke="#5e1a14" stroke-width="4"/>`;
    // hayloft
    g += `<rect x="-46" y="20" width="92" height="76" fill="#4a1d14" stroke="#fff6ea" stroke-width="8"/>`;
    g += `<path d="M-42,96 C-30,70 -10,60 0,64 C14,58 32,72 42,96 Z" fill="url(#hayG)"/>`;
    for (let i = 0; i < 9; i++) g += `<line x1="${-38 + i * 9}" y1="96" x2="${-34 + i * 9 + (R() * 10 - 5)}" y2="${68 + R() * 10}" stroke="#c98a1f" stroke-width="2"/>`;
    // doors
    g += `<rect x="-110" y="170" width="220" height="180" fill="#b8322a" stroke="#fff6ea" stroke-width="9"/>`;
    g += `<line x1="0" y1="170" x2="0" y2="350" stroke="#fff6ea" stroke-width="7"/>`;
    g += `<path d="M-106,174 L-4,346 M-4,174 L-106,346 M4,174 L106,346 M106,174 L4,346" stroke="#fff6ea" stroke-width="7"/>`;
    // golden horseshoe decoy above door
    g += `<path d="M-14,128 a14,16 0 1 1 28,0" stroke="#e2b23a" stroke-width="7" fill="none" stroke-linecap="round" transform="rotate(180 0 136)"/>`;
    // weathervane rooster (decoy, gold)
    g += `<g transform="translate(0,-92)"><line x1="0" y1="0" x2="0" y2="-46" stroke="#5a3a20" stroke-width="4"/><path d="M-20,-50 q6,-18 20,-14 q4,-10 10,-4 q-2,6 -6,8 q14,6 6,16 l-30,0 Z" fill="#e2b23a" stroke="#8a5a10" stroke-width="2"/></g>`;
    return g + `</g>`;
  }

  function silo(x, y) {
    return `<g transform="translate(${x},${y})">${shadow(0, 400, 70, 16)}<rect x="-48" y="40" width="96" height="360" fill="url(#siloG)" stroke="#8d97a3" stroke-width="4"/>` +
      [80, 140, 200, 260, 320].map(v => `<line x1="-48" y1="${v}" x2="48" y2="${v}" stroke="#b6bfca" stroke-width="3"/>`).join('') +
      `<path d="M-52,44 Q0,-40 52,44 Z" fill="#4fa3d9" stroke="#2b6f9e" stroke-width="4"/><rect x="-8" y="100" width="16" height="280" fill="#9aa5b1" opacity=".5"/></g>`;
  }

  function windmill(x, y) {
    let g = `<g transform="translate(${x},${y})">`;
    g += `<path d="M-30,140 L-16,0 L16,0 L30,140 Z" fill="#fff6ea" stroke="#b9a58a" stroke-width="3"/>`;
    g += `<g class="spin" style="transform-origin:0px 0px">`;
    for (let i = 0; i < 4; i++) g += `<g transform="rotate(${i * 90})"><rect x="-6" y="-110" width="12" height="104" fill="#e9dcc6" stroke="#9c8a6f" stroke-width="2"/><rect x="6" y="-104" width="26" height="80" fill="#ffffff" stroke="#9c8a6f" stroke-width="2"/></g>`;
    g += `</g><circle r="10" fill="#e8552f" stroke="#8a2f17" stroke-width="3"/></g>`;
    return g;
  }

  function field(x, y) {
    let g = `<g transform="translate(${x},${y})"><path d="M0,10 L590,0 L610,200 L-10,215 Z" fill="#f6cf55" stroke="#d9a72e" stroke-width="4"/>`;
    for (let r = 0; r < 8; r++) { const yy = 24 + r * 24; g += `<path d="M${8 - r},${yy} L${592 + r * 2},${yy - 8}" stroke="#e0a92f" stroke-width="5" stroke-linecap="round"/>`; for (let i = 0; i < 18; i++) { const xx = 14 + i * 32 + (r % 2) * 14; g += `<path d="M${xx},${yy - 2} l-3,-14 M${xx},${yy - 2} l3,-13 M${xx},${yy - 2} l0,-16" stroke="#ffe48a" stroke-width="2.4" stroke-linecap="round"/>`; } }
    return g + `</g>`;
  }

  function scarecrow(x, y) {
    return `<g transform="translate(${x},${y})">${shadow(0, 4, 40, 9)}<line x1="0" y1="0" x2="0" y2="-120" stroke="#7b4f2c" stroke-width="7"/><line x1="-56" y1="-86" x2="56" y2="-86" stroke="#7b4f2c" stroke-width="6"/>` +
      `<path d="M-34,-96 L34,-96 L28,-40 L-28,-40 Z" fill="#3f8fd8" stroke="#245e94" stroke-width="3"/><path d="M-60,-90 l26,-2 l0,10 l-22,6 Z M60,-90 l-26,-2 l0,10 l22,6 Z" fill="#3f8fd8"/>` +
      `<circle cx="0" cy="-116" r="20" fill="#f3d9a4" stroke="#b98e4f" stroke-width="3"/><path d="M-30,-128 L30,-128 L12,-150 L-12,-150 Z" fill="#c8874f" stroke="#7b4f2c" stroke-width="3"/><circle cx="-7" cy="-118" r="3" fill="#3b2a1a"/><circle cx="7" cy="-118" r="3" fill="#3b2a1a"/><path d="M-8,-108 q8,6 16,0" stroke="#3b2a1a" stroke-width="2.5" fill="none"/></g>`;
  }

  function sheep(x, y, s, flip) {
    const sc = flip ? -s : s;
    let g = `<g transform="translate(${x},${y}) scale(${sc},${s})">${shadow(0, 30, 62, 12)}`;
    g += `<rect x="-30" y="8" width="9" height="26" rx="4" fill="#3b3346"/><rect x="18" y="8" width="9" height="26" rx="4" fill="#3b3346"/>`;
    const puffs = [[-34, -6, 22], [-12, -18, 26], [14, -16, 25], [34, -4, 21], [-20, 8, 22], [10, 10, 23], [30, 10, 18], [-38, 10, 16]];
    puffs.forEach(([px, py, r]) => g += `<circle cx="${px}" cy="${py}" r="${r}" fill="#ffffff" stroke="#e3e0ea" stroke-width="2.5"/>`);
    g += `<ellipse cx="50" cy="-10" rx="17" ry="20" fill="#3b3346"/><ellipse cx="40" cy="-24" rx="10" ry="5" fill="#3b3346" transform="rotate(-30 40 -24)"/><circle cx="56" cy="-14" r="3.4" fill="#fff"/><circle cx="57" cy="-14" r="1.6" fill="#111"/><circle cx="44" cy="-30" r="9" fill="#fff" stroke="#e3e0ea" stroke-width="2"/>`;
    return g + `</g>`;
  }

  function chicken(x, y, flip, c) {
    const sc = flip ? -1 : 1;
    return `<g transform="translate(${x},${y}) scale(${sc},1)">${shadow(0, 14, 22, 5)}<line x1="-4" y1="6" x2="-6" y2="16" stroke="#e8902a" stroke-width="3"/><line x1="5" y1="6" x2="6" y2="16" stroke="#e8902a" stroke-width="3"/><ellipse cx="0" cy="-2" rx="18" ry="14" fill="${c}"/><path d="M-16,-6 l-10,-10 l6,14 Z" fill="${c}"/><circle cx="12" cy="-16" r="9" fill="${c}"/><path d="M10,-26 q3,-6 6,0 q3,-5 5,1 l-10,2 Z" fill="#e8402f"/><path d="M20,-16 l7,2 l-7,3 Z" fill="#f2a23a"/><circle cx="14" cy="-18" r="1.8" fill="#222"/><path d="M14,-10 q2,5 -1,6" stroke="#e8402f" stroke-width="3" fill="none"/></g>`;
  }

  function pumpkin(x, y, s) {
    return `<g transform="translate(${x},${y}) scale(${s})">${shadow(0, 14, 34, 7)}<ellipse cx="-14" cy="0" rx="16" ry="18" fill="#f07f22"/><ellipse cx="14" cy="0" rx="16" ry="18" fill="#f07f22"/><ellipse cx="0" cy="0" rx="17" ry="20" fill="#ff9634" stroke="#c95e12" stroke-width="2"/><path d="M0,-18 q2,-10 8,-12" stroke="#4f8a2e" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  }

  function sunflower(x, y, h) {
    let g = `<g transform="translate(${x},${y})"><path d="M0,0 C4,${-h / 2} -4,${-h * .7} 0,${-h}" stroke="#4f9a35" stroke-width="5" fill="none"/><ellipse cx="-12" cy="${-h * .45}" rx="14" ry="6" fill="#5fb03f" transform="rotate(-30 -12 ${-h * .45})"/>`;
    for (let i = 0; i < 12; i++) g += `<ellipse cx="0" cy="${-h - 17}" rx="6" ry="12" fill="#ffcf2e" transform="rotate(${i * 30} 0 ${-h})"/>`;
    return g + `<circle cx="0" cy="${-h}" r="11" fill="#7a4a22"/></g>`;
  }

  function crate(x, y) { return `<g transform="translate(${x},${y})">${shadow(0, 30, 44, 8)}<rect x="-32" y="-30" width="64" height="58" rx="4" fill="#d79a5a" stroke="#8a5229" stroke-width="3"/><path d="M-32,-30 L32,28 M32,-30 L-32,28" stroke="#a96b35" stroke-width="5"/><rect x="-32" y="-30" width="64" height="58" rx="4" fill="none" stroke="#8a5229" stroke-width="3"/></g>`; }

  function wheelbarrow(x, y) { return `<g transform="translate(${x},${y})">${shadow(0, 22, 60, 10)}<path d="M-50,-30 L40,-30 L30,4 L-40,4 Z" fill="#46b06b" stroke="#25744a" stroke-width="3"/><path d="M-50,-30 L-90,-6" stroke="#8a5229" stroke-width="6" stroke-linecap="round"/><circle cx="30" cy="12" r="14" fill="#3b3346" stroke="#222" stroke-width="2"/><circle cx="30" cy="12" r="4" fill="#ccc"/><path d="M-30,-34 q20,-14 50,-4" stroke="#ff9634" stroke-width="10" stroke-linecap="round" fill="none"/></g>`; }

  function tractor(x, y) {
    return `<g transform="translate(${x},${y})">${shadow(0, 50, 120, 16)}<rect x="-80" y="-40" width="110" height="60" rx="10" fill="#2f8be0" stroke="#1b5a99" stroke-width="4"/><path d="M-10,-40 L-10,-110 L60,-110 L70,-40 Z" fill="#4aa3f0" stroke="#1b5a99" stroke-width="4"/><rect x="2" y="-100" width="52" height="46" rx="4" fill="#bfe8ff" stroke="#1b5a99" stroke-width="3"/><rect x="-70" y="-70" width="10" height="32" fill="#3b3346"/>` +
      `<circle cx="40" cy="20" r="44" fill="#3b3346" stroke="#1f1a27" stroke-width="4"/><circle cx="40" cy="20" r="20" fill="#ffd23f" stroke="#c99a10" stroke-width="3"/><circle cx="-62" cy="32" r="26" fill="#3b3346" stroke="#1f1a27" stroke-width="4"/><circle cx="-62" cy="32" r="11" fill="#ffd23f"/></g>`;
  }

  function pond(x, y) {
    let g = `<g transform="translate(${x},${y})"><ellipse cx="0" cy="0" rx="190" ry="96" fill="#7cc259"/><ellipse cx="0" cy="0" rx="175" ry="84" fill="url(#waterG)" stroke="#2a85b8" stroke-width="4"/>`;
    g += `<path d="M-120,-10 q20,-8 40,0 M30,30 q24,-8 48,0 M-40,40 q16,-6 32,0" stroke="#bdf0ff" stroke-width="4" fill="none" stroke-linecap="round" class="ripple"/>`;
    g += `<ellipse cx="80" cy="-30" rx="22" ry="8" fill="#4fa83a"/><ellipse cx="-90" cy="34" rx="18" ry="7" fill="#4fa83a"/><circle cx="-84" cy="32" r="5" fill="#ff8ab0"/>`;
    for (let i = 0; i < 7; i++) { const rx = 150 + i * 6, ry = -50 + i * 6; g += `<path d="M${rx},${ry + 40} q${-4 + i},-40 ${2},-70" stroke="#4f8a2e" stroke-width="4" fill="none"/><ellipse cx="${rx + 2}" cy="${ry - 30}" rx="5" ry="12" fill="#8a5a2c"/>`; }
    // ducks
    [[-40, -20, 1], [20, -4, -1]].forEach(([dx, dy, d]) => { g += `<g transform="translate(${dx},${dy}) scale(${d},1)" class="bob"><ellipse cx="0" cy="0" rx="20" ry="11" fill="#fff"/><circle cx="14" cy="-12" r="9" fill="#fff"/><path d="M22,-12 l9,2 l-9,3 Z" fill="#ff9634"/><circle cx="16" cy="-14" r="1.8" fill="#222"/></g>`; });
    return g + `</g>`;
  }

  function trough(x, y) { return `<g transform="translate(${x},${y})">${shadow(0, 18, 70, 9)}<path d="M-60,-16 L60,-16 L50,14 L-50,14 Z" fill="#9aa5b1" stroke="#5e6a76" stroke-width="3"/><ellipse cx="0" cy="-14" rx="56" ry="6" fill="#5fd0f0"/></g>`; }

  function rock(x, y, s) { return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-20,8 C-24,-6 -8,-16 4,-14 C18,-12 24,-2 20,8 Z" fill="#b8b2a6" stroke="#8a8478" stroke-width="2"/><path d="M-8,-8 q6,-4 12,-2" stroke="#d8d2c6" stroke-width="3" fill="none"/></g>`; }

  // ---------- Targets (riddle answers) ----------
  // 1) KEY in loose hay pile next to barn
  function hayArea() {
    let g = `<g id="hay">`;
    // square bales stacked
    const sq = (x, y) => `<g transform="translate(${x},${y})"><rect x="-50" y="-30" width="100" height="60" rx="6" fill="url(#hayG)" stroke="#c98a1f" stroke-width="3"/><line x1="-24" y1="-30" x2="-24" y2="30" stroke="#a0521f" stroke-width="3"/><line x1="24" y1="-30" x2="24" y2="30" stroke="#a0521f" stroke-width="3"/>${[...Array(6)].map((_, i) => `<line x1="${-44 + i * 17}" y1="${-22 + (i % 2) * 8}" x2="${-36 + i * 17}" y2="${-14 + (i % 2) * 8}" stroke="#d99a26" stroke-width="2"/>`).join('')}</g>`;
    g += shadow(1500, 830, 120, 18) + sq(1450, 800) + sq(1555, 800) + sq(1502, 742);
    // round bales
    const rb = (x, y, r) => `<g transform="translate(${x},${y})">${shadow(0, r * .9, r * 1.2, r * .25)}<circle r="${r}" fill="url(#hayG)" stroke="#c98a1f" stroke-width="4"/><circle r="${r * .66}" fill="none" stroke="#d99a26" stroke-width="3"/><circle r="${r * .33}" fill="none" stroke="#d99a26" stroke-width="3"/><circle r="${r * .1}" fill="#c98a1f"/></g>`;
    g += rb(1760, 860, 62) + rb(1880, 930, 54) + rb(1700, 960, 48);
    // loose hay pile (mound) — the key is inside it
    g += shadow(1585, 935, 140, 22);
    g += `<path d="M1450,935 C1460,860 1520,820 1585,818 C1660,820 1715,870 1722,935 Z" fill="url(#hayG)" stroke="#c98a1f" stroke-width="3"/>`;
    // KEY (gold, half buried)
    g += `<g id="obj-key" class="target" transform="translate(1590,880) rotate(-24)"><g class="tg">
      <circle cx="-26" cy="0" r="14" fill="none" stroke="#d9a62c" stroke-width="8"/><circle cx="-26" cy="0" r="14" fill="none" stroke="#a86f12" stroke-width="2"/>
      <rect x="-13" y="-4" width="48" height="8" rx="3" fill="#d9a62c" stroke="#a86f12" stroke-width="2"/>
      <rect x="22" y="2" width="6" height="12" fill="#d9a62c" stroke="#a86f12" stroke-width="2"/><rect x="31" y="2" width="5" height="9" fill="#d9a62c" stroke="#a86f12" stroke-width="2"/></g></g>`;
    // straw strands over the pile (some cross the key shaft)
    const R2 = rng(33);
    for (let i = 0; i < 70; i++) {
      const x = 1465 + R2() * 245, yTop = 830 + Math.abs(x - 1585) * .55, y = yTop + R2() * (930 - yTop);
      const a = -40 + R2() * 80, l = 14 + R2() * 18;
      const c = ['#ffe07a', '#f2bf3e', '#d99a26', '#ffd55a'][i % 4];
      g += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x + Math.cos(a * Math.PI / 180) * l)}" y2="${f(y + Math.sin(a * Math.PI / 180) * l)}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
    }
    // a pitchfork leaning on the pile
    g += `<g transform="translate(1690,860) rotate(28)"><line x1="0" y1="0" x2="0" y2="-120" stroke="#8a5229" stroke-width="6" stroke-linecap="round"/><path d="M-14,-118 L-14,-150 M0,-118 L0,-154 M14,-118 L14,-150 M-14,-118 L14,-118" stroke="#8d97a3" stroke-width="4" stroke-linecap="round"/></g>`;
    return g + `</g>`;
  }

  // 2) COMPASS behind the well's bucket
  function well(x, y) {
    let g = `<g id="well" transform="translate(${x},${y})">` + shadow(0, 70, 130, 24);
    // posts and roof
    g += `<rect x="-88" y="-150" width="14" height="170" fill="#8a5e3b" stroke="#5e3d24" stroke-width="3"/><rect x="74" y="-150" width="14" height="170" fill="#8a5e3b" stroke="#5e3d24" stroke-width="3"/>`;
    g += `<path d="M-118,-140 L0,-210 L118,-140 Z" fill="#c8572e" stroke="#7e2f15" stroke-width="4"/><path d="M-100,-146 L0,-196 L100,-146" stroke="#e8774a" stroke-width="5" fill="none"/>`;
    g += `<rect x="-80" y="-112" width="160" height="10" rx="5" fill="#6b4529"/><line x1="0" y1="-106" x2="0" y2="-20" stroke="#c9a46a" stroke-width="3"/>`;
    g += `<path d="M80,-107 l22,0 l0,18" stroke="#5a5a5a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    // stone cylinder
    g += `<ellipse cx="0" cy="-10" rx="100" ry="26" fill="#3a4d5a"/><path d="M-100,-10 L-100,60 Q0,92 100,60 L100,-10 Q0,16 -100,-10 Z" fill="#a9a59c" stroke="#6f6a60" stroke-width="4"/>`;
    const R3 = rng(5);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const sx = -92 + i * 32 + (r % 2) * 14, sy = 4 + r * 20; if (sx > 80) continue; g += `<rect x="${sx}" y="${sy}" width="${26 + R3() * 6}" height="16" rx="6" fill="${R3() > .5 ? '#bdb8ad' : '#94908a'}" stroke="#6f6a60" stroke-width="2"/>`; }
    g += `<ellipse cx="0" cy="-10" rx="100" ry="26" fill="none" stroke="#6f6a60" stroke-width="5"/><ellipse cx="0" cy="-8" rx="78" ry="16" fill="#2a6e9a"/>`;
    g += `</g>`;
    // ground stones near the well (help camouflage)
    g += rock(x + 150, y + 96, 1.1) + rock(x + 205, y + 86, .8) + rock(x - 140, y + 92, .9) + rock(x + 120, y + 112, .7);
    // COMPASS lying on the ground, the bucket stands in front of it
    g += `<g id="obj-compass" class="target" transform="translate(${x + 178},${y + 70})"><g class="tg"><circle r="23" fill="#c9963a" stroke="#7d5517" stroke-width="3"/><circle r="16" fill="#e7d8b0"/><path d="M0,-13 L4,0 L0,13 L-4,0 Z" fill="#b8402c"/><path d="M0,0 L4,0 L0,13 L-4,0Z" fill="#7a7a7a"/><circle r="2.4" fill="#7d5517"/><rect x="-5" y="-30" width="10" height="8" rx="3" fill="#c9963a" stroke="#7d5517" stroke-width="2"/></g></g>`;
    // BUCKET (wooden, metal bands) in front of the compass
    g += `<g id="bucket" transform="translate(${x + 150},${y + 76})">${shadow(0, 26, 40, 8)}<path d="M-30,-34 L30,-34 L24,28 L-24,28 Z" fill="#a8743f" stroke="#6b4529" stroke-width="3"/><line x1="-28" y1="-18" x2="28" y2="-18" stroke="#6f7782" stroke-width="5"/><line x1="-25" y1="14" x2="25" y2="14" stroke="#6f7782" stroke-width="5"/><line x1="-10" y1="-34" x2="-8" y2="28" stroke="#8a5e3b" stroke-width="2"/><line x1="10" y1="-34" x2="8" y2="28" stroke="#8a5e3b" stroke-width="2"/><ellipse cx="0" cy="-34" rx="30" ry="7" fill="#3c8fc4" stroke="#6b4529" stroke-width="3"/><path d="M-30,-34 C-30,-70 30,-70 30,-34" stroke="#6f7782" stroke-width="4" fill="none"/></g>`;
    return g;
  }

  // 3) MAP under a sheep in the pen
  function pen() {
    let g = `<g id="pen">`;
    g += `<path d="M880,1060 L1480,1060 L1500,1430 L860,1430 Z" fill="#8fd05a" opacity=".55"/>`;
    g += fence(880, 1060, 1480, 1060, 10);
    g += trough(980, 1120);
    const sheepPos = [[1010, 1220, .95, 0], [1140, 1150, .85, 1], [1360, 1140, .9, 0], [1180, 1280, 1, 1], [1440, 1240, .8, 1], [960, 1350, .9, 0]];
    sheepPos.forEach(p => g += sheep(...p));
    // MAP — parchment corner with a red trail peeking out under the big sheep
    g += `<g id="obj-map" class="target" transform="translate(1336,1352) rotate(-14)"><g class="tg"><path d="M-34,-18 L30,-22 L36,16 L-30,22 Z" fill="#efdcae" stroke="#b48a4a" stroke-width="3"/><path d="M-24,10 C-12,-4 2,8 12,-6" stroke="#c0412c" stroke-width="3" fill="none" stroke-dasharray="5 4"/><path d="M14,-12 l10,10 M24,-12 l-10,10" stroke="#c0412c" stroke-width="4" stroke-linecap="round"/><line x1="-2" y1="-20" x2="2" y2="20" stroke="#cdb27a" stroke-width="2"/></g></g>`;
    g += sheep(1300, 1316, 1.12, 0);
    g += fence(860, 1430, 1500, 1430, 11);
    return g + `</g>`;
  }

  // ---------- Compose ----------
  function build() {
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">` + defs;
    s += `<rect width="${W}" height="${H}" fill="url(#grass)"/>`;
    s += `<rect width="${W}" height="340" fill="url(#sky)"/>`;
    s += `<circle cx="1720" cy="120" r="150" fill="url(#sunG)"/><circle cx="1720" cy="120" r="54" fill="#ffe45c"/>`;
    s += cloud(260, 110, 1.1) + cloud(820, 70, .8) + cloud(1300, 130, 1) + cloud(1960, 60, .7);
    // hills
    s += `<path d="M0,300 C200,200 380,230 560,270 C760,190 980,210 1180,280 C1400,200 1640,220 2000,280 L2000,420 L0,420 Z" fill="#8fd66a"/>`;
    s += `<path d="M0,360 C260,300 520,330 760,350 C1020,300 1300,320 1560,350 C1760,320 1900,330 2000,340 L2000,460 L0,460 Z" fill="#a3e06a"/>`;
    s += windmill(560, 260);
    // far hedges
    for (let i = 0; i < 18; i++) s += `<ellipse cx="${30 + i * 115}" cy="${400 + (i % 3) * 6}" rx="44" ry="22" fill="#5fae45"/>`;
    // dirt path
    s += `<path d="M900,1500 C930,1340 1020,1180 1120,1020 C1180,920 1200,860 1200,700 L1250,700 C1252,860 1240,930 1180,1040 C1090,1200 1010,1340 1000,1500 Z" fill="url(#pathG)"/>`;
    s += `<path d="M1150,960 C1000,950 840,980 700,980 L700,1010 C840,1012 1000,990 1130,1000 Z" fill="url(#pathG)"/>`;
    // grass texture
    for (let i = 0; i < 260; i++) { const x = R() * W, y = 440 + R() * (H - 440); s += tuft(f(x), f(y), .9 + R() * .8, R() > .5 ? '#5fae3c' : '#86cf4f'); }
    for (let i = 0; i < 70; i++) { const x = R() * W, y = 460 + R() * (H - 480); s += flower(f(x), f(y), ['#ffffff', '#ff8ab0', '#ffd23f', '#b98cff'][i % 4]); }
    s += field(40, 380) + scarecrow(330, 560);
    s += oliveTree(200, 790, 1, false) + oliveTree(820, 560, .92, false);
    s += silo(1450, 300) + barn(1200, 350);
    s += crate(980, 740) + crate(1020, 700) + wheelbarrow(870, 820);
    s += chicken(1120, 800, false, '#ffffff') + chicken(1300, 780, true, '#f2b05a') + chicken(1350, 830, false, '#ffffff') + chicken(760, 1120, true, '#f2b05a');
    s += hayArea();
    s += oliveTree(1830, 740, 1.08, true); // chameleon tree (branch to the left)
    s += well(520, 900);
    s += fence(20, 1010, 420, 1000, 6);
    s += [[120, 1080, 1], [210, 1110, .8], [300, 1070, 1.1], [390, 1120, .9], [160, 1150, .7]].map(p => pumpkin(...p)).join('');
    s += [700, 745, 790, 835].map((x, i) => sunflower(x, 1250 + (i % 2) * 14, 90 + (i % 2) * 18)).join('');
    s += tractor(370, 1300);
    s += pen();
    s += pond(1760, 1270);
    s += rock(1640, 1420, 1.2) + rock(80, 1420, 1) + rock(620, 1440, .9);
    // butterflies
    s += `<g class="bfly" style="--dx:60px"><path d="M600,700 l-10,-8 l0,16 Z M600,700 l10,-8 l0,16 Z" fill="#ff8ab0"/></g><g class="bfly b2" style="--dx:-50px"><path d="M1500,1100 l-9,-7 l0,14 Z M1500,1100 l9,-7 l0,14 Z" fill="#b98cff"/></g>`;
    // layers the game writes into
    s += `<g id="marks"></g><g id="fx"></g><g id="cham-layer"></g>`;
    return s + `</svg>`;
  }

  window.FarmArt = { W, H, build, chameleonSpot: { x: 1720, y: 570, angle: -6, scale: .5 } };
})();
