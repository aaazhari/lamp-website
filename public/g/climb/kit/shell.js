/* LAMP Play Demo Kit — LOCAL STAND-IN built by The Climb chat (25 Nov 2026).
   Implements the Part B API names (claude/LAMP-Play-demo-prompts.md) so games can be built before Chat 0 posts the real Kit.
   Swap: replace /demo/kit/ with the real Kit; games keep calling the same Shell.* names. */
(function () {
  const Q = new URLSearchParams(location.search);
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const T = {
    en: { press: "Press Start", play: "Play", mute: "Sound", made: "Made for", again: "Play Again", save: "Save my score", skip: "Skip",
      nameT: "Put your name on today's Record", first: "First name", company: "Company", consent: "Your first name and company appear on today's public Record. Nothing else is stored.",
      record: "TODAY'S RECORD", sample: "SAMPLE", you: "You", get: "Get this game for your team", book: "Book a 30-minute play session",
      runsLeft: n => `Play again · ${n} run${n == 1 ? "" : "s"} left today`, noRuns: "No runs left today — come back tomorrow",
      foot: "Lamp Play · One night, or a whole year.", cont: "Continue", locked: "LOCKED", found: "You found the chameleon!", agree: "I agree" },
    ar: { press: "ابدأ اللعب", play: "العب", mute: "الصوت", made: "صُمّمت لـ", again: "العب مجدداً", save: "احفظ نتيجتي", skip: "تخطَّ",
      nameT: "ضع اسمك في سجل اليوم", first: "الاسم الأول", company: "الشركة", consent: "يظهر اسمك الأول وشركتك في سجل اليوم العام. لا نحفظ أي شيء آخر.",
      record: "سجل اليوم", sample: "عيّنة", you: "أنت", get: "احصل على هذه اللعبة لفريقك", book: "احجز جلسة لعب لمدة 30 دقيقة",
      runsLeft: n => `العب مجدداً · ${n} محاولات متبقية اليوم`, noRuns: "انتهت محاولات اليوم — عد غداً",
      foot: "Lamp Play · ليلة واحدة، أو عام كامل.", cont: "متابعة", locked: "مقفل", found: "وجدت الحرباء!", agree: "أوافق" }
  };
  const Shell = {
    lang: LS.get("lp_lang", Q.get("lang") === "ar" ? "ar" : "en"),
    muted: LS.get("lp_mute", false),
    forSlug: Q.get("for") || "",
    sid: Math.random().toString(36).slice(2, 10),
    root: null, game: "",
    t(k, ...a) { const v = T[Shell.lang][k]; return typeof v === "function" ? v(...a) : v; },
    setLang(l) { Shell.lang = l; LS.set("lp_lang", l); document.documentElement.lang = l; Shell.onLang && Shell.onLang(l); },
    dir() { return Shell.lang === "ar" ? "rtl" : "ltr"; },
    mount(el) { Shell.root = el; },
    layer(cls) {
      const d = document.createElement("div"); d.className = "lp-layer " + (cls || ""); d.dir = Shell.dir();
      (Shell.root || document.body).appendChild(d); return d;
    },
    company() { const s = Shell.forSlug; return s ? s.replace(/[-_]/g, " ").replace(/\b\w/g, c => c.toUpperCase()) : ""; },

    /* ---------- tracking ---------- */
    track(type, data) {
      const ev = Object.assign({ game: Shell.game, type, forSlug: Shell.forSlug, sid: Shell.sid }, data || {});
      if (window.LP_API) { try { navigator.sendBeacon(window.LP_API + "/event", JSON.stringify(ev)); } catch (e) {} }
      else console.log("[LP track]", ev);
    },

    /* ---------- sound + haptics ---------- */
    _ac: null,
    audio() { if (!Shell._ac) { try { Shell._ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (Shell._ac && Shell._ac.state === "suspended") Shell._ac.resume(); return Shell._ac; },
    tone(f, d, type, vol, when, slide) {
      if (Shell.muted) return; const ac = Shell.audio(); if (!ac) return;
      const t = ac.currentTime + (when || 0), o = ac.createOscillator(), g = ac.createGain();
      o.type = type || "square"; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
    },
    sfx(name, n) {
      const s = Shell.tone;
      switch (name) {
        case "click": s(880, .06, "square", .08); s(1320, .05, "square", .06, .04); break;
        case "tick": s(1500, .04, "triangle", .07); break;
        case "combo": { const b = 520 * Math.pow(1.06, Math.min(n || 1, 12)); s(b, .09, "square", .08); s(b * 1.5, .12, "square", .07, .06); break; }
        case "levelup": [523, 659, 784, 1047].forEach((f, i) => s(f, .16, "square", .09, i * .09)); break;
        case "fanfare": [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => s(f, .2, "triangle", .12, i * .11)); break;
        case "clunk": s(140, .18, "sawtooth", .12, 0, 70); s(90, .12, "square", .1, .05); break;
        case "chime": [659, 880, 1319].forEach((f, i) => s(f, .35, "triangle", .1, i * .14)); break;
      }
    },
    haptic(kind) { if (!navigator.vibrate) return; try { navigator.vibrate({ light: 10, medium: 25, heavy: [40, 30, 40], success: [15, 40, 15, 40, 60] }[kind] || 15); } catch (e) {} },

    /* ---------- 1 boot sting ---------- */
    boot(o) {
      return new Promise(res => {
        if (sessionStorage.getItem("lp_booted")) return res();
        sessionStorage.setItem("lp_booted", "1");
        const L = Shell.layer("lp-dark lp-boot");
        L.innerHTML = `<p class="lp-neon1"><span class="lp-cur">▶</span>LAMP PLAY${o && o.client ? " × " + o.client : ""}</p>`;
        let done = false; const end = skip => { if (done) return; done = true; if (skip) Shell.track("boot_skip"); L.remove(); res(); };
        L.addEventListener("pointerdown", () => end(true));
        setTimeout(() => Shell.sfx("chime"), 120);
        setTimeout(() => end(false), 1500);
      });
    },

    /* ---------- 2 start screen (+3 gate) ---------- */
    start(o) {
      Shell.game = o.game; Shell.track("open");
      const L = Shell.layer("lp-dark");
      const draw = () => {
        L.dir = Shell.dir();
        const title = typeof o.title === "function" ? o.title(Shell.lang) : o.title;
        const hook = typeof o.hook === "function" ? o.hook(Shell.lang) : o.hook;
        L.innerHTML = `<div class="lp-top"><button class="lp-chip" data-a="lang">${Shell.lang === "ar" ? "English" : "العربية"}</button><button class="lp-chip" data-a="mute">${Shell.muted ? "🔇" : "🔊"}</button></div>
          <p class="lp-neon1">${title}</p><p class="lp-neon2"><span class="lp-cur">▶</span>${Shell.t("press")}</p>
          <p class="lp-hook">${hook}</p>
          <button class="lp-play" data-a="play" aria-label="${Shell.t("play")}"><svg viewBox="0 0 24 24"><path d="M5 3l16 9-16 9z" fill="#26150a"/></svg></button>
          ${Shell.company() ? `<div class="lp-made">${Shell.t("made")} <b>${Shell.company()}</b></div>` : ""}`;
      };
      draw(); Shell.onLang = draw;
      L.addEventListener("click", e => {
        const a = e.target.closest("[data-a]"); if (!a) return; Shell.audio();
        if (a.dataset.a === "lang") { Shell.setLang(Shell.lang === "ar" ? "en" : "ar"); Shell.sfx("click"); }
        if (a.dataset.a === "mute") { Shell.muted = !Shell.muted; LS.set("lp_mute", Shell.muted); draw(); Shell.sfx("click"); }
        if (a.dataset.a === "play") { Shell.sfx("click"); Shell.haptic("light"); L.remove(); Shell.onLang = null; Shell.track("start"); o.onPlay && o.onPlay(); }
      });
      return L;
    },

    /* ---------- 4 tutorial hand ---------- */
    hand(x, y) {
      const h = document.createElement("div"); h.className = "lp-hand";
      h.innerHTML = `<svg viewBox="0 0 64 64"><path d="M26 6c3 0 5 2 5 5v17l2-1c2-1 5 0 6 2l1 2 2-1c2-1 5 0 6 2l1 2 1-.5c2-1 5 0 6 2 1 1 1 3 1 4v8c0 8-6 15-14 15h-6c-5 0-9-2-12-6L12 41c-2-2-2-5 0-7 2-2 5-2 7 0l2 2V11c0-3 2-5 5-5z" fill="#FFF0D8" stroke="#1E1530" stroke-width="3" stroke-linejoin="round"/></svg>`;
      h.style.left = x + "px"; h.style.top = y + "px"; (Shell.root || document.body).appendChild(h);
      return () => h.remove();
    },

    toast(msg) {
      const t = document.createElement("div"); t.className = "lp-toast"; t.textContent = msg; t.dir = Shell.dir();
      (Shell.root || document.body).appendChild(t); setTimeout(() => t.remove(), 2500);
    },

    /* ---------- 6 hidden chameleon (canvas stand-in) ---------- */
    chameleon(scene, o) {
      const c = Object.assign({ x: 0, y: 0, scale: 1, angle: 0, palette: { body: "#3b2d6b", belly: "#5a4693", spot: "#7f6bc4", eye: "#FFF0D8" }, found: false, t0: 0 }, o);
      c.draw = function (ctx, t) {
        const p = c.found && (t - c.t0) < 1.2 ? { body: "#FF8A4D", belly: "#FFB48A", spot: "#ffd2b8", eye: "#FFF0D8" } : c.palette;
        ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.angle); ctx.scale(c.scale, c.scale);
        // tail curl
        ctx.strokeStyle = p.body; ctx.lineWidth = 6; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-14, 2); ctx.bezierCurveTo(-30, 4, -34, -10, -24, -14); ctx.bezierCurveTo(-18, -16, -16, -8, -22, -7); ctx.stroke();
        // legs
        ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-8, 6); ctx.lineTo(-11, 12); ctx.moveTo(6, 6); ctx.lineTo(9, 12); ctx.stroke();
        // body
        ctx.fillStyle = p.body; ctx.beginPath(); ctx.ellipse(0, 0, 17, 9, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = p.belly; ctx.beginPath(); ctx.ellipse(1, 4, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
        // head + crest with ▶
        ctx.fillStyle = p.body; ctx.beginPath(); ctx.ellipse(16, -3, 9, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = p.spot; ctx.beginPath(); ctx.moveTo(10, -10); ctx.lineTo(18, -16); ctx.lineTo(14, -8); ctx.fill();
        [[-6, -3], [2, -5], [-1, 2]].forEach(([sx, sy]) => { ctx.beginPath(); ctx.arc(sx, sy, 2.2, 0, 7); ctx.fill(); });
        // ▶ eye (blinks)
        const blink = (Math.sin(t * 1.7) > 0.97);
        ctx.fillStyle = p.eye; ctx.beginPath(); ctx.arc(18, -5, 4.5, 0, 7); ctx.fill();
        if (!blink) { ctx.fillStyle = c.found ? "#FF8A4D" : "#1E1530"; ctx.beginPath(); ctx.moveTo(17, -7.5); ctx.lineTo(21, -5); ctx.lineTo(17, -2.5); ctx.closePath(); ctx.fill(); }
        // smile
        ctx.strokeStyle = "#1E1530"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(20, -1, 3.5, 0.2, 1.4); ctx.stroke();
        ctx.restore();
        if (c.found && (t - c.t0) < 1.0) { // ▶ burst (single pulse, no strobe)
          const k = (t - c.t0); ctx.save(); ctx.globalAlpha = 1 - k; ctx.fillStyle = "#FF8A4D"; ctx.translate(c.x, c.y); const s = 20 + k * 60;
          ctx.beginPath(); ctx.moveTo(-s * .4, -s * .5); ctx.lineTo(s * .6, 0); ctx.lineTo(-s * .4, s * .5); ctx.closePath(); ctx.fill(); ctx.restore();
        }
      };
      c.hit = function (x, y) { return !c.found && Math.hypot(x - (c.x + 4 * c.scale), y - c.y) < 30 * c.scale; };
      c.find = function (t) { if (c.found) return false; c.found = true; c.t0 = t; Shell.sfx("fanfare"); Shell.haptic("success"); Shell.toast(Shell.t("found"));
        Shell.track("chameleon_found"); const f = LS.get("lp_cham", {}); f[Shell.game] = 1; LS.set("lp_cham", f); return true; };
      return c;
    },

    /* ---------- 7 hook ending ---------- */
    end(o) {
      return new Promise(res => {
        Shell.track("finish", { score: o.score });
        const L = Shell.layer("lp-dark");
        L.innerHTML = `${o.headline ? `<p class="lp-neon1" style="font-size:32px">${o.headline}</p>` : ""}
          <p class="lp-neon2" style="font-size:34px;margin-top:10px"><span class="lp-cur">▶</span>${Shell.t("again")}</p>
          <p class="lp-near">${o.hookLine}</p><p class="lp-small" style="font-size:14px;opacity:.85">${o.sub || ""}</p>
          <div class="lp-tiles">${o.lockedTiles.map(t => `<div class="lp-tile"><span class="ic">${t.icon}</span><span>${t.label}</span><span class="lk">▶ ${Shell.t("locked")}</span></div>`).join("")}</div>
          <button class="lp-btn" data-a="go">${o.cta || Shell.t("save")}</button>`;
        Shell.sfx("clunk"); setTimeout(() => Shell.sfx("clunk"), 260);
        L.querySelector("[data-a=go]").onclick = () => { Shell.sfx("click"); L.remove(); res(); };
      });
    },

    /* ---------- 8 name sheet + record ---------- */
    nameSheet() {
      return new Promise(res => {
        const prev = LS.get("lp_demo_player", null);
        if (prev && prev.name) return res(prev);
        const L = Shell.layer("lp-dark");
        L.innerHTML = `<div class="lp-card"><p class="lp-neon2" style="font-size:22px;margin-bottom:12px">${Shell.t("nameT")}</p>
          <input class="lp-in" maxlength="20" placeholder="${Shell.t("first")}" data-f="n"><input class="lp-in" maxlength="30" placeholder="${Shell.t("company")}" data-f="c" value="${Shell.company()}">
          <p class="lp-small">${Shell.t("consent")}</p><button class="lp-btn" data-a="ok" disabled>${Shell.t("cont")}</button>
          <button class="lp-btn ghost" data-a="skip">${Shell.t("skip")}</button></div>`;
        const n = L.querySelector("[data-f=n]"), c = L.querySelector("[data-f=c]"), ok = L.querySelector("[data-a=ok]");
        const chk = () => ok.disabled = !(n.value.trim() && c.value.trim()); n.oninput = c.oninput = chk; chk();
        ok.onclick = () => { const p = { name: n.value.trim(), company: c.value.trim() }; LS.set("lp_demo_player", p); Shell.track("name"); L.remove(); res(p); };
        L.querySelector("[data-a=skip]").onclick = () => { L.remove(); res(null); };
      });
    },
    record(game, o) {
      return new Promise(async res => {
        const day = new Date().toISOString().slice(0, 10), key = "lp_rec_" + game + "_" + day;
        let rows = LS.get(key, null);
        if (!rows) rows = (o.sample || []).map(r => Object.assign({ sample: 1 }, r));
        const me = o.player ? { name: o.player.name, company: o.player.company, score: o.score, me: 1 } : { name: Shell.t("you"), company: "", score: o.score, me: 1 };
        rows = rows.filter(r => !r.me).concat([me]).sort((a, b) => b.score - a.score);
        LS.set(key, rows.map(r => Object.assign({}, r, { me: 0 })).filter(r => r.sample || r.name).slice(0, 20));
        // keep player's own row flagged for this view
        const top = rows.slice(0, 10); const myRank = rows.indexOf(me) + 1;
        const L = Shell.layer("lp-dark");
        L.innerHTML = `<p class="lp-neon1" style="font-size:34px">${Shell.t("record")}</p>${window.LP_API ? "" : `<span class="lp-sample">${Shell.t("sample")}</span>`}
          <ul class="lp-rec">${top.map((r, i) => `<li class="${r === me ? "me" : ""}"><span class="r">${i + 1}</span><span class="n">${r.name}${r.company ? " · " + r.company : ""}</span><span class="s">${(o.fmt || String)(r.score)}</span></li>`).join("")}
          ${myRank > 10 ? `<li class="me"><span class="r">${myRank}</span><span class="n">${me.name}</span><span class="s">${(o.fmt || String)(me.score)}</span></li>` : ""}</ul>
          <button class="lp-btn" data-a="ok">${Shell.t("cont")}</button>`;
        Shell.sfx("fanfare");
        L.querySelector("[data-a=ok]").onclick = () => { Shell.sfx("click"); L.remove(); res(myRank); };
      });
    },

    /* ---------- 9 CTA ---------- */
    runsLeft(game) {
      const day = new Date().toISOString().slice(0, 10), r = LS.get("lp_runs_" + game, { day, n: 0 });
      const n = r.day === day ? r.n : 0; const unlimited = !/lampevent\.com$/.test(location.hostname); // previews: unlimited for testing
      return unlimited ? 3 : Math.max(0, 3 - n);
    },
    useRun(game) { const day = new Date().toISOString().slice(0, 10), r = LS.get("lp_runs_" + game, { day, n: 0 }); LS.set("lp_runs_" + game, { day, n: (r.day === day ? r.n : 0) + 1 }); },
    cta(o) {
      const L = Shell.layer("lp-dark"); const left = Shell.runsLeft(Shell.game);
      L.innerHTML = `<p class="lp-neon1" style="font-size:30px">${o && o.title || "LAMP PLAY"}</p><p class="lp-hook">${o && o.line || ""}</p>
        <button class="lp-btn" data-a="get">${Shell.t("get")}</button><button class="lp-btn ghost" data-a="book">${Shell.t("book")}</button>
        <button class="lp-btn ghost" data-a="again" ${left ? "" : "disabled"}>${left ? Shell.t("runsLeft", left) : Shell.t("noRuns")}</button>
        <p class="lp-foot">${Shell.t("foot")}</p>`;
      L.onclick = e => {
        const a = e.target.closest("[data-a]"); if (!a) return; Shell.sfx("click");
        if (a.dataset.a === "get") { Shell.track("cta_get"); location.href = "https://play.lampevent.com/?request=1&game=" + Shell.game + (Shell.forSlug ? "&for=" + Shell.forSlug : ""); }
        if (a.dataset.a === "book") { Shell.track("cta_book"); location.href = "https://play.lampevent.com/?book=1&game=" + Shell.game + (Shell.forSlug ? "&for=" + Shell.forSlug : ""); }
        if (a.dataset.a === "again") { L.remove(); o && o.onPlayAgain && o.onPlayAgain(); }
      };
      return L;
    },
    hud() { /* real Kit: Phaser HUD. Stand-in: games draw a DOM HUD that follows Part A shapes. */ }
  };
  window.Shell = Shell;
  document.documentElement.lang = Shell.lang;
})();
