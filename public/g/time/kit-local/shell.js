/* LAMP Play Kit — LOCAL STAND-IN written by the Time Machine chat.
   Implements the Part B API names (claude/LAMP-Play-demo-prompts.md) so the game can be swapped
   onto the real Demo Kit (/demo/kit/shell.js) without code changes. Stub mode only:
   Record in localStorage (marked "Sample"), events to the console. */
(function () {
  const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  const qs = new URLSearchParams(location.search);
  const forSlug = qs.get('for') || '';
  const sid = Math.random().toString(36).slice(2, 10);
  let lang = qs.get('lang') || LS('lp_lang') || 'en';
  let muted = !!LS('lp_muted');

  const STR = {
    en: { play: 'Play', press: 'Press Start', made: 'Made for', mute: 'Sound', again: 'Play Again', you: 'You found the chameleon', name: 'Your first name', company: 'Company', consent: 'Your first name and company appear on today\'s public Record. Nothing else is stored.', save: 'Save to Record', skip: 'Skip', record: "TODAY'S RECORD", sample: 'SAMPLE · LOCAL', get: 'Get this game for your team', book: 'Book a 30-minute play session', left: 'runs left today', foot: 'Lamp Play · One night, or a whole year.', cont: 'Continue', score: 'SCORE', best: 'BEST', none: 'No runs left today. Come back tomorrow.', agree: 'Play' },
    ar: { play: 'العب', press: 'ابدأ اللعب', made: 'صُنعت لـ', mute: 'الصوت', again: 'العب مجدداً', you: 'وجدت الحرباء الصغيرة', name: 'اسمك الأول', company: 'الشركة', consent: 'يظهر اسمك الأول وشركتك في سجل اليوم العام. لا نحفظ أي شيء آخر.', save: 'احفظ في السجل', skip: 'تخطَّ', record: 'سجل اليوم', sample: 'عيّنة · محلي', get: 'احصل على هذه اللعبة لفريقك', book: 'احجز جلسة لعب لمدة ٣٠ دقيقة', left: 'محاولات متبقية اليوم', foot: 'لامب بلاي · ليلة واحدة، أو عام كامل.', cont: 'متابعة', score: 'النقاط', best: 'الأفضل', none: 'انتهت محاولات اليوم. عد غداً.', agree: 'العب' }
  };
  const T = (k) => (STR[lang] || STR.en)[k] || STR.en[k];
  const pick = (v) => (v && typeof v === 'object') ? (v[lang] || v.en) : v;
  const el = (h) => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; };
  const applyDir = () => { document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; };
  applyDir();

  // fonts (stand-in loads from Google Fonts; the real Kit bundles kit/fonts/)
  const fl = document.createElement('link'); fl.rel = 'stylesheet';
  fl.href = 'https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@700&family=Reem+Kufi:wght@700&family=Poppins:wght@400;600;700&family=Noto+Kufi+Arabic:wght@400;700&display=swap';
  document.head.appendChild(fl);

  // ---------- sound (synth set; real Kit ships kit/sfx/) ----------
  let ac = null;
  const ctx = () => { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ac && ac.state === 'suspended') ac.resume(); return ac; };
  function tone(f, d, type = 'square', v = 0.08, slide = 0, delay = 0) {
    const a = ctx(); if (!a || muted) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + 0.02);
  }
  const SFX = {
    click: () => tone(880, 0.07, 'square', 0.06),
    tick: () => tone(1320, 0.04, 'triangle', 0.05),
    combo: () => { tone(660, 0.08, 'square', 0.05); tone(990, 0.1, 'square', 0.05, 0, 0.06); },
    levelup: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'square', 0.07, 0, i * 0.1)),
    fanfare: () => [392, 523, 659, 784, 659, 784].forEach((f, i) => tone(f, 0.14, 'triangle', 0.08, 0, i * 0.09)),
    lock: () => { tone(140, 0.12, 'square', 0.09, -60); tone(90, 0.1, 'sawtooth', 0.06, 0, 0.05); },
    chime: () => [784, 988, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.07, 0, i * 0.12))
  };

  const Shell = {
    get lang() { return lang; }, t: T, pick, forSlug, sid, stub: true,
    sfx(name) { (SFX[name] || (() => {}))(); },
    tone,
    get muted() { return muted; },
    setMuted(m) { muted = m; LS('lp_muted', m); },
    haptic(kind) { if (muted && kind !== 'force') return; try { navigator.vibrate && navigator.vibrate({ light: 12, medium: 25, heavy: [40, 30, 60], success: [20, 40, 20] }[kind] || 15); } catch (e) {} },
    track(type, data) {
      const ev = Object.assign({ game: Shell._game || '', type, forSlug, sid, t: Date.now() }, data || {});
      if (window.LP_API) { try { navigator.sendBeacon(LP_API + '/api/demo/event', JSON.stringify(ev)); } catch (e) {} }
      else console.log('[LP track]', ev);
    },

    boot({ client } = {}) {
      return new Promise((res) => {
        if (sessionStorage.getItem('lp_booted')) return res();
        sessionStorage.setItem('lp_booted', '1');
        const l = el(`<div class="lp-layer lp-boot"><div class="lp-neon lp-l1">LAMP PLAY${client ? ' × ' + client : ''}</div><div class="lp-neon lp-l2"><span class="lp-cur">${lang === 'ar' ? '◀' : '▶'}</span></div><small>TAP TO SKIP</small></div>`);
        document.body.appendChild(l);
        const done = (skip) => { if (!l.parentNode) return; l.remove(); if (skip) Shell.track('boot_skip'); res(); };
        l.addEventListener('pointerdown', () => { ctx(); SFX.chime(); done(true); });
        setTimeout(() => SFX.chime(), 150);
        setTimeout(() => done(false), 1500);
      });
    },

    start({ game, title, hook, onPlay, gate }) {
      Shell._game = game; Shell.track('open');
      const draw = () => {
        const old = document.querySelector('.lp-start'); if (old) old.remove();
        const cur = lang === 'ar' ? '◀' : '▶';
        const l = el(`<div class="lp-layer lp-start">
          <div class="lp-top"><button class="lp-chip" data-a="lang">${lang === 'ar' ? 'EN' : 'عربي'}</button><button class="lp-chip" data-a="mute">${muted ? '🔇' : '🔊'} ${T('mute')}</button></div>
          <div class="lp-neon lp-l1">${pick(title)}</div>
          <div class="lp-neon lp-l2"><span class="lp-cur">${cur}</span><span>${T('press')}</span></div>
          <p class="lp-hook">${pick(hook)}</p>
          <button class="lp-btn" data-a="play">${cur} ${T('play')}</button>
          ${forSlug ? `<div class="lp-made">${T('made')} ${forSlug.replace(/[-_]/g, ' ').replace(/[<>]/g, '')}</div>` : ''}
        </div>`);
        document.body.appendChild(l);
        l.addEventListener('click', (e) => {
          const a = e.target.closest('[data-a]'); if (!a) return; ctx(); SFX.click();
          if (a.dataset.a === 'lang') { lang = lang === 'ar' ? 'en' : 'ar'; LS('lp_lang', lang); applyDir(); draw(); Shell.onLang && Shell.onLang(lang); }
          if (a.dataset.a === 'mute') { Shell.setMuted(!muted); draw(); }
          if (a.dataset.a === 'play') { l.remove(); Shell.track('start'); Shell.haptic('light'); onPlay && onPlay(); }
        });
      };
      draw();
    },

    hand(x, y) {
      document.querySelectorAll('.lp-hand').forEach((h) => h.remove());
      if (x === false) return;
      const h = el(`<div class="lp-hand">👆</div>`); h.style.left = (x - 27) + 'px'; h.style.top = (y - 10) + 'px';
      document.body.appendChild(h); setTimeout(() => h.remove(), 3200);
    },

    // Canvas stand-in for the Phaser HUD: DOM overlay with the fixed Signature positions.
    hud(scene, o = {}) {
      let h = Shell._hud;
      if (!h) {
        const root = el(`<div class="lp-hud"><div class="lp-pill"><small>${T('score')}</small><b data-k="score">0</b></div><div class="lp-mid"><div class="lp-badge" data-k="level"></div><div class="lp-lives" data-k="lives"></div></div><div class="lp-pill" style="text-align:end"><small>${T('best')}</small><b data-k="best">0</b></div></div>`);
        const prog = el(`<div class="lp-prog"><i></i></div>`), combo = el(`<div class="lp-combo"></div>`), ban = el(`<div class="lp-banner"></div>`);
        document.body.append(root, prog, combo, ban);
        h = Shell._hud = { root, prog, combo, ban, q: (k) => root.querySelector(`[data-k=${k}]`) };
      }
      if (o.accent) document.documentElement.style.setProperty('--hud-accent', o.accent);
      if (o.score != null) h.q('score').textContent = o.score.toLocaleString('en');
      if (o.best != null) h.q('best').textContent = o.best.toLocaleString('en');
      if (o.level != null) h.q('level').textContent = o.level;
      if (o.lives != null) h.q('lives').innerHTML = Array.from({ length: o.livesMax || 3 }, (_, i) => `<i class="${i < o.lives ? '' : 'off'}">▶</i>`).join('');
      if (o.progress != null) h.prog.firstChild.style.width = Math.round(o.progress * 100) + '%';
      if (o.combo !== undefined) { h.combo.textContent = o.combo || ''; h.combo.style.opacity = o.combo ? 1 : 0; }
      if (o.visible !== undefined) [h.root, h.prog, h.combo].forEach((n) => n.style.display = o.visible ? '' : 'none');
      return h;
    },
    banner(title, sub, ms = 1600) {
      const h = Shell._hud || Shell.hud(null, {});
      h.ban.innerHTML = `<div class="lp-neon lp-l1">${title}</div>${sub ? `<div class="lp-badge">${sub}</div>` : ''}`;
      h.ban.classList.add('on'); setTimeout(() => h.ban.classList.remove('on'), ms);
    },
    toast(msg, ms = 2000) {
      const t = el(`<div class="lp-toast">${msg}</div>`); document.body.appendChild(t);
      requestAnimationFrame(() => t.classList.add('on')); setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 400); }, ms);
    },

    // Chameleon stand-in for canvas games: returns {draw(ctx,t,alpha), tap(x,y)}. The real Kit ships art + tint shader.
    chameleon(scene, { x, y, scale = 1, angle = 0, palette = ['#7B3FE4', '#38F2FF'], revealWhen = () => true, onFound } = {}) {
      const c = { x, y, scale, angle, found: false, flash: 0, a: 0 };
      c.draw = (g, t) => {
        const want = c.found ? (c.flash > 0 ? 1 : 0) : (revealWhen() ? 1 : 0);
        c.a += (want - c.a) * 0.08; if (c.flash > 0) c.flash -= 1 / 60;
        if (c.a < 0.02) return;
        const blink = (Math.sin(t * 1.3) > 0.97) ? 0.15 : 1, orange = c.flash > 0;
        const p0 = orange ? '#FF8A4D' : palette[0], p1 = orange ? '#FFD0B0' : palette[1];
        g.save(); g.globalAlpha = c.a * (orange ? 1 : 0.82); g.translate(c.x, c.y); g.rotate(c.angle); g.scale(c.scale, c.scale);
        // tail curl
        g.strokeStyle = p0; g.lineWidth = 2.4; g.lineCap = 'round';
        g.beginPath(); g.arc(-10, 2, 4.2, Math.PI * 0.1, Math.PI * 1.9); g.stroke();
        // body
        const grd = g.createLinearGradient(-8, -6, 10, 6); grd.addColorStop(0, p0); grd.addColorStop(1, p1);
        g.fillStyle = grd; g.beginPath(); g.ellipse(0, 0, 9, 5.2, 0, 0, Math.PI * 2); g.fill();
        // stripes
        g.strokeStyle = p1; g.globalAlpha *= 0.7; g.lineWidth = 1.2;
        for (let i = -4; i <= 4; i += 4) { g.beginPath(); g.moveTo(i, -4.5); g.lineTo(i + 1.5, 4.5); g.stroke(); }
        g.globalAlpha = c.a * (orange ? 1 : 0.85);
        // head + crest ▶
        g.fillStyle = p0; g.beginPath(); g.ellipse(9, -1, 4.6, 4, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = orange ? '#fff' : p1; g.beginPath(); g.moveTo(6, -5); g.lineTo(10, -7.5); g.lineTo(6, -9.5); g.closePath(); g.fill();
        // triangle eye (▶) with blink
        g.fillStyle = '#fff'; g.beginPath(); g.arc(10.2, -1.6, 2.2, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#1E1530'; g.save(); g.translate(10.6, -1.6); g.scale(1, blink); g.beginPath(); g.moveTo(-0.8, -1.2); g.lineTo(1.3, 0); g.lineTo(-0.8, 1.2); g.closePath(); g.fill(); g.restore();
        // smile + feet
        g.strokeStyle = '#1E1530'; g.lineWidth = 0.8; g.beginPath(); g.arc(11, 0.5, 1.8, 0.2, 1.4); g.stroke();
        g.fillStyle = p0; [[-5, 4.5], [4, 4.5], [-5, -4.5], [4, -4.5]].forEach(([fx, fy]) => { g.beginPath(); g.arc(fx, fy, 1.6, 0, Math.PI * 2); g.fill(); });
        if (orange) { g.fillStyle = 'rgba(255,138,77,' + Math.max(0, c.flash) + ')'; g.font = 'bold 18px sans-serif'; g.fillText('▶', -6, -10 - (1 - c.flash) * 20); }
        g.restore();
      };
      c.tap = (px, py, r = 22) => {
        if (c.found || c.a < 0.4) return false;
        if (Math.hypot(px - c.x, py - c.y) > r * c.scale) return false;
        c.found = true; c.flash = 1.4; SFX.fanfare(); Shell.haptic('success');
        Shell.toast('▶ ' + T('you')); Shell.track('chameleon_found');
        try { const f = LS('lp_cham') || {}; f[Shell._game] = 1; LS('lp_cham', f); } catch (e) {}
        onFound && onFound(); return true;
      };
      return c;
    },

    end({ score, best, hookLine, nearLine, lockedTiles = [] }) {
      return new Promise((res) => {
        const cur = lang === 'ar' ? '◀' : '▶';
        const l = el(`<div class="lp-layer lp-glass">
          <div class="lp-neon lp-l1" style="font-size:clamp(26px,8.5vw,44px)">${pick(hookLine)}</div>
          <div class="lp-neon lp-l2"><span class="lp-cur">${cur}</span><span>${T('again')}</span></div>
          <div class="lp-score">${(score || 0).toLocaleString('en')}</div>
          ${nearLine ? `<div class="lp-near">${pick(nearLine)}</div>` : ''}
          <div class="lp-tiles">${lockedTiles.map((t, i) => `<div class="lp-tile" style="animation-delay:${0.25 + i * 0.18}s"><b>${t.icon}</b><span>${pick(t.label)}</span><span class="lp-lock">🔒</span></div>`).join('')}</div>
          <button class="lp-btn">${T('cont')}</button></div>`);
        document.body.appendChild(l); Shell.track('finish', { score });
        lockedTiles.forEach((_, i) => setTimeout(() => SFX.lock(), 300 + i * 180));
        l.querySelector('.lp-btn').onclick = () => { SFX.click(); l.remove(); res(); };
      });
    },

    nameSheet() {
      return new Promise((res) => {
        const prev = LS('lp_demo_player');
        if (prev && prev.name) return res(prev);
        const l = el(`<div class="lp-layer lp-glass"><div class="lp-card">
          <div class="lp-neon" style="font-size:24px;color:#FFB48A;text-shadow:var(--glow)">${T('record')}</div>
          <input class="lp-in" maxlength="20" placeholder="${T('name')}" autocomplete="given-name">
          <input class="lp-in" maxlength="30" placeholder="${T('company')}" autocomplete="organization">
          <p class="lp-consent">${T('consent')}</p>
          <div class="lp-col"><button class="lp-btn" data-a="save">${T('save')}</button><button class="lp-btn lp-ghost" data-a="skip">${T('skip')}</button></div></div></div>`);
        document.body.appendChild(l);
        const [n, c] = l.querySelectorAll('input');
        l.addEventListener('click', (e) => {
          const a = e.target.closest('[data-a]'); if (!a) return; SFX.click();
          if (a.dataset.a === 'save') { if (!n.value.trim()) { n.focus(); return; } const p = { name: n.value.trim().slice(0, 20), company: c.value.trim().slice(0, 30) }; LS('lp_demo_player', p); Shell.track('name'); l.remove(); res(p); }
          else { l.remove(); res(null); }
        });
      });
    },

    record(game, { mode = 'rank', score = 0, player = null } = {}) {
      return new Promise((res) => {
        const day = new Date().toISOString().slice(0, 10), key = 'lp_rec_' + game + '_' + day;
        let rows = LS(key) || [
          { name: 'Sara', company: 'Riyadh Co.', score: 9420 }, { name: 'Omar', company: 'Jeddah Group', score: 8130 },
          { name: 'Lina', company: 'Dammam Labs', score: 6890 }, { name: 'Faisal', company: 'Khobar Ltd', score: 5210 },
          { name: 'Noura', company: 'Mecca Hotels', score: 4380 }, { name: 'Yousef', company: 'Tabuk Tech', score: 3150 }];
        let me = null;
        if (player && score) { me = { name: player.name, company: player.company, score, me: 1 }; rows = rows.filter((r) => !r.me || r.score > score); rows.push(me); }
        rows.sort((a, b) => b.score - a.score); rows = rows.slice(0, 10); LS(key, rows.map((r) => Object.assign({}, r, { me: r.me ? 1 : 0 })));
        const esc = (s) => String(s || '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
        const l = el(`<div class="lp-layer lp-glass">
          <div class="lp-neon lp-l1" style="font-size:clamp(30px,10vw,46px)">${T('record')}</div>
          <div class="lp-sample">${T('sample')}</div>
          <ol class="lp-rec">${rows.map((r, i) => `<li class="${r === me ? 'me' : ''}"><span class="n">${i + 1}</span><span>${esc(r.name)}</span><span class="c">${esc(r.company)}</span><span class="s">${r.score.toLocaleString('en')}</span></li>`).join('')}</ol>
          <button class="lp-btn">${T('cont')}</button></div>`);
        document.body.appendChild(l); SFX.fanfare();
        l.querySelector('.lp-btn').onclick = () => { SFX.click(); l.remove(); res(rows); };
      });
    },

    cta({ onReplay, runsLeft = 2 } = {}) {
      const cur = lang === 'ar' ? '◀' : '▶';
      const l = el(`<div class="lp-layer">
        <div class="lp-neon lp-l1" style="font-size:clamp(30px,10vw,48px)">LAMP PLAY</div>
        <p class="lp-hook">${lang === 'ar' ? 'هذه لعبة تجريبية. لعبتك تأتي بعالم شركتك وقصتها.' : 'This was a demo. Your game comes in your company\'s world and story.'}</p>
        <div class="lp-col">
          <a class="lp-btn" data-a="get" href="https://play.lampevent.com/#request">${T('get')}</a>
          <a class="lp-btn lp-ghost" data-a="book" href="https://play.lampevent.com/#book">${T('book')}</a>
          <button class="lp-btn lp-ghost" data-a="again" ${runsLeft > 0 ? '' : 'disabled'}>${cur} ${T('again')} · ${runsLeft} ${T('left')}</button>
        </div>
        <div class="lp-foot">${T('foot')}</div></div>`);
      document.body.appendChild(l);
      l.addEventListener('click', (e) => {
        const a = e.target.closest('[data-a]'); if (!a) return; SFX.click();
        if (a.dataset.a === 'get') Shell.track('cta_get');
        if (a.dataset.a === 'book') Shell.track('cta_book');
        if (a.dataset.a === 'again') { l.remove(); onReplay && onReplay(); }
      });
    },

    // 3 runs/day per device (demo rule). Preview builds report but do not block.
    runs: {
      key: () => 'lp_runs_' + (Shell._game || 'g') + '_' + new Date().toISOString().slice(0, 10),
      used: () => LS(Shell.runs.key()) || 0,
      use: () => { const u = Shell.runs.used() + 1; LS(Shell.runs.key(), u); return u; },
      left: () => Math.max(0, 3 - Shell.runs.used())
    }
  };
  window.Shell = Shell;
})();
