/* Farm Hunt — LAMP Play website demo (slug: farm). Riddle + hidden-object hunt, then dig. */
(function () {
  const S = window.Shell, A = window.FarmArt;
  S.config({ game: 'farm' });
  const GAME = 'farm', RUN_TIME = 60, PER_CLUE = 1000, TIME_BONUS = 20, CHAM_BONUS = 500, WRONG_COST = 2;

  const RIDDLES = [
    { id: 'key', x: 1588, y: 880, r: 56,
      en: "I have teeth but never bite, and I open every door. I'm napping in the animals' lunch.",
      ar: 'لي أسنانٌ ولا أعضّ، وأفتح كل باب… أنا نائمٌ في غداء الحيوانات.' },
    { id: 'compass', x: 698, y: 970, r: 50,
      en: "I always point north but never take a step. I'm hiding behind the well's thirsty bucket.",
      ar: 'أشير إلى الشمال دائماً ولا أخطو خطوة… أختبئ خلف دلو البئر العطشان.' },
    { id: 'map', x: 1340, y: 1352, r: 56,
      en: "I'm full of roads but never travel. Something woolly is sitting on me.",
      ar: 'فيّ طرقٌ كثيرة ولا أسافر أبداً… وشيءٌ صوفيّ يجلس فوقي.' }
  ];
  const TX = {
    en: { title: 'Farm Hunt', hook: '3 riddles. 60 seconds. Find each answer hidden on the farm, then dig for the next clue.', riddle: (i) => `RIDDLE ${i} / 3`, find: 'Pan and pinch to search, then tap the answer.', found: 'Found it! Swipe down on the ✕ to dig.', wrong: 'Not there! −2 s', hint: 'Hint', hintUsed: 'Used', dig: 'Dig here', clue: '+1 CLUE', last: 'Last riddle — hurry!', locked: 'Clue 4 · locked', time: (s) => `${s}s`, toTreasure: (n) => `${n} riddles to the treasure`, tiles: ['The full 5-clue trail and the treasure chest', 'Team vs team hunt', 'The real farm with team kits', 'Your own venue drawn as the map'], hand: 'Drag to look around', timeUp: "Time's up!" },
    ar: { title: 'صيد المزرعة', hook: '3 ألغاز. 60 ثانية. ابحث عن كل جواب مخبّأ في المزرعة، ثم احفر لتجد الدليل التالي.', riddle: (i) => `اللغز ${i} من 3`, find: 'اسحب وكبّر للبحث، ثم اضغط على الجواب.', found: 'وجدته! اسحب للأسفل على ✕ لتحفر.', wrong: 'ليس هنا! −2 ث', hint: 'تلميح', hintUsed: 'استُخدم', dig: 'احفر هنا', clue: '+1 دليل', last: 'اللغز الأخير — أسرع!', locked: 'الدليل 4 · مقفل', time: (s) => `${s} ث`, toTreasure: (n) => `${n === 2 ? 'لغزان' : n + ' ألغاز'} تفصلك عن الكنز`, tiles: ['المسار الكامل بخمسة أدلة وصندوق الكنز', 'صيد فريق ضد فريق', 'المزرعة الحقيقية مع عُدّة لكل فريق', 'مكانك أنت مرسوماً كخريطة'], hand: 'اسحب لتتجوّل', timeUp: 'انتهى الوقت!' }
  };
  const tx = (k, ...a) => { const v = TX[S.lang][k]; return typeof v === 'function' ? v(...a) : v; };

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const world = $('world'), stage = $('stage'), fx = $('fx');
  world.innerHTML = A.build();
  const svg = world.querySelector('svg'), marks = svg.querySelector('#marks'), fxl = svg.querySelector('#fx'), chamLayer = svg.querySelector('#cham-layer');
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); (parent || fxl).appendChild(n); return n; };

  // ---------- state ----------
  let st = null, hud = null, cham = null, hand = null, lastT = 0;
  const best = () => +localStorage.getItem('lp_best_farm') || 0;

  // ---------- camera ----------
  const cam = { s: .6, tx: 0, ty: 0 };
  let insetTop = 170, insetBot = 100;
  function measure() {
    const r = $('riddle').getBoundingClientRect(), b = $('bar').getBoundingClientRect();
    insetTop = $('riddle').classList.contains('hidden') ? 60 : Math.round(r.bottom + 6);
    insetBot = $('bar').classList.contains('hidden') ? 0 : Math.round(innerHeight - b.top + 6);
  }
  const minS = () => Math.max(innerWidth / A.W, (innerHeight - insetTop - insetBot) / A.H);
  const maxS = () => Math.max(1.5, minS() * 2.6);
  function clamp() {
    cam.s = Math.min(maxS(), Math.max(minS(), cam.s));
    const ww = A.W * cam.s, wh = A.H * cam.s;
    cam.tx = Math.min(0, Math.max(innerWidth - ww, cam.tx));
    cam.ty = Math.min(insetTop, Math.max(innerHeight - insetBot - wh, cam.ty));
  }
  let crispTimer;
  function apply() {
    clamp(); world.style.transform = `translate(${cam.tx}px,${cam.ty}px) scale(${cam.s})`;
    world.style.willChange = 'transform'; clearTimeout(crispTimer); crispTimer = setTimeout(() => world.style.willChange = 'auto', 250);
  }
  const toWorld = (sx, sy) => ({ x: (sx - cam.tx) / cam.s, y: (sy - cam.ty) / cam.s });
  const toScreen = (wx, wy) => ({ x: wx * cam.s + cam.tx, y: wy * cam.s + cam.ty });
  function centerOn(wx, wy, s, ms = 600) {
    const from = { ...cam }; const to = { s: s || cam.s };
    const vh = (innerHeight + insetTop - insetBot) / 2;
    to.tx = innerWidth / 2 - wx * to.s; to.ty = vh - wy * to.s;
    const save = { ...cam }; Object.assign(cam, to); clamp(); Object.assign(to, cam); Object.assign(cam, save);
    const t0 = performance.now();
    return new Promise(res => { (function step(now) { const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3); cam.s = from.s + (to.s - from.s) * e; cam.tx = from.tx + (to.tx - from.tx) * e; cam.ty = from.ty + (to.ty - from.ty) * e; apply(); k < 1 ? requestAnimationFrame(step) : res(); })(t0); });
  }

  // ---------- input: pan / pinch / tap / swipe ----------
  const ptrs = new Map(); let gest = null, vel = { x: 0, y: 0 }, inertia = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('#bar,#riddle,.lp-layer')) return;
    stage.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    cancelAnimationFrame(inertia); vel = { x: 0, y: 0 };
    if (hand && st && st.phase === 'search') killHand();
    if (ptrs.size === 1) gest = { sx: e.clientX, sy: e.clientY, t: performance.now(), moved: false, pinch: false, dyMax: 0 };
    else if (ptrs.size === 2) { gest.pinch = true; gest.moved = true; startPinch(); }
  });
  let pinch0 = null;
  function startPinch() { const [a, b] = [...ptrs.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, s: cam.s, tx: cam.tx, ty: cam.ty }; }
  stage.addEventListener('pointermove', (e) => {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (!gest) return;
    if (Math.hypot(e.clientX - gest.sx, e.clientY - gest.sy) > 9) gest.moved = true;
    if (st && st.phase === 'dig') { gest.dyMax = Math.max(gest.dyMax, e.clientY - gest.sy); if (gest.dyMax > 50 && Math.abs(e.clientX - gest.sx) < gest.dyMax) { gest = null; doDig(); } return; }
    if (ptrs.size >= 2 && pinch0) {
      const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const ns = Math.min(maxS(), Math.max(minS(), pinch0.s * d / pinch0.d));
      const wx = (pinch0.mx - pinch0.tx) / pinch0.s, wy = (pinch0.my - pinch0.ty) / pinch0.s;
      cam.s = ns; cam.tx = mx - wx * ns; cam.ty = my - wy * ns; apply();
    } else if (ptrs.size === 1 && !gest.pinch) { cam.tx += dx; cam.ty += dy; vel = { x: dx, y: dy }; apply(); }
  });
  function up(e) {
    if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId);
    if (ptrs.size === 1) { startPinch(); pinch0 = null; return; }
    if (ptrs.size > 0 || !gest) return;
    const g = gest; gest = null;
    if (!g.moved && performance.now() - g.t < 450) tap(e.clientX, e.clientY);
    else if (!g.pinch && Math.hypot(vel.x, vel.y) > 2) { (function glide() { vel.x *= .92; vel.y *= .92; cam.tx += vel.x; cam.ty += vel.y; apply(); if (Math.hypot(vel.x, vel.y) > .4) inertia = requestAnimationFrame(glide); })(); }
  }
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('wheel', (e) => { e.preventDefault(); const k = Math.exp(-e.deltaY * .0015); const w = toWorld(e.clientX, e.clientY); cam.s = Math.min(maxS(), Math.max(minS(), cam.s * k)); cam.tx = e.clientX - w.x * cam.s; cam.ty = e.clientY - w.y * cam.s; apply(); }, { passive: false });
  addEventListener('resize', () => { measure(); apply(); });

  // ---------- sounds: Kit set via Shell.sfx; farm-specific sounds synthesised here ----------
  let ac = null;
  function actx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
  document.addEventListener('pointerdown', actx, { once: true, capture: true });
  const tone = (freq, dur, type = 'sine', vol = .18, when = 0, slide = 0) => {
    if (S.muted) return; const a = actx(); if (!a) return; const t0 = a.currentTime + when;
    const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t0); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + dur + .05);
  };
  const noise = (dur, vol = .2, when = 0, lp = 800) => {
    if (S.muted) return; const a = actx(); if (!a) return; const t0 = a.currentTime + when;
    const b = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = a.createBufferSource(); src.buffer = b; const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; const g = a.createGain(); g.gain.value = vol;
    src.connect(fl).connect(g).connect(a.destination); src.start(t0);
  };
  const snd = {
    found: () => { [784, 1047, 1319, 1568].forEach((f, i) => tone(f, .2, 'triangle', .13, i * .06)); },
    wrong: () => { tone(220, .18, 'sawtooth', .09, 0, -90); tone(180, .2, 'square', .05, .05, -60); },
    thud: (w = 0) => { noise(.18, .35, w, 400); tone(90, .16, 'sine', .25, w, -40); },
    reveal: () => { noise(.35, .08, 0, 3000); [523, 659, 784].forEach((f, i) => tone(f, .25, 'sine', .12, .15 + i * .08)); },
    chirp: () => { const b = 2400 + Math.random() * 900; tone(b, .07, 'sine', .035, 0, 600); tone(b + 200, .06, 'sine', .03, .1, 500); }
  };
  let birdTimer;
  function birds() { clearTimeout(birdTimer); birdTimer = setTimeout(() => { if (st && st.phase !== 'over') snd.chirp(); birds(); }, 2500 + Math.random() * 4000); }

  // ---------- riddle card ----------
  function renderCard(stateText, cls) {
    const card = $('riddle'); card.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
    const i = Math.min(st.idx, 2);
    $('r-eyebrow').textContent = tx('riddle', i + 1);
    renderTime();
    $('r-text').textContent = RIDDLES[i][S.lang];
    $('r-dots').innerHTML = [0, 1, 2, 3, 4].map(k => k < st.found ? `<i class="on">✓</i>` : k > 2 ? `<i class="lock">🔒</i>` : `<i>${k + 1}</i>`).join('');
    const rs = $('r-state'); rs.textContent = stateText || ''; rs.className = 'rs ' + (cls || '');
    $('t-hint').textContent = st.hintUsed ? tx('hintUsed') : tx('hint'); $('hint-n').textContent = st.hintUsed ? '0' : '1';
    $('b-hint').disabled = st.hintUsed || st.phase !== 'search';
    $('t-dig').textContent = tx('dig'); $('bar').dir = card.dir;
  }

  function renderTime() { if (!st) return; const s = Math.max(0, Math.ceil(st.time)); const el = $('r-time'); el.textContent = '⏱ ' + tx('time', s); el.classList.toggle('urgent', st.time <= 10); }
  function placeCard() {
    const row = document.querySelector('.lp-hud .row'); const top = row ? Math.round(row.getBoundingClientRect().bottom + 8) : 64;
    $('riddle').style.top = Math.max(56, top) + 'px';
  }

  // ---------- run ----------
  function newRun() {
    marks.innerHTML = ''; fxl.innerHTML = '';
    svg.querySelectorAll('.tg').forEach(n => n.classList.remove('got'));
    st = { phase: 'intro', idx: 0, found: 0, time: RUN_TIME, score: 0, hintUsed: false, wrong: 0, taps: 0, lastFound: null, t0: performance.now(), lastTick: 99 };
    if (cham && cham.destroy) cham.destroy();
    const C = { x: 1702, y: 581, angle: -8, scale: .62 }; // on the visible part of the olive branch
    cham = S.chameleon(world, { x: C.x, y: C.y, scale: C.scale, angle: C.angle, pose: 'branch', palette: { body: '#7f9c50', belly: '#a9c272', spots: '#6a8a40', dark: '#3d5422', eye: '#b9cf85' }, bonus: CHAM_BONUS,
      onFound: (b) => { st.score += b; st.cham = true; hud.score(st.score); const p = toScreen(C.x, C.y); hud.pop(p.x, p.y - 30, '+' + b, { color: '#FF8A4D' }); } });
    $('riddle').classList.remove('hidden'); $('bar').classList.remove('hidden');
    if (!hud) hud = S.hud(null, { score: 0, progress: 1, accent: '#FFD23F', accent2: '#EF5A2F' });
    hud.show(); hud.score(0); hud.progress(1); hud.el.classList.remove('urgent');
    placeCard();
    $('b-dig').disabled = true; $('b-dig').classList.remove('ready');
    renderCard(tx('find'));
    measure();
    cam.s = minS(); cam.tx = innerWidth / 2 - 1000 * cam.s; cam.ty = insetTop; apply();
    $('riddle').classList.add('flip');
    setTimeout(() => { $('riddle').classList.remove('flip'); st.phase = 'search'; renderCard(tx('find')); lastT = performance.now(); requestAnimationFrame(loop); }, 500);
    // tutorial hand within the first second
    setTimeout(() => { if (st.phase === 'search' && st.taps === 0) { const y = (insetTop + innerHeight - insetBot) / 2; hand = S.hand(innerWidth * .7, y, { to: { x: innerWidth * .3, y }, duration: 3600 }); } }, 700);
    birds();
  }

  function loop(now) {
    if (!st || st.phase === 'over') return;
    const dt = Math.min(.1, (now - lastT) / 1000); lastT = now;
    if (st.phase === 'search') {
      st.time -= dt;
      const s = Math.max(0, Math.ceil(st.time));
      if (s <= 10 && s < st.lastTick) { st.lastTick = s; if (s > 0) S.sfx('tick'); }
      hud.progress(st.time / RUN_TIME); hud.el.classList.toggle('urgent', st.time <= 10); renderTime();
      if (st.time <= 0) { st.time = 0; return finish(true); }
    }
    requestAnimationFrame(loop);
  }

  function tap(sx, sy) {
    if (!st || st.phase === 'over') return;
    const w = toWorld(sx, sy);
    if (st.phase !== 'search') return;
    st.taps++;
    const R = RIDDLES[st.idx];
    if (Math.hypot(w.x - R.x, w.y - R.y) < Math.max(R.r, 26 / cam.s)) return onFound(R);
    // wrong tap
    st.wrong++; st.time = Math.max(0, st.time - WRONG_COST);
    snd.wrong(); S.haptic('fail'); renderTime();
    world.classList.remove('shake'); void world.offsetWidth; world.classList.add('shake');
    const x = document.createElement('div'); x.className = 'wrongx'; x.textContent = '✕'; x.style.left = sx + 'px'; x.style.top = sy + 'px'; fx.appendChild(x); setTimeout(() => x.remove(), 650);
    hud.pop(sx, sy - 40, '−2s', { color: '#ff6a5a' });
    renderCard(tx('wrong'), 'bad'); clearTimeout(st.msgT); st.msgT = setTimeout(() => st.phase === 'search' && renderCard(tx('find')), 1300);
  }

  async function onFound(R) {
    st.phase = 'found'; st.found++;
    const pts = PER_CLUE + TIME_BONUS * Math.ceil(st.time); st.score += pts;
    killHand();
    svg.querySelector('#obj-' + R.id + ' .tg').classList.add('got');
    snd.found(); S.haptic('found'); S.sfx('found');
    const sp = toScreen(R.x, R.y);
    hud.pop(sp.x, sp.y - 30, tx('clue'), { big: true, color: '#FFD23F' }); setTimeout(() => hud.pop(sp.x, sp.y + 14, '+' + pts), 260);
    hud.score(st.score);
    for (let i = 0; i < 3; i++) svgEl('circle', { cx: R.x, cy: R.y, r: 30, fill: 'none', stroke: '#fff3a0', 'stroke-width': 6, class: 'sparkle', style: `animation-delay:${i * .15}s` });
    // trail mark: numbered badge + X a little below the object
    const mx = R.x, my = R.y + 48;
    if (st.lastFound) svgEl('path', { d: `M${st.lastFound.x},${st.lastFound.y} Q${(st.lastFound.x + mx) / 2},${Math.min(st.lastFound.y, my) - 120} ${mx},${my}`, stroke: '#7a3f1c', 'stroke-width': 7, fill: 'none', 'stroke-dasharray': '16 14', 'stroke-linecap': 'round', opacity: .8 }, marks);
    st.lastFound = { x: mx, y: my };
    const xg = svgEl('g', { class: 'xmark' }, marks);
    xg.innerHTML = `<g class="xpulse"><path d="M${mx - 22},${my - 22} L${mx + 22},${my + 22} M${mx + 22},${my - 22} L${mx - 22},${my + 22}" stroke="#fff" stroke-width="16" stroke-linecap="round"/><path d="M${mx - 22},${my - 22} L${mx + 22},${my + 22} M${mx + 22},${my - 22} L${mx - 22},${my + 22}" stroke="#e8402f" stroke-width="10" stroke-linecap="round"/></g><circle cx="${mx + 34}" cy="${my - 30}" r="17" fill="#e8552f" stroke="#fff" stroke-width="4"/><text x="${mx + 34}" y="${my - 24}" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="18" fill="#fff">${st.found}</text>`;
    renderCard(tx('found'), 'good');
    await centerOn(mx, my, Math.max(cam.s, Math.min(maxS(), minS() * 1.5)), 550);
    st.phase = 'dig'; st.digAt = { x: mx, y: my };
    $('b-dig').disabled = false; $('b-dig').classList.add('ready'); $('b-hint').disabled = true;
    const p = toScreen(mx, my); hand = S.hand(p.x, p.y - 50, { to: { x: p.x, y: p.y + 40 }, duration: 20000 });
  }

  async function doDig() {
    if (!st || st.phase !== 'dig') return;
    st.phase = 'reveal'; killHand();
    $('b-dig').disabled = true; $('b-dig').classList.remove('ready');
    const p = toScreen(st.digAt.x, st.digAt.y);
    const sh = document.createElement('div'); sh.className = 'shovel'; sh.textContent = '⛏️'; sh.style.left = p.x + 'px'; sh.style.top = p.y + 'px'; fx.appendChild(sh);
    for (let k = 0; k < 3; k++) setTimeout(() => { snd.thud(); S.haptic('light'); dirtBurst(p.x, p.y, 14); }, k * 300);
    await wait(950); sh.remove();
    // hole in the ground
    svgEl('ellipse', { cx: st.digAt.x, cy: st.digAt.y + 6, rx: 40, ry: 16, fill: '#5a3a1e' }, marks);
    svgEl('ellipse', { cx: st.digAt.x, cy: st.digAt.y + 2, rx: 30, ry: 10, fill: '#3b2412' }, marks);
    snd.reveal();
    const last = st.idx >= 2;
    const sc = document.createElement('div'); sc.className = 'scroll'; sc.textContent = last ? '🔒 4' : '📜 ' + (st.idx + 2); sc.style.left = p.x + 'px'; sc.style.top = p.y + 'px'; sc.style.transform = 'translate(-50%,-50%) scale(.2)'; fx.appendChild(sc);
    requestAnimationFrame(() => { sc.style.transform = 'translate(-50%,-120%) scale(1.3) rotate(-6deg)'; });
    await wait(650);
    if (last) {
      sc.textContent = '🔒 ' + tx('locked'); sc.style.width = '170px'; S.sfx('lock'); S.haptic('heavy');
      await wait(1100); sc.remove(); return finish(false);
    }
    const card = $('riddle').getBoundingClientRect();
    sc.style.left = (card.left + card.width / 2) + 'px'; sc.style.top = (card.top + card.height / 2) + 'px'; sc.style.transform = 'translate(-50%,-50%) scale(.4)'; sc.style.opacity = '.2';
    await wait(600); sc.remove();
    st.idx++;
    $('riddle').classList.add('flip'); S.sfx('levelup');
    setTimeout(() => $('riddle').classList.remove('flip'), 500);
    st.phase = 'search'; renderCard(st.idx === 2 ? tx('last') : tx('find'));
    lastT = performance.now();
  }

  function dirtBurst(x, y, n) {
    for (let i = 0; i < n; i++) { const d = document.createElement('div'); d.className = 'dirt'; const a = Math.PI + Math.random() * Math.PI, v = 50 + Math.random() * 90; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.background = ['#8a5a2c', '#a8743f', '#6b4529', '#c9a46a'][i % 4]; d.style.width = d.style.height = (6 + Math.random() * 10) + 'px'; d.style.setProperty('--dx', Math.cos(a) * v + 'px'); d.style.setProperty('--dy', Math.sin(a) * v + 'px'); fx.appendChild(d); setTimeout(() => d.remove(), 950); }
  }
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  function killHand() { if (hand) { (hand.hide || hand.remove || (() => { })).call(hand); hand = null; } }
  function timesUp() { const b = document.createElement('div'); b.className = 'timesup'; b.textContent = tx('timeUp'); fx.appendChild(b); setTimeout(() => b.remove(), 1500); }

  function useHint() {
    if (!st || st.phase !== 'search' || st.hintUsed) return;
    st.hintUsed = true; S.sfx('whoosh'); S.haptic('light'); renderCard(tx('find'));
    const R = RIDDLES[st.idx];
    // ring is offset from the object so the player still has to look
    const ox = R.x + (st.idx % 2 ? -40 : 45), oy = R.y + (st.idx % 2 ? 30 : -35);
    centerOn(ox, oy, Math.max(cam.s, minS() * 1.3), 500);
    const g = svgEl('g', {}, fxl);
    g.innerHTML = `<circle cx="${ox}" cy="${oy}" r="150" fill="url(#glowRing)" class="ring"/><circle cx="${ox}" cy="${oy}" r="130" fill="none" stroke="#fff3a0" stroke-width="7" stroke-dasharray="20 14" class="ring"/>`;
    setTimeout(() => g.remove(), 4500);
    S.track('hint', { riddle: st.idx + 1 });
  }

  async function finish(timeUp) {
    if (st.phase === 'over') return; st.phase = 'over';
    killHand();
    $('b-dig').disabled = true; $('b-hint').disabled = true;
    if (timeUp) { S.sfx('fail'); S.haptic('heavy'); timesUp(); await wait(1300); }
    const left = 5 - st.found;
    $('riddle').classList.add('hidden'); $('bar').classList.add('hidden'); hud.hide();
    const tiles = (i) => ({ en: TX.en.tiles[i], ar: TX.ar.tiles[i] });
    const res = await S.end({
      score: st.score, durationMs: Math.round(performance.now() - st.t0), moves: st.taps, seed: 1, mode: 'rank',
      title: timeUp ? undefined : { en: 'Clue 4 Locked', ar: 'الدليل 4 مقفل' },
      hookLine: { en: '🗝️ ' + TX.en.toTreasure(left), ar: '🗝️ ' + TX.ar.toTreasure(left) },
      lockedTiles: [{ icon: '🧰', label: tiles(0) }, { icon: '⚑', label: tiles(1) }, { icon: '🎒', label: tiles(2) }, { icon: '🗺️', label: tiles(3) }]
    });
    if (res === 'replay') newRun();
  }

  $('b-hint').addEventListener('click', useHint);
  $('b-dig').addEventListener('click', doDig);
  document.addEventListener('lp:lang', () => { if (st && st.phase !== 'over') renderCard(st.phase === 'dig' ? tx('found') : tx('find')); });

  // debug helpers for local testing
  if (new URLSearchParams(location.search).has('debug')) window.__farm = { get st() { return st; }, cam, RIDDLES, toScreen, cham: () => cham, tap, doDig, centerOn };

  // ---------- boot ----------
  measure(); cam.s = minS(); cam.tx = innerWidth / 2 - 1000 * cam.s; cam.ty = 0; apply();
  S.boot({}).then(() => S.start({ game: GAME, title: { en: TX.en.title, ar: TX.ar.title }, hook: { en: TX.en.hook, ar: TX.ar.hook }, onPlay: newRun }));
})();
