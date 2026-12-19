(function(){
  var B=window.__brim, AR=window.LP_AR;
  window.LP_OVER=function(score,stage){ setTimeout(function(){ LP_FINISH(score, AR?'وصلت إلى المرحلة '+stage:'You reached stage '+stage); },700); };
  var lv=0, at=function(){ return B.S.endless?B.S.endless.stage+1:LP.level; };
  LP.state=function(){ return {score:B.S.score||0,level:at()}; };
  setInterval(function(){ if(B.S.phase==='play'&&B.S.endless&&at()!==lv){ lv=at(); LP.up(lv); } },300);
  LP_CHAM(function(){ return [innerWidth*.16,innerHeight*.86]; },.5,{body:'#12294d',belly:'#183560',spot:'#244a80',eye:'#a9c7ff'},function(){ B.S.score+=250; });
  LP_PORT({ go:function(){ B.go(); }, mute:function(v){ B.mute(v); }, words:{"SHIP IT ▶": "اشحن ▶", "Hold the bottle to fill it": "اضغط على القارورة لتملأها", "Keep it in the gold": "أبقها في الذهبي", "Gold time fills the crate": "وقت الذهبي يملأ الصندوق", "Spill, dry or late = −❤": "انسكاب أو جفاف أو تأخير = −❤", "TAP ▶": "اضغط ▶", "GO!": "انطلق!", "RELEASED ✔": "تم ✔", "PRESS & HOLD THE BOTTLE": "اضغط مطولًا على القارورة", "LAST HEART": "آخر قلب", "LATE": "تأخرت", "SHIPPED!": "شُحنت!", "BOSS DEFEATED!": "هزمت الزعيم!", "BATCH RELEASED!": "اكتملت الدفعة!", "OVERFLOW": "انسكبت", "RAN DRY": "جفّت", "TOO SLOW": "بطيء", "FOAM SPILLED": "فاضت الرغوة", "BURNED": "احترقت", "CAPPED!": "أُغلقت!", "CAP IT!": "أغلقها!", "FIGHT ▶": "واجهه ▶", "ENTER ▶": "ادخل ▶", "♪ FASTER!": "♪ أسرع!", "♪ FEVER ×2": "♪ حماس ×2", "BOSS DEFEATED": "هزمت الزعيم", "WIDE": "واسعة", "SLIM": "نحيفة", "FLASK": "دورق", "fills slow": "تمتلئ ببطء", "fills fast": "تمتلئ بسرعة", "slow, then fast": "ببطء ثم بسرعة", "NEW BEST!": "رقم جديد!", "NEW FURTHEST!": "أبعد مرحلة لك!"},
    rules:[[/^PERFECT CRATE! \+?(.*)$/,'صندوق مثالي! +$1'],[/^ORDER FILLED! \+(.*)$/,'اكتمل الطلب! +$1'],[/^BATCH (\d+)$/,'الدفعة $1'],[/^CRATE (.*)$/,'صندوق $1'],[/^(NIGHT SHIFT · )?WORLD (\d+) OF (\d+)( · BOSS)?$/,function(m,a,b,c,d){return 'العالم '+b+' من '+c+(d?' · الزعيم':'')}],[/^(\d+)s$/,'$1 ث']] });
})();
