/* Runs each LAMP Play demo inside lampevent.com/play.
   The page owns the start and end screens; the game only plays. */
(function(){
  var S=window.Shell, P=window.parent, q=new URLSearchParams(location.search), lang=q.get('lang')==='ar'?'ar':'en', done=null;
  if(!S) return;
  /* levels: the page says where to start, the game says where it is */
  var LP=window.LP={level:Math.max(1,+q.get('level')||1),cur:1,state:null,
    up:function(n){ n=Math.max(1,n|0); LP.cur=n; say({t:'level',v:n}); }};
  LP.cur=LP.level;
  /* freeze the whole game at once: its clock, frames, timers, moving styles and sound */
  var off=0,p0=0,user=false,away=false,ice=false,pn=performance.now.bind(performance),raf=window.requestAnimationFrame.bind(window),
    st_=window.setTimeout.bind(window),ct_=window.clearTimeout.bind(window),si_=window.setInterval.bind(window),fr={},fh=[],th={},id=0,acs=[],an=[];
  performance.now=function(){ return (ice?p0:pn())-off; };
  function ask(i){ raf(function(){ var f=fr[i]; if(!f) return; if(ice){ fh.push(i); return; } delete fr[i]; f(performance.now()); }); }
  window.requestAnimationFrame=function(f){ fr[++id]=f; ask(id); return id; };
  window.cancelAnimationFrame=function(i){ delete fr[i]; };
  window.setTimeout=function(f,ms){ var a=[].slice.call(arguments,2),i=st_(function(){ if(typeof f!=='function') return; if(ice) th[i]=function(){ f.apply(null,a); }; else f.apply(null,a); },ms); return i; };
  window.clearTimeout=function(i){ ct_(i); delete th[i]; };
  window.setInterval=function(f,ms){ return si_(function(){ if(!ice) f(); },ms); };
  ['AudioContext','webkitAudioContext'].forEach(function(k){ var C=window[k]; if(!C) return; window[k]=function(o){ var c=o?new C(o):new C(); acs.push(c); return c; }; window[k].prototype=C.prototype; });
  function hold(){ var w=user||away; if(w===ice) return; if(w){ p0=pn(); ice=true; an=(document.getAnimations?document.getAnimations():[]).filter(function(a){ return a.playState==='running'; }); an.forEach(function(a){ a.pause(); }); acs.forEach(function(c){ c.state==='running'&&c.suspend(); }); }
    else { off+=pn()-p0; ice=false; an.forEach(function(a){ try{ a.play(); }catch(e){} }); an=[]; acs.forEach(function(c){ c.state==='suspended'&&c.resume(); }); var h=fh; fh=[]; h.forEach(ask); var t=th; th={}; Object.keys(t).forEach(function(k){ st_(t[k],0); }); } }
  document.addEventListener('visibilitychange',function(){ away=document.hidden; hold(); });
  if(P===window){ location.replace('/play#'+(window.LP_SLUG||'')); return; }
  function say(m){ P.postMessage(Object.assign({lp:1},m),location.origin); }
  function txt(v){ try{ if(typeof v==='function') v=v(lang); }catch(e){ return ''; } if(v&&typeof v==='object') v=v[lang]||v.en; return v==null?'':String(v).replace(/<[^>]+>/g,''); }
  try{ S.setLang&&S.setLang(lang); }catch(e){}
  function mute(m){ try{ if(S.setMuted) S.setMuted(m); else if(typeof S.mute==='function') S.mute(m); else S.muted=m; }catch(e){} }
  mute(q.get('mute')==='1');
  var st=document.createElement('style'); st.textContent='[data-a=mute]{display:none!important}'; document.head.appendChild(st);
  S.boot=function(){ return Promise.resolve(); };
  S.runsLeft=function(){ return 9; };
  S.track=function(){};
  if(S.runs) S.runs.left=function(){ return 9; };
  S.start=function(o){ return Promise.resolve(S.ready).then(function(){ return new Promise(function(r){
    window.LP_GO=function(){ window.LP_GO=null; o.onPlay&&o.onPlay(); r(); }; say({t:'ready'}); }); }); };
  S.end=function(o){ o=o||{}; return new Promise(function(r){ done=r; say({t:'end',level:LP.cur,score:Math.round(o.score||0),near:txt(o.near)||txt(o.nearLine)||txt(o.hookLine)}); }); };
  S.nameSheet=function(){ return Promise.resolve(null); };
  S.record=function(){ return Promise.resolve(); };
  S.cta=function(a,b){ var o=b||(typeof a==='object'?a:{})||{}, f=o.onAgain||o.onReplay||o.onPlayAgain; f&&f(); };
  addEventListener('message',function(e){ if(e.origin!==location.origin||!e.data||!e.data.lp) return; var t=e.data.t;
    if(t==='go'&&window.LP_GO) window.LP_GO();
    if(t==='again'&&done){ var r=done; done=null; r('replay'); }
    if(t==='freeze'){ user=true; hold(); var v=LP.state?LP.state():{}; say({t:'frozen',score:Math.round(v.score||0),level:v.level||LP.cur}); }
    if(t==='thaw'){ user=false; hold(); }
    if(t==='mute') mute(e.data.v); });
  addEventListener('keydown',function(e){ if(e.key==='Escape') say({t:'close'}); });
  addEventListener('touchmove',function(e){ if(e.cancelable&&!(e.target.closest&&e.target.closest('input,textarea,.lp-screen'))) e.preventDefault(); },{passive:false});
  ['gesturestart','dblclick'].forEach(function(n){ addEventListener(n,function(e){ e.preventDefault(); },{passive:false}); });
})();
