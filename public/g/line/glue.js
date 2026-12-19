/* Three breaks end the run. The page shows the start and end screens. */
(function(){
  var G=window.__last, S=G.S, left=3, hearts=document.getElementById('hearts'), AR=window.LP_AR, found=false;
  var show=function(){ hearts.textContent='❤'.repeat(left)+'♡'.repeat(3-left); hearts.style.color='#FF8A4D'; };
  window.LP_MISS=function(){
    left--; show();
    if(left>0) return setTimeout(function(){ G.replay(); },350);
    var n=S.runSolved, nm=G.beltDef(S.stage).name;
    setTimeout(function(){ hearts.textContent=''; LP_FINISH(n, AR?'توقفت عند السير '+(S.stage+1):'Stopped by belt '+(S.stage+1)+': '+nm.charAt(0)+nm.slice(1).toLowerCase()); },500);
  };
  LP_CHAM(function(){ return [innerWidth*.2,innerHeight*.085]; },.5,{body:'#4a3480',belly:'#5d4596',spot:'#7458b8',eye:'#d9cdf5'});
  LP_PORT({
    go:function(){ left=3; show(); G.restart(); },
    mute:function(v){ G.SND.muted=v; },
    words:{"TAP TO JUMP": "اضغط للقفز", "JUMP HERE": "اقفز هنا", "JUMP HERE · LAST PASS": "اقفز هنا · المرور الأخير", "HOW TO PLAY": "طريقة اللعب", "TAP NOW": "اضغط الآن", "TAP!": "اضغط!", "Tap anywhere.": "اضغط في أي مكان.", "Tap once when the vial reaches the gold line": "اضغط حين تصل القارورة إلى الخط الذهبي", "WAIT FOR IT…": "انتظر…", "Jump at the last second.": "اقفز في آخر ثانية.", "The later you tap, the further it flies.": "كلما تأخرت، قفزت أبعد.", "BIGGER BOX": "صندوق أكبر", "FAKE": "مزيّف", "FOLLOW THE JUMP MARK": "اتبع علامة القفز", "NEW SPOT": "مكان جديد", "NOPE": "لا", "NOW YOU TRY": "دورك الآن", "THE BOX MOVES AFTER EACH VIAL": "الصندوق يتحرك بعد كل قارورة", "TOO EARLY · WAIT FOR THE GOLD LINE": "مبكر · انتظر الخط الذهبي", "GOLDEN BATCH": "إصابة ذهبية", "STEADY": "بهدوء", "SHORT HOP": "قفزة قصيرة", "FASTER": "أسرع", "STALL": "توقّف", "SURGE": "اندفاع", "EASY ONE": "سهلة", "TUNNEL": "النفق", "TRUST ME": "ثق بي", "BRAKE": "الفرامل", "TWO BOXES": "صندوقان", "NO TRICKS": "بلا خدع", "BLIND STALL": "توقّف مخفي", "REJECTED": "مرفوضة", "REWORK": "إعادة", "IN SPEC": "قريبة", "RELEASED": "قريبة جدًا"},
    rules:[[/^BELT (\d+)\s+·\s+(.+)$/,'السير $1 · $2'],[/^✔ BELT (\d+)$/,'✔ السير $1'],[/^(\d) VIALS.*$/,'$1 قوارير']]
  });
})();
