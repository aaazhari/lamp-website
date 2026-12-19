/* LAMP Play — TIME MACHINE demo (slug: timemachine)
   Level-up retro maze with LAMP's original cast: Tape (the cassette hero) and the glitch TVs. No invitation mechanic.
   Uses only the Shell API names from Part B (local stand-in until the Demo Kit is posted). */
(() => {
  const GAME = 'timemachine';
  const Q = new URLSearchParams(location.search);
  const DEBUG = Q.has('debug');
  const PREVIEW = true; // preview builds report runs left but never block

  // ---------- maze (original LAMP layout: portal at top, hero at bottom, no tunnels) ----------
  const MAP0 = [
    '###############',
    '#o...........o#',
    '#.###.#.#.###.#',
    '#......P......#',
    '#.#.##.#.##.#.#',
    '#.#....#....#.#',
    '#.####.#.####.#',
    '#.............#',
    '###.#.###.#.###',
    '#...#.....#...#',
    '#.#.#.#.#.#.#.#',
    '#.#...#.#...#.#',
    '#.###.#.#.###.#',
    '#.............#',
    '#.##.#####.##.#',
    '#o.#...H...#.o#',
    '#..#.#.#.#.#..#',
    '#.............#',
    '###############'];
  const COLS = 15, ROWS = 19;
  let MAP = MAP0;
  /* a new mirrored maze per level: carve the left half, mirror it, then open every dead end */
  function maze(n) {
    let sd = n * 7919 + 17; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
    const m = Array.from({ length: 19 }, () => Array(15).fill('#')), open = (x, y) => { m[y][x] = '.'; m[y][14 - x] = '.'; }, D = [[0, -2], [0, 2], [-2, 0], [2, 0]];
    const st = [[7, 15]]; open(7, 15);
    while (st.length) { const [x, y] = st[st.length - 1], o = D.filter(([a, b]) => x + a > 0 && x + a <= 7 && y + b > 0 && y + b < 18 && m[y + b][x + a] === '#'); if (!o.length) { st.pop(); continue; } const [a, b] = o[(rnd() * o.length) | 0]; open(x + a / 2, y + b / 2); open(x + a, y + b); st.push([x + a, y + b]); }
    for (let y = 1; y < 18; y += 2) for (let x = 1; x <= 7; x += 2) {
      const shut = () => D.filter(([a, b]) => x + a > 0 && x + a < 14 && y + b > 0 && y + b < 18 && m[y + b / 2][x + a / 2] === '#'), ways = () => D.filter(([a, b]) => m[y + b / 2][x + a / 2] !== '#').length;
      while (ways() < 2 || (ways() < 3 && rnd() < .16)) { const s = shut(); if (!s.length) break; const [a, b] = s[(rnd() * s.length) | 0]; open(x + a / 2, y + b / 2); }
    }
    m[3][7] = 'P'; m[15][7] = 'H'; [[1, 1], [13, 1], [1, 15], [13, 15]].forEach(([x, y]) => m[y][x] = 'o'); return m.map((r) => r.join(''));
  }
  let PORTAL, HERO0;
  MAP.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 'P') PORTAL = { x, y }; if (ch === 'H') HERO0 = { x, y }; }));
  const wall = (x, y) => x < 0 || y < 0 || x >= COLS || y >= ROWS || MAP[y][x] === '#';
  const DIRS = { up: [0, -1], left: [-1, 0], down: [0, 1], right: [1, 0] };
  const ORDER = ['up', 'left', 'down', 'right'];
  const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };

  const LEVELS = [
    { year: '1985', bg0: '#1C0B42', bg1: '#0B0420', glow: '#38F2FF', fill: '#2A0F5E', accent: '#38F2FF',
      hero: 6.6, chaser: 0.62, fright: 8, release: [1, 8, 16], cast: ['blitz', 'drift', 'shy'], bonus: ['walkman', 'floppy'] },
    { year: '1990', bg0: '#2A0638', bg1: '#0E0214', glow: '#FF4FD8', fill: '#3F0A47', accent: '#B6FF3B',
      hero: 6.8, chaser: 1.18, fright: 3.8, release: [0.3, 1.5, 3, 4.5], cast: ['blitz', 'snap', 'drift', 'shy'], bonus: ['cartridge', 'walkman'] }];
  const LOOK = [['#1C0B42', '#0B0420', '#38F2FF', '#2A0F5E', '#38F2FF'], ['#2A0638', '#0E0214', '#FF4FD8', '#3F0A47', '#B6FF3B'], ['#06263A', '#020C16', '#3BFF9D', '#0A3A44', '#FFD23F'], ['#3A1208', '#140502', '#FF9A3D', '#4E1D0A', '#38F2FF'], ['#12123E', '#050516', '#8F7BFF', '#1E1E66', '#FF8FC7'], ['#33062A', '#12020F', '#FF5F7A', '#4A0C36', '#FFE27A']];
  /* level 1 and 2 as designed; after that each tape is a little quicker, with shorter power */
  function level(i) {
    if (level[i]) return level[i]; const k = 1 - Math.exp(-i / 5), c = LOOK[i % LOOK.length], n = Math.min(5, 3 + Math.floor((i + 1) / 2)), all = ['blitz', 'drift', 'shy', 'snap', 'static'];
    return level[i] = { year: String(1985 + i * 5), bg0: c[0], bg1: c[1], glow: c[2], fill: c[3], accent: c[4], hero: 6.6 + .9 * k, chaser: .62 + .62 * k, fright: 8 - 4.6 * k, release: all.map((_, j) => .5 + j * (7.5 - 5.5 * k)), cast: all.slice(0, n), bonus: [['walkman', 'floppy'], ['cartridge', 'walkman'], ['floppy', 'cartridge']][i % 3] };
  }
  const CAST = {
    blitz: { color: '#FF3B6B', speed: 5.0, corner: { x: 14, y: -2 } },   // chases you
    snap: { color: '#FFD23F', speed: 4.8, corner: { x: 0, y: -2 } },     // cuts you off
    drift: { color: '#3BFF9D', speed: 4.3, corner: { x: 7, y: 9 } },     // wanders
    shy: { color: '#6BB8FF', speed: 4.6, corner: { x: 0, y: 20 } },      // shy: backs off when close
    static: { color: '#EDE8FF', speed: 5.1, corner: { x: 14, y: 20 } }   // Level 2 extra: short-range hunter
  };
  // 1985 gives long breathers between hunts; 1990 hunts almost non-stop
  const MODESET = [[['scatter', 7], ['chase', 9], ['scatter', 7], ['chase', 9], ['scatter', 7], ['chase', 9], ['scatter', 6], ['chase', 1e9]],
    [['scatter', 4], ['chase', 20], ['scatter', 3], ['chase', 1e9]]];
  let MODES = MODESET[0];

  // ---------- canvas ----------
  const cv = document.getElementById('game'), g = cv.getContext('2d');
  let W, H, T, OX, OY, DPR, mazeImg, dotImg;
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    const top = 78, bottom = 46;
    T = Math.floor(Math.min(W / COLS, (H - top - bottom) / ROWS));
    OX = Math.round((W - T * COLS) / 2); OY = Math.round(top + (H - top - bottom - T * ROWS) / 2);
    buildMaze();
  }
  const px = (tx) => OX + tx * T + T / 2, py = (ty) => OY + ty * T + T / 2;

  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function buildMaze() {
    const L = level(S ? S.level : 0);
    mazeImg = document.createElement('canvas'); mazeImg.width = W * DPR; mazeImg.height = H * DPR;
    const c = mazeImg.getContext('2d'); c.scale(DPR, DPR);
    // backdrop: faded year above the maze, neon horizon grid below it
    const mazeTop = OY, mazeBot = OY + T * ROWS;
    if (mazeTop > 110) { c.save(); c.font = `700 ${Math.min(mazeTop - 70, W * 0.34)}px "Pixelify Sans", monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = 0.09; c.fillStyle = L.glow; c.fillText(L.year, W / 2, (78 + mazeTop) / 2); c.restore(); }
    if (H - mazeBot > 60) {
      c.save(); c.strokeStyle = L.glow; c.lineWidth = 1; const hz = mazeBot + 10, bh = H - hz;
      for (let i = 0; i < 9; i++) { const yy = hz + bh * (i / 8) ** 1.8; c.globalAlpha = 0.06 + 0.16 * (i / 8); c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke(); }
      for (let i = -8; i <= 8; i++) { c.globalAlpha = 0.14; c.beginPath(); c.moveTo(W / 2 + i * W * 0.03, hz); c.lineTo(W / 2 + i * W * 0.22, H); c.stroke(); }
      c.restore();
    }
    const shapes = (inset) => {
      const k = T * 0.56 - inset * 2, r = Math.max(2, k * 0.42);
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        if (!wall(x, y)) continue;
        const cx = px(x), cy = py(y);
        rr(c, cx - k / 2, cy - k / 2, k, k, r); c.fill();
        if (x + 1 < COLS && wall(x + 1, y)) { c.fillRect(cx, cy - k / 2, T, k); }
        if (y + 1 < ROWS && wall(x, y + 1)) { c.fillRect(cx - k / 2, cy, k, T); }
      }
    };
    c.save(); c.shadowColor = L.glow; c.shadowBlur = T * 0.5; c.fillStyle = L.glow; shapes(0); c.restore();
    c.fillStyle = L.glow; shapes(0);
    c.fillStyle = L.fill; shapes(Math.max(1.6, T * 0.08));
    dotImg = document.createElement('canvas'); const ds = Math.ceil(T * 0.6); dotImg.width = dotImg.height = ds * DPR;
    const d = dotImg.getContext('2d'); d.scale(DPR, DPR);
    const gr = d.createRadialGradient(ds / 2, ds / 2, 0, ds / 2, ds / 2, ds / 2); gr.addColorStop(0, 'rgba(255,240,216,1)'); gr.addColorStop(0.28, 'rgba(255,240,216,.95)'); gr.addColorStop(0.45, 'rgba(255,220,170,.25)'); gr.addColorStop(1, 'rgba(255,200,150,0)');
    d.fillStyle = gr; d.fillRect(0, 0, ds, ds);
  }

  // ---------- state ----------
  let S = null, best = +(localStorage.getItem('lp_best_' + GAME) || 0), firstRun = true;
  let cham = null, finishOff = false;
  function newRun() {
    S = { level: 0, score: 0, lives: 3, state: 'ready', timer: 1.6, levelT: 0, pops: [], parts: [], combo: 0, bonus: null, eatenDots: 0, maxLevel: 0, shake: 0 };
    loadLevel(LP.level - 1);
  }
  function loadLevel(i) {
    S.level = i; MAP = i ? maze(i) : MAP0; LP.up(i + 1); S.maxLevel = Math.max(S.maxLevel, i); cham = i ? null : cham; S.levelT = 0; S.eatenDots = 0; S.bonusIdx = 0; S.bonus = null;
    S.dots = MAP.map((r) => [...r].map((ch) => ch === '.' ? 1 : ch === 'o' ? 2 : 0));
    S.total = Math.round(S.dots.flat().filter(Boolean).length * .74);  // the tape is full at about three quarters: no hunt for the last dots
    buildMaze(); resetActors(); music(true);
    Shell.hud(null, { accent: level(i).accent, level: level(i).year, score: S.score, best, lives: S.lives, livesMax: 3, progress: 0, combo: '' });
    if (i === 0) {
      cham = Shell.chameleon(null, {
        x: px(7), y: py(5), scale: T / 26, angle: -Math.PI / 2, palette: ['#8A4BFF', '#38F2FF'],
        revealWhen: () => S && S.level === 0 && S.levelT > 12 && S.levelT < 32 && S.state !== 'over',
        onFound: () => { addScore(1000); pop(px(7), py(5) - T, '+1000'); burst(px(7), py(5), '#FF8A4D', 26); }
      });
    }
  }
  function resetActors() {
    const L = level(S.level);
    S.hero = { cx: HERO0.x, cy: HERO0.y, p: 0, dir: 'left', want: null, moving: false, mouth: 0, face: 'left' };
    S.ch = L.cast.map((name, i) => ({ name, cx: PORTAL.x, cy: PORTAL.y, p: 0, dir: i % 2 ? 'left' : 'right', wait: L.release[i], fr: 0, reboot: 0, glitch: 0 }));
    MODES = S.level < 2 ? MODESET[0] : [['scatter', Math.max(3, 7 - S.level * .5)], ['chase', 10 + S.level * 2], ['scatter', Math.max(2.5, 6 - S.level * .5)], ['chase', 1e9]]; S.modeIdx = 0; S.modeT = MODES[0][1]; S.chain = 0;
  }
  const pos = (e) => { const [dx, dy] = DIRS[e.dir]; return { x: e.cx + dx * e.p, y: e.cy + dy * e.p }; };

  // ---------- movement ----------
  function advance(e, step, choose) {
    if (!e.moving) { const d = choose(e); if (!d) return; e.dir = d; e.moving = true; }
    e.p += step;
    while (e.p >= 1) {
      const [dx, dy] = DIRS[e.dir]; e.cx += dx; e.cy += dy; e.p -= 1;
      onCenter(e);
      const d = choose(e);
      if (!d) { e.p = 0; e.moving = false; break; }
      e.dir = d;
    }
  }
  function heroChoose(e) {
    if (e.want && !wall(e.cx + DIRS[e.want][0], e.cy + DIRS[e.want][1])) { const d = e.want; return d; }
    if (!wall(e.cx + DIRS[e.dir][0], e.cy + DIRS[e.dir][1])) return e.dir;
    return null;
  }
  function chaserTarget(c) {
    const h = S.hero, hp = { x: h.cx, y: h.cy }, [hx, hy] = DIRS[h.dir];
    const mode = MODES[S.modeIdx][0];
    if (mode === 'scatter' && c.name !== 'drift') return CAST[c.name].corner;
    switch (c.name) {
      case 'blitz': return hp;
      case 'snap': return { x: hp.x + hx * 4, y: hp.y + hy * 4 };
      case 'static': return { x: hp.x + hx * 2, y: hp.y + hy * 2 };
      case 'shy': return (Math.hypot(c.cx - hp.x, c.cy - hp.y) > 5) ? hp : CAST.shy.corner;
      default: return null; // drift wanders
    }
  }
  function chaserChoose(c) {
    let opts = ORDER.filter((d) => d !== OPP[c.dir] && !wall(c.cx + DIRS[d][0], c.cy + DIRS[d][1]));
    if (!opts.length) opts = ORDER.filter((d) => !wall(c.cx + DIRS[d][0], c.cy + DIRS[d][1]));
    if (!opts.length) return null;
    const tgt = c.fr > 0 ? null : chaserTarget(c);
    if (!tgt || (c.name === 'drift' && Math.random() < 0.85)) return opts[(Math.random() * opts.length) | 0];
    let bestD = null, bd = 1e9;
    for (const d of opts) { const nx = c.cx + DIRS[d][0], ny = c.cy + DIRS[d][1], dd = (nx - tgt.x) ** 2 + (ny - tgt.y) ** 2; if (dd < bd) { bd = dd; bestD = d; } }
    return bestD;
  }
  function onCenter(e) {
    if (e !== S.hero) return;
    const v = S.dots[e.cy][e.cx];
    if (!v) return;
    S.dots[e.cy][e.cx] = 0; S.eatenDots++;
    if (v === 1) { addScore(10); chomp(); }
    else {
      addScore(50); pop(px(e.cx), py(e.cy) - T * 0.6, '+50'); Shell.sfx('combo'); Shell.haptic('medium');
      Shell.tone(220, 0.35, 'sawtooth', 0.05, 660); burst(px(e.cx), py(e.cy), '#FF5FD2', 14);
      S.chain = 0;
      for (const c of S.ch) if (!c.wait && !c.reboot) { c.fr = level(S.level).fright; if (c.moving) { c.dir = OPP[c.dir]; c.cx += DIRS[c.dir][0] * 0; } }
    }
    // bonus 80s/90s objects
    const L = level(S.level);
    if ((S.eatenDots === 40 || S.eatenDots === 95) && S.bonusIdx < L.bonus.length) {
      S.bonus = { kind: L.bonus[S.bonusIdx++], x: 7, y: 7, t: 9 }; Shell.tone(1200, 0.12, 'triangle', 0.05, 600);
    }
    Shell.hud(null, { progress: S.eatenDots / S.total });
    if (S.eatenDots >= S.total) levelClear();
  }
  // quiet synthwave bass loop; 1990 is faster and higher
  let musicT = null, beat = 0;
  function music(on) {
    clearInterval(musicT); musicT = null; if (!on) return;
    const hi = S.level % 2 === 1, notes = hi ? [110, 110, 165, 131, 147, 147, 196, 165] : [98, 98, 147, 117, 131, 131, 175, 147];
    musicT = setInterval(() => { if (!S || S.state !== 'play') return; const f = notes[beat++ % 8]; Shell.tone(f, 0.12, 'sawtooth', 0.022); if (beat % 2 === 0) Shell.tone(f * 4, 0.05, 'square', 0.008); }, hi ? 150 : 185);
  }
  let chompAlt = 0, lastChomp = 0;
  function chomp() { const n = performance.now(); if (n - lastChomp < 60) return; lastChomp = n; chompAlt ^= 1; Shell.tone(chompAlt ? 480 : 600, 0.05, 'triangle', 0.045, chompAlt ? 120 : -120); }

  // ---------- scoring / fx ----------
  function addScore(n) { S.score += n; Shell.hud(null, { score: S.score }); }
  function pop(x, y, text, big) { S.pops.push({ x, y, text, t: 0, big }); }
  function burst(x, y, color, n = 12) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = 40 + Math.random() * 160; S.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: 0.5 + Math.random() * 0.4, color }); } }

  function levelClear() {
    addScore(1000);
    S.state = 'levelup'; S.timer = 2.2; S.lives = Math.min(3, S.lives + 1); Shell.sfx('levelup'); Shell.haptic('success');
    Shell.banner('LEVEL ' + (S.level + 2), level(S.level + 1).year, 2000); Shell.hud(null, { combo: '', lives: S.lives });
    burst(W / 2, H / 2, '#FFD23F', 40); burst(W / 2, H / 2, '#38F2FF', 30);
  }
  function die() {
    S.state = 'dying'; S.timer = 1.3; S.lives--; S.shake = 0.35;
    Shell.hud(null, { lives: S.lives, combo: '' }); Shell.haptic('heavy');
    [880, 660, 440, 220].forEach((f, i) => Shell.tone(f, 0.18, 'sawtooth', 0.06, -f * 0.4, i * 0.12));
    const hp = pos(S.hero); burst(px(hp.x), py(hp.y), '#FF8A4D', 24);
  }
  function gameOver() {
    S.state = 'over'; music(false);
    if (S.score > best) { best = S.score; localStorage.setItem('lp_best_' + GAME, best); }
    if (!finishOff) setTimeout(finish, S.won ? 900 : 700);
  }

  // ---------- loop ----------
  let last = performance.now(), fps = 60;
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000); last = now; fps += (1 / Math.max(dt, 1e-3) - fps) * 0.05;
    if (S) { update(dt); draw(now / 1000); }
    requestAnimationFrame(frame);
  }
  function update(dt) {
    S.pops = S.pops.filter((p) => (p.t += dt) < 0.9);
    S.parts = S.parts.filter((p) => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy *= 0.92; return p.t < p.life; });
    if (S.shake > 0) S.shake -= dt;
    if (S.state === 'ready') { S.timer -= dt; if (S.timer <= 0) S.state = 'play'; return; }
    if (S.state === 'levelup') { S.timer -= dt; if (S.timer <= 0) { loadLevel(S.level + 1); S.state = 'ready'; S.timer = 1.2; } return; }
    if (S.state === 'dying') { S.timer -= dt; if (S.timer <= 0) { if (S.lives <= 0) gameOver(); else { resetActors(); S.state = 'ready'; S.timer = 1.2; } } return; }
    if (S.state !== 'play') return;

    const L = level(S.level);
    S.levelT += dt;
    // mode schedule (pauses while frightened, like a tape on hold)
    if (!S.ch.some((c) => c.fr > 0)) { S.modeT -= dt; if (S.modeT <= 0 && S.modeIdx < MODES.length - 1) { S.modeIdx++; S.modeT = MODES[S.modeIdx][1]; S.ch.forEach((c) => { if (c.moving && !c.wait) c.dir = OPP[c.dir]; }); } }

    // hero
    const h = S.hero;
    if (h.want && h.moving && h.want === OPP[h.dir]) { const [dx, dy] = DIRS[h.dir]; h.cx += dx; h.cy += dy; h.p = 1 - h.p; h.dir = h.want; }
    advance(h, L.hero * dt, heroChoose);
    if (h.moving) { h.mouth += dt * 14; h.face = h.dir; }

    // chasers
    for (const c of S.ch) {
      c.glitch -= dt; if (c.glitch < -0.6 - Math.random()) c.glitch = 0.08;
      // never release a glitch on top of the hero: hold it while the hero is near the portal
      const nearPortal = Math.abs(h.cx - PORTAL.x) + Math.abs(h.cy - PORTAL.y) <= 2;
      if (c.wait > 0 || (c.wait === 0 && c.held)) { if (nearPortal && c.wait < 0.3) { c.wait = Math.max(c.wait, 0.05); c.held = true; continue; } c.held = false; c.wait -= dt; if (c.wait <= 0) { c.wait = 0; c.moving = false; Shell.tone(300, 0.1, 'square', 0.03, 300); } continue; }
      if (c.reboot > 0) { c.reboot -= dt; if (c.reboot <= 0 && Math.abs(h.cx - PORTAL.x) + Math.abs(h.cy - PORTAL.y) <= 2) c.reboot = 0.05; else if (c.reboot <= 0) { c.reboot = 0; c.cx = PORTAL.x; c.cy = PORTAL.y; c.p = 0; c.moving = false; } continue; }
      if (c.fr > 0) c.fr -= dt;
      // 1985 eases off on the last dots so most players reach the level-up
      const left = S.total - S.eatenDots, ease = S.level < 3 ? (left <= 8 ? 0.55 : left <= 16 ? 0.8 : 1) : 1;
      const sp = c.fr > 0 ? 3.0 * (1 + Math.min(.3, S.level * .06)) : CAST[c.name].speed * L.chaser * ease;
      advance(c, sp * dt, chaserChoose);
    }
    if (S.ch.every((c) => c.fr <= 0)) S.chain = 0;

    // bonus item
    if (S.bonus) { S.bonus.t -= dt; if (S.bonus.t <= 0) S.bonus = null; else if (h.cx === S.bonus.x && h.cy === S.bonus.y && h.p < 0.5) { addScore(500); pop(px(7), py(7) - T * 0.7, '+500', true); Shell.sfx('fanfare'); Shell.haptic('success'); burst(px(7), py(7), '#FFD23F', 22); S.bonus = null; } }

    // collisions
    const hp = pos(h);
    for (const c of S.ch) {
      if (c.wait || c.reboot) continue;
      const cp = pos(c);
      if (Math.hypot(cp.x - hp.x, cp.y - hp.y) < 0.6) {
        if (c.fr > 0) {
          S.chain++; const pts = 200 * 2 ** (S.chain - 1); addScore(pts); pop(px(cp.x), py(cp.y) - T * 0.5, '+' + pts, true);
          burst(px(cp.x), py(cp.y), CAST[c.name].color, 20); c.fr = 0; c.reboot = 1.6; S.shake = 0.12;
          [523, 784, 1047].forEach((f, i) => Shell.tone(f * (1 + S.chain * 0.12), 0.09, 'square', 0.05, 0, i * 0.05)); Shell.haptic('medium');
          Shell.hud(null, { combo: S.chain > 1 ? `GLITCH CATCH ×${S.chain}` : '' });
        } else { die(); return; }
      }
    }
  }

  // ---------- drawing ----------
  function draw(t) {
    const L = level(S.level);
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    const bg = g.createRadialGradient(W / 2, H * 0.45, 10, W / 2, H * 0.45, Math.max(W, H) * 0.75); bg.addColorStop(0, L.bg0); bg.addColorStop(1, L.bg1);
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    if (S.shake > 0) { const s = S.shake * 14; g.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s); }
    g.drawImage(mazeImg, 0, 0, W, H);

    // chameleon clings to the wall (drawn with the maze so it reads as part of it)
    if (cham && S.level === 0) cham.draw(g, t);

    // portal (glitch swirl)
    const pcx = px(PORTAL.x), pcy = py(PORTAL.y);
    g.save(); g.translate(pcx, pcy); g.lineWidth = 2;
    for (let i = 0; i < 3; i++) { g.strokeStyle = i % 2 ? '#FF4FD8' : L.glow; g.globalAlpha = 0.5; g.beginPath(); g.arc(0, 0, T * (0.32 + i * 0.07), t * (2 + i) + i, t * (2 + i) + i + 3.6); g.stroke(); }
    g.restore();

    // dots + cassettes
    const ds = dotImg.width / DPR;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const v = S.dots[y][x]; if (!v) continue;
      if (v === 1) { const k = (S.total - S.eatenDots <= 8) ? 1.6 + Math.sin(t * 8) * 0.4 : 1; g.drawImage(dotImg, px(x) - ds * k / 2, py(y) - ds * k / 2, ds * k, ds * k); }
      else drawCassette(px(x), py(y), T * (0.78 + Math.sin(t * 6) * 0.06), t);
    }
    if (S.bonus) { const b = S.bonus; g.save(); g.globalAlpha = b.t < 2 ? (Math.sin(t * 20) > 0 ? 1 : 0.3) : 1; drawItem(b.kind, px(b.x), py(b.y) + Math.sin(t * 4) * 2, T * 0.9); g.restore(); }

    // chasers
    for (const c of S.ch) {
      if (c.reboot) continue;
      const cp = c.wait ? { x: PORTAL.x + Math.sin(t * 3 + c.name.length) * 0.15, y: PORTAL.y } : pos(c);
      drawChaser(c, px(cp.x), py(cp.y), t);
    }
    // hero
    const hp = pos(S.hero);
    if (S.state === 'dying') drawHero(px(hp.x), py(hp.y), t, Math.max(0, S.timer / 1.3));
    else drawHero(px(hp.x), py(hp.y), t, 1);

    // particles & pops
    for (const p of S.parts) { g.globalAlpha = 1 - p.t / p.life; g.fillStyle = p.color; g.fillRect(p.x - 2, p.y - 2, 4, 4); }
    g.globalAlpha = 1;
    for (const p of S.pops) {
      const k = p.t / 0.9, sz = (p.big ? 0.75 : 0.5) * T * (k < 0.15 ? 0.6 + k * 2.7 : 1);
      g.font = `700 ${sz}px "Pixelify Sans", monospace`; g.textAlign = 'center'; g.lineJoin = 'round';
      g.globalAlpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
      g.lineWidth = Math.max(3, sz * 0.22); g.strokeStyle = '#1E1530'; g.strokeText(p.text, p.x, p.y - k * T);
      g.fillStyle = '#fff'; g.fillText(p.text, p.x, p.y - k * T);
    }
    g.globalAlpha = 1;
    if (S.state === 'ready') {
      g.font = `700 ${T * 0.9}px "Pixelify Sans", monospace`; g.textAlign = 'center';
      g.fillStyle = '#FFE27A'; g.shadowColor = '#FFB800'; g.shadowBlur = 16; g.fillText(Shell.lang === 'ar' ? 'استعد!' : 'READY!', W / 2, py(9) + T * 0.3); g.shadowBlur = 0;
    }
    if (DEBUG) { g.setTransform(DPR, 0, 0, DPR, 0, 0); g.fillStyle = '#0f0'; g.font = '12px monospace'; g.textAlign = 'left'; g.fillText(fps.toFixed(0) + ' fps  t=' + S.levelT.toFixed(1), 8, H - 8); }
  }

  // Hero: LAMP's original cassette-tape character ("Tape"): reel eyes, chomping jaw, tiny feet.
  function drawHero(x, y, t, life) {
    const h = S.hero, r = T * 0.5 * life;
    if (r <= 0.5) return;
    const moving = S.state === 'play' && h.moving;
    const m = moving ? Math.abs(Math.sin(h.mouth)) : 0.25;
    const flip = h.face === 'left' ? -1 : 1, tilt = h.face === 'up' ? -0.18 : h.face === 'down' ? 0.18 : 0;
    const w = r * 1.75, hh = r * 1.2;
    g.save(); g.translate(x, y + (moving ? Math.abs(Math.sin(h.mouth * 0.5)) * -r * 0.08 : 0)); g.rotate(tilt * flip + (S.state === 'dying' ? (1 - life) * 8 : 0)); g.scale(flip, 1);
    // feet
    g.fillStyle = '#C24E14'; const step = moving ? Math.sin(h.mouth) * r * 0.12 : 0;
    g.beginPath(); g.ellipse(-w * 0.22 + step, hh * 0.58, r * 0.2, r * 0.12, 0, 0, 6.283); g.fill();
    g.beginPath(); g.ellipse(w * 0.22 - step, hh * 0.58, r * 0.2, r * 0.12, 0, 0, 6.283); g.fill();
    // body
    g.shadowColor = '#FF8A4D'; g.shadowBlur = T * 0.55;
    const grd = g.createLinearGradient(0, -hh / 2, 0, hh / 2); grd.addColorStop(0, '#FFB07A'); grd.addColorStop(1, '#FF6A2A');
    g.fillStyle = grd; rr(g, -w / 2, -hh / 2, w, hh, r * 0.22); g.fill(); g.shadowBlur = 0;
    g.strokeStyle = 'rgba(255,240,216,.85)'; g.lineWidth = Math.max(1.4, T * 0.05); g.stroke();
    // cream label with the LAMP play mark
    g.fillStyle = '#FFF0D8'; rr(g, -w * 0.4, -hh * 0.42, w * 0.8, hh * 0.24, r * 0.06); g.fill();
    g.fillStyle = '#FF6A2A'; g.beginPath(); g.moveTo(w * 0.24, -hh * 0.37); g.lineTo(w * 0.33, -hh * 0.3); g.lineTo(w * 0.24, -hh * 0.23); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,106,42,.55)'; g.fillRect(-w * 0.33, -hh * 0.32, w * 0.42, hh * 0.04);
    // window + reel eyes (spokes spin while moving, pupils look ahead)
    g.fillStyle = '#2A1240'; rr(g, -w * 0.33, -hh * 0.13, w * 0.66, hh * 0.3, r * 0.12); g.fill();
    const spin = moving ? t * 9 : 0, look = h.face === 'up' ? [0, -1] : h.face === 'down' ? [0, 1] : [1, 0];
    [-1, 1].forEach((k) => {
      const ex = k * w * 0.17, ey = hh * 0.02, er = r * 0.2;
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, er, 0, 6.283); g.fill();
      g.strokeStyle = 'rgba(42,18,64,.35)'; g.lineWidth = Math.max(1, er * 0.18);
      for (let i = 0; i < 3; i++) { const a = spin + i * 2.094; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + Math.cos(a) * er * 0.85, ey + Math.sin(a) * er * 0.85); g.stroke(); }
      g.fillStyle = '#1E1530'; g.beginPath(); g.arc(ex + look[0] * er * 0.38, ey + look[1] * er * 0.38, er * 0.45, 0, 6.283); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + look[0] * er * 0.38 - er * 0.15, ey + look[1] * er * 0.38 - er * 0.15, er * 0.14, 0, 6.283); g.fill();
    });
    // chomping jaw (the tape opening at the bottom edge)
    const jh = hh * (0.06 + m * 0.26);
    g.fillStyle = '#3A0E1E'; g.beginPath(); g.moveTo(-w * 0.26, hh * 0.24); g.lineTo(w * 0.26, hh * 0.24); g.lineTo(w * 0.18, hh * 0.24 + jh); g.lineTo(-w * 0.18, hh * 0.24 + jh); g.closePath(); g.fill();
    if (m > 0.35) { g.fillStyle = '#FF5F8A'; g.beginPath(); g.ellipse(0, hh * 0.24 + jh * 0.75, w * 0.1, jh * 0.28, 0, 0, 6.283); g.fill(); }
    g.restore();
  }

  // Chasers: original "glitch TVs" — little CRT robots with antennas, pixel eyes and stepping legs.
  function drawChaser(c, x, y, t) {
    const r = T * 0.44, col = CAST[c.name].color;
    const fr = c.fr > 0, flashing = fr && c.fr < 1.6 && Math.sin(t * 18) > 0;
    const body = fr ? (flashing ? '#F4F0FF' : '#2E3BFF') : col;
    const w = r * 1.6, hh = r * 1.25, walk = Math.sin(t * 14 + c.name.length);
    g.save(); g.translate(x, y + Math.abs(walk) * -r * 0.06); g.globalAlpha = c.wait ? 0.55 : 1;
    const box = (ox) => { rr(g, ox - w / 2, -hh / 2, w, hh, r * 0.28); };
    // legs + antenna
    g.strokeStyle = body; g.lineWidth = Math.max(1.5, r * 0.14); g.lineCap = 'round';
    g.beginPath(); g.moveTo(-w * 0.22, hh * 0.45); g.lineTo(-w * 0.22 + walk * r * 0.12, hh * 0.72); g.moveTo(w * 0.22, hh * 0.45); g.lineTo(w * 0.22 - walk * r * 0.12, hh * 0.72); g.stroke();
    g.lineWidth = Math.max(1, r * 0.08); g.beginPath(); g.moveTo(-w * 0.12, -hh * 0.48); g.lineTo(-w * 0.26, -hh * 0.82); g.moveTo(w * 0.12, -hh * 0.48); g.lineTo(w * 0.26, -hh * 0.82); g.stroke();
    g.fillStyle = body; [-1, 1].forEach((k) => { g.beginPath(); g.arc(k * w * 0.26, -hh * 0.82, r * 0.1, 0, 6.283); g.fill(); });
    // RGB glitch split
    if (c.glitch > 0 && !fr) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(56,242,255,.6)'; box(-r * 0.22); g.fill(); g.fillStyle = 'rgba(255,79,216,.6)'; box(r * 0.22); g.fill(); g.globalCompositeOperation = 'source-over'; }
    // TV body
    g.shadowColor = body; g.shadowBlur = T * 0.45; g.fillStyle = body; box(0); g.fill(); g.shadowBlur = 0;
    // screen
    const sw = w * 0.74, sh = hh * 0.62, sy = -hh * 0.06;
    g.fillStyle = fr ? '#0B1A6E' : '#140A2A'; rr(g, -sw / 2, sy - sh / 2, sw, sh, r * 0.18); g.fill();
    g.save(); rr(g, -sw / 2, sy - sh / 2, sw, sh, r * 0.18); g.clip();
    g.fillStyle = 'rgba(255,255,255,.06)'; for (let i = -sh; i < sh; i += r * 0.16) g.fillRect(-sw / 2, sy + i + ((t * 18) % (r * 0.16)), sw, r * 0.05);
    const px2 = r * 0.16;
    if (fr) {
      const ec = flashing ? '#FF5F8A' : '#BFD0FF'; g.fillStyle = ec;
      [-1, 1].forEach((k) => g.fillRect(k * sw * 0.2 - px2 / 2, sy - sh * 0.22, px2, px2));
      for (let i = 0; i < 5; i++) g.fillRect(-sw * 0.3 + i * sw * 0.15, sy + sh * 0.12 + (i % 2 ? -px2 * 0.6 : 0), px2 * 0.9, px2 * 0.6);
    } else {
      const [dx, dy] = c.wait ? [0, 0] : DIRS[c.dir];
      g.fillStyle = col; g.shadowColor = col; g.shadowBlur = r * 0.4;
      [-1, 1].forEach((k) => g.fillRect(k * sw * 0.2 - px2 * 0.7 + dx * px2 * 0.6, sy - px2 * 0.8 + dy * px2 * 0.5, px2 * 1.4, px2 * 1.6));
      g.shadowBlur = 0;
      if (c.name === 'blitz') { g.fillStyle = col; [-1, 1].forEach((k) => { g.save(); g.translate(k * sw * 0.2, sy - px2 * 1.6); g.rotate(k * 0.35); g.fillRect(-px2, -px2 * 0.25, px2 * 2, px2 * 0.5); g.restore(); }); }
      if (c.name === 'shy') { g.fillStyle = 'rgba(255,120,180,.75)'; [-1, 1].forEach((k) => g.fillRect(k * sw * 0.33 - px2 * 0.5, sy + px2 * 0.9, px2, px2 * 0.5)); }
      if (c.name === 'snap') { g.fillStyle = col; g.fillRect(-px2 * 1.2, sy + px2 * 1.3, px2 * 2.4, px2 * 0.45); }
      if (c.name === 'drift') { g.fillStyle = col; g.fillRect(-px2 * 0.4, sy + px2 * 1.2, px2 * 0.8, px2 * 0.8); }
    }
    g.restore();
    // knobs
    g.fillStyle = 'rgba(20,10,42,.55)'; [-1, 1].forEach((k) => { g.beginPath(); g.arc(k * w * 0.18, hh * 0.36, r * 0.06, 0, 6.283); g.fill(); });
    g.restore();
  }

  function drawCassette(x, y, s, t) {
    g.save(); g.translate(x, y); g.rotate(Math.sin(t * 3) * 0.12);
    const w = s, h = s * 0.64;
    g.shadowColor = '#FF4FD8'; g.shadowBlur = s * 0.5;
    g.fillStyle = '#FF4FD8'; rr(g, -w / 2, -h / 2, w, h, s * 0.1); g.fill(); g.shadowBlur = 0;
    g.fillStyle = '#FFF0D8'; rr(g, -w * 0.38, -h * 0.36, w * 0.76, h * 0.42, s * 0.05); g.fill();
    g.fillStyle = '#1E1530'; [-1, 1].forEach((k) => { g.beginPath(); g.arc(k * w * 0.18, -h * 0.15, s * 0.09, 0, 6.283); g.fill(); });
    g.fillStyle = '#38F2FF'; g.fillRect(-w * 0.38, h * 0.14, w * 0.76, h * 0.1);
    g.restore();
  }
  function drawItem(kind, x, y, s) {
    g.save(); g.translate(x, y); g.shadowColor = '#FFD23F'; g.shadowBlur = s * 0.6;
    if (kind === 'walkman') {
      g.fillStyle = '#2F6BFF'; rr(g, -s * 0.3, -s * 0.38, s * 0.6, s * 0.76, s * 0.08); g.fill(); g.shadowBlur = 0;
      g.fillStyle = '#C9D6FF'; rr(g, -s * 0.22, -s * 0.28, s * 0.44, s * 0.3, s * 0.04); g.fill();
      g.fillStyle = '#1E1530'; [-1, 1].forEach((k) => { g.beginPath(); g.arc(k * s * 0.09, -s * 0.13, s * 0.05, 0, 6.283); g.fill(); });
      g.fillStyle = '#FF8A4D'; g.fillRect(-s * 0.2, s * 0.12, s * 0.12, s * 0.08); g.fillRect(s * 0.02, s * 0.12, s * 0.12, s * 0.08);
      g.strokeStyle = '#FFD23F'; g.lineWidth = s * 0.06; g.beginPath(); g.arc(0, -s * 0.2, s * 0.42, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    } else if (kind === 'floppy') {
      g.fillStyle = '#26D07C'; rr(g, -s * 0.36, -s * 0.36, s * 0.72, s * 0.72, s * 0.06); g.fill(); g.shadowBlur = 0;
      g.fillStyle = '#D9DEE8'; g.fillRect(-s * 0.18, -s * 0.36, s * 0.36, s * 0.24); g.fillStyle = '#26D07C'; g.fillRect(s * 0.04, -s * 0.32, s * 0.08, s * 0.16);
      g.fillStyle = '#FFF0D8'; g.fillRect(-s * 0.26, s * 0.02, s * 0.52, s * 0.3);
      g.fillStyle = '#FF4FD8'; g.fillRect(-s * 0.22, s * 0.08, s * 0.44, s * 0.05);
    } else {
      g.fillStyle = '#8A8FA8'; g.beginPath(); g.moveTo(-s * 0.34, -s * 0.38); g.lineTo(s * 0.34, -s * 0.38); g.lineTo(s * 0.34, s * 0.3); g.lineTo(s * 0.26, s * 0.38); g.lineTo(-s * 0.26, s * 0.38); g.lineTo(-s * 0.34, s * 0.3); g.closePath(); g.fill(); g.shadowBlur = 0;
      g.fillStyle = '#FF4FD8'; g.fillRect(-s * 0.24, -s * 0.24, s * 0.48, s * 0.36);
      g.fillStyle = '#FFE27A'; g.font = `700 ${s * 0.2}px "Pixelify Sans",monospace`; g.textAlign = 'center'; g.fillText('▶', 0, -s * 0.0);
      g.fillStyle = '#5B5F75'; for (let i = 0; i < 5; i++) g.fillRect(-s * 0.2 + i * s * 0.09, s * 0.2, s * 0.05, s * 0.12);
    }
    g.restore();
  }

  // ---------- input: swipe anywhere, arrows/WASD; quick tap = look closer (chameleon) ----------
  let sw = null;
  cv.addEventListener('pointerdown', (e) => { sw = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), moved: false }; Shell.hand(false); });
  cv.addEventListener('pointermove', (e) => {
    if (!sw || !S) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
    if (Math.hypot(dx, dy) > 16) { setWant(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); sw.x = e.clientX; sw.y = e.clientY; sw.moved = true; }
  });
  cv.addEventListener('pointerup', (e) => {
    if (!sw || !S) return;
    if (!sw.moved && Math.hypot(e.clientX - sw.x0, e.clientY - sw.y0) < 12 && performance.now() - sw.t < 350 && cham) cham.tap(e.clientX, e.clientY, T * 1.4 / (T / 26));
    sw = null;
  });
  addEventListener('keydown', (e) => {
    const k = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' }[e.key];
    if (k) { setWant(k); e.preventDefault(); }
    if (DEBUG && e.key === 'L' && S) { for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) S.dots[y][x] = 0; S.eatenDots = S.total - 1; S.dots[S.hero.cy][S.hero.cx] = 1; onCenter(S.hero); }
  });
  function setWant(d) { if (!S) return; S.hero.want = d; }
  document.addEventListener('visibilitychange', () => { if (document.hidden && S && S.state === 'play') { S.state = 'ready'; S.timer = 1.5; } });

  // ---------- flow: boot → start → play → hook ending → name → Record → CTA ----------
  const TILES = [
    { icon: '📼', label: { en: 'More decades: 1995, 2000, 2005…', ar: 'عقود أكثر: ١٩٩٥، ٢٠٠٠، ٢٠٠٥…' } },
    { icon: '👥', label: { en: 'Team mode by department', ar: 'وضع الفرق حسب الإدارة' } },
    { icon: '🖼️', label: { en: "Your company's memories in the maze", ar: 'ذكريات شركتك داخل المتاهة' } },
    { icon: '📺', label: { en: 'Big-screen scoreboard', ar: 'لوحة نتائج على الشاشة الكبيرة' } }];

  LP.state = () => ({ score: S ? S.score : 0, level: S ? S.level + 1 : LP.level });
  async function finish() {
    Shell.hud(null, { visible: false });
    const left = S.total - S.eatenDots, y = level(S.level + 1).year, near = { en: `${left} dot${left === 1 ? '' : 's'} to ${y}`, ar: `${left} نقطة إلى ${y}` };
    await Shell.end({ score: S.score, best, hookLine: { en: 'Level 3 · 1995 is locked', ar: 'المستوى ٣ · ١٩٩٥ مقفل' }, nearLine: near, lockedTiles: TILES });
    const player = await Shell.nameSheet();
    await Shell.record(GAME, { mode: 'rank', score: S.score, player });
    Shell.cta({ runsLeft: PREVIEW ? Math.max(1, Shell.runs.left()) : Shell.runs.left(), onReplay: startRun });
  }
  function startRun() {
    if (!PREVIEW && Shell.runs.left() <= 0) { Shell.toast(Shell.t('none'), 3000); Shell.cta({ runsLeft: 0 }); return; }
    Shell.runs.use(); newRun();
    Shell.hud(null, { visible: true });
    if (firstRun) { firstRun = false; setTimeout(() => Shell.hand(W / 2, py(16)), 400); }
  }

  resize(); addEventListener('resize', () => { resize(); if (cham) { cham.x = px(7); cham.y = py(5); cham.scale = T / 26; } });
  requestAnimationFrame(frame);
  Shell.boot({}).then(() => Shell.start({
    game: GAME,
    title: { en: 'TIME MACHINE', ar: 'آلة الزمن' },
    hook: { en: 'Clear 1985. Survive 1990. Swipe to steer Tape, grab a power cassette and turn the tables on the glitch TVs.', ar: 'أنهِ ١٩٨٥ ثم انجُ في ١٩٩٠. اسحب لتوجيه «تيب»، والتقط شريط الطاقة لتنقلب الطاولة على شاشات الغلتش.' },
    onPlay: startRun
  }));
  window.__tm = { get S() { return S; }, update, newRun, setWant, wall, DIRS, CAST, LEVELS, level, maze, quiet: () => { finishOff = true; } };
})();
