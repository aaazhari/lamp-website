/* Farm Hunt — LAMP Play website demo (slug: farm). Riddle + hidden-object hunt, then dig. */
(function () {
  const S = window.Shell, A = window.FarmArt;
  S.config({ game: 'farm' });
  const GAME = 'farm', RUN_TIME = 60, PER_CLUE = 1000, TIME_BONUS = 20, CHAM_BONUS = 500, WRONG_COST = 3;

  /* endless: 12 small things x 16 places. What it is, then where it hides. */
  const THINGS = {
    key: ["I have teeth but never bite.", 'لي أسنان ولا أعضّ.', '<circle cx="-12" r="10" fill="none" stroke="#b9801d" stroke-width="6"/><path d="M-2,0 H22 M14,0 v9 M21,0 v9" stroke="#b9801d" stroke-width="6" fill="none"/>'],
    compass: ["I point north but never take a step.", 'أشير إلى الشمال ولا أخطو خطوة.', '<circle r="19" fill="#c9963a" stroke="#7d5517" stroke-width="3"/><circle r="13" fill="#e7d8b0"/><path d="M0,-11 L4,0 L0,11 L-4,0Z" fill="#b8402c"/>'],
    map: ["I am full of roads but never travel.", 'فيّ طرق كثيرة ولا أسافر.', '<path d="M-22,-13 L20,-16 L24,12 L-20,16Z" fill="#efdcae" stroke="#b48a4a" stroke-width="3"/><path d="M-14,8 C-6,-6 4,6 12,-6" stroke="#c0412c" stroke-width="3" fill="none" stroke-dasharray="4 3"/>'],
    shoe: ["A horse wears me, and people hang me for luck.", 'يلبسني الحصان، ويعلّقني الناس للحظ.', '<path d="M-13,14 C-20,-18 20,-18 13,14" fill="none" stroke="#6f7c88" stroke-width="8"/>'],
    egg: ["I have no door, but a chick walks out of me.", 'لا باب لي، ويخرج مني كتكوت.', '<ellipse rx="12" ry="16" fill="#fff6e6" stroke="#cdb48a" stroke-width="3"/>'],
    bell: ["I have a tongue but I only ring.", 'لي لسان ولا أتكلم، أرنّ فقط.', '<path d="M-15,10 C-10,4 -12,-14 0,-16 C12,-14 10,4 15,10Z" fill="#ffcf3a" stroke="#a8760f" stroke-width="3"/><circle cy="14" r="4" fill="#a8760f"/>'],
    boot: ["I walk all day but only with a friend.", 'أمشي طوال اليوم، ولكن مع رفيقي فقط.', '<path d="M-10,-18 H6 V4 C18,4 20,10 20,16 H-10Z" fill="#8a4b24" stroke="#54290f" stroke-width="3"/>'],
    lamp: ["I eat the dark and never get full.", 'آكل الظلام ولا أشبع.', '<path d="M-9,-8 H9 L12,14 H-12Z" fill="#ffe27a" stroke="#4a3550" stroke-width="3"/><path d="M-8,-9 C-8,-22 8,-22 8,-9" fill="none" stroke="#4a3550" stroke-width="3"/>'],
    apple: ["Green or red, I keep the doctor away.", 'حمراء أو خضراء، أُبعد الطبيب عنك.', '<path d="M0,-8 C-18,-18 -20,14 -5,16 L0,14 L5,16 C20,14 18,-18 0,-8Z" fill="#e2332b" stroke="#8d1710" stroke-width="3"/><path d="M0,-9 q2,-9 9,-10" stroke="#4d7a2a" stroke-width="4" fill="none"/>'],
    clock: ["I have two hands but I cannot clap.", 'لي عقربان ولا ألدغ.', '<circle r="17" fill="#fff" stroke="#2f3f66" stroke-width="4"/><path d="M0,-10 V0 L8,5" stroke="#2f3f66" stroke-width="3" fill="none"/>'],
    brush: ["I have many hairs but no head.", 'لي شعر كثير ولا رأس لي.', '<path d="M-22,-4 H2 V4 H-22Z" fill="#c8803a" stroke="#6e3d12" stroke-width="2"/><path d="M2,-9 H20 V9 H2Z" fill="#3a6bd8" stroke="#1d3a80" stroke-width="3"/>'],
    gift: ["Open me and someone smiles.", 'افتحني فيبتسم أحدهم.', '<rect x="-16" y="-11" width="32" height="26" rx="3" fill="#8b4bd6" stroke="#4d2286" stroke-width="3"/><path d="M0,-11 V15 M-16,-1 H16 M0,-11 q-12,-12 -12,0 M0,-11 q12,-12 12,0" stroke="#ffd25a" stroke-width="4" fill="none"/>']
  };
  const SPOTS = [
    [418, 560, "I'm with the man who guards the wheat.", 'أنا عند حارس القمح.'], [610, 365, "Four arms turn above me.", 'أربع أذرع تدور فوقي.'], [880, 575, "Olives could fall on me.", 'قد يسقط عليّ الزيتون.'],
    [1120, 672, "I'm waiting at the big red door.", 'أنتظر عند الباب الأحمر الكبير.'], [1462, 660, "I'm beside the tall silver tower.", 'أنا بجانب البرج الفضي.'], [880, 862, "One wheel sleeps next to me.", 'عجلة واحدة تنام بجانبي.'],
    [1004, 792, "Wooden boxes are my neighbours.", 'جيراني صناديق من خشب.'], [470, 985, "I can hear deep water.", 'أسمع ماءً عميقًا.'], [800, 1268, "Yellow faces look at the sun above me.", 'وجوه صفراء تنظر إلى الشمس فوقي.'],
    [262, 1150, "I'm in the orange garden.", 'أنا في الحديقة البرتقالية.'], [350, 1372, "Two big wheels stand by me.", 'تقف بجانبي عجلتان كبيرتان.'], [1300, 1228, "Soft white friends are all around me.", 'حولي أصدقاء بيض ناعمون.'],
    [988, 1150, "I'm where the sheep drink.", 'أنا حيث تشرب الخراف.'], [1590, 1335, "Two ducks can see me.", 'بطّتان ترياني.'], [1560, 902, "I'm asleep in the animals' lunch.", 'أنام في غداء الحيوانات.'], [1890, 985, "Round gold rolls stand near me.", 'بجانبي لفائف ذهبية مستديرة.']];
  const levelTime = (l) => Math.max(18, Math.round(42 - l * 1.4)), nDecoy = (l) => Math.min(13, 3 + l), size = (l) => Math.max(.82, 1.25 - l * .035);
  const TX = {
    en: { title: 'Farm Hunt', hook: '3 riddles. 60 seconds. Find each answer hidden on the farm, then dig for the next clue.', riddle: (i) => `RIDDLE ${i} / 3`, find: 'Pan and pinch to search, then tap the answer.', found: 'Found it! Swipe down on the ✕ to dig.', wrong: 'Not this one! −3 s', hint: 'Hint', hintUsed: 'Used', dig: 'Dig here', clue: '+1 CLUE', last: 'Last riddle — hurry!', locked: 'Clue 4 · locked', time: (s) => `${s}s`, toTreasure: (n) => `${n} riddles to the treasure`, tiles: ['The full 5-clue trail and the treasure chest', 'Team vs team hunt', 'The real farm with team kits', 'Your own venue drawn as the map'], hand: 'Drag to look around', timeUp: "Time's up!" },
    ar: { title: 'صيد المزرعة', hook: '3 ألغاز. 60 ثانية. ابحث عن كل جواب مخبّأ في المزرعة، ثم احفر لتجد الدليل التالي.', riddle: (i) => `اللغز ${i} من 3`, find: 'اسحب وكبّر للبحث، ثم اضغط على الجواب.', found: 'وجدته! اسحب للأسفل على ✕ لتحفر.', wrong: 'ليس هذا! −3 ث', hint: 'تلميح', hintUsed: 'استُخدم', dig: 'احفر هنا', clue: '+1 دليل', last: 'اللغز الأخير — أسرع!', locked: 'الدليل 4 · مقفل', time: (s) => `${s} ث`, toTreasure: (n) => `${n === 2 ? 'لغزان' : n + ' ألغاز'} تفصلك عن الكنز`, tiles: ['المسار الكامل بخمسة أدلة وصندوق الكنز', 'صيد فريق ضد فريق', 'المزرعة الحقيقية مع عُدّة لكل فريق', 'مكانك أنت مرسوماً كخريطة'], hand: 'اسحب لتتجوّل', timeUp: 'انتهى الوقت!' }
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
    if (0) { gest.dyMax = Math.max(gest.dyMax, e.clientY - gest.sy); if (gest.dyMax > 50 && Math.abs(e.clientX - gest.sx) < gest.dyMax) { gest = null; } return; }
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
  const AR = () => S.lang === 'ar';
  function renderCard(stateText, cls) {
    const card = $('riddle'); card.dir = AR() ? 'rtl' : 'ltr';
    $('r-eyebrow').textContent = (AR() ? 'المستوى ' : 'LEVEL ') + st.level;
    renderTime();
    $('r-text').textContent = st.q ? st.q.text[AR() ? 1 : 0] : '';
    $('r-dots').innerHTML = '<b style="color:#d8432f;letter-spacing:2px;font-size:17px;white-space:nowrap">' + '❤'.repeat(st.hearts) + '♡'.repeat(3 - st.hearts) + '</b>';
    const rs = $('r-state'); rs.textContent = stateText || ''; rs.className = 'rs ' + (cls || '');
    $('t-hint').textContent = tx('hint'); $('hint-n').textContent = st.hints;
    $('b-hint').disabled = !st.hints || st.phase !== 'search';
    $('bar').dir = card.dir;
  }
  // ---------- a level: one thing to find, the others are there to fool you ----------
  function deal() {
    const ks = Object.keys(THINGS).sort(() => Math.random() - .5), n = nDecoy(st.level), sp = SPOTS.map((_, i) => i).sort(() => Math.random() - .5);
    if (st.last) { ks.splice(ks.indexOf(st.last[0]), 1); ks.push(st.last[0]); sp.splice(sp.indexOf(st.last[1]), 1); sp.push(st.last[1]); }
    st.last = [ks[0], sp[0]]; marks.innerHTML = ''; fxl.innerHTML = '';
    const z = size(st.level);
    for (let i = 0; i <= Math.min(n, sp.length - 1); i++) {
      const k = i < ks.length ? ks[i] : ks[1 + i % (ks.length - 1)], [x, y] = SPOTS[sp[i]], g = svgEl('g', { transform: `translate(${x},${y}) rotate(${(Math.random() - .5) * 50 | 0}) scale(${z})` }, marks);
      g.innerHTML = THINGS[k][2];
      if (!i) { st.node = g; st.q = { id: k, x, y, r: 46, text: [THINGS[k][0] + ' ' + SPOTS[sp[0]][2], THINGS[k][1] + ' ' + SPOTS[sp[0]][3]] }; }
    }
    st.max = st.time = levelTime(st.level); st.lastTick = 99; LP.up(st.level);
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
    st = { phase: 'intro', level: LP.level, hearts: 3, hints: 2, streak: 0, found: 0, time: 40, score: 0, wrong: 0, taps: 0, lastFound: null, t0: performance.now(), lastTick: 99 };
    svg.querySelectorAll('.target').forEach(n => n.style.display = 'none'); deal();
    if (cham && cham.destroy) cham.destroy();
    const C = { x: 1702, y: 581, angle: -8, scale: .62 }; // on the visible part of the olive branch
    cham = S.chameleon(world, { x: C.x, y: C.y, scale: C.scale, angle: C.angle, pose: 'branch', palette: { body: '#7f9c50', belly: '#a9c272', spots: '#6a8a40', dark: '#3d5422', eye: '#b9cf85' }, bonus: CHAM_BONUS,
      onFound: (b) => { st.score += b; st.cham = true; hud.score(st.score); const p = toScreen(C.x, C.y); hud.pop(p.x, p.y - 30, '+' + b, { color: '#FF8A4D' }); } });
    $('riddle').classList.remove('hidden'); $('bar').classList.remove('hidden');
    if (!hud) hud = S.hud(null, { score: 0, progress: 1, accent: '#FFD23F', accent2: '#EF5A2F' });
    hud.show(); hud.score(0); hud.progress(1); hud.el.classList.remove('urgent');
    placeCard();
    renderCard(tx('find'));
    measure();
    cam.s = minS(); cam.tx = innerWidth / 2 - 1000 * cam.s; cam.ty = insetTop; apply();
    $('riddle').classList.add('flip');
    setTimeout(() => { $('riddle').classList.remove('flip'); st.phase = 'search'; renderCard(tx('find')); lastT = performance.now(); requestAnimationFrame(loop); }, 500);
    // tutorial hand within the first second
    setTimeout(() => { if (st.phase === 'search' && st.taps === 0 && st.level === 1) { const y = (insetTop + innerHeight - insetBot) / 2; hand = S.hand(innerWidth * .7, y, { to: { x: innerWidth * .3, y }, duration: 3600 }); } }, 700);
    birds();
  }

  function loop(now) {
    if (!st || st.phase === 'over') return;
    const dt = Math.min(.1, (now - lastT) / 1000); lastT = now;
    if (st.phase === 'search') {
      st.time -= dt;
      const s = Math.max(0, Math.ceil(st.time));
      if (s <= 10 && s < st.lastTick) { st.lastTick = s; if (s > 0) S.sfx('tick'); }
      hud.progress(st.time / st.max); hud.el.classList.toggle('urgent', st.time <= 10); renderTime();
      if (st.time <= 0) { st.time = 0; lost(); if (st.hearts <= 0) return; }
    }
    requestAnimationFrame(loop);
  }

  function tap(sx, sy) {
    if (!st || st.phase === 'over') return;
    const w = toWorld(sx, sy);
    if (st.phase !== 'search') return;
    st.taps++;
    const R = st.q;
    if (Math.hypot(w.x - R.x, w.y - R.y) < Math.max(R.r, 26 / cam.s)) return onFound(R);
    // wrong tap
    st.wrong++; st.streak = 0; st.time = Math.max(0, st.time - WRONG_COST);
    snd.wrong(); S.haptic('fail'); renderTime();
    world.classList.remove('shake'); void world.offsetWidth; world.classList.add('shake');
    const x = document.createElement('div'); x.className = 'wrongx'; x.textContent = '✕'; x.style.left = sx + 'px'; x.style.top = sy + 'px'; fx.appendChild(x); setTimeout(() => x.remove(), 650);
    hud.pop(sx, sy - 40, '−3s', { color: '#ff6a5a' });
    renderCard(tx('wrong'), 'bad'); clearTimeout(st.msgT); st.msgT = setTimeout(() => st.phase === 'search' && renderCard(tx('find')), 1300);
  }

  function lost() {
    st.hearts--; st.streak = 0; S.sfx('fail'); S.haptic('heavy'); timesUp();
    if (st.hearts <= 0) return finish();
    st.max = st.time = levelTime(st.level); st.lastTick = 99; renderCard(tx('find')); ring();
  }
  async function onFound(R) {
    st.phase = 'found'; st.found++; st.streak++;
    const pts = 500 + TIME_BONUS * Math.ceil(st.time) + 100 * Math.min(5, st.streak - 1); st.score += pts;
    killHand(); fxl.innerHTML = '';
    snd.found(); S.haptic('found'); S.sfx('found');
    for (let i = 0; i < 3; i++) svgEl('circle', { cx: R.x, cy: R.y, r: 30, fill: 'none', stroke: '#fff3a0', 'stroke-width': 6, class: 'sparkle', style: `animation-delay:${i * .15}s` });
    hud.score(st.score); $('b-hint').disabled = true;
    await centerOn(R.x, R.y, Math.max(cam.s, Math.min(maxS(), minS() * 1.5)), 380); if (st.phase !== 'found') return;
    const p = toScreen(R.x, R.y);
    hud.pop(p.x, p.y - 50, '+' + pts, { big: true, color: '#FFD23F' });
    const sh = document.createElement('div'); sh.className = 'shovel'; sh.textContent = '⛏️'; sh.style.left = p.x + 'px'; sh.style.top = p.y + 'px'; fx.appendChild(sh);
    for (let k = 0; k < 2; k++) setTimeout(() => { snd.thud(); S.haptic('light'); dirtBurst(p.x, p.y, 14); }, k * 260);
    await wait(640); sh.remove(); if (st.phase !== 'found') return; snd.reveal();
    const lv = document.createElement('div'); lv.className = 'timesup'; st.level++; lv.textContent = (AR() ? 'المستوى ' : 'LEVEL ') + st.level; fx.appendChild(lv); setTimeout(() => lv.remove(), 1300);
    if (st.level % 3 === 0) st.hints++; if (st.level % 5 === 0) st.hearts = Math.min(3, st.hearts + 1);
    deal(); $('riddle').classList.add('flip'); S.sfx('levelup'); setTimeout(() => $('riddle').classList.remove('flip'), 500);
    st.phase = 'search'; renderCard(tx('find')); lastT = performance.now();
  }

  function dirtBurst(x, y, n) {
    for (let i = 0; i < n; i++) { const d = document.createElement('div'); d.className = 'dirt'; const a = Math.PI + Math.random() * Math.PI, v = 50 + Math.random() * 90; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.background = ['#8a5a2c', '#a8743f', '#6b4529', '#c9a46a'][i % 4]; d.style.width = d.style.height = (6 + Math.random() * 10) + 'px'; d.style.setProperty('--dx', Math.cos(a) * v + 'px'); d.style.setProperty('--dy', Math.sin(a) * v + 'px'); fx.appendChild(d); setTimeout(() => d.remove(), 950); }
  }
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  function killHand() { if (hand) { (hand.hide || hand.remove || (() => { })).call(hand); hand = null; } }
  function timesUp() { const b = document.createElement('div'); b.className = 'timesup'; b.textContent = tx('timeUp'); fx.appendChild(b); setTimeout(() => b.remove(), 1500); }

  function ring() {
    const R = st.q, ox = R.x + 45, oy = R.y - 35; centerOn(ox, oy, Math.max(cam.s, minS() * 1.3), 500);
    const g = svgEl('g', {}, fxl);
    g.innerHTML = `<circle cx="${ox}" cy="${oy}" r="150" fill="url(#glowRing)" class="ring"/><circle cx="${ox}" cy="${oy}" r="130" fill="none" stroke="#fff3a0" stroke-width="7" stroke-dasharray="20 14" class="ring"/>`;
    setTimeout(() => g.remove(), 4500);
  }
  function useHint() {
    if (!st || st.phase !== 'search' || !st.hints) return;
    st.hints--; S.sfx('whoosh'); S.haptic('light'); renderCard(tx('find')); ring();
  }

  async function finish() {
    if (st.phase === 'over') return; st.phase = 'over';
    killHand();
    $('b-hint').disabled = true; await wait(1300);
    $('riddle').classList.add('hidden'); $('bar').classList.add('hidden'); hud.hide();
    const res = await S.end({
      score: st.score, durationMs: Math.round(performance.now() - st.t0), moves: st.taps, seed: 1, mode: 'rank',
      hookLine: { en: `One more find to level ${st.level + 1}`, ar: `اكتشاف واحد إلى المستوى ${st.level + 1}` }
    });
    if (res === 'replay') newRun();
  }

  $('b-hint').addEventListener('click', useHint);
  LP.state = () => ({ score: st ? st.score : 0, level: st ? st.level : LP.level });
  document.addEventListener('lp:lang', () => { if (st && st.phase !== 'over') renderCard(tx('find')); });

  // debug helpers for local testing
  if (new URLSearchParams(location.search).has('debug')) window.__farm = { get st() { return st; }, cam, toScreen, cham: () => cham, tap, centerOn };

  // ---------- boot ----------
  measure(); cam.s = minS(); cam.tx = innerWidth / 2 - 1000 * cam.s; cam.ty = 0; apply();
  S.boot({}).then(() => S.start({ game: GAME, title: { en: TX.en.title, ar: TX.ar.title }, hook: { en: TX.en.hook, ar: TX.ar.hook }, onPlay: newRun }));
})();
