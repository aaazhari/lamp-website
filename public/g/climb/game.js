/* THE CLIMB — LAMP Play website demo (slug: climb)
   An arcade tower climber fuelled by real work. Canvas 2D, no dependencies.
   Uses the Kit Shell API (Part B); runs on the local stand-in until the real Kit is posted. */
(function () {
  "use strict";
  const GAME = "climb";
  const $ = id => document.getElementById(id);
  const cv = $("c"), ctx = cv.getContext("2d"), app = $("app");
  Shell.mount(app);

  /* ---------------- i18n ---------------- */
  const S = {
    en: { title: "THE CLIMB", hook: "Real work powers every jump. Close deals, finish training, delight customers — then climb the tower to Platinum.",
      workT: "YOUR WORKDAY", workS: "Real work fuels your climb. Tap each card.", deal: "Close a deal", dealS: "A client signed today", dealR: "+3 jumps",
      train: "Finish a training", trainS: "Compliance module done", trainR: "Boost", star: "5-star customer", starS: "Rated 5★ after a visit", starR: "Shield",
      go: "Clock in & climb ▶", score: "SCORE", lvl: "LEVEL", floor: "FLOOR", jumps: n => `⚡ ${n} jumps`, boost: "Boost", boostS: "+2 floors · tap", shield: "Shield", shieldS: "survive a miss",
      magnet: "Magnet", magnetS: "find it on the way", magnetOn: "pulling coins", used: "used", ready: "ready", active: "active",
      chip: p => `Platinum Skyline · ${p}%`, tap: "Tap to jump", perfect: "PERFECT", good: "GOOD", miss: "MISS", combo: n => `COMBO ×${n}`,
      saved: "SHIELD SAVED YOU", levelup: "LEVEL UP", silver: "SILVER", gold: "GOLD", platinum: "PLATINUM", diamond: "DIAMOND",
      magnetGot: "New account opened → Magnet!", passed: n => `You passed ${n}!`, ghostTop: n => `${n} reached Platinum!`, coinJump: "6 deal coins → +1 jump",
      outJ: "Out of jumps — real work brings more", autoBoost: "Boost fired!", timeUp: "Shift over", reached: "PLATINUM REACHED",
      near: n => `<b>${n} floor${n == 1 ? "" : "s"}</b> to Platinum`, nearWin: "You reached <b>Platinum</b>!", sub: "Platinum Skyline — new map locked",
      tiles: [["💎", "Diamond tower"], ["🏢", "Branch team climbs"], ["📅", "Weekly live events"], ["🏆", "Real trophies and pins"], ["📊", "Your KPIs connected"]],
      ctaT: "THE CLIMB", ctaL: "Your sales, service and training targets as an arcade tower. Real work earns the jumps.", head: "PLATINUM SKYLINE", ghost: "Sara", platLine: "PLATINUM · FLOOR 24", fl: "FL" },
    ar: { title: "التسلّق", hook: "العمل الحقيقي يشحن كل قفزة. أغلق صفقات، أنهِ تدريبك، أسعد عملاءك — ثم تسلّق البرج إلى البلاتيني.",
      workT: "يوم عملك", workS: "عملك الحقيقي وقود تسلّقك. اضغط كل بطاقة.", deal: "أغلق صفقة", dealS: "عميل وقّع اليوم", dealR: "+3 قفزات",
      train: "أنهِ تدريباً", trainS: "اكتملت وحدة الامتثال", trainR: "دفعة", star: "عميل بخمس نجوم", starS: "تقييم 5★ بعد زيارة", starR: "درع",
      go: "سجّل حضورك وتسلّق ◀", score: "النقاط", lvl: "المستوى", floor: "الطابق", jumps: n => `⚡ ${n} قفزة`, boost: "دفعة", boostS: "+طابقان · اضغط", shield: "درع", shieldS: "ينقذك من سقطة",
      magnet: "مغناطيس", magnetS: "تجده في الطريق", magnetOn: "يجذب العملات", used: "استُخدم", ready: "جاهز", active: "مفعّل",
      chip: p => `أفق البلاتيني · ${p}%`, tap: "اضغط للقفز", perfect: "ممتاز", good: "جيد", miss: "فاتتك", combo: n => `سلسلة ×${n}`,
      saved: "الدرع أنقذك", levelup: "مستوى جديد", silver: "فضي", gold: "ذهبي", platinum: "بلاتيني", diamond: "ماسي",
      magnetGot: "حساب جديد ← مغناطيس!", passed: n => `تجاوزت ${n}!`, ghostTop: n => `${n} وصلت إلى البلاتيني!`, coinJump: "6 عملات صفقات ← +1 قفزة",
      outJ: "نفدت القفزات — العمل الحقيقي يجلب المزيد", autoBoost: "انطلقت الدفعة!", timeUp: "انتهت المناوبة", reached: "وصلت إلى البلاتيني",
      near: n => `<b>${n} ${n == 1 ? "طابق" : n == 2 ? "طابقان" : "طوابق"}</b> حتى البلاتيني`, nearWin: "وصلت إلى <b>البلاتيني</b>!", sub: "أفق البلاتيني — خريطة جديدة مقفلة",
      tiles: [["💎", "البرج الماسي"], ["🏢", "تسلّق فرق الفروع"], ["📅", "فعاليات حيّة أسبوعية"], ["🏆", "كؤوس ودبابيس حقيقية"], ["📊", "مؤشرات أدائك مربوطة"]],
      ctaT: "التسلّق", ctaL: "أهداف المبيعات والخدمة والتدريب برج أركيد. العمل الحقيقي يكسب القفزات.", head: "أفق البلاتيني", ghost: "سارة", platLine: "بلاتيني · الطابق 24", fl: "ط" }
  };
  const L = k => S[Shell.lang][k];

  /* ---------------- tuning ---------------- */
  const CFG = {
    STEP: 96, PER_FLOOR: 3, START_FLOOR: 1, BOOST_FLOORS: 2, LEVEL: 9,
    START_JUMPS: 11, DEAL_JUMPS: 3, COINS_PER_JUMP: 6, JT: 0.46,
    speed: i => 170 + 230 * (1 - Math.exp(-i / 60)), width: i => 66 + 50 * Math.exp(-i / 55), GHOST_PACE: 2.45
  };
  const lvOf = i => Math.floor(i / CFG.LEVEL) + 1, baseI = () => G ? G.base : 0, TIERS = ['silver', 'gold', 'platinum', 'diamond'], tier = l => l <= 4 ? L(TIERS[l - 1]) : (Shell.lang === 'ar' ? 'المستوى ' : 'LEVEL ') + l;
  const W = 400; let H = 700, scale = 1, dpr = 1;

  /* ---------------- seeded rng ---------------- */
  let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rr = (a, b) => a + (b - a) * rnd();

  /* ---------------- state ---------------- */
  let G = null;
  function newRun() {
    seed = (Date.now() % 100000) + 7;
    G = { t: 0, state: "ready", plats: [], coins: [], parts: [], cur: 0, mx: W / 2, my: 0, jt: 0, from: 0, to: 0, sq: 0,
      score: 0, combo: 0, best: 0, base: (LP.level - 1) * CFG.LEVEL, jumps: CFG.START_JUMPS, coinsGot: 0, coinBank: 0, boost: 0, shield: 0, magnet: 0, magnetT: 0, lv: LP.level,
      camY: 0, maxI: 0, passed: false, shake: 0, buffered: false, idleT: 0, ended: false,
      magnetPickup: { i: (LP.level - 1) * CFG.LEVEL + 7, got: false }, moves: 0, bands: {}, cham: null, handOff: null, tapped: false, boostT: 0, boostFrom: 0, boostTo: 0, fallFrom: 0 };
    const b = G.base; G.cur = G.maxI = b; grow(b + 24);
    Object.assign(G.plats[b], { x: W / 2, v: 0, w: 150, moving: false });
    G.my = standY(b); G.camY = G.my - camOffset();
    activate(b + 1);
    // chameleon on the left tower ledge of floor 19 (between floors 18 and 20)
    G.cham = Shell.chameleon(null, { x: 22, y: 0, scale: 0.78, angle: 0, palette: { body: "#3a2a66", belly: "#4d3a85", spot: "#6b56b0", eye: "#cdbcff" } });
    G.chamWorldY = floorY(floorOf(G.base + 12)) + 14;
  }
  function grow(to) { for (let i = G.plats.length ? G.plats.length : G.base; i <= to; i++) G.plats[i] = makePlat(i); }
  const floorY = f => (f - CFG.START_FLOOR) * CFG.PER_FLOOR * CFG.STEP - CFG.STEP * 0.5;
  const platY = i => i * CFG.STEP;
  const standY = i => platY(i) + 7 + 19;
  const floorOf = i => CFG.START_FLOOR + Math.floor(i / CFG.PER_FLOOR);
  const camOffset = () => H * 0.36;
  function makePlat(i) {
    return { i, y: platY(i), x: W / 2, w: CFG.width(i), v: CFG.speed(i), dir: 1, moving: false, goal: i > 0 && i % CFG.LEVEL === 0, gold: i % 4 === 2, landT: -9 };
  }
  function activate(i) {
    const p = G.plats[i]; if (!p) return;
    p.moving = true; p.dir = rnd() < 0.5 ? 1 : -1; p.x = p.dir > 0 ? p.w / 2 + 8 : W - p.w / 2 - 8;
    // coin(s) in the gap below this platform, near the player's column
    const gy = (platY(i - 1) + platY(i)) / 2 + 6;
    if (rnd() < 0.6) G.coins.push({ x: clamp(G.mx + rr(-120, 120), 40, W - 40), y: gy, got: false, fly: 0 });
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function platXAt(p, dt, wantDir) { // predicted x after dt (ping-pong)
    if (!p.moving) return wantDir ? [p.x, p.dir] : p.x;
    let x = p.x, d = p.dir, rem = dt; const lo = p.w / 2 + 6, hi = W - p.w / 2 - 6;
    while (rem > 0) { const lim = d > 0 ? hi : lo, need = Math.abs(lim - x) / p.v; if (need >= rem) { x += d * p.v * rem; rem = 0; } else { x = lim; d = -d; rem -= need; } }
    return wantDir ? [x, d] : x;
  }

  /* ---------------- input ---------------- */
  function toLogical(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  cv.addEventListener("pointerdown", e => {
    e.preventDefault(); if (!G || G.state === "ready" || G.ended) return;
    const p = toLogical(e);
    const wy = G.camY + H - p.y; // world y
    if (chamHit(p.x, wy)) return;
    tap();
  });
  function chamHit(x, wy) {
    if (!G.cham || G.cham.found) return false;
    if (Math.hypot(x - 26, wy - G.chamWorldY) < 30) { G.cham.find(G.t); G.score += 500; G.jumps += 2; pop(26 + 30, G.chamWorldY + 30, "+500 · +2 ⚡", "big"); return true; }
    return false;
  }
  function tap() {
    if (G.handOff) { G.handOff(); G.handOff = null; }
    if (G.won) return;
    G.tapped = true;
    if (G.state === "idle") jump();
    else if ((G.state === "jump" && G.jt > CFG.JT * 0.72) || (G.state === "fall" && G.jt > 0.25)) G.buffered = true;
  }
  function jump() {
    if (G.jumps <= 0) return;
    G.jumps--; G.moves++; G.state = "jump"; G.jt = 0; G.from = standY(G.cur); G.to = standY(G.cur + 1);
    G.sq = -0.25; Shell.tone(330, .12, "square", .06, 0, 660); Shell.haptic("light");
  }

  /* ---------------- power-ups ---------------- */
  $("pu-boost").addEventListener("pointerdown", e => { e.stopPropagation(); e.preventDefault(); useBoost(false); });
  function useBoost(auto) {
    if (!G || G.boost <= 0 || G.state !== "idle") return false; grow(G.cur + 24);
    G.boost--; G.state = "boost"; G.boostT = 0; G.boostFrom = G.my; G.boostTo = G.cur + CFG.BOOST_FLOORS * CFG.PER_FLOOR;
    for (let k = G.cur + 1; k <= G.boostTo; k++) { const p = G.plats[k]; if (p) { p.moving = false; p.x = clamp(G.mx + rr(-50, 50), p.w / 2 + 6, W - p.w / 2 - 6); } }
    G.plats[G.boostTo].x = clamp(G.mx, G.plats[G.boostTo].w / 2 + 6, W - G.plats[G.boostTo].w / 2 - 6);
    for (let k = G.cur + 2; k <= G.boostTo; k += 2) G.coins.push({ x: clamp(G.mx + rr(-60, 60), 40, W - 40), y: (platY(k - 1) + platY(k)) / 2, got: false, fly: 0 });
    Shell.sfx("levelup"); Shell.haptic("heavy"); if (auto) toast(L("autoBoost")); pop(G.mx, G.my + 40, "BOOST", "big");
    updTray(); return true;
  }

  /* ---------------- effects ---------------- */
  function burst(x, y, n, cols, sp) { for (let k = 0; k < n; k++) { const a = rnd() * Math.PI * 2, s = (sp || 160) * (0.4 + rnd()); G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s + 60, life: 0.6 + rnd() * 0.4, max: 1, c: cols[k % cols.length], r: 2 + rnd() * 3 }); } }
  function pop(wx, wy, txt, cls) {
    const r = cv.getBoundingClientRect(), sx = wx * r.width / W, sy = (H - (wy - G.camY)) * r.height / H;
    const d = document.createElement("div"); d.className = "pop " + (cls || ""); d.textContent = txt; d.style.left = sx + "px"; d.style.top = sy + "px";
    $("pops").appendChild(d); setTimeout(() => d.remove(), 1000);
  }
  function toast(m) { Shell.toast(m); }
  function banner(small, big) { const b = $("banner"); $("banS").textContent = small; $("banT").textContent = big; b.classList.remove("on"); void b.offsetWidth; b.classList.add("on"); }

  /* ---------------- update ---------------- */
  function step(dt) {
    if (!G || G.state === "ready" || G.ended) return;
    G.t += dt;
    if (G.plats.length < G.cur + 14) grow(G.cur + 24);
    // moving platform
    const np = G.plats[G.cur + 1];
    if (np && np.moving) { const r = platXAt(np, dt, true); np.x = r[0]; np.dir = r[1]; }
    // player
    if (G.state === "idle") {
      G.my = standY(G.cur); G.idleT += dt;
      if (G.buffered) { G.buffered = false; jump(); }
      else if (G.jumps <= 0 && !G.won) { if (G.boost > 0) useBoost(true); else return endRun("out"); }
    } else if (G.state === "jump") {
      G.jt += dt; const u = Math.min(1, G.jt / CFG.JT);
      G.my = G.from + (G.to - G.from) * u + Math.sin(Math.PI * u) * 46;
      if (u >= 1) resolveLanding();
    } else if (G.state === "fall") {
      G.jt += dt; const u = Math.min(1, G.jt / 0.4);
      G.my = G.fallFrom + (standY(G.cur) - G.fallFrom) * (u * u);
      if (u >= 1) { G.state = "idle"; G.sq = 0.3; G.idleT = 0; Shell.tone(120, .1, "triangle", .08); }
    } else if (G.state === "boost") {
      G.boostT += dt; const u = Math.min(1, G.boostT / 1.5), e = 1 - Math.pow(1 - u, 3);
      G.my = G.boostFrom + (standY(G.boostTo) - G.boostFrom) * e;
      if (rnd() < 0.8) G.parts.push({ x: G.mx + rr(-8, 8), y: G.my - 18, vx: rr(-30, 30), vy: -rr(80, 160), life: .5, max: .5, c: rnd() < .5 ? "#ff8a4d" : "#ffd36b", r: 3 + rnd() * 3 });
      const reachI = Math.floor((G.my - 26) / CFG.STEP); if (reachI > G.maxI) onReach(reachI, true);
      if (u >= 1) { G.cur = G.boostTo; G.state = "idle"; G.sq = 0.3; G.idleT = 0; onReach(G.cur, true); activate(G.cur + 1); }
    }
    G.sq *= Math.pow(0.0005, dt);
    // coins
    for (const c of G.coins) {
      if (c.got) { c.fly += dt; continue; }
      const dx = G.mx - c.x, dy = G.my - c.y, d = Math.hypot(dx, dy);
      const pull = (G.magnet && d < 170) || G.state === "boost";
      if (pull && d > 1) { const s = Math.min(d, (G.state === "boost" ? 900 : 520) * dt); c.x += dx / d * s; c.y += dy / d * s; }
      if (d < 28) collectCoin(c);
    }
    G.coins = G.coins.filter(c => !c.got || c.fly < 0.5);
    // magnet pickup (New account opened)
    const mp = G.magnetPickup; if (!mp.got && G.cur >= mp.i) { mp.got = true; G.magnet = 1; G.magnetT = 10; toast(L("magnetGot")); Shell.sfx("levelup"); pop(G.mx, G.my + 40, "🧲", "big"); updTray(); }
    if (G.magnet) { G.magnetT -= dt; if (G.magnetT <= 0) { G.magnet = 0; G.magnetUsed = 1; updTray(); } }
    // ghost teammate
    const gi = ghostI();
    if (!G.passed && G.cur > gi + 0.5 && G.t > 3) { G.passed = true; G.score += 200; toast(L("passed")(L("ghost"))); Shell.sfx("combo", 6); }
    // particles
    for (const p of G.parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 380 * dt; }
    G.parts = G.parts.filter(p => p.life > 0);
    // camera
    const target = G.my - camOffset();
    G.camY += (target - G.camY) * Math.min(1, dt * (G.state === "boost" ? 9 : 5));
    G.shake *= Math.pow(0.001, dt);
    // hint boost after 12s unused
    $("pu-boost").classList.toggle("ready", G.boost > 0 && G.state === "idle");
  }
  function ghostI() { return G.base + 3 + G.t / CFG.GHOST_PACE; }
  function collectCoin(c) {
    c.got = true; c.fly = 0; G.coinsGot++; G.coinBank++; G.score += 50; Shell.sfx("tick"); burst(c.x, c.y, 6, ["#ffd36b", "#fff3c4"], 90);
    if (G.coinBank >= CFG.COINS_PER_JUMP) { G.coinBank = 0; G.jumps++; pop(c.x, c.y + 30, "+1 ⚡", "big"); if (!G.coinTip) { G.coinTip = 1; toast(L("coinJump")); } }
    else pop(c.x, c.y + 20, "+50");
  }
  function resolveLanding() {
    const p = G.plats[G.cur + 1]; const dx = G.mx - p.x; const half = p.w / 2 + 5;
    if (Math.abs(dx) <= half || G.shield > 0) {
      let saved = false;
      if (Math.abs(dx) > half) { G.shield--; saved = true; p.x = G.mx; }
      p.moving = false; p.landT = G.t; G.cur++; G.state = "idle"; G.idleT = 0; G.my = standY(G.cur); G.sq = 0.35;
      const perfect = !saved && Math.abs(dx) <= Math.max(10, p.w * 0.16);
      if (perfect) { G.combo++; const pts = 100 + 50 * Math.min(G.combo, 10) + (p.gold ? 100 : 0); G.score += pts; if (G.combo % 3 === 0) { G.jumps++; pop(G.mx + 60, G.my + 70, "+1 ⚡", "cyan"); } pop(G.mx, G.my + 44, `${L("perfect")} +${pts}`, G.combo > 1 ? "pink" : ""); Shell.sfx("combo", G.combo); Shell.haptic("medium"); burst(G.mx, G.my - 18, 14, ["#ffd36b", "#ff5fb0", "#fff"], 170); }
      else { G.combo = 0; const pts = 60 + (p.gold ? 100 : 0); G.score += pts; pop(G.mx, G.my + 44, saved ? L("saved") : `${L("good")} +${pts}`, saved ? "cyan" : ""); Shell.tone(440, .08, "triangle", .08); burst(G.mx, G.my - 18, 6, ["#ffd36b"], 100); if (saved) { Shell.sfx("clunk"); Shell.haptic("heavy"); updTray(); } }
      G.best = Math.max(G.best, G.combo); updCombo();
      onReach(G.cur, false); activate(G.cur + 1);
    } else {
      G.combo = 0; updCombo(); G.state = "fall"; G.jt = 0; G.fallFrom = G.my; G.shake = 8;
      pop(G.mx, G.my + 30, L("miss"), "red"); Shell.tone(300, .3, "sawtooth", .08, 0, 90); Shell.haptic("heavy");
    }
  }
  function onReach(i, quiet) {
    if (i <= G.maxI) return; const before = floorOf(G.maxI); G.maxI = i; const f = floorOf(i);
    if (f !== before) {
      G.score += 250 * (f - before);
      if (!quiet && lvOf(i) === G.lv) pop(G.mx, G.my + 70, `${L("fl")} ${f}`, "cyan");
    }
    while (lvOf(i) > G.lv) { G.lv++; const l = G.lv, fuel = Math.max(9, 12 - Math.floor(l / 5)); G.jumps = Math.min(22, G.jumps + fuel); G.score += 500; LP.up(l);
      banner((Shell.lang === "ar" ? "المستوى " : "LEVEL ") + l, tier(l)); Shell.sfx("fanfare"); Shell.haptic("success"); burst(W / 2, platY(i), 50, ["#54f0ff", "#fff", "#ffd36b", "#ff5fb0"], 280);
      const gift = l % 3; setTimeout(() => { if (!G || G.ended) return; if (gift === 1) { G.shield = 1; toast("⭐ " + L("star") + " → " + L("shield")); } else if (gift === 2) { G.boost = 1; toast("🎓 " + L("train") + " → " + L("boost")); } else toast("🤝 " + L("deal") + " → +" + fuel + " ⚡"); updTray(); }, 700);
      G.magnetPickup = { i: (l - 1) * CFG.LEVEL + 5, got: l % 2 === 1 }; }
  }

  /* ---------------- HUD ---------------- */
  function updCombo() { const c = $("combo"); if (G.combo >= 2) { c.textContent = L("combo")(G.combo); c.classList.add("on"); c.style.transform = "scale(1.15)"; setTimeout(() => c.style.transform = "", 120); } else c.classList.remove("on"); }
  function updTray() {
    const b = $("pu-boost"), s = $("pu-shield"), m = $("pu-magnet");
    b.classList.toggle("off", G.boost <= 0); b.querySelector("small").textContent = G.boost > 0 ? L("boostS") : L("used");
    s.classList.toggle("off", G.shield <= 0); s.classList.toggle("active", G.shield > 0); s.querySelector("small").textContent = G.shield > 0 ? L("active") + " · " + L("shieldS") : L("used");
    m.classList.toggle("off", !G.magnet); m.classList.toggle("active", !!G.magnet); m.querySelector("small").textContent = G.magnet ? L("magnetOn") : G.magnetUsed ? L("used") : L("magnetS");
  }
  let lastHud = "";
  function hud() {
    const l = lvOf(G.maxI), f = floorOf(G.maxI), prog = (G.maxI % CFG.LEVEL) / CFG.LEVEL;
    const key = [G.score, f, G.jumps, Shell.lang].join("|"); if (key === lastHud) return; lastHud = key;
    $("scoreV").textContent = G.score.toLocaleString("en"); $("floorV").textContent = l; $("barI").style.width = (prog * 100) + "%";
    const j = $("jumps"); j.textContent = L("jumps")(G.jumps); j.classList.toggle("low", G.jumps <= 3);
    $("chip").textContent = tier(l + 1) + " · " + (CFG.LEVEL - G.maxI % CFG.LEVEL) + " ↑";
  }
  function hudLang() {
    $("hud").dir = Shell.dir();
    document.querySelectorAll("#hud [data-t]").forEach(el => { el.textContent = L(el.dataset.t); });
    if (G) updTray(); lastHud = "";
  }

  /* ---------------- rendering ---------------- */
  const sky = { stars: [], far: [], mid: [] };
  (function genScenery() {
    let s2 = 99; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 90; k++) sky.stars.push({ x: r2() * W, y: r2() * 2000, r: r2() * 1.4 + .3, tw: r2() * 6 });
    let x = -10; while (x < W + 40) { const w = 26 + r2() * 40, h = 60 + r2() * 140; sky.far.push({ x, w, h }); x += w - 4; }
    x = -10; while (x < W + 40) { const w = 34 + r2() * 46, h = 90 + r2() * 220; const wins = []; for (let a = 0; a < 26; a++) wins.push(r2() < 0.42); sky.mid.push({ x, w, h, wins, ant: r2() < 0.25 }); x += w + 2; }
  })();
  function resize() {
    const r = app.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    H = Math.round(W * r.height / r.width); scale = cv.width / W;
  }
  window.addEventListener("resize", resize);
  const SY = wy => H - (wy - G.camY);
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function bandCol(f) { return ["#cfd6e6", "#ffd36b", "#54f0ff", "#b98bff", "#ff8fc7"][Math.min(4, Math.floor((f - 1) / 3))]; }

  function render() {
    if (!G) return;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const sh = G.shake > 0.3 ? (rnd() - .5) * G.shake : 0;
    ctx.translate(sh, 0);
    // sky
    const cam = G.camY, g = ctx.createLinearGradient(0, 0, 0, H);
    const k = .5 - .5 * Math.cos(Math.max(0, cam) / (CFG.LEVEL * 5 * CFG.STEP) * Math.PI);
    g.addColorStop(0, lerpC("#1a0f3a", "#0b1238", k)); g.addColorStop(0.6, lerpC("#3a1a5e", "#22185a", k)); g.addColorStop(1, lerpC("#7a2a78", "#3b2a7a", k));
    ctx.fillStyle = g; ctx.fillRect(-10, 0, W + 20, H);
    // stars
    for (const s of sky.stars) { const y = ((s.y - cam * 0.05) % 2000 + 2000) % 2000; if (y > H) continue; ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(G.t * 1.3 + s.tw)); ctx.fillStyle = "#fff"; ctx.fillRect(s.x, y, s.r, s.r); }
    ctx.globalAlpha = 1;
    // moon
    const my = 110 + cam * 0.03; ctx.fillStyle = "rgba(255,240,216,.12)"; ctx.beginPath(); ctx.arc(318, my, 46, 0, 7); ctx.fill(); ctx.fillStyle = "#fff0d8"; ctx.beginPath(); ctx.arc(318, my, 30, 0, 7); ctx.fill();
    ctx.fillStyle = lerpC("#3a1a5e", "#22185a", k); ctx.beginPath(); ctx.arc(330, my - 6, 26, 0, 7); ctx.fill();
    // far skyline (parallax)
    const farBase = H + 40 + cam * 0.12; ctx.fillStyle = "rgba(60,30,100,.85)";
    for (const b of sky.far) ctx.fillRect(b.x, farBase - b.h - 120, b.w, b.h + 400);
    const midBase = H + 80 + cam * 0.28;
    for (const b of sky.mid) {
      const top = midBase - b.h - 60; if (top > H) continue;
      ctx.fillStyle = "#24133f"; ctx.fillRect(b.x, top, b.w, b.h + 600);
      if (b.ant) { ctx.fillRect(b.x + b.w / 2 - 1, top - 18, 2, 18); ctx.fillStyle = Math.sin(G.t * 3) > 0 ? "#ff5fb0" : "#5a2050"; ctx.fillRect(b.x + b.w / 2 - 2, top - 21, 4, 4); }
      ctx.fillStyle = "rgba(255,205,120,.55)"; let n = 0;
      for (let yy = top + 10; yy < Math.min(H, top + b.h + 400); yy += 14) for (let xx = b.x + 5; xx < b.x + b.w - 6; xx += 9) { if (b.wins[n++ % 26]) ctx.fillRect(xx, yy, 4, 6); }
    }
    // tower facade (moves with world)
    ctx.fillStyle = "rgba(20,10,44,.55)"; ctx.fillRect(34, 0, W - 68, H);
    const fy0 = Math.floor((cam - 200) / 48) * 48;
    for (let wy = fy0; wy < cam + H + 60; wy += 48) {
      const sy = SY(wy); for (let c = 0; c < 7; c++) { const lit = ((wy / 48 * 7 + c * 13) % 11) < 3; ctx.fillStyle = lit ? "rgba(255,210,130,.22)" : "rgba(120,90,200,.10)"; ctx.fillRect(52 + c * 46, sy, 22, 26); }
    }
    // tower edges + floor ledges
    ctx.fillStyle = "#2b1c52"; ctx.fillRect(0, 0, 36, H); ctx.fillRect(W - 36, 0, 36, H);
    ctx.fillStyle = "rgba(160,120,255,.14)"; ctx.fillRect(32, 0, 3, H); ctx.fillRect(W - 35, 0, 3, H);
    const fMin = CFG.START_FLOOR + Math.floor((cam - floorY(CFG.START_FLOOR)) / (CFG.STEP * 3)) - 1;
    for (let f = Math.max(CFG.START_FLOOR - 2, fMin); f < fMin + Math.ceil(H / (CFG.STEP * 3)) + 3; f++) {
      const sy = SY(floorY(f)); const col = bandCol(f);
      ctx.fillStyle = "#3b2870"; ctx.fillRect(0, sy, 48, 9); ctx.fillRect(W - 48, sy, 48, 9);
      ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.fillRect(0, sy, 48, 2); ctx.fillRect(W - 48, sy, 48, 2); ctx.globalAlpha = 1;
      ctx.font = "700 13px Poppins,sans-serif"; ctx.fillStyle = col; ctx.textAlign = "center"; ctx.fillText(String(f), W - 18, sy - 6);
    }
    // band labels zones (subtle tint)
    // platinum line
    const nl = lvOf(G.maxI) + 1, py = SY(platY((nl - 1) * CFG.LEVEL));
    if (py > -30 && py < H + 30) {
      const pulse = 0.6 + 0.4 * Math.sin(G.t * 4);
      ctx.fillStyle = `rgba(84,240,255,${0.18 * pulse})`; ctx.fillRect(0, py - 14, W, 28);
      ctx.fillStyle = "#54f0ff"; ctx.fillRect(0, py - 2, W, 4);
      ctx.font = "800 13px Poppins,'Noto Kufi Arabic',sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#bffaff"; ctx.fillText("◆ " + tier(nl) + " ◆", W / 2, py - 18);
    }
    // chameleon (on the floor-19 left ledge)
    if (G.cham) { G.cham.x = 24; G.cham.y = SY(G.chamWorldY); if (G.cham.y > -40 && G.cham.y < H + 40) G.cham.draw(ctx, G.t); }
    // ghost teammate
    drawGhost();
    // platforms
    const iMin = Math.max(0, Math.floor((cam - 60) / CFG.STEP)), iMax = Math.min(G.plats.length - 1, Math.ceil((cam + H + 60) / CFG.STEP));
    for (let i = iMin; i <= iMax; i++) {
      const p = G.plats[i]; if (!p) continue; if (i > G.cur + 1 && G.state !== "boost") continue; if (G.state === "boost" && i > G.boostTo) continue;
      drawPlat(p, i === G.cur + 1 && p.moving);
    }
    // coins
    for (const c of G.coins) {
      const sy = SY(c.y); if (sy < -20 || sy > H + 20) continue;
      if (c.got) { ctx.globalAlpha = 1 - c.fly * 2; }
      const sp = Math.abs(Math.sin(G.t * 4 + c.x)); ctx.fillStyle = "#ffb52e"; ctx.beginPath(); ctx.ellipse(c.x, sy, 10 * (0.35 + 0.65 * sp), 10, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffe28a"; ctx.beginPath(); ctx.ellipse(c.x, sy, 6.5 * (0.35 + 0.65 * sp), 6.5, 0, 0, 7); ctx.fill();
      if (sp > 0.5) { ctx.fillStyle = "#b46a00"; ctx.font = "800 9px Poppins"; ctx.textAlign = "center"; ctx.fillText("$", c.x, sy + 3); }
      ctx.globalAlpha = 1;
    }
    // magnet pickup marker
    if (!G.magnetPickup.got) { const y = SY((platY(G.magnetPickup.i - 1) + platY(G.magnetPickup.i)) / 2 + 30); if (y > -30 && y < H) { ctx.font = "26px sans-serif"; ctx.textAlign = "center"; ctx.globalAlpha = 0.9; ctx.fillText("🧲", W / 2 + Math.sin(G.t * 2) * 60, y); ctx.globalAlpha = 1; } }
    // particles
    for (const p of G.parts) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, SY(p.y), p.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    drawMascot(G.mx, SY(G.my), 1, false);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  function drawPlat(p, live) {
    const sy = SY(p.y), x = p.x - p.w / 2, h = 14;
    const landed = G.t - p.landT < 0.25;
    ctx.fillStyle = live ? "rgba(255,211,107,.22)" : "rgba(255,211,107,.12)"; rrect(x - 6, sy - h / 2 - 6, p.w + 12, h + 12, 13); ctx.fill();
    const gr = ctx.createLinearGradient(0, sy - h / 2, 0, sy + h / 2);
    if (p.gold) { gr.addColorStop(0, "#fff1b0"); gr.addColorStop(1, "#ff9f2e"); } else { gr.addColorStop(0, "#ffe08a"); gr.addColorStop(1, "#e89a1c"); }
    ctx.fillStyle = gr; rrect(x, sy - h / 2 + (landed ? 2 : 0), p.w, h, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.6)"; rrect(x + 6, sy - h / 2 + 2 + (landed ? 2 : 0), p.w - 12, 3, 2); ctx.fill();
    if (p.gold) { ctx.fillStyle = "#7a3d00"; ctx.font = "800 9px Poppins"; ctx.textAlign = "center"; ctx.fillText("DEAL +100", p.x, sy + 4); }
    // perfect zone hint on the live platform
    if (live) { ctx.fillStyle = "rgba(255,95,176,.55)"; const z = Math.max(10, p.w * 0.16); rrect(p.x - z, sy + h / 2 + 3, z * 2, 3, 2); ctx.fill(); }
  }
  function drawMascot(x, y, alpha, ghost) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y);
    const s = ghost ? 0 : G.sq; const sx = 1 + s * 0.6, sy2 = 1 - s * 0.6;
    if (!ghost && G.state === "fall") ctx.rotate(G.jt * 9);
    ctx.scale(sx, sy2);
    if (!ghost && G.shield > 0) { ctx.strokeStyle = `rgba(84,240,255,${0.5 + 0.3 * Math.sin(G.t * 6)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 27, 0, 7); ctx.stroke(); }
    if (!ghost && G.magnet) { ctx.strokeStyle = "rgba(176,123,255,.35)"; ctx.setLineDash([4, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 60 + Math.sin(G.t * 5) * 6, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    // glow
    ctx.fillStyle = ghost ? "rgba(140,240,255,.15)" : "rgba(255,200,80,.22)"; ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.fill();
    // body
    const bg = ctx.createRadialGradient(-6, -8, 3, 0, 0, 20);
    if (ghost) { bg.addColorStop(0, "#e6fdff"); bg.addColorStop(1, "#5cc8e0"); } else { bg.addColorStop(0, "#fff4b8"); bg.addColorStop(0.55, "#ffcc33"); bg.addColorStop(1, "#e08a0e"); }
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, 0, 19, 0, 7); ctx.fill();
    // crown
    ctx.fillStyle = ghost ? "#b8f6ff" : "#ff5fb0";
    ctx.beginPath(); ctx.moveTo(-11, -15); ctx.lineTo(-12, -27); ctx.lineTo(-5, -21); ctx.lineTo(0, -30); ctx.lineTo(5, -21); ctx.lineTo(12, -27); ctx.lineTo(11, -15); ctx.closePath(); ctx.fill();
    ctx.fillStyle = ghost ? "#fff" : "#ffd6ec"; ctx.beginPath(); ctx.arc(0, -22, 2.2, 0, 7); ctx.fill();
    // face
    const look = ghost ? 0 : clamp(((G.plats[G.cur + 1] || {}).x - G.mx) / 80, -1, 1) * 2;
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(-6.5, -2, 4.8, 5.6, 0, 0, 7); ctx.ellipse(6.5, -2, 4.8, 5.6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#2a1640"; ctx.beginPath(); ctx.arc(-6 + look, -1.5, 2.6, 0, 7); ctx.arc(7 + look, -1.5, 2.6, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-5 + look, -3, 1, 0, 7); ctx.arc(8 + look, -3, 1, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,95,176,.55)"; ctx.beginPath(); ctx.ellipse(-11, 6, 3.5, 2.2, 0, 0, 7); ctx.ellipse(11, 6, 3.5, 2.2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "#2a1640"; ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.beginPath();
    if (!ghost && G.state === "fall") ctx.arc(0, 10, 3, Math.PI * 1.1, Math.PI * 1.9); else ctx.arc(0, 5, 4.5, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.restore();
  }
  function drawGhost() {
    const gi = ghostI(), i0 = Math.floor(gi), u = gi - i0;
    const gx = i => 80 + ((i * 97) % 240);
    const x = gx(i0) + (gx(i0 + 1) - gx(i0)) * u, y = platY(i0) + 26 + (CFG.STEP) * u + Math.sin(Math.PI * u) * 30;
    const sy = SY(y); if (sy < -40 || sy > H + 40) return;
    ctx.fillStyle = "rgba(127,246,255,.16)"; rrect(gx(i0) - 40, SY(platY(i0)) - 5, 80, 10, 5); ctx.fill();
    drawMascot(x, sy, 0.5, true);
    ctx.font = "700 11px Poppins,'Noto Kufi Arabic',sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "rgba(191,250,255,.9)";
    ctx.fillText(L("ghost") + " · " + L("fl") + " " + floorOf(i0), x, sy - 38);
  }
  function lerpC(a, b, t) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const r = (pa >> 16) + ((pb >> 16) - (pa >> 16)) * t, g = ((pa >> 8) & 255) + (((pb >> 8) & 255) - ((pa >> 8) & 255)) * t, bl = (pa & 255) + ((pb & 255) - (pa & 255)) * t; return `rgb(${r | 0},${g | 0},${bl | 0})`; }

  /* ---------------- loop ---------------- */
  let last = performance.now(), paused = false;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!paused && !window.__climbManual) { step(dt); }
    if (G) { render(); if (G.state !== "ready") hud(); }
    requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", () => { paused = document.hidden; last = performance.now(); });

  /* ---------------- flow ---------------- */
  function workday() {
    return new Promise(res => {
      const w = $("workday"); w.dir = Shell.dir(); w.style.display = "flex";
      const cards = [["deal", "🤝"], ["train", "🎓"], ["star", "⭐"]];
      w.innerHTML = `<h2>${L("workT")}</h2><p class="s">${Shell.lang === "ar" ? "العمل الحقيقي يشحن صعودك." : "Real work fuels your climb."}</p>` +
        cards.map(([k, ic]) => `<button class="wc" data-k="${k}"><span class="ic">${ic}</span><span>${L(k)}<small>${L(k + "S")}</small></span><span class="rw">${L(k + "R")}</span></button>`).join("") +
        `<button class="lp-btn" id="wgo">${L("go")}</button>`;
      let n = 0, handOff = null;
      /* on lampevent.com the workday plays by itself, then the climb starts */
      [...w.querySelectorAll(".wc")].forEach((c, i) => setTimeout(() => c.click(), 500 + i * 450)); setTimeout(() => { const g = $("wgo"); if (w.style.display !== "none" && g) g.click(); }, 2300);
      if (0) setTimeout(() => { const b = w.querySelector(".wc"); if (b && !n) { const r = b.getBoundingClientRect(), a = app.getBoundingClientRect(); handOff = Shell.hand(r.right - a.left - 70, r.top - a.top + 18); } }, 500);
      w.onclick = e => {
        const c = e.target.closest(".wc"); if (c && !c.classList.contains("done")) {
          if (handOff) { handOff(); handOff = null; }
          c.classList.add("done"); n++; Shell.sfx("combo", n * 3); Shell.haptic("medium");
          const k = c.dataset.k; if (k === "deal") G.jumps += CFG.DEAL_JUMPS; if (k === "train") G.boost = 1; if (k === "star") G.shield = 1;
          c.querySelector(".rw").textContent = "✓ " + L(k + "R");
          if (n === 3) { const g = $("wgo"); g.style.visibility = "hidden"; Shell.sfx("levelup"); }
        }
        if (e.target.id === "wgo") { Shell.sfx("click"); w.style.display = "none"; res(); }
      };
    });
  }
  async function startRun() {
    newRun(); Shell.useRun(GAME);
    $("hud").style.display = "none"; hudLang();
    if (LP.level === 1 && !localStorage.getItem('lp_climb_day')) { await workday(); try { localStorage.setItem('lp_climb_day', '1'); } catch (e) {} } else { G.boost = 1; G.shield = 1; G.jumps += CFG.DEAL_JUMPS; }
    $("hud").style.display = "block"; updTray(); hudLang(); updCombo();
    G.state = "idle"; G.t = 0; last = performance.now();
    LP.up(G.lv); banner((Shell.lang === "ar" ? "المستوى " : "LEVEL ") + G.lv, tier(G.lv));
    setTimeout(() => { if (G && !G.tapped) { const a = app.getBoundingClientRect(); G.handOff = Shell.hand(a.width / 2 - 10, a.height * 0.55); setTimeout(() => { if (G.handOff) { G.handOff(); G.handOff = null; } }, 3500); } }, 600);
    pop(G.mx, G.my + 90, L("tap"), "cyan");
  }
  function endRun(why) {
    if (G.ended) return; G.ended = true; G.state = "over";
    if (why === "out") toast(L("outJ"));
    const floors = CFG.LEVEL - G.maxI % CFG.LEVEL, ar = Shell.lang === "ar", nt = tier(lvOf(G.maxI) + 1);
    Shell.track("finish", { score: G.score, floor: floorOf(G.maxI), why });
    window.__climbLast = { score: G.score, floor: floorOf(G.maxI), maxI: G.maxI, why, t: G.t, jumps: G.jumps, coins: G.coinsGot, cham: G.cham.found };
    if (window.__climbManual) return;
    setTimeout(async () => {
      $("hud").style.display = "none";
      await Shell.end({ score: G.score, headline: L("head"), hookLine: ar ? `${floors} قفزات إلى ${nt}` : `${floors} jump${floors === 1 ? "" : "s"} to ${nt[0] + nt.slice(1).toLowerCase()}`, sub: L("sub"), lockedTiles: L("tiles").map(([icon, label]) => ({ icon, label })) });
      const player = await Shell.nameSheet();
      await Shell.record(GAME, { mode: "rank", score: G.score, player, fmt: v => v.toLocaleString("en"),
        sample: [{ name: "Noura", company: "Sample Co", score: 9840 }, { name: "Faisal", company: "Sample Co", score: 8120 }, { name: "Reem", company: "Sample Co", score: 7650 }, { name: "Omar", company: "Sample Co", score: 6100 }, { name: "Huda", company: "Sample Co", score: 4980 }] });
      Shell.cta({ title: L("ctaT"), line: L("ctaL"), onPlayAgain: startRun });
    }, 1300);
  }

  /* ---------------- boot ---------------- */
  LP.state = () => ({ score: G ? G.score : 0, level: G ? lvOf(G.maxI) : LP.level });
  resize(); newRun(); requestAnimationFrame(frame);
  Shell.onLangGame = hudLang;
  (async () => {
    await Shell.boot({});
    Shell.start({ game: GAME, title: l => S[l].title, hook: l => S[l].hook, onPlay: startRun });
  })();

  /* test hooks (local bot tuning only) */
  window.__climb = { get G() { return G; }, CFG, step, tap, platXAt, standY, lvOf, newRunNoUI() { newRun(); G.state = "idle"; G.jumps += CFG.DEAL_JUMPS; G.boost = 1; G.shield = 1; }, endRunHook: null };
})();
