/* Runs each LAMP Play demo inside lampevent.com/play.
   The page owns the start and end screens; the game only plays. */
(function(){
  var S=window.Shell, P=window.parent, q=new URLSearchParams(location.search), lang=q.get('lang')==='ar'?'ar':'en', done=null;
  if(!S) return;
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
  S.end=function(o){ o=o||{}; return new Promise(function(r){ done=r; say({t:'end',score:Math.round(o.score||0),near:txt(o.near)||txt(o.nearLine)||txt(o.hookLine)}); }); };
  S.nameSheet=function(){ return Promise.resolve(null); };
  S.record=function(){ return Promise.resolve(); };
  S.cta=function(a,b){ var o=b||(typeof a==='object'?a:{})||{}, f=o.onAgain||o.onReplay||o.onPlayAgain; f&&f(); };
  addEventListener('message',function(e){ if(e.origin!==location.origin||!e.data||!e.data.lp) return; var t=e.data.t;
    if(t==='go'&&window.LP_GO) window.LP_GO();
    if(t==='again'&&done){ var r=done; done=null; r('replay'); }
    if(t==='mute') mute(e.data.v); });
  addEventListener('keydown',function(e){ if(e.key==='Escape') say({t:'close'}); });
  addEventListener('touchmove',function(e){ if(e.cancelable&&!(e.target.closest&&e.target.closest('input,textarea,.lp-screen'))) e.preventDefault(); },{passive:false});
  ['gesturestart','dblclick'].forEach(function(n){ addEventListener(n,function(e){ e.preventDefault(); },{passive:false}); });
})();
