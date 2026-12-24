/* Rally Cup — LAMP Play website demo (slug: rally). Vanilla canvas 2D, portrait 540×960 logical.
   Swipe at the right moment to return; swipe up on a high ball to smash; balls come off the glass.
   Every rally powers your team's cheer meter; a live-match card simulates the real court. */
(function(){
'use strict';
const GAME='rally', W=540, H=960;
const S = window.Shell; S._game = GAME;
const cv=document.getElementById('c'), g=cv.getContext('2d');
let scale=1, dpr=1, offX=0, offY=0, VW=0, VH=0;
function fit(){ dpr=Math.min(2,window.devicePixelRatio||1); VW=innerWidth; VH=innerHeight; scale=Math.min(VW/W, VH/H);
  offX=(VW-W*scale)/2; offY=(VH-H*scale)/2;
  cv.style.width=VW+'px'; cv.style.height=VH+'px'; cv.width=Math.round(VW*dpr); cv.height=Math.round(VH*dpr); }
addEventListener('resize',fit); fit();

// ---------- strings ----------
const TX={
 en:{title:'RALLY CUP',hook:'Swipe to return. Swipe up on a high ball to smash. Every rally powers your team on court.',
   pick:'Pick your team',F:'Falcons',Sh:'Sharks',vs:'vs',live:'on court now',sub:'your rallies power your team',cheer:'CHEER',
   perfect:'PERFECT!',good:'GOOD',smash:'SMASH!',winner:'WINNER!',glass:'OFF THE GLASS!',missed:'MISSED',early:'TOO EARLY',rally:'RALLY',swipe:'SWIPE!',swipeUp:'SWIPE UP!',
   pts:'POINTS',teamPoint:'helped win a point on court!',
   endNear:(team,p)=>`${team} cheer ${p}% — the final serve unlocks when everyone has played`,
   endTitle:'FINAL SERVE',endLine:'In the full game the whole company plays during the real tournament, and the last serve waits for everyone.',
   tiles:['Live link to your real tournament','Department teams','Fan power-ups','Trophies and medals'],
   go:'GO!',over:'TIME!',out:'GAME!'},
 ar:{title:'كأس الرالي',hook:'اسحب لترد الكرة، واسحب للأعلى على الكرة العالية للسماش. كل رالي يشحن فريقك في الملعب.',
   pick:'اختر فريقك',F:'الصقور',Sh:'القروش',vs:'ضد',live:'في الملعب الآن',sub:'رالياتك تشحن فريقك',cheer:'تشجيع',
   perfect:'ممتاز!',good:'جيد',smash:'سماش!',winner:'نقطة!',glass:'من الزجاج!',missed:'فاتتك',early:'مبكر',rally:'رالي',swipe:'اسحب!',swipeUp:'اسحب للأعلى!',
   pts:'نقاط',teamPoint:'ساعد في كسب نقطة بالملعب!',
   endNear:(team,p)=>`تشجيع ${team} ${p}٪ — الإرسال الأخير يُفتح عندما يلعب الجميع`,
   endTitle:'الإرسال الأخير',endLine:'في اللعبة الكاملة تلعب الشركة كلها أثناء البطولة الحقيقية، والإرسال الأخير ينتظر الجميع.',
   tiles:['ربط مباشر ببطولتكم الحقيقية','فرق الإدارات','قوى المشجعين','كؤوس وميداليات'],
   go:'انطلق!',over:'انتهى الوقت!',out:'انتهت!'}
};
const L=()=>TX[S.lang()]||TX.en;

const TEAMS={F:{key:'F',col:'#FFB020',col2:'#FF7A1A',icon:'falcon'},Sh:{key:'Sh',col:'#22D3EE',col2:'#0EA5E9',icon:'shark'}};

// ---------- projection (slight 2.5D top-down) ----------
const FAR=262, NEAR=790, FW=150, NW=228, CX=270;
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), rand=(a,b)=>a+Math.random()*(b-a);
function sc(v){ return lerp(.7,1,v); }
function P(u,v,z=0){ const hw=lerp(FW,NW,v); return {x:CX+u*hw, y:lerp(FAR,NEAR,v)-z*30*sc(v), s:sc(v)}; }
const WALLZ=2.3, PV=0.9, OV=0.06;

// ---------- state ----------
const LS=(k,v)=>{try{ if(v===undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k,JSON.stringify(v)); }catch(e){return null;}};
let st, team=null, rival=null, best=LS('rally_best')||0, firstEver=!LS('rally_played');
const crowd=[]; for(let i=0;i<260;i++) crowd.push({x:Math.random()*W,y:rand(150,250),c:['#FFB020','#22D3EE','#ffffff','#FF5A7A','#8B9DFF'][i%5],ph:Math.random()*6});
function fresh(){ return {mode:'play',t:0,lv:LP.level,hits:0,score:0,rally:0,maxRally:0,lost:0,cheer:0,cheerShown:0,
  ball:null,phase:'wait',waitT:1.0,flight:null,player:{u:0,swing:0,dive:0},opp:{u:0,swing:0,dive:0},
  pops:[],parts:[],wallFlash:{l:0,r:0},chamReveal:0,returns:0,tutorial:firstEver?3:1,shake:0,
  live:{a:3,b:3,next:9,banner:0},serveCount:0, inputLock:0}; }
st=fresh(); st.mode='attract';

const cham = S.chameleon(null,{x:0,y:0,scale:.9,angle:0,palette:{body:'#a9dcff',belly:'#e3f4ff',line:'#69b9f2'},
  onFound:()=>{ addScore(200); pop('+200',CX,430,34,'#FF8A4D'); }});
function placeCham(){ const a=P(-1,.64,1.15); cham.x=a.x+12; cham.y=a.y; cham.scale=.82; cham.angle=-Math.PI/2+0.08; }
placeCham();

// ---------- flights ----------
// A flight moves the ball from (u0,v0) to (u1,v1) over dur seconds with a floor bounce at bf.
// Glass: the u-path is "unfolded" past a side wall and folded back, so the ball comes off the glass.
function mkFlight(o){ const f=Object.assign({t:0,bf:.6,h0:1,a1:1.4,hEnd:.9,a2:.6,glass:0,wallDone:false,bounced:false},o);
  f.Ut = f.glass ? f.Ut : f.u1; return f; }
function flightPos(f,k){ let U=lerp(f.u0,f.Ut,k), wall=0; if(U>1){U=2-U;wall=1;} else if(U<-1){U=-2-U;wall=-1;}
  const v=lerp(f.v0,f.v1,k); let z;
  if(k<f.bf){ const q=k/f.bf; z=lerp(f.h0,0,q)+4*f.a1*q*(1-q); } else { const q=(k-f.bf)/(1-f.bf); z=lerp(0,f.hEnd,q)+4*f.a2*q*(1-q); }
  return {u:U,v,z,wall}; }

function incomingType(){ if(st.serveCount===0 && st.rally===0 && st.returns<2) return 'normal';
  const r=Math.random(), g_=.3+.25*hard(); if(st.rally>=1 && r<.22) return 'lob'; if(r<.22+g_) return 'glass'; return 'normal'; }
const HITS=10, hard=()=>1-Math.exp(-(st.lv-1)/7);
function baseDur(){ return Math.max(.62, 1.32 - .5*hard() - Math.min(12,st.rally)*.012); }
const goodWin=()=>Math.max(.15,.26-.08*hard()-Math.min(12,st.rally)*.003);

function sendIncoming(type){
  type=type||incomingType();
  const u0=st.opp.u; let dur=baseDur(); if(st.tutorial>0) dur=Math.max(dur,1.55);
  let f;
  if(type==='glass'){ const s=Math.random()<.6?-1:1, fw=rand(.64,.76); let Ut=u0+(s-u0)/fw; let u1=2*s-Ut;
    if(Math.abs(u1)>.8){ u1=.8*Math.sign(u1); Ut=2*s-u1; }
    f=mkFlight({u0,v0:OV,u1,v1:PV,Ut,glass:s,bf:.5,h0:1,a1:1.2,hEnd:.95,a2:.9,dur:dur*1.08}); }
  else if(type==='lob'){ const u1=rand(-.45,.45); f=mkFlight({u0,v0:OV,u1,v1:PV,bf:.56,h0:1,a1:4.2,hEnd:2.5,a2:1.1,dur:dur*1.25,lob:1}); }
  else { const u1=rand(-.55,.55); f=mkFlight({u0,v0:OV,u1,v1:PV,bf:.62,h0:1,a1:1.5,hEnd:.9,a2:.55,dur}); }
  f.dir='in'; f.type=type; st.flight=f; st.phase='in'; st.opp.swing=1; S.sfx('pock'); S.haptic('light');
  if(st.tutorial>0) st.showHandAt=true;
}
function sendReturn(target,kind){
  const p=st.player, f0=st.flight;
  const smash=kind==='smash';
  const f=mkFlight({u0:p.u,v0:PV,u1:target,v1:OV,bf:smash?.55:.72,h0:smash?2.4:.95,a1:smash?.15:1.25,hEnd:.9,a2:.4,dur:smash?.42:Math.max(.62,.82-st.rally*.01)});
  f.dir='out'; f.kind=kind; st.flight=f; st.phase='out'; p.swing=1; S.sfx(smash?'smash':'pock');
  // will the opponent miss?
  const away=Math.abs(target-st.opp.u);
  f.oppMiss = smash || (kind==='perfect' && away>.8 && Math.random()<.35) || (st.rally>=10 && Math.random()<.18);
}

// ---------- scoring / feedback ----------
function addScore(n){ st.score+=n; }
function pop(text,x,y,size=30,fill='#fff'){ st.pops.push({text,x,y,size,fill,t:0}); }
function burst(x,y,col,n=14,spd=220){ for(let i=0;i<n;i++){ const a=Math.random()*Math.PI*2, s=rand(.3,1)*spd; st.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,life:rand(.4,.8),t:0,col,r:rand(2,4.5)}); } }
function cheerUp(){}
function hit(){ st.hits++; st.cheer=st.hits/HITS; if(st.hits<HITS) return; st.lv++; st.hits=0; st.cheer=0; addScore(300); if(st.lost>0) st.lost--; LP.up(st.lv);
  pop((S.lang()==='ar'?'المستوى ':'LEVEL ')+st.lv,CX,400,52,'#E6FF2E'); pop('+300',CX,446,30); burst(CX,400,'#E6FF2E',40,380); S.sfx('cheer'); S.haptic('success'); st.live.banner=2.2; st.live.a++; if(st.live.a>=6){ st.live.a=1; st.live.b=Math.floor(Math.random()*3); } }
function mult(){ return Math.min(4, 1+Math.floor(st.rally/3)*.5); }

function judgeSwipe(dx,dy){
  if(st.mode!=='play' || st.phase!=='in' || st.inputLock>0) return;
  const f=st.flight, tLeft=(f.dur-f.t);
  const good=goodWin(), perfect=.085;
  if(tLeft>good+.14) return;                // way early: ignore (no punishment)
  if(tLeft>good){ st.inputLock=.25; pop(L().early,CX,560,24,'#ffd0d0'); return; }
  const err=Math.abs(tLeft); const isPerfect=err<=perfect;
  const len=Math.hypot(dx,dy)||1, up=dy<0 && -dy>Math.abs(dx)*1.1;
  const ph=P(st.player.u,PV,1.2);
  st.rally++; st.returns++; hit(); st.maxRally=Math.max(st.maxRally,st.rally); st.tutorial=Math.max(0,st.tutorial-1); S.hideHand(); st.showHandAt=false;
  let target=clamp((dx/len)*1.25 + rand(-.08,.08), -.85, .85);
  if(f.lob && up){ // SMASH
    const pts=Math.round((isPerfect?80:50)*mult()); addScore(pts); cheerUp(.15);
    pop(L().smash,ph.x,ph.y-70,44,'#FFE14D'); pop('+'+pts,ph.x,ph.y-30,28); burst(ph.x,ph.y-40,'#FFE14D',26,320); st.shake=.25; S.haptic('heavy');
    sendReturn(clamp(target*.9 + (st.opp.u>0?-.5:.5),-.85,.85),'smash'); return;
  }
  const base=isPerfect?25:10, pts=Math.round(base*mult()); addScore(pts); cheerUp(isPerfect?.1:.065);
  pop(isPerfect?L().perfect:L().good,ph.x,ph.y-62,isPerfect?36:28,isPerfect?'#7CFFB2':'#fff'); pop('+'+pts,ph.x,ph.y-26,24);
  if(f.glass){ addScore(15); pop(L().glass,CX,520,24,'#BFE7FF'); }
  if(st.rally>=3 && st.rally%3===0){ S.sfx('combo'); }
  burst(ph.x,ph.y-30,isPerfect?'#7CFFB2':'#FFE14D',isPerfect?16:9);
  S.haptic(isPerfect?'medium':'light');
  sendReturn(target,isPerfect?'perfect':'good');
}

function pointWon(){ st.phase='dead'; st.waitT=1.3; const pts=Math.round(100*mult()); addScore(pts); cheerUp(.12);
  pop(L().winner,CX,420,46,'#FFE14D'); pop('+'+pts,CX,462,30); burst(CX,300,TEAMS[team.key].col,40,380); S.sfx('cheer'); S.haptic('success');
  st.live.banner=2.2; st.rally=0; st.serveCount++; }
function pointLost(){ st.phase='dead'; st.waitT=1.3; st.lost++; st.rally=0; st.serveCount++; 
  pop(L().missed,CX,560,36,'#FF8A8A'); S.sfx('miss'); S.haptic('fail'); st.shake=.2;
  if(st.lost>=3){ st.waitT=1.0; st.ending=L().out; } }

// ---------- live match simulation ----------
function tickLive(dt){ const lv=st.live; lv.next-=dt; if(lv.banner>0) lv.banner-=dt;
  if(lv.next<=0){ lv.next=rand(14,20); if(Math.random()<.5) lv.b++; if(lv.a>=6||lv.b>=6){ lv.a=Math.min(lv.a,6); lv.b=Math.min(lv.b,6); if(lv.a===6&&lv.b===6){lv.a=5;lv.b=5;} } } }

// ---------- input ----------
let ptr=null;
function toLogical(e){ const r=cv.getBoundingClientRect(); return {x:(e.clientX-r.left-offX)/scale, y:(e.clientY-r.top-offY)/scale}; }
function toScreen(x,y){ const r=cv.getBoundingClientRect(); return {x:r.left+offX+x*scale, y:r.top+offY+y*scale}; }
cv.addEventListener('pointerdown',e=>{ e.preventDefault(); const p=toLogical(e);
  if(st.mode==='play' && cham.hit(p.x,p.y)){ if(cham.tap()){ burst(cham.x,cham.y,'#FF8A4D',24,260); } return; }
  ptr={x:p.x,y:p.y,t:performance.now(),done:false}; });
cv.addEventListener('pointermove',e=>{ if(!ptr||ptr.done) return; const p=toLogical(e); const dx=p.x-ptr.x, dy=p.y-ptr.y;
  if(Math.hypot(dx,dy)>26){ ptr.done=true; judgeSwipe(dx,dy); } });
const endPtr=e=>{ if(!ptr) return; if(!ptr.done){ const p=toLogical(e); const dx=p.x-ptr.x, dy=p.y-ptr.y; // a tap counts as a straight return
    judgeSwipe(dx*0.5, Math.min(dy,-1)); } ptr=null; };
cv.addEventListener('pointerup',endPtr); cv.addEventListener('pointercancel',()=>ptr=null);
// keyboard for desktop testing: arrows
addEventListener('keydown',e=>{ const m={ArrowUp:[0,-60],ArrowLeft:[-60,-30],ArrowRight:[60,-30],ArrowDown:[0,-40]}[e.key]; if(m) judgeSwipe(m[0],m[1]); });

// ---------- update ----------
function update(dt){
  st.t+=dt; if(st.shake>0) st.shake-=dt; if(st.inputLock>0) st.inputLock-=dt;
  st.wallFlash.l=Math.max(0,st.wallFlash.l-dt*2); st.wallFlash.r=Math.max(0,st.wallFlash.r-dt*2); st.chamReveal=Math.max(0,st.chamReveal-dt);
  st.cheerShown+= (st.cheer-st.cheerShown)*Math.min(1,dt*4);
  const pl=st.player, op=st.opp; pl.swing=Math.max(0,pl.swing-dt*3.5); op.swing=Math.max(0,op.swing-dt*3.5); pl.dive=Math.max(0,pl.dive-dt*1.5); op.dive=Math.max(0,op.dive-dt*1.5);
  for(const p of st.pops) p.t+=dt; st.pops=st.pops.filter(p=>p.t<1.0);
  for(const p of st.parts){ p.t+=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=500*dt; } st.parts=st.parts.filter(p=>p.t<p.life);

  if(st.mode==='attract'){ op.u=Math.sin(st.t*.8)*.4; pl.u=Math.sin(st.t*.8+2)*.4; return; }
  if(st.mode!=='play') return;
  if(!st.ending) tickLive(dt);

  const f=st.flight;
  if(st.phase==='wait' || st.phase==='dead'){
    st.waitT-=dt;
    if(f){ advanceBall(f,dt); }
    op.u+= (0-op.u)*Math.min(1,dt*2);
    if(st.waitT<=0){ if(st.ending){ finish(); return; } st.flight=null; sendIncoming(); }
    return;
  }
  if(f){
    advanceBall(f,dt);
    if(f.dir==='in'){
      // player glides to the hit spot
      const need=Math.max(.15,(f.dur*.85-f.t)); pl.u += (f.u1-pl.u)*Math.min(1,dt/need*1.2);
      if(st.tutorial>0 && st.showHandAt && f.t>f.dur*.45){ const h=P(f.u1,PV,0); const sp=toScreen(h.x,h.y+40); S.hand(sp.x,sp.y); st.showHandAt=false; }
      const good=goodWin();
      if(f.t>f.dur+good){ // missed: ball runs on past the player
        const pos=flightPos(f,1); st.flight=mkFlight({u0:pos.u,v0:PV,u1:clamp(pos.u*1.2,-.95,.95),v1:1.12,bf:.3,h0:pos.z,a1:.3,hEnd:.2,a2:.2,dur:.35}); st.flight.dir='gone';
        S.hideHand(); pointLost();
      }
    } else if(f.dir==='out'){
      const need=Math.max(.12,(f.dur*.8-f.t));
      if(!f.oppMiss) op.u += (f.u1-op.u)*Math.min(1,dt/need*1.2); else if(f.t>f.dur*.6) op.dive=1;
      if(f.t>=f.dur){
        if(f.oppMiss){ const pos=flightPos(f,1); st.flight=mkFlight({u0:pos.u,v0:OV,u1:pos.u,v1:-.18,bf:.4,h0:pos.z,a1:.3,hEnd:.3,a2:.2,dur:.3}); st.flight.dir='gone'; pointWon(); }
        else { st.flight=null; sendIncoming(); }
      }
    }
  }
}
function advanceBall(f,dt){
  const prevK=clamp(f.t/f.dur,0,1); f.t+=dt; const k=clamp(f.t/f.dur,0,1.25);
  const pos=flightPos(f,Math.min(k,1));
  if(!f.bounced && k>=f.bf){ f.bounced=true; if(f.dir!=='gone') S.sfx('bounce'); const b=P(pos.u,pos.v,0); burst(b.x,b.y,'rgba(255,255,255,.8)',5,90); }
  if(f.glass && !f.wallDone && pos.wall){ f.wallDone=true; S.sfx('glass'); S.haptic('light');
    if(f.glass<0){ st.wallFlash.l=1; st.chamReveal=1.6; } else st.wallFlash.r=1;
    const w=P(f.glass,pos.v,pos.z); burst(w.x,w.y,'#BFE7FF',10,160); }
  st.ball=pos;
}

// ---------- drawing ----------
function draw(){
  g.setTransform(dpr,0,0,dpr,0,0);
  const bgr=g.createLinearGradient(0,0,0,VH); bgr.addColorStop(0,'#050a26'); bgr.addColorStop(1,'#071038'); g.fillStyle=bgr; g.fillRect(0,0,VW,VH);
  g.setTransform(scale*dpr,0,0,scale*dpr,offX*dpr,offY*dpr);
  let sx=0,sy=0; if(st.shake>0){ sx=rand(-5,5)*st.shake*4; sy=rand(-5,5)*st.shake*4; }
  g.save(); g.translate(sx,sy);
  drawStadium(); drawCourt();
  const b=st.ball && st.flight ? st.ball : null;
  // shadow
  if(b){ const s=P(b.u,b.v,0); g.fillStyle='rgba(0,10,40,.35)'; g.beginPath(); g.ellipse(s.x,s.y,8*s.s*(1+b.z*.1),3.5*s.s,0,0,Math.PI*2); g.fill(); }
  drawTiming();
  drawMascot(st.opp,OV,false);
  if(b && b.v<.5) drawBall(b);
  drawNet();
  if(b && b.v>=.5 && b.v<PV+.02) drawBall(b);
  drawMascot(st.player,PV,true);
  if(b && b.v>=PV+.02) drawBall(b);
  drawNearGlass();
  // particles
  for(const p of st.parts){ g.globalAlpha=1-p.t/p.life; g.fillStyle=p.col; g.beginPath(); g.arc(p.x,p.y,p.r,0,Math.PI*2); g.fill(); } g.globalAlpha=1;
  g.restore();
  drawHUD();
  for(const p of st.pops){ const k=p.t; const y=p.y-k*40; g.globalAlpha=k<.75?1:1-(k-.75)/.25; const s=k<.12?.6+k/.12*.5:1.1-Math.min(.1,(k-.12)); S.pop(g,p.text,p.x,y,p.size*s,p.fill); } g.globalAlpha=1;
}
function drawStadium(){
  const gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#050a26'); gr.addColorStop(.35,'#0b1a52'); gr.addColorStop(1,'#071038'); g.fillStyle=gr; g.fillRect(0,0,W,H);
  // stands
  g.fillStyle='#0a1440'; g.fillRect(0,150,W,110);
  for(const c of crowd){ const bob=Math.sin(st.t*6+c.ph)*(st.live.banner>0?2.5:.8); g.fillStyle=c.c; g.globalAlpha=.55; g.fillRect(c.x,c.y+bob,3,3); } g.globalAlpha=1;
  // floodlights
  for(const x of [40,500]){ const rg=g.createRadialGradient(x,120,2,x,120,190); rg.addColorStop(0,'rgba(255,255,230,.9)'); rg.addColorStop(.08,'rgba(255,255,220,.45)'); rg.addColorStop(1,'rgba(255,255,220,0)');
    g.fillStyle=rg; g.fillRect(x-200,0,400,400); g.fillStyle='#fffbe0'; for(let i=0;i<3;i++) for(let j=0;j<2;j++){ g.beginPath(); g.arc(x-12+i*12,112+j*12,4,0,Math.PI*2); g.fill(); } }
  // light cones onto court
  g.save(); g.globalCompositeOperation='lighter'; g.globalAlpha=.06; g.fillStyle='#e8f0ff';
  g.beginPath(); g.moveTo(40,120); g.lineTo(140,NEAR); g.lineTo(330,NEAR); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(500,120); g.lineTo(400,NEAR); g.lineTo(210,NEAR); g.closePath(); g.fill(); g.restore();
}
function poly(pts){ g.beginPath(); pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)); g.closePath(); }
function drawCourt(){
  // apron
  const a=[P(-1.18,-.06),P(1.18,-.06),P(1.18,1.06),P(-1.18,1.06)]; poly(a); g.fillStyle='#0d2c8a'; g.fill();
  const c=[P(-1,0),P(1,0),P(1,1),P(-1,1)]; poly(c); const gr=g.createLinearGradient(0,FAR,0,NEAR); gr.addColorStop(0,'#1d5cf0'); gr.addColorStop(1,'#2f7bff'); g.fillStyle=gr; g.fill();
  // lines
  g.strokeStyle='rgba(255,255,255,.92)'; g.lineWidth=3; poly(c); g.stroke();
  const line=(u0,v0,u1,v1)=>{ const p=P(u0,v0), q=P(u1,v1); g.beginPath(); g.moveTo(p.x,p.y); g.lineTo(q.x,q.y); g.stroke(); };
  g.lineWidth=2.5; line(-1,.15,1,.15); line(-1,.85,1,.85); line(0,.15,0,.85);
  // far glass wall
  const fw=[P(-1,0,0),P(1,0,0),P(1,0,WALLZ),P(-1,0,WALLZ)]; poly(fw); g.fillStyle='rgba(160,215,255,.12)'; g.fill(); g.strokeStyle='rgba(200,235,255,.5)'; g.lineWidth=2; g.stroke();
  for(let i=1;i<5;i++){ const p=P(-1+i*.4,0,0), q=P(-1+i*.4,0,WALLZ); g.strokeStyle='rgba(200,235,255,.25)'; g.beginPath(); g.moveTo(p.x,p.y); g.lineTo(q.x,q.y); g.stroke(); }
  // side glass walls
  for(const s of [-1,1]){ const fl = s<0?st.wallFlash.l:st.wallFlash.r;
    const w=[P(s,0,0),P(s,1,0),P(s,1,WALLZ),P(s,0,WALLZ)]; poly(w); g.fillStyle=`rgba(160,215,255,${.1+fl*.25})`; g.fill();
    g.strokeStyle=`rgba(210,240,255,${.55+fl*.4})`; g.lineWidth=2; g.stroke();
    for(let i=1;i<5;i++){ const p=P(s,i*.2,0), q=P(s,i*.2,WALLZ); g.strokeStyle='rgba(200,235,255,.28)'; g.beginPath(); g.moveTo(p.x,p.y); g.lineTo(q.x,q.y); g.stroke(); }
    // shine streak
    const p1=P(s,.25,WALLZ*.9), p2=P(s,.45,WALLZ*.2); g.strokeStyle='rgba(255,255,255,.18)'; g.lineWidth=4; g.beginPath(); g.moveTo(p1.x,p1.y); g.lineTo(p2.x,p2.y); g.stroke(); }
  // chameleon on the left glass: almost transparent, shows when the ball hits that wall
  const rev=st.chamReveal>0? Math.min(1,st.chamReveal/0.5)*.85 : 0;
  cham.draw(g, Math.max(.07,rev));
}
function drawNet(){ const l=P(-1.04,.5,0), r=P(1.04,.5,0), lt=P(-1.04,.5,.9), rt=P(1.04,.5,.9);
  g.fillStyle='rgba(10,20,60,.35)'; g.beginPath(); g.moveTo(l.x,l.y+6); g.lineTo(r.x,r.y+6); g.lineTo(r.x,r.y+10); g.lineTo(l.x,l.y+10); g.fill();
  g.strokeStyle='rgba(255,255,255,.35)'; g.lineWidth=1; for(let i=0;i<=40;i++){ const x=lerp(l.x,r.x,i/40); g.beginPath(); g.moveTo(x,lt.y); g.lineTo(x,l.y); g.stroke(); }
  for(let j=0;j<4;j++){ const y=lerp(lt.y,l.y,j/4); g.beginPath(); g.moveTo(l.x,y); g.lineTo(r.x,y); g.stroke(); }
  g.strokeStyle='#fff'; g.lineWidth=4; g.beginPath(); g.moveTo(lt.x,lt.y); g.lineTo(rt.x,rt.y); g.stroke();
  g.fillStyle='#dfe7ff'; g.fillRect(l.x-4,lt.y-2,6,l.y-lt.y+2); g.fillRect(r.x-2,rt.y-2,6,r.y-rt.y+2); }
function drawNearGlass(){ const l=P(-1,1,0), r=P(1,1,0); g.strokeStyle='rgba(210,240,255,.45)'; g.lineWidth=3; g.beginPath(); g.moveTo(l.x,l.y+8); g.lineTo(r.x,r.y+8); g.stroke(); }
function drawBall(b){ const p=P(b.u,b.v,b.z); const r=8*p.s*(1+b.z*.06);
  // trail
  g.save(); const gl=g.createRadialGradient(p.x,p.y,1,p.x,p.y,r*3.2); gl.addColorStop(0,'rgba(230,255,60,.7)'); gl.addColorStop(1,'rgba(230,255,60,0)'); g.fillStyle=gl; g.beginPath(); g.arc(p.x,p.y,r*3.2,0,Math.PI*2); g.fill();
  g.fillStyle='#E6FF2E'; g.beginPath(); g.arc(p.x,p.y,r,0,Math.PI*2); g.fill(); g.strokeStyle='rgba(255,255,255,.85)'; g.lineWidth=1.5; g.beginPath(); g.arc(p.x-r*.3,p.y,r*.75,-1,1); g.stroke(); g.restore(); }
function drawTiming(){
  const f=st.flight; if(!f || f.dir!=='in' || st.mode!=='play') return;
  const k=f.t/f.dur; if(k<.35) return;
  const tgt=P(f.u1,PV,0), tLeft=f.dur-f.t, good=goodWin();
  const inWin=Math.abs(tLeft)<=good;
  const R=26+Math.max(0,tLeft)*95;
  g.save(); g.lineWidth=4; g.strokeStyle= inWin ? '#7CFFB2' : 'rgba(255,255,255,.85)'; g.globalAlpha=Math.min(1,(k-.35)*4);
  g.beginPath(); g.ellipse(tgt.x,tgt.y-18,R,R*.45,0,0,Math.PI*2); g.stroke();
  g.lineWidth=2; g.strokeStyle= f.lob?'#FFE14D':'rgba(124,255,178,.7)'; g.beginPath(); g.ellipse(tgt.x,tgt.y-18,26,11.7,0,0,Math.PI*2); g.stroke();
  if(f.lob){ S.pop(g,'↑ '+L().swipeUp,tgt.x,tgt.y-120,22,'#FFE14D'); }
  else if(inWin && st.tutorial>0){ S.pop(g,L().swipe,tgt.x,tgt.y-120,26,'#7CFFB2'); }
  g.restore();
}
function drawMascot(m,v,isPlayer){
  const p=P(m.u,v,0), s=p.s*(isPlayer?1.05:.9);
  const body = isPlayer ? '#FFD23F' : (rival?TEAMS[rival.key].col:'#22D3EE');
  const band = isPlayer ? '#E8263B' : '#ffffff';
  const kit = isPlayer ? (team?TEAMS[team.key].col2:'#FF7A1A') : (rival?TEAMS[rival.key].col2:'#0EA5E9');
  g.save(); g.translate(p.x,p.y); g.scale(s,s);
  const lean = m.dive? (m.u>0?-1:1)*m.dive*.5 : 0; g.rotate(lean);
  g.fillStyle='rgba(0,10,40,.35)'; g.beginPath(); g.ellipse(0,0,30,9,0,0,Math.PI*2); g.fill();
  // feet
  g.fillStyle='#fff'; g.beginPath(); g.ellipse(-11,-3,9,5,0,0,Math.PI*2); g.ellipse(11,-3,9,5,0,0,Math.PI*2); g.fill();
  // body (round, kit stripe)
  g.fillStyle=body; g.beginPath(); g.arc(0,-34,30,0,Math.PI*2); g.fill();
  g.save(); g.beginPath(); g.arc(0,-34,30,0,Math.PI*2); g.clip(); g.fillStyle=kit; g.fillRect(-32,-22,64,22); g.restore();
  // shading
  g.fillStyle='rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(-10,-50,10,6,-.5,0,Math.PI*2); g.fill();
  // headband
  g.fillStyle=band; g.beginPath(); g.ellipse(0,-50,29,6,0,0,Math.PI*2); g.fill();
  if(isPlayer){ g.beginPath(); g.moveTo(24,-52); g.lineTo(38,-58); g.lineTo(36,-46); g.closePath(); g.fill(); }
  // face (player faces away/up: eyes on top-front; opponent faces down)
  g.fillStyle='#1b1030'; const ey = isPlayer?-40:-36; g.beginPath(); g.ellipse(-9,ey,3.6,5,0,0,Math.PI*2); g.ellipse(9,ey,3.6,5,0,0,Math.PI*2); g.fill();
  g.fillStyle='#fff'; g.beginPath(); g.arc(-8,ey-2,1.3,0,Math.PI*2); g.arc(10,ey-2,1.3,0,Math.PI*2); g.fill();
  if(!isPlayer){ g.strokeStyle='#1b1030'; g.lineWidth=2; g.beginPath(); g.arc(0,-28,5,.2,Math.PI-.2); g.stroke(); }
  // racket
  const sw = m.swing; const side = isPlayer ? 1 : -1; const ang = (isPlayer?-0.6:2.5) + sw*(isPlayer?-1.6:1.6)*side;
  g.save(); g.translate(26*side,-30); g.rotate(ang);
  g.strokeStyle='#2a2a40'; g.lineWidth=5; g.beginPath(); g.moveTo(0,0); g.lineTo(0,-18); g.stroke();
  g.fillStyle='#1b1030'; g.beginPath(); g.ellipse(0,-32,13,16,0,0,Math.PI*2); g.fill();
  g.fillStyle=isPlayer?'#E8263B':kit; g.beginPath(); g.ellipse(0,-32,10.5,13.5,0,0,Math.PI*2); g.fill();
  g.fillStyle='rgba(0,0,0,.35)'; for(let i=-1;i<=1;i++) for(let j=-2;j<=2;j++){ g.beginPath(); g.arc(i*4.5,-32+j*4.5,1.2,0,Math.PI*2); g.fill(); }
  g.restore();
  if(sw>.6){ g.strokeStyle=`rgba(255,255,255,${(sw-.6)*1.5})`; g.lineWidth=3; g.beginPath(); g.arc(0,-34,48,isPlayer?-2.6:.5,isPlayer?-.6:2.6); g.stroke(); }
  g.restore();
}
function teamName(t){ return t? L()[t.key] : ''; }
function drawHUD(){
  if(st.mode==='attract') return;
  S.hud(g,{score:st.score,best,timeLabel:(S.lang()==='ar'?'م ':'LV ')+st.lv,accent:'#E6FF2E'});
  // points left
  for(let i=0;i<3;i++){ const x=W-36-i*22, y=78; g.fillStyle= i < 3-st.lost ? '#E6FF2E' : 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(x,y,7,0,Math.PI*2); g.fill(); }
  // live match card
  const ar = S.lang()==='ar';
  g.save(); g.fillStyle='rgba(8,16,52,.85)'; S.rr(g,14,94,W-28,58,18); g.fill(); g.strokeStyle= st.live.banner>0?'#E6FF2E':'rgba(255,255,255,.15)'; g.lineWidth=2; g.stroke();
  g.fillStyle='#FF3B5C'; S.rr(g,26,106,50,20,10); g.fill(); g.fillStyle='#fff'; g.font='800 11px Poppins'; g.textAlign='center'; g.fillText('● LIVE',51,120);
  g.textAlign=ar?'right':'left'; g.direction=ar?'rtl':'ltr';
  const A=teamName(team), B=teamName(rival);
  g.font='700 15px Poppins,"Noto Kufi Arabic"'; g.fillStyle='#fff';
  const line1 = `${A} ${st.live.a} – ${st.live.b} ${B} · ${L().live}`;
  g.fillText(line1, ar? W-28 : 86, 121);
  g.font='500 12px Poppins,"Noto Kufi Arabic"'; g.fillStyle= st.live.banner>0?'#E6FF2E':'rgba(255,255,255,.7)';
  g.fillText(st.live.banner>0 ? `⚡ ${A} — ${L().teamPoint}` : L().sub, ar? W-28 : 86, 140);
  g.restore();
  // rally line
  if(st.rally>=2){ S.pop(g,`${L().rally} ×${st.rally}`,CX,212,26,'#FF5AA8'); }
  // bottom cheer card
  const T=TEAMS[team.key]; g.save(); g.fillStyle='rgba(8,16,52,.9)'; S.rr(g,14,836,W-28,96,24); g.fill(); g.strokeStyle='rgba(255,255,255,.12)'; g.lineWidth=2; g.stroke();
  drawEmblem(T,56,884,22);
  g.direction=ar?'rtl':'ltr'; g.textAlign=ar?'right':'left'; g.fillStyle='#fff'; g.font='800 15px Poppins,"Noto Kufi Arabic"';
  g.fillText(`${L().cheer} · ${A}`, ar? W-32 : 90, 866);
  const bx=90, bw=W-90-90, by=880; g.fillStyle='rgba(255,255,255,.12)'; S.rr(g,bx,by,bw,22,11); g.fill();
  const fillW=Math.max(22,bw*st.cheerShown); const bg=g.createLinearGradient(bx,0,bx+bw,0); bg.addColorStop(0,T.col2); bg.addColorStop(1,T.col);
  g.fillStyle=bg; S.rr(g,bx,by,fillW,22,11); g.fill();
  g.direction='ltr'; g.textAlign='right'; g.fillStyle='#fff'; g.font='800 20px Poppins'; g.fillText(st.hits+'/'+HITS, W-28, 898);
  g.font='600 11px Poppins,"Noto Kufi Arabic"'; g.fillStyle='rgba(255,255,255,.6)'; g.textAlign=ar?'right':'left'; g.direction=ar?'rtl':'ltr';
  g.fillText(ar?`${HITS-st.hits} ضربات إلى المستوى ${st.lv+1}`:`${HITS-st.hits} returns to level ${st.lv+1}`, ar? W-90: 90, 920);
  g.restore();
}
function drawEmblem(T,x,y,r){ g.save(); g.translate(x,y); g.fillStyle=T.col; g.beginPath(); g.arc(0,0,r,0,Math.PI*2); g.fill(); g.fillStyle='#0b1636';
  if(T.icon==='falcon'){ g.beginPath(); g.moveTo(-14,4); g.quadraticCurveTo(-4,-12,14,-8); g.lineTo(4,-2); g.lineTo(12,8); g.quadraticCurveTo(0,4,-14,4); g.fill(); g.fillStyle='#fff'; g.beginPath(); g.arc(7,-6,1.8,0,Math.PI*2); g.fill(); }
  else { g.beginPath(); g.moveTo(-15,6); g.quadraticCurveTo(0,-4,15,4); g.lineTo(-15,6); g.fill(); g.beginPath(); g.moveTo(-3,0); g.lineTo(3,-14); g.lineTo(7,1); g.fill(); g.beginPath(); g.moveTo(13,4); g.lineTo(18,-4); g.lineTo(18,10); g.fill(); }
  g.restore(); }

// ---------- flow ----------
let last=performance.now();
function frame(now){ const dt=Math.min(.05,(now-last)/1000); last=now; update(dt); draw(); requestAnimationFrame(frame); }
requestAnimationFrame(frame);

function pickTeam(){ return new Promise(res=>{
  const ar=S.lang()==='ar';
  const card=(k)=>{ const T=TEAMS[k]; return `<button class="lp-btn" data-t="${k}" style="background:${T.col};box-shadow:0 0 18px ${T.col}88,0 6px 0 ${T.col2};min-width:150px">${k==='F'?'🦅':'🦈'} ${L()[k]}</button>`; };
  const o=document.createElement('div'); o.className='lp-ov scan';
  o.innerHTML=`<div class="lp-neon lp-n1" style="font-size:32px">${L().pick}</div><div class="lp-hook">${ar?'تحدٍّ مباشر في الملعب: الصقور ضد القروش. رالياتك تشحن فريقك.':'On court now: Falcons vs Sharks. Your rallies power your team.'}</div><div class="lp-row">${card('F')}${card('Sh')}</div>`;
  document.body.appendChild(o);
  o.onclick=e=>{ const b=e.target.closest('[data-t]'); if(!b) return; S.sfx('click'); team=TEAMS[b.dataset.t]; rival=team.key==='F'?TEAMS.Sh:TEAMS.F; o.remove(); res(); };
});}

async function begin(){
  if(S.runsLeft(GAME)<=0){ S.cta(GAME,{onAgain:begin}); return; }
  const tm=LS('rally_team'); if(tm&&TEAMS[tm]){ team=TEAMS[tm]; rival=tm==='F'?TEAMS.Sh:TEAMS.F; } else { await pickTeam(); LS('rally_team',team.key); }
  S.useRun(GAME);
  st=fresh(); placeCham(); cham.found=false; st.mode='play'; st.phase='wait'; st.waitT=1.1; LP.up(st.lv); if(st.lv>1) st.tutorial=0;
  pop(st.lv>1?(S.lang()==='ar'?'المستوى ':'LEVEL ')+st.lv:L().go,CX,470,54,'#E6FF2E'); S.sfx('whistle');
}
async function finish(){
  st.mode='over'; S.hideHand();
  if(st.score>best){ best=st.score; LS('rally_best',best); }
  LS('rally_played',1); firstEver=false;
  const lf=HITS-st.hits;
  await S.end({score:st.score,best,hookTitle:L().endTitle,near:S.lang()==='ar'?`${lf} ضربات إلى المستوى ${st.lv+1}`:`${lf} return${lf===1?'':'s'} to level ${st.lv+1}`,hookLine:L().endLine,
    lockedTiles:L().tiles.map(label=>({icon:'lock',label}))});
  const player=await S.nameSheet();
  await S.record(GAME,{mode:'rank',score:st.score,player});
  S.cta(GAME,{onAgain:begin});
}

LP.state=()=>({score:st.score,level:st.lv});
(async()=>{ await S.boot({}); S.start({game:GAME,title:()=>L().title,hook:()=>L().hook,onPlay:begin}); })();

// test hook for headless checks
window.__rally={get st(){return st;},judgeSwipe,begin};
})();
