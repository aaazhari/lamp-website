/* LAMP Play Kit — LOCAL STAND-IN written by the Rally Cup chat.
   Implements the Part B Shell API names (claude/LAMP-Play-demo-prompts.md) just enough to play.
   When the real Kit is posted, delete this folder and load /demo/kit/shell.js + shell.css instead. */
(function(){
  const LS = (k,v)=>{try{ if(v===undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k,JSON.stringify(v)); }catch(e){return null;}};
  const qs = new URLSearchParams(location.search);
  const forSlug = qs.get('for') || '';
  const sid = Math.random().toString(36).slice(2,10);
  let lang = LS('lp_lang') || (navigator.language||'en').startsWith('ar') ? (LS('lp_lang')||'ar') : 'en';
  if (LS('lp_lang')) lang = LS('lp_lang');
  let muted = !!LS('lp_muted');
  const STR = {
    en:{play:'Play',press:'Press Start',madeFor:'Made for',mute:'Sound',lang:'عربي',playAgain:'Play Again',cont:'Continue',
        record:"TODAY'S RECORD",sample:'Sample',yourName:'First name',company:'Company',consent:'Your first name and company appear on today\'s public Record.',
        save:'Save to the Record',skip:'Skip',get:'Get this game for your team',book:'Book a 30-minute play session',runsLeft:'runs left today',
        noRuns:'No runs left today. Come back tomorrow!',foot:'Lamp Play · One night, or a whole year.',found:'You found the chameleon! +200',score:'Score',best:'Best'},
    ar:{play:'العب',press:'ابدأ اللعب',madeFor:'صُمّمت لـ',mute:'الصوت',lang:'EN',playAgain:'العب مجدداً',cont:'متابعة',
        record:'سجل اليوم',sample:'تجريبي',yourName:'الاسم الأول',company:'الشركة',consent:'يظهر اسمك الأول وشركتك في سجل اليوم العام.',
        save:'احفظ في السجل',skip:'تخطَّ',get:'احصل على هذه اللعبة لفريقك',book:'احجز جلسة لعب ٣٠ دقيقة',runsLeft:'محاولات متبقية اليوم',
        noRuns:'انتهت محاولات اليوم. عُد غداً!',foot:'لامب بلاي · ليلة واحدة، أو عام كامل.',found:'وجدت الحرباء الصغيرة! +٢٠٠',score:'النقاط',best:'الأفضل'}
  };
  const t = k => (STR[lang]&&STR[lang][k]) || STR.en[k] || k;
  function applyDir(){ document.documentElement.lang=lang; document.documentElement.dir = lang==='ar'?'rtl':'ltr'; }
  applyDir();

  // ---------- audio ----------
  let ac=null;
  function ctx(){ if(!ac){ try{ ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(ac&&ac.state==='suspended') ac.resume(); return ac; }
  function tone(f,d,type='sine',vol=.2,when=0,slide=0){ const a=ctx(); if(!a||muted) return; const o=a.createOscillator(),g=a.createGain(); const t0=a.currentTime+when;
    o.type=type;o.frequency.setValueAtTime(f,t0); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t0+d);
    g.gain.setValueAtTime(vol,t0); g.gain.exponentialRampToValueAtTime(.0001,t0+d); o.connect(g).connect(a.destination); o.start(t0); o.stop(t0+d+.02); }
  function noise(d,vol=.2,freq=1200,q=1,when=0,attack=0.005){ const a=ctx(); if(!a||muted) return; const n=Math.floor(a.sampleRate*d), b=a.createBuffer(1,n,a.sampleRate), ch=b.getChannelData(0);
    for(let i=0;i<n;i++) ch[i]=Math.random()*2-1; const s=a.createBufferSource(); s.buffer=b; const f=a.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq; f.Q.value=q;
    const g=a.createGain(), t0=a.currentTime+when; g.gain.setValueAtTime(.0001,t0); g.gain.linearRampToValueAtTime(vol,t0+attack); g.gain.exponentialRampToValueAtTime(.0001,t0+d);
    s.connect(f).connect(g).connect(a.destination); s.start(t0); }
  const SFX = {
    click:()=>{tone(880,.08,'square',.08);tone(1320,.08,'square',.06,.05);},
    tick:()=>tone(1500,.05,'triangle',.08),
    combo:()=>{tone(660,.1,'triangle',.1);tone(880,.1,'triangle',.1,.07);tone(1175,.14,'triangle',.1,.14);},
    levelup:()=>{[523,659,784,1046].forEach((f,i)=>tone(f,.18,'square',.07,i*.09));},
    fanfare:()=>{[523,659,784,1046,784,1046].forEach((f,i)=>tone(f,.22,'triangle',.12,i*.12));},
    lock:()=>{tone(140,.12,'square',.15);noise(.08,.15,600,1);},
    chime:()=>{tone(784,.18,'triangle',.12);tone(988,.18,'triangle',.12,.15);tone(1319,.35,'triangle',.12,.3);},
    // game-local sounds the Kit doesn't define (Rally Cup):
    pock:()=>{tone(520,.06,'sine',.35,0,.6);noise(.03,.25,2500,2);},
    bounce:()=>{tone(180,.07,'sine',.25,0,.5);},
    glass:()=>{tone(2100,.25,'sine',.12,0,.98);tone(3150,.2,'sine',.06,.01);noise(.05,.12,5000,3);},
    smash:()=>{noise(.18,.45,900,.7);tone(110,.2,'sawtooth',.18,0,.4);},
    miss:()=>{tone(420,.35,'sawtooth',.1,0,.35);},
    cheer:()=>{noise(1.4,.22,1400,.4,0,.25);noise(1.2,.12,3000,.6,.1,.3);},
    whistle:()=>{tone(2600,.12,'sine',.12);tone(2600,.25,'sine',.12,.16);}
  };

  function el(html){ const d=document.createElement('div'); d.innerHTML=html.trim(); return d.firstChild; }
  function overlay(html,cls=''){ const o=el(`<div class="lp-ov ${cls}">${html}</div>`); document.body.appendChild(o); return o; }
  function neon(line1,line2){ return `<div class="lp-neon"><div class="lp-n1">${line1}</div><div class="lp-n2"><span class="lp-cur">▶</span>${line2}</div></div>`; }

  const Shell = {
    standin:true, lang:()=>lang, t, forSlug,
    setLang(l){ lang=l; LS('lp_lang',l); applyDir(); },
    isMuted:()=>muted, setMuted(m){ muted=!!m; LS('lp_muted',muted); },
    boot({client}={}){ return new Promise(res=>{
      if (sessionStorage.getItem('lp_booted')) return res();
      sessionStorage.setItem('lp_booted','1');
      const o=overlay(`<div class="lp-neon"><div class="lp-n1" style="font-size:52px">LAMP PLAY<span class="lp-cur">▶</span></div>${client?`<div class="lp-n2">× ${client}</div>`:''}</div>`,'scan');
      o.style.background='#1E1530'; SFX.chime();
      let done=false; const fin=(skip)=>{ if(done) return; done=true; if(skip) Shell.track('boot_skip'); o.remove(); res(); };
      o.addEventListener('pointerdown',()=>fin(true)); setTimeout(()=>fin(false),1500);
    });},
    start({game,title,hook,onPlay,gate,extra}){ Shell.track('open');
      const render=()=>{
        const made = forSlug ? `<div class="lp-made">${t('madeFor')} ${forSlug.replace(/[-_]/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}</div>` : '';
        const ttl = typeof title==='function'?title():title, hk = typeof hook==='function'?hook():hook;
        o.innerHTML = `<div class="lp-mini l"><button class="lp-chip" data-a="lang">${t('lang')}</button></div>
          <div class="lp-mini r"><button class="lp-chip" data-a="mute">${muted?'🔇':'🔊'}</button></div>
          ${neon(ttl,t('press'))}<div class="lp-hook">${hk}</div>${extra?extra():''}
          <button class="lp-btn" data-a="play">▶ ${t('play')}</button>${made}<div class="lp-foot">${t('foot')}</div>`;
      };
      const o=overlay('','scan'); render();
      o.addEventListener('click',e=>{ const a=e.target.closest('[data-a]'); if(!a) return; const k=a.dataset.a;
        if(k==='lang'){ Shell.setLang(lang==='ar'?'en':'ar'); render(); window.dispatchEvent(new Event('lp-lang')); }
        if(k==='mute'){ muted=!muted; LS('lp_muted',muted); render(); }
        if(k==='play'){ ctx(); SFX.click(); Shell.track('start'); o.remove(); onPlay&&onPlay(); }
      });
      return o;
    },
    hand(x,y){ Shell.hideHand(); const h=el(`<div class="lp-hand">👆</div>`); h.style.left=x+'px'; h.style.top=y+'px'; document.body.appendChild(h); Shell._hand=h; },
    hideHand(){ if(Shell._hand){ Shell._hand.remove(); Shell._hand=null; } },
    toast(msg,ms=1600){ const d=el(`<div class="lp-toast">${msg}</div>`); document.body.appendChild(d); setTimeout(()=>d.remove(),ms); },
    // Canvas HUD stand-in for Shell.hud(scene,...) — fixed Signature shapes, game colours.
    hud(g,{score,best,timeLabel,accent='#FFE14D'}){
      const pill=(x,y,w,label,val,align)=>{ g.save(); g.fillStyle='rgba(10,18,48,.72)'; rr(g,x,y,w,50,25); g.fill();
        g.strokeStyle='rgba(255,255,255,.18)'; g.lineWidth=2; g.stroke();
        g.textAlign=align; g.fillStyle='rgba(255,255,255,.7)'; g.font='600 12px Poppins,sans-serif';
        const tx= align==='left'? x+20 : x+w-20; g.fillText(label,tx,y+19); g.fillStyle='#fff'; g.font='800 22px Poppins,sans-serif'; g.fillText(val,tx,y+42); g.restore(); };
      pill(14,14,150,t('score').toUpperCase(),String(score),'left');
      pill(540-164,14,150,t('best').toUpperCase(),String(best),'right');
      if(timeLabel){ g.save(); g.fillStyle=accent; rr(g,270-42,20,84,38,19); g.fill(); g.fillStyle='#0b1636'; g.font='800 20px Poppins,sans-serif'; g.textAlign='center'; g.fillText(timeLabel,270,46); g.restore(); }
    },
    pop(g,text,x,y,size=30,fill='#fff'){ g.save(); g.font=`900 ${size}px Poppins,sans-serif`; g.textAlign='center'; g.lineJoin='round';
      g.lineWidth=Math.max(5,size/4); g.strokeStyle='#0b1230'; g.strokeText(text,x,y); g.fillStyle=fill; g.fillText(text,x,y); g.restore(); },
    // Chameleon stand-in: drawn in code until the Kit ships the official art + poses.
    chameleon(_scene,{x,y,scale=1,angle=0,palette,onFound}){
      const c={x,y,scale,angle,palette,alpha:.07,found:false,flash:0,
        draw(g,alpha){ drawChameleon(g,c,alpha==null?c.alpha:alpha); },
        hit(px,py){ return !c.found && Math.hypot(px-c.x,py-c.y) < 34*c.scale; },
        tap(){ if(c.found) return false; c.found=true; c.flash=1; SFX.levelup(); Shell.haptic('success'); Shell.toast(t('found')); Shell.track('chameleon_found'); onFound&&onFound(); return true; }
      }; return c;
    },
    end({score,best,hookTitle,hookLine,lockedTiles=[],near}){ return new Promise(res=>{
      Shell.track('finish',{score}); SFX.lock();
      const tiles = lockedTiles.map(tl=>`<div class="lp-tile"><span class="lp-lock">▶</span><span>${tl.label}</span></div>`).join('');
      const o=overlay(`${neon(hookTitle||'', t('playAgain'))}<div class="lp-big">${score}</div><div class="lp-small">${t('best')} ${best}</div>
        ${near?`<div class="lp-near">${near}</div>`:''}<div class="lp-hook" style="margin:12px auto 0">${hookLine||''}</div><div class="lp-tiles">${tiles}</div>
        <button class="lp-btn" data-a="c">${t('cont')}</button>`,'scan');
      o.querySelector('[data-a=c]').onclick=()=>{ SFX.click(); o.remove(); res(); };
    });},
    nameSheet(){ return new Promise(res=>{
      const saved=LS('lp_demo_player'); if(saved&&saved.name) return res(saved);
      const o=overlay(`<div class="lp-card"><div class="lp-neon lp-n1" style="font-size:30px">${t('record')}</div>
        <input class="lp-in" id="lpN" maxlength="20" placeholder="${t('yourName')}"><input class="lp-in" id="lpC" maxlength="30" placeholder="${t('company')}">
        <div class="lp-small" style="margin:6px 0 12px">${t('consent')}</div>
        <button class="lp-btn" data-a="s">${t('save')}</button><br><button class="lp-btn ghost" data-a="k">${t('skip')}</button></div>`,'scan');
      o.onclick=e=>{ const a=e.target.closest('[data-a]'); if(!a) return;
        if(a.dataset.a==='s'){ const name=o.querySelector('#lpN').value.trim(), company=o.querySelector('#lpC').value.trim(); if(!name){o.querySelector('#lpN').focus();return;}
          const p={name,company}; LS('lp_demo_player',p); Shell.track('name'); o.remove(); res(p); }
        if(a.dataset.a==='k'){ o.remove(); res(null); } };
    });},
    record(game,{mode='rank',score=0,player}={}){ return new Promise(res=>{
      const day=new Date().toISOString().slice(0,10), key=`lp_rec_${game}_${day}`;
      let rows=LS(key)||[{name:'Sara',company:'Sample Co.',score:2140,sample:1},{name:'Omar',company:'Sample Co.',score:1780,sample:1},{name:'Lina',company:'Sample Co.',score:1320,sample:1}];
      let me=null; if(player&&score>0){ me={name:player.name,company:player.company,score}; rows.push(me); LS(key,rows); }
      rows.sort((a,b)=>b.score-a.score); const top=rows.slice(0,10);
      const body = top.map((r,i)=>`<tr class="${r===me?'me':''}"><td>${i+1}</td><td>${esc(r.name)}${r.sample?` <span class="lp-small">(${t('sample')})</span>`:''}<br><span class="lp-small">${esc(r.company||'')}</span></td><td class="s">${r.score}</td></tr>`).join('');
      if(me) SFX.fanfare();
      const o=overlay(`<div class="lp-neon lp-n1" style="font-size:34px">${t('record')}</div><table class="lp-rec">${body}</table><button class="lp-btn" data-a="c">${t('cont')}</button>`,'scan');
      o.querySelector('[data-a=c]').onclick=()=>{ SFX.click(); o.remove(); res(); };
    });},
    runsLeft(game){ const day=new Date().toISOString().slice(0,10); const r=LS(`lp_runs_${game}`)||{}; return r.day===day ? Math.max(0,3-r.n) : 3; },
    useRun(game){ const day=new Date().toISOString().slice(0,10); let r=LS(`lp_runs_${game}`)||{}; if(r.day!==day) r={day,n:0}; r.n++; LS(`lp_runs_${game}`,r); },
    cta(game,{onAgain}={}){ const left=Shell.runsLeft(game);
      const o=overlay(`<div class="lp-neon"><div class="lp-n1" style="font-size:30px">LAMP PLAY</div></div>
        <div class="lp-hook">${lang==='ar'?'هذه نسخة تجريبية. اللعبة الكاملة تُصمَّم لشركتك.':'This was a demo. The full game is designed around your company.'}</div>
        <button class="lp-btn" data-a="get">${t('get')}</button><button class="lp-btn ghost" data-a="book">${t('book')}</button>
        <div style="height:14px"></div>${left>0?`<button class="lp-btn ghost" data-a="again">▶ ${t('playAgain')} · ${left} ${t('runsLeft')}</button>`:`<div class="lp-small">${t('noRuns')}</div>`}
        <div class="lp-foot">${t('foot')}</div>`,'scan');
      o.onclick=e=>{ const a=e.target.closest('[data-a]'); if(!a) return; SFX.click();
        if(a.dataset.a==='get'){ Shell.track('cta_get'); location.href='https://lampevent.com/lampplay?from=demo-'+game+(forSlug?'&for='+encodeURIComponent(forSlug):''); }
        if(a.dataset.a==='book'){ Shell.track('cta_book'); location.href='mailto:Hello@lampevent.com?subject='+encodeURIComponent('Book a 30-minute play session ('+game+')'); }
        if(a.dataset.a==='again'){ o.remove(); onAgain&&onAgain(); } };
    },
    sfx(name){ (SFX[name]||(()=>{}))(); },
    haptic(kind){ if(!navigator.vibrate) return; const p={light:12,medium:25,heavy:[30,30,40],success:[20,40,60],fail:[60,40,60]}[kind]||15; try{navigator.vibrate(p);}catch(e){} },
    track(type,data={}){ const ev={game:Shell._game||'rally',type,forSlug,sid,...data};
      if(window.LP_API){ try{ fetch(window.LP_API+'/api/demo/event',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(ev),keepalive:true}); }catch(e){} }
      else console.log('[lp track]',ev); }
  };
  function esc(s){ return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
  function rr(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
  Shell.rr = rr;
  function drawChameleon(g,c,alpha){
    const p=c.palette||{body:'#9fd8ff',belly:'#d8f1ff',line:'#5fb3ee'};
    let body=p.body, belly=p.belly, line=p.line;
    if(c.found){ body='#FF8A4D'; belly='#FFD2B5'; line='#c4561f'; alpha=Math.max(alpha,.95); }
    if(alpha<=0.01) return;
    g.save(); g.translate(c.x,c.y); g.rotate(c.angle); g.scale(c.scale,c.scale); g.globalAlpha=alpha;
    // tail spiral
    g.strokeStyle=body; g.lineWidth=7; g.lineCap='round'; g.beginPath(); g.moveTo(-14,4);
    g.quadraticCurveTo(-30,6,-32,-6); g.arc(-25,-6,7,Math.PI,Math.PI*2.6,false); g.stroke();
    // legs
    g.lineWidth=5; g.strokeStyle=line; [[-6,10,-10,20],[10,10,14,20]].forEach(([a,b,cx,d])=>{g.beginPath();g.moveTo(a,b);g.lineTo(cx,d);g.stroke();});
    // body
    g.fillStyle=body; g.beginPath(); g.ellipse(0,0,20,12,0,0,Math.PI*2); g.fill();
    g.fillStyle=belly; g.beginPath(); g.ellipse(2,5,14,5,0,0,Math.PI*2); g.fill();
    // ▶ crest
    g.fillStyle=c.found?'#fff':line; g.beginPath(); g.moveTo(2,-12); g.lineTo(2,-22); g.lineTo(11,-17); g.closePath(); g.fill();
    // head
    g.fillStyle=body; g.beginPath(); g.ellipse(20,-3,11,9,0,0,Math.PI*2); g.fill();
    // eye with triangle pupil
    g.fillStyle='#fff'; g.beginPath(); g.arc(22,-6,5.5,0,Math.PI*2); g.fill();
    g.fillStyle='#1E1530'; g.beginPath(); g.moveTo(21,-9); g.lineTo(21,-3); g.lineTo(26,-6); g.closePath(); g.fill();
    // smile
    g.strokeStyle=line; g.lineWidth=1.6; g.beginPath(); g.arc(25,-1,4,0.1,1.3); g.stroke();
    g.restore();
    if(c.flash>0){ g.save(); g.globalAlpha=c.flash; g.fillStyle='#FF8A4D'; g.font='900 40px Poppins'; g.textAlign='center'; g.shadowColor='#FF8A4D'; g.shadowBlur=20; g.fillText('▶',c.x,c.y-30*c.scale); g.restore(); c.flash=Math.max(0,c.flash-.012); }
  }
  window.Shell = Shell;
})();
