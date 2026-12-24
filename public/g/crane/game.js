/* Crane Call, LAMP Play website demo. One tap drops the container on the gold bay.
   Four containers are a level, three levels fill a ship. It never ends: each ship is quicker and mixes the tricks. Three misses end the run; a full ship gives a heart back. */
(function(){
'use strict';
var S=window.Shell, AR=window.LP_AR, cv=document.getElementById('c'), g=cv.getContext('2d'), T=Math.PI*2;
var W=390,H=700,VW,VH,K,OX,DPR,bg=null;
var L=function(e,a){ return AR?a:e; }, F=function(w,s){ return w+' '+s+'px '+(AR?'"Noto Kufi Arabic",':'')+'Poppins,system-ui,sans-serif'; };
var clamp=function(v,a,b){ return Math.max(a,Math.min(b,v)); }, ease=function(u){ u=clamp(u,0,1); return u*u*(3-2*u); };
cv.dir=AR?'rtl':'ltr';
var CW=60,CH=33,COLS=4,GAP=5,COL=['#FF8A4D','#26C6B0','#FFC93C','#F0568C','#6C8CFF'];
/* The twelve runs of a ship. v = trolley speed, tol = how far off still lands. */
var RUNS=[
 {v:88,tol:24,guard:1},{v:100,tol:22,guard:1},{v:112,tol:20,guard:1},
 {v:140,tol:17,n:['FASTER','أسرع']},
 {v:150,tol:16,pause:1,n:['IT STOPS','تتوقف فجأة']},
 {v:120,tol:15,surge:1,n:['IT JUMPS','تندفع فجأة']},
 {v:135,tol:15,drift:26,n:['THE SHIP MOVES','السفينة تتحرك']},
 {v:135,tol:15,fog:1,n:['FOG','ضباب']},
 {v:135,tol:15,decoy:1,n:['TWO GOLD BAYS','موقعان ذهبيان']},
 {v:135,tol:21,shrink:1,n:['IT SHRINKS','الموقع يضيق']},
 {v:105,tol:15,swing:1,n:['IT SWINGS','تتأرجح']},
 {v:150,tol:13,jack:1,n:['GOLDEN CONTAINER ×3','حاوية ذهبية ×3']}];
var MODS=[{pause:1},{surge:1},{drift:26},{fog:1},{decoy:1},{shrink:1},{swing:1}],MADE={};
function rng(n){ return function(){ n=(n*16807)%2147483647; return n/2147483647; }; }
function spec(ship,run){ if(!ship) return RUNS[run]; var k=ship*12+run; if(MADE[k]) return MADE[k]; var q=rng(ship*97+13),bag=MODS.slice(),i,j,t; for(i=0;i<run+20;i++) q(); q=rng(ship*97+13+run*7919); q(); q();
  var a=MODS[(run+ship*3)%7], b=ship>1&&q()<Math.min(.75,.2+ship*.1)?MODS[Math.floor(q()*7)]:null, r={v:128+q()*16,tol:Math.max(12,16.5-ship*.45)};
  [a,b].forEach(function(m){ if(m) for(var x in m) r[x]=m[x]; }); if(r.surge&&r.pause) r.pause=0; if(r.swing&&r.surge) r.surge=0; if(r.shrink) r.tol+=6; if(r.drift) r.tol+=3; if(r.swing) r.v=108; if(run===11){ r.jack=1; } return MADE[k]=r; }
var LV=function(){ return G.ship*3+Math.floor(Math.min(11,G.run)/4)+1; };
var ORDER=[1,2,0,3,1,2,3,0,2,1,0,3];           // which column each container goes to
var G;
function fresh(){ return {on:0,t:0,run:0,ship:0,score:0,hearts:3,combo:0,best:0,landed:[],st:'in',stT:0,pops:[],parts:[],shake:0,shipX:0,tx:0,dir:1,drop:null,fake:null,heads:[0,0,0,0],banner:null,handT:0,passes:0,wait:0}; }
G=fresh();
function fit(){ DPR=Math.min(2,devicePixelRatio||1); VW=innerWidth; VH=innerHeight; K=Math.min(VW/390,VH/600); if(VW/K>W*1.0){} H=VH/K; OX=(VW/K-W)/2; cv.width=Math.round(VW*DPR); cv.height=Math.round(VH*DPR); bg=null; }
addEventListener('resize',fit); fit();
var boomY=function(){ return H*.205; }, hangY=function(){ return boomY()+74; }, deckY=function(){ return H*.715; }, seaY=function(){ return H*.765; };
var R=function(){ return spec(G.ship,G.run); }, sp=function(){ return 1+.75*(1-Math.exp(-G.ship/4)); };
var colX=function(c){ return 78+c*(CW+GAP); }, shipOff=function(){ var r=R(),o=G.shipX; if(G.st==='play'||G.st==='fall'){ var d=Math.max(r.drift||0,Math.min(8,G.ship*3)); o+=Math.sin(G.t*1.25)*d*ease(G.stT0/1.2); } return o; };
var bay=function(){ return ORDER[G.run]; }, tierY=function(n){ return deckY()-CH*(n+1); };
var tol=function(){ var r=R(); return r.shrink?Math.max(8,r.tol*(1-.62*((G.t*.42)%1))):r.tol; };
function pop(x,y,t,c,s){ G.pops.push({x:x,y:y,t:t,c:c||'#fff',s:s||24,a:0}); }
function burst(x,y,c,n,v){ for(var i=0;i<n;i++){ var a=Math.random()*T,q=v*(.4+Math.random()); G.parts.push({x:x,y:y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-v*.5,a:0,l:.5+Math.random()*.5,c:c,r:1.5+Math.random()*3}); } }
function splash(x){ for(var i=0;i<26;i++) G.parts.push({x:x+(Math.random()-.5)*40,y:seaY()+8,vx:(Math.random()-.5)*150,vy:-120-Math.random()*240,a:0,l:.9,c:i%3?'#bfeaf5':'#7fc9dd',r:2+Math.random()*3}); }
function next(){ var r=R(); G.st='play'; G.stT0=0; G.passes=0; G.dir=1; G.tx=-40; G.drop=null; G.fake=null; G.hold=0; G.paused=0; G.sw=0;
  if(r.decoy){ var b=bay(); G.fake={c:(b+2)%COLS,a:1}; }
  if(r.n&&!(G.banner&&G.banner.t<.9)) G.banner={t:0,x:r.n[AR?1:0]}; if(r.jack) S.sfx('levelup'); }
function start(){ G=fresh(); G.on=1; var l=LP.level-1; G.ship=Math.floor(l/3); G.run=(l%3)*4; for(var i=0;i<G.run;i++) G.landed.push({c:ORDER[i],n:G.heads[ORDER[i]]++,k:COL[(i+G.ship)%5],a:9}); LP.up(LV()); G.banner={t:-1.1,x:L('LEVEL '+LV(),'المستوى '+LV())}; G.shipX=430; G.st='arrive'; G.stT=0; S.sfx('click'); }
function hookX(){ var r=R(),x=G.tx; if(r.swing||G.ship>1&&G.run>3) x+=Math.sin(G.t*3.1)*(r.swing?26:9); return x; }
function tap(){
  if(!G.on||G.st!=='play'||G.stT0<.25) return;
  var r=R(), x=hookX(), off=x+carry()-(colX(bay())+shipOff());
  if(r.guard&&Math.abs(off)>tol()){ if(G.wait<=0){ G.wait=.8; pop(W/2,H*.5,L('Wait for the gold','انتظر الذهبي'),'#fff',19); S.sfx('tick'); } return; }
  G.st='fall'; G.drop={x:x,y:hangY(),vx:carry()/.42,t:0,rot:0,vr:0}; S.sfx('tick'); S.haptic('tap');
}
var carry=function(){ return G.paused?0:G.dir*R().v*sp()*.12; };
cv.addEventListener('pointerdown',function(e){ e.preventDefault();
  tap(); });
addEventListener('keydown',function(e){ if(e.code==='Space'||e.code==='Enter'){ e.preventDefault(); if(!e.repeat) tap(); } });
window.LP_CHAM&&LP_CHAM(function(){ return [30,VH*.315]; },.45,{body:'#1d4860',belly:'#2b5f78',spot:'#3d7d97',eye:'#bfeaf5'},function(){ G.score+=250; });

function land(){ var d=G.drop,r=R(),want=colX(bay())+shipOff(),off=d.x-want,ok=Math.abs(off)<=tol()+.5;
  if(ok){ var perf=Math.abs(off)<=5.5, m=r.jack?3:1; G.combo=perf?G.combo+1:0; var pts=(100+(perf?50*Math.min(5,G.combo):0))*m; G.score+=pts;
    G.landed.push({c:bay(),n:G.heads[bay()]++,k:r.jack?'gold':COL[(G.run+G.ship)%5],a:0});
    pop(want,tierY(G.heads[bay()]-1)-16,(perf?L('PERFECT ','مثالي '):'')+(AR?'\u200e':'')+'+'+pts,perf?'#FFC93C':'#fff',perf?25:21);
    burst(want,tierY(G.heads[bay()]-1)+CH,perf?'#FFC93C':'#FFF0D8',perf?26:12,perf?190:110); G.shake=perf?5:3; S.haptic(perf?'combo':'light');
    perf?S.sfx('combo',G.combo+2):S.sfx('pop'); S.sfx('clunk'); G.drop=null; G.run++;
    if(G.run>=RUNS.length){ G.run=RUNS.length-1; G.st='sail'; G.stT=0; G.score+=500; G.hearts=Math.min(3,G.hearts+1); G.banner={t:0,x:L('SHIP '+(G.ship+1)+' SAILS  +500','أبحرت السفينة '+(G.ship+1)+'  +500')}; S.sfx('fanfare'); LP.up(LV()+1); }
    else if(G.run%4===0){ G.st='gap'; G.stT=-.5; G.score+=200; G.banner={t:0,x:L('LEVEL '+LV()+'  +200','المستوى '+LV()+'  +200')}; S.sfx('levelup'); LP.up(LV()); }
    else { G.st='gap'; G.stT=0; }
  } else { G.st='miss'; G.stT=0; d.vr=(off>0?1:-1)*5; d.vx=(off>0?1:-1)*95; d.vy=-120; G.combo=0; S.sfx('clunk'); }
}
function lose(){ G.hearts--; splash(G.drop?clamp(G.drop.x,20,W-20):W/2); G.drop=null; G.shake=9; S.haptic('fail'); S.sfx('lock');
  if(G.hearts<=0){ G.st='over'; G.stT=0; } else { G.st='gap'; G.stT=0; } }
function step(dt){ G.t+=dt; G.stT+=dt; G.stT0=(G.stT0||0)+dt; if(G.wait>0) G.wait-=dt; G.shake*=Math.pow(.02,dt);
  if(!G.on){ G.tx=W*.5+Math.sin(G.t*.8)*110; G.shipX=0; }
  var r=R();
  if(G.st==='arrive'){ G.shipX=430*(1-ease(G.stT/1.1)); if(G.stT>1.1){ G.shipX=0; next(); } }
  else if(G.st==='play'){ var v=r.v*sp(), tgt=colX(bay())+shipOff();
    if(r.surge) v*=Math.sin(G.stT0*3.4)>.1?1.75:.62;
    if(r.pause&&!G.hold&&G.dir>0&&G.tx>tgt-62){ G.hold=.75; } if(G.hold>0&&G.hold!==9){ G.hold-=dt; G.paused=1; v=0; if(G.hold<=0){ G.hold=9; G.paused=0; } }
    if(r.guard&&G.dir>0&&G.passes>=0&&G.tx+carry()>=tgt){ v=0; G.paused=1; G.tx=Math.min(G.tx,tgt); if(!G.handT) G.handT=G.t; } else if(r.guard) { G.handT=0; }
    G.tx+=G.dir*v*dt; if(G.tx>W+26){ G.dir=-1; G.passes++; } if(G.tx<-46&&G.dir<0){ G.dir=1; G.passes++; }
    if(G.fake&&G.fake.a===1&&Math.abs(G.tx-(colX(G.fake.c)+shipOff()))<48){ G.fake.a=.99; S.sfx('pop'); burst(colX(G.fake.c)+shipOff(),tierY(G.heads[G.fake.c])+CH/2,'#FFC93C',12,110); }
    if(G.fake&&G.fake.a<1) G.fake.a=Math.max(0,G.fake.a-dt*5);
    if(G.passes>=4){ G.drop={x:G.tx,y:hangY(),vx:0,t:0,rot:0}; pop(W/2,H*.45,L('Too late','فات الوقت'),'#fff',22); lose(); } }
  else if(G.st==='fall'){ var d=G.drop, y1=tierY(G.heads[bay()]), u; G.handT=0; d.t+=dt; u=Math.min(1,d.t/.42); d.y=hangY()+(y1-hangY())*u*u; d.x+=d.vx*dt*(u<1?1:0); G.tx+=G.dir*r.v*sp()*dt*.5; if(u>=1) land(); }
  else if(G.st==='miss'){ var q=G.drop; q.vy+=900*dt; q.y+=q.vy*dt; q.x+=q.vx*dt; q.rot+=q.vr*dt; if(q.y>seaY()) lose(); }
  else if(G.st==='gap'){ G.tx+=240*dt; if(G.stT>.42) next(); }
  else if(G.st==='sail'){ if(G.stT>.7) G.shipX=-520*Math.pow((G.stT-.7)/1.5,2); if(G.stT>2.2){ G.ship++; G.run=0; G.landed=[]; G.heads=[0,0,0,0]; G.st='arrive'; G.stT=0; G.shipX=430; G.banner={t:-.6,x:L('LEVEL '+LV(),'المستوى '+LV())}; } }
  else if(G.st==='over'&&G.stT>.9&&G.on){ G.on=0; var left=4-G.run%4;
    LP_FINISH(G.score, AR?(left===1?'حاوية واحدة إلى المستوى التالي':left+' حاويات إلى المستوى التالي'):left+(left===1?' container':' containers')+' to the next level'); }
  G.landed.forEach(function(c){ c.a+=dt; });
  G.pops=G.pops.filter(function(p){ return (p.a+=dt)<1.1; }); G.parts=G.parts.filter(function(p){ p.vy+=520*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; return (p.a+=dt)<p.l; });
  if(G.banner&&(G.banner.t+=dt)>1.7) G.banner=null;
}
/* ---------- drawing ---------- */
function rr(x,y,w,h,r,c){ c=c||g; c.beginPath(); c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h); }
function box(x,y,c,rot){ g.save(); g.translate(x,y+CH/2); if(rot) g.rotate(rot); var gold=c==='gold', w=CW,h=CH; g.translate(-w/2,-h/2);
  var q=g.createLinearGradient(0,0,0,h); if(gold){ q.addColorStop(0,'#fff0a8'); q.addColorStop(.5,'#FFC93C'); q.addColorStop(1,'#b97a12'); } else { q.addColorStop(0,c); q.addColorStop(1,c); }
  g.fillStyle=q; rr(0,0,w,h,2.5); g.fill(); g.fillStyle='rgba(0,0,0,.17)'; for(var i=5;i<w-4;i+=7) g.fillRect(i,4,3,h-8);
  g.fillStyle='rgba(255,255,255,.28)'; g.fillRect(0,0,w,2.5); g.fillStyle='rgba(0,0,0,.28)'; g.fillRect(0,h-3.5,w,3.5); g.fillStyle='rgba(0,0,0,.35)'; [[0,0],[w-5,0],[0,h-4],[w-5,h-4]].forEach(function(p){ g.fillRect(p[0],p[1],5,4); });
  g.fillStyle='#fff'; g.beginPath(); g.moveTo(w/2,h/2-8); g.lineTo(w/2+8,h/2+6); g.lineTo(w/2-8,h/2+6); g.fill(); g.restore(); }
function scene(){ var c=document.createElement('canvas'),x=c.getContext('2d'),w=VW/K; c.width=cv.width; c.height=cv.height; x.scale(K*DPR,K*DPR); var q=x.createLinearGradient(0,0,0,seaY());
  q.addColorStop(0,'#071a2b'); q.addColorStop(.45,'#12405a'); q.addColorStop(.78,'#b0614f'); q.addColorStop(1,'#ffb36a'); x.fillStyle=q; x.fillRect(0,0,w,H);
  var rnd=7,rn=function(){ rnd=(rnd*16807)%2147483647; return rnd/2147483647; };
  x.fillStyle='#fff'; for(var i=0;i<60;i++){ x.globalAlpha=.2+.6*rn(); x.fillRect(rn()*w,rn()*H*.34,1.4,1.4); } x.globalAlpha=1;
  var sx=w*.72,sy=seaY()-34; q=x.createRadialGradient(sx,sy,4,sx,sy,170); q.addColorStop(0,'rgba(255,236,190,.95)'); q.addColorStop(.16,'rgba(255,214,140,.75)'); q.addColorStop(1,'rgba(255,170,90,0)'); x.fillStyle=q; x.fillRect(0,0,w,seaY()); x.fillStyle='#fff0c8'; x.beginPath(); x.arc(sx,sy,25,0,T); x.fill();
  x.fillStyle='#4b3350'; for(i=0;i<w;){ var bw=12+rn()*22,bh=14+rn()*62; x.fillRect(i,seaY()-bh,bw,bh); i+=bw+rn()*5; }                        // the city
  x.fillStyle='#2a2340'; for(i=-10;i<w;i+=64){ x.fillRect(i+20,seaY()-92,3,92); x.fillRect(i+44,seaY()-92,3,92); x.fillRect(i,seaY()-95,62,4); x.beginPath(); x.moveTo(i+20,seaY()-95); x.lineTo(i+32,seaY()-118); x.lineTo(i+58,seaY()-95); x.lineWidth=1.5; x.strokeStyle='#2a2340'; x.stroke(); }
  x.fillStyle='#ffd98a'; for(i=0;i<70;i++){ x.globalAlpha=.35+.6*rn(); x.fillRect(rn()*w,seaY()-6-rn()*42,1.8,2.4); } x.globalAlpha=1;
  q=x.createLinearGradient(0,seaY(),0,H); q.addColorStop(0,'#d07a55'); q.addColorStop(.12,'#5a4a62'); q.addColorStop(.4,'#123a52'); q.addColorStop(1,'#061420'); x.fillStyle=q; x.fillRect(0,seaY(),w,H-seaY()); bg=c; }
function crane(x){ var by=boomY(),w=VW/K; g.save(); g.fillStyle='#0c2536'; g.strokeStyle='#0c2536';
  g.fillRect(-OX,by-17,w,5); g.fillRect(-OX,by+3,w,7); g.lineWidth=3; g.beginPath(); for(var i=-OX-10;i<w;i+=26){ g.moveTo(i,by+3); g.lineTo(i+13,by-14); g.lineTo(i+26,by+3); } g.stroke();
  g.fillStyle='#FF8A4D'; g.fillRect(-OX,by+3,w,2);
  g.fillStyle='#0c2536'; g.fillRect(-OX-2,by-70,13,seaY()-by+70); g.lineWidth=4; g.beginPath(); g.moveTo(4-OX,by-66); g.lineTo(W*.62,by-14); g.stroke();
  for(i=0;i<6;i++){ var bx=20+i*70,on=(Math.floor(G.t*1.4)+i)%6===0; g.fillStyle=on?'#fff':'#ffb36a'; g.beginPath(); g.arc(bx,by-15,on?3:2,0,T); g.fill(); }
  g.restore(); }
function hook(x,hx,has,c){ var by=boomY(),y=hangY(); g.fillStyle='#FF8A4D'; rr(x-19,by+7,38,12,4); g.fill(); g.fillStyle='#071a2b'; g.beginPath(); g.arc(x-11,by+8,4,0,T); g.arc(x+11,by+8,4,0,T); g.fill();
  g.strokeStyle='#dbe8ee'; g.lineWidth=1.3; g.beginPath(); g.moveTo(x-12,by+18); g.lineTo(hx-20,y-9); g.moveTo(x+12,by+18); g.lineTo(hx+20,y-9); g.stroke();
  g.fillStyle='#F2E6CF'; rr(hx-29,y-10,58,7,2); g.fill(); g.fillStyle='#8a6f4a'; g.fillRect(hx-27,y-3,4,5); g.fillRect(hx+23,y-3,4,5); if(has) box(hx,y+1,c); }
function ship(o){ var dy=deckY(),sy=seaY(),b=Math.sin(G.t*1.6)*1.3; g.save(); g.translate(o,b);
  g.fillStyle='rgba(3,12,20,.45)'; g.beginPath(); g.ellipse(W/2,sy+30,206,15,0,0,T); g.fill();
  g.fillStyle='#0c1c2c'; g.beginPath(); g.moveTo(6,dy); g.lineTo(384,dy); g.lineTo(366,sy+30); g.quadraticCurveTo(360,sy+36,350,sy+36); g.lineTo(44,sy+36); g.quadraticCurveTo(30,sy+34,24,sy+20); g.closePath(); g.fill();
  g.fillStyle='#b23a2a'; g.beginPath(); g.moveTo(26,sy+23); g.lineTo(368,sy+23); g.lineTo(365,sy+32); g.lineTo(360,sy+36); g.lineTo(44,sy+36); g.lineTo(30,sy+32); g.fill();
  g.fillStyle='#FFF0D8'; g.fillRect(8,dy+6,374,2.5); g.fillStyle='#FF8A4D'; g.beginPath(); g.moveTo(44,dy+16); g.lineTo(53,dy+32); g.lineTo(35,dy+32); g.fill();
  g.fillStyle='#e9dcc6'; rr(312,dy-92,52,92,4); g.fill(); g.fillStyle='#cdbb9f'; g.fillRect(312,dy-64,52,3); g.fillRect(312,dy-34,52,3); g.fillStyle='#12405a'; rr(306,dy-106,64,18,4); g.fill(); g.fillStyle='#ffd98a'; for(var i=0;i<4;i++) g.fillRect(312+i*14,dy-102,9,9); for(i=0;i<6;i++) g.fillRect(318+(i%3)*15,dy-54+(i>2?28:0),8,10);
  g.fillStyle='#FF8A4D'; g.fillRect(336,dy-130,15,24); g.fillStyle='#071a2b'; g.fillRect(336,dy-124,15,5); g.restore(); return b; }
function gold(x,y,t,a,w){ g.save(); g.globalAlpha=a; var p=.5+.5*Math.sin(G.t*6), q=g.createLinearGradient(0,y-110,0,y+CH); q.addColorStop(0,'rgba(255,201,60,0)'); q.addColorStop(1,'rgba(255,201,60,.34)'); g.fillStyle=q; g.fillRect(x-w,y-110,w*2,110+CH);
  g.strokeStyle='#FFC93C'; g.lineWidth=3; g.setLineDash([9,5]); g.lineDashOffset=-G.t*22; g.shadowColor='#FFC93C'; g.shadowBlur=8+10*p; rr(x-w,y+1,w*2,CH-2,4); g.stroke(); g.setLineDash([]); g.fillStyle='rgba(255,201,60,'+(.16+.16*p)+')'; g.fill(); g.restore(); }
function text(t,x,y,f,c,al){ g.font=f; g.textAlign=al||'center'; g.lineJoin='round'; g.lineWidth=5; g.strokeStyle='rgba(6,16,28,.85)'; g.strokeText(t,x,y); g.fillStyle=c; g.fillText(t,x,y); }
function draw(){ if(!bg) scene(); g.setTransform(1,0,0,1,0,0); g.drawImage(bg,0,0); var k=K*DPR; g.setTransform(k,0,0,k,0,0); g.translate(OX+(Math.random()-.5)*G.shake,(Math.random()-.5)*G.shake);
  var sy=seaY(),w=VW/K,i; 
  crane();
  var o=shipOff(), b=ship(o);
  G.landed.forEach(function(c){ box(colX(c.c)+o,tierY(c.n)+b-(c.a<.12?0:Math.max(0,Math.sin((c.a-.12)*18)*4*Math.exp(-c.a*9))),c.k); });
  g.fillStyle='rgba(255,214,160,.5)'; for(i=0;i<26;i++){ var yy=sy+40+i*i*.32, xx=((i*83+G.t*(9+i%5*4))%(w+60))-OX-30; if(yy<H) g.fillRect(xx,yy,16+i%4*9,1.5); }
  var r=R(), playing=G.st==='play';
  if(playing){ var y=tierY(G.heads[bay()])+b, x=colX(bay())+o; gold(x,y,0,ease(G.stT0/.25),Math.min(CW/2+4,tol()+CW/2-12)); if(G.fake&&G.fake.a>0) gold(colX(G.fake.c)+o,tierY(G.heads[G.fake.c])+b,0,G.fake.a,CW/2+3); }
  var hx=hookX(), c=r.jack?'gold':COL[(G.run+G.ship)%5];
  if(G.st!=='sail'&&G.st!=='arrive'&&G.st!=='over'){ hook(G.tx,hx,playing||!G.on,c);
    if(playing&&(r.guard||G.ship===0&&G.run<5)){ g.save(); g.globalAlpha=.5; g.strokeStyle='#FFF0D8'; g.setLineDash([3,7]); g.lineWidth=1.6; g.beginPath(); g.moveTo(hx,hangY()+CH+4); g.lineTo(hx+carry(),tierY(G.heads[bay()])); g.stroke(); g.restore(); } }
  if(G.drop) box(G.drop.x,G.drop.y,c,G.drop.rot);
  if(playing&&r.fog){ for(i=0;i<9;i++){ var fx=W*.16+i*34+Math.sin(G.t*.7+i)*10, fy=hangY()+6+Math.sin(i*2.1)*20, q=g.createRadialGradient(fx,fy,4,fx,fy,58); q.addColorStop(0,'rgba(222,226,236,.62)'); q.addColorStop(1,'rgba(222,226,236,0)'); g.fillStyle=q; g.beginPath(); g.arc(fx,fy,58,0,T); g.fill(); } }
  G.parts.forEach(function(p){ g.globalAlpha=1-p.a/p.l; g.fillStyle=p.c; g.beginPath(); g.arc(p.x,p.y,p.r,0,T); g.fill(); }); g.globalAlpha=1;
  if(playing&&r.guard&&G.handT){ var ht=G.t-G.handT; text(L('TAP','اضغط'),W/2,H*.44,F(800,36),'#FFC93C'); finger(W/2+4,H*.44+30+Math.abs(Math.sin(ht*5))*10); }
  else if(playing&&G.run===0&&G.ship===0&&G.wait<=0) text(L('Tap over the gold','اضغط فوق الذهبي'),W/2,H*.44,F(700,18),'#fff');
  G.pops.forEach(function(p){ g.globalAlpha=1-Math.pow(p.a/1.1,3); text(p.t,clamp(p.x,96,W-96),p.y-46*ease(p.a/1.1),F(800,p.s),p.c); }); g.globalAlpha=1;
  if(G.banner){ var u=G.banner.t; g.globalAlpha=clamp(Math.min(1,u*6,(1.7-u)*4),0,1); text(G.banner.x,W/2,H*.385,F(800,25+6*(1-ease(u*5))),'#FFC93C'); g.globalAlpha=1; }
  if(G.on) hud(); }
function finger(x,y){ g.save(); g.translate(x,y); g.fillStyle='#FFF0D8'; g.strokeStyle='#1E1530'; g.lineWidth=2.5; rr(-6,0,12,34,6); g.fill(); g.stroke(); rr(-14,22,30,26,11); g.fill(); g.stroke(); g.fillRect(-5,20,10,14); g.restore(); }
function hud(){ var top=14; g.fillStyle='rgba(6,16,28,.72)'; rr(12,top,112,44,22); g.fill(); rr(W-124,top,112,44,22); g.fill(); g.textAlign='center'; g.font=F(800,21); g.fillStyle='#fff'; g.fillText(G.score.toLocaleString('en'),68,top+29);
  for(var i=0;i<3;i++){ var x=W-96+i*28,y=top+17,f=i<G.hearts; g.fillStyle=f?'#FF8A4D':'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(x,y+14); g.bezierCurveTo(x-17,y+2,x-9,y-10,x,y-1); g.bezierCurveTo(x+9,y-10,x+17,y+2,x,y+14); g.fill(); }
  var n=4,done=G.st==='sail'?4:G.run%4,wd=(W-24-(n-1)*4)/n; for(i=0;i<n;i++){ g.fillStyle=i<done?'#FFC93C':i===done?'rgba(255,255,255,'+(.4+.3*Math.sin(G.t*6))+')':'rgba(255,255,255,.2)'; rr(12+(AR?n-1-i:i)*(wd+4),top+54,wd,6,3); g.fill(); } }
var last=performance.now(); function frame(n){ var dt=Math.min(.033,(n-last)/1000); last=n; step(dt); draw(); requestAnimationFrame(frame); }
window.__crane={get G(){return G},LV:LV,R:R,bay:bay,colX:colX,off:function(){ return hookX()+carry()-(colX(bay())+shipOff()); },tap:tap,tol:tol};
requestAnimationFrame(frame);
LP.state=function(){ return {score:G.score,level:LV()}; };
LP_PORT({go:start});
})();
