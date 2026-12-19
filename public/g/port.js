/* Joins a finished game to the page's start and end screens, and gives it Arabic.
   LP_PORT({go, mute, words, rules}) : go starts a run, the game calls LP_FINISH(score, near). */
(function(){
  var ar=/lang=ar/.test(location.search), S=window.Shell;
  window.LP_AR=ar;
  window.LP_FINISH=function(score,near){ S.end({score:score,near:near}).then(function(){ window.LP_AGAIN&&LP_AGAIN(); }); };
  window.LP_PORT=function(o){
    window.LP_AGAIN=o.go;
    var m=false; Object.defineProperty(S,'muted',{configurable:true,get:function(){return m},set:function(v){m=!!v;o.mute&&o.mute(m)}});
    S.setMuted=function(v){S.muted=v}; o.mute&&o.mute(/mute=1/.test(location.search));
    document.querySelectorAll("canvas").forEach(function(c){ if(o.words) c.dir="ltr"; });
    if(ar) words(o.words||{},o.rules||[]);
    S.start({onPlay:o.go});
  };
  /* the one hidden chameleon, tinted to the game's world; at() gives its place on screen */
  window.LP_CHAM=function(at,scale,palette,found){ if(!S.chameleon) return; var p=at(), c=S.chameleon(null,{x:p[0],y:p[1],scale:scale,angle:p[2]||0,palette:palette,bonus:250,onFound:found});
    addEventListener('resize',function(){ var q=at(),e=c.el; if(e){ e.style.left=q[0]-e.offsetWidth/2+'px'; e.style.top=q[1]-e.offsetHeight/2+'px'; } }); return c; };
  function words(W,R){
    var seen={}, has=/[A-Za-z]{2}/;
    function tr(t){ t=String(t); if(!has.test(t)) return t; if(seen[t]!=null) return seen[t];
      var k=t.trim(), v=W[k]; if(v==null) for(var i=0;i<R.length;i++) if(R[i][0].test(k)){ v=k.replace(R[i][0],function(){ var a=arguments; return typeof R[i][1]==='function'?R[i][1].apply(null,a):R[i][1].replace(/\$(\d)/g,function(_,n){return W[a[n]]||a[n]||''}); }); break; }
      if(v==null){ (window.__miss=window.__miss||{})[k]=1; v=t; } return seen[t]=v; }
    window.LP_TR=tr;
    var P=CanvasRenderingContext2D.prototype;
    ['fillText','strokeText'].forEach(function(n){ var f=P[n]; P[n]=function(t,x,y,w){ var v=tr(t); if(v!==String(t)&&this.font.indexOf('Noto')<0) this.font=this.font.replace('Poppins','"Noto Kufi Arabic",Poppins'); return w==null?f.call(this,v,x,y):f.call(this,v,x,y,w); }; });
    var mt=P.measureText; P.measureText=function(t){ return mt.call(this,tr(t)); };
    document.body.style.fontFamily='"Noto Kufi Arabic",Poppins,sans-serif';
    function dom(n){ var w=document.createTreeWalker(n,4),x; while(x=w.nextNode()){ if(x.parentNode&&/^(SCRIPT|STYLE)$/.test(x.parentNode.nodeName)) continue; var v=tr(x.nodeValue); if(v!==x.nodeValue) x.nodeValue=v; } }
    var sb=document.getElementById('ship'); if(sb) dom(sb);
    new MutationObserver(function(l){ l.forEach(function(r){ r.addedNodes.forEach(function(n){ if(n.nodeType===1) dom(n); else if(n.nodeType===3&&n.parentNode){ var v=tr(n.nodeValue); if(v!==n.nodeValue) n.nodeValue=v; } }); }); }).observe(document.body,{childList:true,subtree:true});
  }
})();
