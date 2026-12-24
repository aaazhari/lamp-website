/* Merge Café — LAMP Play website demo (slug: cafe)
   Part 1 Coffee Sort (45 s) → reward ticket (Demo) → Part 2 Merge Café taste (60 s) → hook ending → Record → CTA */
(function(){
const S = window.Shell;
const LS={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const DICT={en:{},ar:{}};const lang=()=>(S.lang==='ar'?'ar':'en');
const T=(k,...a)=>{const v=DICT[lang()][k]??DICT.en[k]??k;return typeof v==='function'?v(...a):v};
const both=k=>({en:DICT.en[k],ar:DICT.ar[k]});
/* map game sound/haptic names to the Kit set */
const SFXMAP={pour:'whoosh',coin:'chime',bad:'fail',win:'fanfare'};const sfx=(n,...a)=>S.sfx(SFXMAP[n]||n,...a);
const HAPMAP={medium:'combo'};const haptic=k=>S.haptic(HAPMAP[k]||k);
let hintOn=false;const hand=(x,y,to)=>{hintOn=true;S.hand(x,y,to?{to}:{})};const handOff=()=>{hintOn=false};
S.config&&S.config({game:'cafe'});
const DEBUG = /[?&]debug/.test(location.search);
const GAME='cafe', RUNS_PER_DAY=3, SORT_TIME=45, MERGE_TIME=60, FREE_AT=2000, BAR_CAP=84;

Object.assign(DICT.en,{}),(function(d){Object.assign(DICT.en,d.en);Object.assign(DICT.ar,d.ar)})({
 en:{title:'MERGE CAFÉ',hook:'Play once, win today. Come back, grow your café.',orderFor:'Order for',table4:'Table 4',sortGoal:'One drink in each glass',
  blu:'Blueberry',van:'Vanilla',lvl:'LEVEL',serveN:n=>`Serve ${n} orders`,again:'Once more',sortTip:'Tap a glass, then another, to pour',esp:'Espresso',car:'Caramel latte',str:'Strawberry milk',mat:'Matcha',
  won:'YOU WON!',freeT:'Free coffee',offT:'20% off your coffee',show:'Show this at the counter',demo:'DEMO',
  demoNote:'Demo ticket · not redeemable. In the real game the code changes every 30 s so staff can verify it.',keep:'Keep going: grow your café',
  part2:'PART 2',mergeT:'Merge Café',mergeSub:'Drag two of the same together',freeCoffee:'Free coffee at 2,000 ★',realReward:'real reward',
  serve:'Serve',served:'Served!',full:'Board full · merge or serve',energyOut:'Out of energy · real purchases refill it',
  signature:'SIGNATURE!',combo:n=>`COMBO ×${n}`,time:'TIME!',sorted:'SORTED!',timeBonus:'Time bonus',
  i1:'Beans',i2:'Ground',i3:'Espresso',i4:'Latte',i5:'Signature',hookA:'1 merge to your free coffee',hookB:n=>`${n.toLocaleString()} ★ to your free coffee`,
  t1:'Decorate your café',t2:'Cup Collection',t3:'Ramadan Nights event',t4:'Real purchases add energy',t5:'Real rewards at the counter',maxed:'Top drink · serve it!'},
 ar:{title:'ميرج كافيه',hook:'العب مرة واربح اليوم، ثم عُد لتكبّر مقهاك.',orderFor:'طلب',table4:'الطاولة 4',sortGoal:'مشروب واحد في كل كوب',
  blu:'توت أزرق',van:'فانيلا',lvl:'المستوى',serveN:n=>`قدّم ${n} طلبات`,again:'مرة أخرى',sortTip:'اضغط كوباً ثم كوباً آخر لتصبّ',esp:'إسبريسو',car:'لاتيه كراميل',str:'حليب فراولة',mat:'ماتشا',
  won:'ربحت!',freeT:'قهوة مجانية',offT:'خصم 20% على قهوتك',show:'أظهر التذكرة عند الكاشير',demo:'تجريبي',
  demoNote:'تذكرة تجريبية غير قابلة للاستبدال. في اللعبة الحقيقية يتغيّر الرمز كل 30 ثانية ليتحقق منه الموظف.',keep:'تابع: كبّر مقهاك',
  part2:'الجزء 2',mergeT:'ميرج كافيه',mergeSub:'اسحب قطعتين متشابهتين معاً',freeCoffee:'قهوة مجانية عند 2,000 ★',realReward:'مكافأة حقيقية',
  serve:'قدّم',served:'تم التقديم!',full:'اللوحة ممتلئة · ادمج أو قدّم',energyOut:'نفدت الطاقة · المشتريات الحقيقية تعيد شحنها',
  signature:'المشروب المميز!',combo:n=>`كومبو ×${n}`,time:'انتهى الوقت!',sorted:'تم الترتيب!',timeBonus:'مكافأة الوقت',
  i1:'حبوب',i2:'مطحون',i3:'إسبريسو',i4:'لاتيه',i5:'المميز',hookA:'دمجة واحدة لقهوتك المجانية',hookB:n=>`${n.toLocaleString()} ★ لقهوتك المجانية`,
  t1:'زيّن مقهاك',t2:'مجموعة الأكواب',t3:'فعالية ليالي رمضان',t4:'المشتريات الحقيقية تضيف طاقة',t5:'مكافآت حقيقية عند الكاشير',maxed:'أعلى مشروب · قدّمه!'}
});

const $=s=>document.querySelector(s), app=$('#app'), fx=$('#fx');
function applyText(){document.querySelectorAll('[data-t]').forEach(e=>e.textContent=T(e.dataset.t))}
document.addEventListener('lp:lang',applyText);applyText();

/* ================= ART (inline SVG, original) ================= */
const DR={esp:['#8A5638','#6B3E26'],car:['#FFCB6B','#F2A93B'],str:['#FF9AA8','#FF6F86'],mat:['#A8E37F','#7CC85A'],blu:['#8FA8FF','#5B78E8'],van:['#FFF6DC','#F3DFAE']};
function itemSVG(lv){switch(lv){
 case 1:return `<svg viewBox="0 0 64 64"><g transform="rotate(-25 24 34)"><ellipse cx="24" cy="34" rx="11" ry="15" fill="#9A6141"/><path d="M24 20c-4 6 4 14 0 28" stroke="#5E3A24" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="19" cy="28" rx="3" ry="5" fill="#fff" opacity=".25"/></g><g transform="rotate(20 42 30)"><ellipse cx="42" cy="30" rx="11" ry="15" fill="#B0714B"/><path d="M42 16c-4 6 4 14 0 28" stroke="#6B4129" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="37" cy="24" rx="3" ry="5" fill="#fff" opacity=".25"/></g></svg>`;
 case 2:return `<svg viewBox="0 0 64 64"><rect x="16" y="10" width="32" height="9" rx="4" fill="#14B8A6"/><rect x="14" y="17" width="36" height="38" rx="9" fill="#E9F9F6" stroke="#fff" stroke-width="2"/><path d="M16 34c6-5 12 3 18-1s10-2 14 0v13a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8z" fill="#8A5638"/><circle cx="24" cy="44" r="1.6" fill="#5E3A24"/><circle cx="34" cy="48" r="1.6" fill="#5E3A24"/><circle cx="40" cy="41" r="1.6" fill="#5E3A24"/><rect x="18" y="21" width="5" height="22" rx="2.5" fill="#fff" opacity=".7"/></svg>`;
 case 3:return `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="50" rx="24" ry="6" fill="#fff" stroke="#E6D3B3" stroke-width="2"/><path d="M14 24h32v12a14 14 0 0 1-14 14h-4a14 14 0 0 1-14-14z" fill="#fff" stroke="#E6D3B3" stroke-width="2"/><path d="M46 28h4a6 6 0 0 1 0 12h-4" fill="none" stroke="#fff" stroke-width="5"/><ellipse cx="30" cy="25" rx="15" ry="4.5" fill="#6B3E26"/><ellipse cx="30" cy="25" rx="10" ry="2.6" fill="#C98B4F"/><path d="M24 14c-2-3 2-5 0-8M32 15c-2-3 2-5 0-8" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".8"/></svg>`;
 case 4:return `<svg viewBox="0 0 64 64"><path d="M16 14h32l-3 40a5 5 0 0 1-5 4H24a5 5 0 0 1-5-4z" fill="#fff" opacity=".55" stroke="#fff" stroke-width="2"/><path d="M18 34h28l-1.6 19a5 5 0 0 1-5 4.6H24.6a5 5 0 0 1-5-4.6z" fill="#C98B4F"/><path d="M17 22h30l-1 12H18z" fill="#F7E6CC"/><ellipse cx="32" cy="16" rx="16" ry="5" fill="#FFF4E0" stroke="#F0DDBD" stroke-width="1.5"/><path d="M32 20c-3-4-8-1-5 2l5 4 5-4c3-3-2-6-5-2z" fill="#FF8A80"/><rect x="21" y="24" width="4" height="26" rx="2" fill="#fff" opacity=".6"/></svg>`;
 case 5:return `<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="29" fill="#FFC23D" opacity=".22"/><path d="M44 2l-6 20" stroke="#14B8A6" stroke-width="4" stroke-linecap="round"/><path d="M18 24h28l-4 32a5 5 0 0 1-5 4H27a5 5 0 0 1-5-4z" fill="#FF6F61"/><path d="M20 36h24l-.8 7H20.8z" fill="#14B8A6"/><path d="M15 25c0-8 6-13 17-13s17 5 17 13z" fill="#FFF4E0"/><circle cx="24" cy="17" r="5" fill="#fff"/><circle cx="34" cy="13" r="6" fill="#fff"/><path d="M32 41l1.8 3.6 4 .6-2.9 2.8.7 4L32 50.1l-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#FFC23D"/><circle cx="40" cy="20" r="2.5" fill="#FF6F61"/><rect x="23" y="28" width="4" height="22" rx="2" fill="#fff" opacity=".45"/></svg>`;
}}
const GEN_SVG=`<svg viewBox="0 0 64 64"><path d="M14 22c0-6 4-10 18-10s18 4 18 10l-3 28a7 7 0 0 1-7 6H24a7 7 0 0 1-7-6z" fill="#C98B4F"/><path d="M14 22c4 3 32 3 36 0" stroke="#8A5638" stroke-width="3" fill="none"/><path d="M22 12c2-4 18-4 20 0" stroke="#8A5638" stroke-width="3" fill="none"/><circle cx="32" cy="38" r="9" fill="#FFF4E0"/><ellipse cx="32" cy="38" rx="3.5" ry="5" fill="#8A5638"/><path d="M32 33c-1.5 3 1.5 6 0 10" stroke="#FFF4E0" stroke-width="1.4" fill="none"/></svg>`;
const FACES=[['#FFB27D','#3A2A22','#FF6F61'],['#F6D3B3','#14B8A6','#FFC23D'],['#C98B6B','#1E1530','#FF8A80'],['#FFD9B8','#FF6F61','#14B8A6']];
function faceSVG(i){const [skin,hair,top]=FACES[i%FACES.length];return `<svg class="face" viewBox="0 0 64 64"><circle cx="32" cy="66" r="24" fill="${top}"/><circle cx="32" cy="30" r="20" fill="${skin}"/>${i%2?`<path d="M12 28c0-14 10-20 20-20s20 6 20 20c-6-6-14-8-20-8s-14 2-20 8z" fill="${hair}"/>`:`<path d="M14 26c2-12 10-16 18-16 10 0 17 6 18 16-8-3-10-8-10-8s-8 7-26 8z" fill="${hair}"/><circle cx="46" cy="12" r="6" fill="${hair}"/>`}<circle cx="24" cy="32" r="3" fill="#1E1530"/><circle cx="40" cy="32" r="3" fill="#1E1530"/><circle cx="25" cy="31" r="1" fill="#fff"/><circle cx="41" cy="31" r="1" fill="#fff"/><ellipse cx="19" cy="39" rx="4" ry="2.5" fill="#FF8A80" opacity=".6"/><ellipse cx="45" cy="39" rx="4" ry="2.5" fill="#FF8A80" opacity=".6"/><path d="M27 40c3 3 7 3 10 0" stroke="#1E1530" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`}

/* string lights + hidden chameleon (teal & cream, hanging on the wire) */
let chamPlaced=false;
function drawLights(){const L=$('#lights'),w=L.clientWidth||360,h=54;const sag=y=>x=>{const t=x/w;return 8+30*4*t*(1-t)*(.8)};const f=sag();
 const cols=['#FFF4E0','#9BF0DC','#FF8A80','#FFD56B'];let bulbs='';const n=Math.max(8,Math.round(w/38));
 for(let i=0;i<n;i++){const x=(i+.5)*w/n,y=f(x),c=cols[i%4];bulbs+=`<g class="bulb" style="animation-delay:${-i*.37}s"><rect x="${x-3}" y="${y}" width="6" height="5" rx="1" fill="#0E6F66"/><circle class="glow" cx="${x}" cy="${y+13}" r="11" fill="${c}" opacity=".5" style="animation-delay:${-i*.6}s"/><ellipse cx="${x}" cy="${y+12}" rx="5.5" ry="7" fill="${c}"/><ellipse cx="${x-2}" cy="${y+10}" rx="1.6" ry="2.4" fill="#fff" opacity=".7"/></g>`}
 let d=`M0 ${f(0)}`;for(let x=0;x<=w;x+=8)d+=` L${x} ${f(x)}`;
 L.innerHTML=`<svg viewBox="0 0 ${w} ${h}"><path d="${d}" stroke="#0B5E57" stroke-width="2" fill="none"/>${bulbs}</svg>`;
 /* chameleon: clings to the wire between two bulbs at ~68% across */
 const cx=Math.round(w*.68/(w/n))*(w/n);const x=cx-23,y=f(cx)-15;
 S.chameleon(L,{x,y,scale:.62,angle:4,pose:'ledge',palette:{body:'#3FD3BF',belly:'#FFF4E0',spots:'#FFF4E0',eye:'#FFF4E0'},bonus:300,onFound:()=>{const c=L.querySelector('.lp-cham')||L;addScore(300,c,'+300 ★')}});
}

/* ================= FX ================= */
function centerOf(el){const r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}}
function pop(txt,x,y,big){const p=document.createElement('div');p.className='pop'+(big?' big':'');p.textContent=txt;p.style.left=x+'px';p.style.top=y+'px';fx.appendChild(p);setTimeout(()=>p.remove(),950)}
function sparks(x,y,cols,n=12){for(let i=0;i<n;i++){const s=document.createElement('div');s.className='spark';s.style.background=cols[i%cols.length];s.style.left=x+'px';s.style.top=y+'px';fx.appendChild(s);const a=Math.random()*Math.PI*2,d=30+Math.random()*50;s.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) scale(.2)`,opacity:0}],{duration:550+Math.random()*250,easing:'cubic-bezier(.2,.8,.3,1)'}).onfinish=()=>s.remove()}}
function coins(from,n=6){const to=centerOf($('.pill.score'));for(let i=0;i<n;i++){const c=document.createElement('div');c.className='coin';c.textContent='★';c.style.left=(from.x-10+(Math.random()*30-15))+'px';c.style.top=(from.y-10)+'px';fx.appendChild(c);setTimeout(()=>{c.style.left=(to.x-10)+'px';c.style.top=(to.y-10)+'px';c.style.transform='scale(.6)'},40+i*60);setTimeout(()=>{c.remove();sfx('tick');bump('.pill.score')},780+i*60)}}
function confetti(n=60){const cols=['#FFC23D','#FF6F61','#FFF4E0','#14B8A6','#9BF0DC'];for(let i=0;i<n;i++){const c=document.createElement('div');c.className='confetti';c.style.left=Math.random()*100+'vw';c.style.background=cols[i%5];c.style.animationDuration=(1.6+Math.random()*1.6)+'s';c.style.animationDelay=Math.random()*.4+'s';document.body.appendChild(c);setTimeout(()=>c.remove(),3800)}}
function bump(sel){const e=$(sel);e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}
function banner(b1,b2,b3,ms=1400){return new Promise(r=>{const b=document.createElement('div');b.className='banner';b.innerHTML=`<div class="b1">${b1}</div><div class="b2">${b2}</div>${b3?`<div class="b3">${b3}</div>`:''}`;document.body.appendChild(b);requestAnimationFrame(()=>b.classList.add('on'));setTimeout(()=>{b.classList.remove('on');setTimeout(()=>{b.remove();r()},300)},ms)})}

/* ================= STATE ================= */
let seed=0, score=0, phase='idle', best=LS.get('lp_best_'+GAME,0), runStart=0, moves=0;
function addScore(n,el,label){score+=n;$('#score').textContent=score.toLocaleString();bump('.pill.score');if(el){const c=el.x!=null?el:centerOf(el);pop(label||('+'+n),c.x,c.y)}updateBar()}
function setRight(icon,val){$('#ricon').textContent=icon;$('#rval').textContent=val}

/* timer (pauses when the tab is hidden) */
let tLeft=0,tLast=0,tRaf=0,tDone=null,tLowWarned=false;
function startTimer(sec,onDone){tLeft=sec;tDone=onDone;tLast=performance.now();tLowWarned=false;$('.pill.timer').classList.remove('low');cancelAnimationFrame(tRaf);const loop=now=>{const dt=(now-tLast)/1000;tLast=now;if(!document.hidden)tLeft-=dt;const s=Math.max(0,Math.ceil(tLeft));$('#timer').textContent=s;
  if(s<=10&&!tLowWarned){tLowWarned=true;$('.pill.timer').classList.add('low')}
  if(tLeft<=0){$('.pill.timer').classList.remove('low');const f=tDone;tDone=null;f&&f();return}tRaf=requestAnimationFrame(loop)};tRaf=requestAnimationFrame(loop)}
function stopTimer(){cancelAnimationFrame(tRaf);tDone=null;$('.pill.timer').classList.remove('low')}

/* ================= PART 1 · COFFEE SORT ================= */
const CAP=3, KEYS=['esp','car','str','mat','blu','van'];
/* endless: odd levels sort, even levels serve. Three hearts; a lost level is played again */
let level=1,hearts=3,need=4,served=0;
const drinks=()=>Math.min(6,4+Math.floor((level-1)/4)),sortTime=()=>Math.max(38,Math.round((drinks()*13+4)*Math.max(.72,1-level*.012))),orderN=()=>Math.min(9,2+Math.floor(level/2)),mergeTime=()=>Math.max(45,Math.round(34+orderN()*9-level*.6));
const showHearts=()=>{$('#hearts').textContent='❤'.repeat(hearts)+'♡'.repeat(3-hearts);$('#lvl').textContent=T('lvl')+' '+level};
let glasses=[], sel=-1, sortDone=0;
function isSolved(g){return g.every(x=>x.length===0||(x.length===CAP&&x.split('').every(c=>c===x[0])))}
function movesOf(g){const out=[];for(let i=0;i<g.length;i++){const a=g[i];if(!a)continue;const top=a[a.length-1];let run=1;while(run<a.length&&a[a.length-1-run]===top)run++;
  if(run===a.length&&a.length===CAP)continue;for(let j=0;j<g.length;j++){if(i===j)continue;const b=g[j];if(b.length>=CAP)continue;if(b&&b[b.length-1]!==top)continue;if(!b&&run===a.length)continue;
  const k=Math.min(run,CAP-b.length);const n=g.slice();n[i]=a.slice(0,a.length-k);n[j]=b+top.repeat(k);out.push(n)}}return out}
function minMoves(g0,limit=30000){const seen=new Set([g0.join('|')]);let fr=[g0],d=0;while(fr.length&&seen.size<limit){if(fr.some(isSolved))return d;const nx=[];for(const g of fr)for(const n of movesOf(g)){const k=n.join('|');if(!seen.has(k)){seen.add(k);nx.push(n)}}fr=nx;d++}return -1}
function solvable(g0){const seen=new Set(),st=[g0];let n=0;while(st.length&&n++<6000){const g=st.pop(),k=g.slice().sort().join('|');if(seen.has(k))continue;seen.add(k);if(isSolved(g))return true;movesOf(g).forEach(m=>st.push(m))}return false}
function genLevel(){for(let t=0;t<300;t++){const pool=[];const D=drinks();for(let c=0;c<D;c++)for(let k=0;k<CAP;k++)pool.push(String(c));for(let i=pool.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[pool[i],pool[j]]=[pool[j],pool[i]]}
  const g=[...Array(D).keys()].map(i=>pool.slice(i*CAP,i*CAP+CAP).join('')).concat(['','']);if(g.some(x=>x&&x.split('').every(c=>c===x[0])))continue;if(D>4){if(solvable(g))return g;continue}const m=minMoves(g);if(m>=7&&m<=10)return g}
  return ['012','301','230','123','','']}
function renderGlasses(){const box=$('#glasses');box.innerHTML='';glasses.forEach((g,i)=>{const d=document.createElement('div');d.className='glass';d.dataset.i=i;
  let layers='';for(let k=0;k<g.length;k++){const c=DR[KEYS[g[k]]];layers+=`<div class="layer" style="bottom:${k*28}%;height:28%;background:linear-gradient(90deg,${c[0]},${c[1]})"></div>`}
  const full=g.length===CAP&&g.split('').every(c=>c===g[0]);if(full)d.classList.add('done');
  d.innerHTML=`<div class="rim"></div><div class="cup">${layers}<div class="shine"></div></div><div class="tag">${full?T(KEYS[g[0]]):''}</div>`;
  d.addEventListener('pointerdown',e=>{e.preventDefault();tapGlass(i)});box.appendChild(d)})}
function glassEl(i){return $(`#glasses .glass[data-i="${i}"]`)}
function tapGlass(i){if(phase!=='sort')return;handOff();lastAct=performance.now();const g=glasses[i];
  if(sel<0){if(!g||(g.length===CAP&&g.split('').every(c=>c===g[0])))return;sel=i;glassEl(i).classList.add('sel');sfx('click');haptic('light');return}
  if(sel===i){glassEl(i).classList.remove('sel');sel=-1;return}
  const a=glasses[sel],b=glasses[i],top=a[a.length-1];
  if(b.length>=CAP||(b&&b[b.length-1]!==top)){sfx('bad');haptic('light');const e=glassEl(i);e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake');return}
  let run=1;while(run<a.length&&a[a.length-1-run]===top)run++;const k=Math.min(run,CAP-b.length);
  const src=sel;sel=-1;moves++;
  /* pour animation: lift + tilt toward target */
  const se=glassEl(src),te=glassEl(i),sr=se.getBoundingClientRect(),tr=te.getBoundingClientRect();const dx=tr.left-sr.left+(tr.left>sr.left?-sr.width*.55:sr.width*.55),dy=tr.top-sr.top-sr.height*.55;
  se.style.zIndex=10;se.animate([{transform:'translate(0,-22px) rotate(0)'},{transform:`translate(${dx}px,${dy}px) rotate(${tr.left>sr.left?62:-62}deg)`,offset:.4},{transform:`translate(${dx}px,${dy}px) rotate(${tr.left>sr.left?70:-70}deg)`,offset:.7},{transform:'translate(0,0) rotate(0)'}],{duration:620,easing:'ease-in-out'});
  sfx('pour');
  setTimeout(()=>{glasses[src]=a.slice(0,a.length-k);glasses[i]=b+top.repeat(k);renderGlasses();const c=centerOf(glassEl(i));sparks(c.x,c.y-40,DR[KEYS[top]],8);
    const ng=glasses[i];if(ng.length===CAP&&ng.split('').every(x=>x===ng[0])){sortDone++;setRight('☕',`${sortDone}/${need}`);sfx('coin');haptic('medium');addScore(50,{x:c.x,y:c.y-60},'+50 ★');sparks(c.x,c.y-60,['#FFC23D','#fff'],14)}
    if(isSolved(glasses))sortWin()},330);
}
function startSort(){phase='sort';sortDone=0;sel=-1;need=drinks();showHearts();setRight('☕','0/'+need);$('#glasses').classList.toggle('many',need>4);
  $('#sort').classList.remove('hidden');$('#merge').classList.add('hidden');seed=Math.floor(Math.random()*1e9);glasses=genLevel();renderGlasses();
  startTimer(sortTime(),()=>sortEnd(false));lastAct=performance.now();
  if(level===1)setTimeout(()=>sortHint(),600);const idle=()=>{if(phase!=='sort')return;if(!hintOn&&sel<0&&performance.now()-lastAct>(level<3?6000:12000))sortHint();setTimeout(idle,800)};setTimeout(idle,2000)}
function sortHint(){if(phase!=='sort')return;/* hint: the first move of a shortest solution */
  const mv=bestFirstMove(glasses);if(!mv)return;const a=centerOf(glassEl(mv[0])),b=centerOf(glassEl(mv[1]));hand(a.x,a.y,b)}
function bestFirstMove(g){const firsts=[];for(let i=0;i<g.length;i++)for(let j=0;j<g.length;j++){if(i===j)continue;const a=g[i],b=g[j];if(!a||b.length>=CAP)continue;const top=a[a.length-1];if(b&&b[b.length-1]!==top)continue;let run=1;while(run<a.length&&a[a.length-1-run]===top)run++;if(!b&&run===a.length)continue;if(run===a.length&&a.length===CAP)continue;const k=Math.min(run,CAP-b.length);const n=g.slice();n[i]=a.slice(0,a.length-k);n[j]=b+top.repeat(k);firsts.push([i,j,minMoves(n,6000)])}
  firsts.sort((x,y)=>(x[2]<0?99:x[2])-(y[2]<0?99:y[2]));return firsts[0]}
function sortWin(){if(phase!=='sort')return;phase='sortwin';stopTimer();const left=Math.max(0,Math.ceil(tLeft));sfx('win');haptic('success');confetti(70);
  banner('★ ★ ★',T('sorted'),'',1100).then(()=>{addScore(200,{x:innerWidth/2,y:innerHeight*.4},'+200 ★');setTimeout(()=>{if(left){addScore(left*10,{x:innerWidth/2,y:innerHeight*.48},`${T('timeBonus')} +${left*10}`)}setTimeout(passed,700)},350)})}
function sortEnd(){if(phase!=='sort')return;phase='sortwin';sel=-1;failed()}
function go(){LP.up(level);showHearts();level%2?startSort():startMerge()}
function passed(){if(level%4===0&&hearts<3)hearts++;level++;handOff();banner('★',T('lvl')+' '+level,level%2?T('sortGoal'):T('serveN',orderN()),1100).then(go)}
function failed(){handOff();hearts--;showHearts();sfx('lock');haptic('fail');if(hearts<=0){phase='end';return banner('⏱',T('time'),'',900).then(finish)}banner('❤'.repeat(hearts),T('time'),T('again'),1100).then(go)}

/* reward ticket (everyone wins a tier; free coffee for a full sort) */
function showTicket(full){handOff();sfx('fanfare');S.track('reward',{tier:full?'free_coffee':'discount'});
  const sh=document.createElement('div');sh.className='shade';const code=()=>{const a='ACEFHJKMNPRTWXY3479';let s='';for(let i=0;i<4;i++)s+=a[Math.random()*a.length|0];return s};
  sh.innerHTML=`<div class="reward"><span class="rw-demo">${T('demo')}</span><div class="rw-won">${T('won')}</div><div class="rw-cup">${itemSVG(full?5:4).replace('<svg','<svg width="120" height="120"')}</div>
   <div class="rw-what">${full?T('freeT'):T('offT')}</div><div class="rw-how">${T('show')}</div>
   <div class="rw-code"><svg class="rw-ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="#E6D3B3" stroke-width="4"/><circle id="ring" cx="18" cy="18" r="15" fill="none" stroke="#FF6F61" stroke-width="4" stroke-linecap="round" stroke-dasharray="94.2" transform="rotate(-90 18 18)"/></svg><b id="rcode">${code()}</b></div>
   <div class="rw-small">${T('demoNote')}</div><button class="gbtn coral" id="keep">${T('keep')} ${lang()==='ar'?'◀':'▶'}</button></div>`;
  document.body.appendChild(sh);if(full)confetti(40);
  let t0=performance.now(),raf;const ring=sh.querySelector('#ring');const loop=now=>{const k=((now-t0)/1000)%30;ring.setAttribute('stroke-dashoffset',(94.2*k/30).toFixed(1));if(k<.05&&now-t0>1000)sh.querySelector('#rcode').textContent=code();raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop);
  sh.querySelector('#keep').onclick=()=>{cancelAnimationFrame(raf);sfx('click');sh.remove();startMerge()}}

/* ================= PART 2 · MERGE CAFÉ ================= */
const GEN=12, REWARD={3:150,4:300,5:600};
let board=[], energy=30, orders=[], orderQ=[], combo=0, lastMerge=0, firstSig=false, lastAct=0, custN=0;
function startMerge(){phase='merge';$('#sort').classList.add('hidden');$('#merge').classList.remove('hidden');served=0;need=orderN();setRight('🧾','0/'+need);
  board=Array(16).fill(0);Object.assign(board,{0:1,2:1,10:1,9:2,14:2,6:3,5:4});energy=16+need*5;combo=0;firstSig=false;
  orderQ=[];for(let i=0;i<12;i++)orderQ.push(Math.random()<Math.min(.5,.1+level*.03)?5:Math.random()<.5?4:3);orders=[mkOrder(level>2?5:4),mkOrder(3)];renderBoard();renderCounter();updateBar();
  const on=()=>{lastAct=level>2?performance.now():0;startTimer(mergeTime(),mergeEnd);hintTick()};level===2?banner(T('lvl')+' 2',T('mergeT'),T('mergeSub'),1300).then(on):on()}
function mkOrder(lv){return {lv,face:custN++,id:Math.random()}}
function cellEl(k){return $(`#board .cell[data-k="${k}"]`)}
function renderBoard(){const b=$('#board');b.innerHTML='';for(let k=0;k<16;k++){const c=document.createElement('div');c.className='cell'+(k===GEN?' gen':'');c.dataset.k=k;
  if(k===GEN){c.innerHTML=`<div class="item">${GEN_SVG}</div><span class="en">⚡${energy}</span>`;c.addEventListener('pointerdown',e=>{e.preventDefault();tapGen()})}
  else if(board[k]){c.appendChild(itemEl(board[k],k))}b.appendChild(c)}refreshReady()}
function itemEl(lv,k,cls){const d=document.createElement('div');d.className='item lv'+lv+(cls?' '+cls:'');d.innerHTML=itemSVG(lv)+`<span class="lvl">${lv}</span>`;d.addEventListener('pointerdown',e=>startDrag(e,k));return d}
function setCell(k,lv,cls){board[k]=lv;const c=cellEl(k);c.innerHTML='';if(lv)c.appendChild(itemEl(lv,k,cls))}
function tapGen(){if(phase!=='merge')return;handOff();lastAct=performance.now();const g=cellEl(GEN);g.classList.remove('tap');void g.offsetWidth;g.classList.add('tap');
  if(energy<=0){sfx('bad');S.toast('⚡ '+T('energyOut'));return}
  const empt=[];for(let k=0;k<16;k++)if(k!==GEN&&!board[k])empt.push(k);if(!empt.length){sfx('bad');S.toast(T('full'));return}
  /* nearest empty cell to the sack */
  const gx=GEN%4,gy=GEN/4|0;empt.sort((a,b)=>(Math.abs(a%4-gx)+Math.abs((a/4|0)-gy))-(Math.abs(b%4-gx)+Math.abs((b/4|0)-gy)));const k=empt[0];
  energy--;g.querySelector('.en').textContent='⚡'+energy;setCell(k,Math.random()<.25?2:1,'spawn');sfx('pop');haptic('light');refreshReady()}
/* drag & drop */
let drag=null;
function startDrag(e,k){if(phase!=='merge'||!board[k])return;e.preventDefault();handOff();lastAct=performance.now();
  const lv=board[k];drag={k,lv,x0:e.clientX,y0:e.clientY,el:null,over:null,id:e.pointerId};
  document.querySelectorAll('#board .cell').forEach(c=>{const j=+c.dataset.k;if(j!==k&&board[j]===lv&&lv<5)c.querySelector('.item')?.classList.add('glowmatch')});
  window.addEventListener('pointermove',onMove);window.addEventListener('pointerup',onUp);window.addEventListener('pointercancel',onUp)}
function onMove(e){if(!drag||e.pointerId!==drag.id)return;if(!drag.el){if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<6)return;
  const src=cellEl(drag.k).querySelector('.item');const r=src.getBoundingClientRect();drag.el=document.createElement('div');drag.el.className='drag';drag.el.style.width=r.width+'px';drag.el.style.height=r.height+'px';drag.el.innerHTML=itemSVG(drag.lv);document.body.appendChild(drag.el);src.style.opacity=.25;sfx('click')}
  drag.el.style.left=e.clientX+'px';drag.el.style.top=e.clientY+'px';const t=targetAt(e.clientX,e.clientY);
  if(drag.over&&drag.over!==t?.el){drag.over.classList.remove('hl','drop')}if(t){t.el.classList.add(t.cust!=null?'drop':'hl');drag.over=t.el}else drag.over=null}
function targetAt(x,y){const els=document.elementsFromPoint(x,y);for(const e of els){const c=e.closest&&e.closest('.cell');if(c&&+c.dataset.k!==drag.k&&+c.dataset.k!==GEN)return {el:c,k:+c.dataset.k};const u=e.closest&&e.closest('.cust');if(u&&orders[+u.dataset.o]&&orders[+u.dataset.o].lv===drag.lv)return {el:u,cust:+u.dataset.o}}return null}
function onUp(e){if(!drag||e.pointerId!==drag.id)return;window.removeEventListener('pointermove',onMove);window.removeEventListener('pointerup',onUp);window.removeEventListener('pointercancel',onUp);
  document.querySelectorAll('.glowmatch').forEach(x=>x.classList.remove('glowmatch'));const d=drag;drag=null;if(d.over)d.over.classList.remove('hl','drop');
  if(!d.el)return;d.el.remove();const src=cellEl(d.k).querySelector('.item');if(src)src.style.opacity=1;if(phase!=='merge')return;
  const t=(()=>{drag=d;const r=targetAt(e.clientX,e.clientY);drag=null;return r})();if(!t)return;
  if(t.cust!=null){serve(t.cust,d.k);return}
  const k=t.k,lv=d.lv;moves++;
  if(!board[k]){setCell(k,lv);setCell(d.k,0);sfx('click');refreshReady();return}
  if(board[k]===lv&&lv<5){doMerge(d.k,k,lv);return}
  if(board[k]===lv&&lv===5){S.toast(T('maxed'));return}
  const o=board[k];setCell(k,lv);setCell(d.k,o);sfx('click');refreshReady()}
function doMerge(a,b,lv){const now=performance.now();combo=(now-lastMerge<2500)?combo+1:1;lastMerge=now;const mult=Math.min(combo,5);
  setCell(a,0);setCell(b,lv+1,'merged');const c=centerOf(cellEl(b));const pts=10*lv*mult;
  sparks(c.x,c.y,lv+1===5?['#FFC23D','#FF6F61','#fff']:['#FFF4E0','#FFC23D','#14B8A6'],lv+1===5?22:12);sfx('combo',combo);haptic(lv+1===5?'heavy':'medium');
  addScore(pts,{x:c.x,y:c.y-20},'+'+pts);
  if(combo>=2){const cb=$('#combo');cb.textContent=T('combo',mult);cb.classList.add('on');clearTimeout(cb._t);cb._t=setTimeout(()=>cb.classList.remove('on'),1100)}
  if(lv+1===5&&!firstSig){firstSig=true;S.track('signature_merge');setTimeout(()=>{pop(T('signature'),c.x,c.y-50,true);sfx('levelup');confetti(36)},200)}
  refreshReady()}
function renderCounter(){const box=$('#counter');box.innerHTML='';orders.forEach((o,i)=>{const d=document.createElement('div');d.className='cust enter';d.dataset.o=i;
  d.innerHTML=`${faceSVG(o.face)}<div class="ord"><div class="bub">${itemSVG(o.lv)}</div><div class="rw">+${REWARD[o.lv]} ★</div></div><button class="serve"><span>${T('serve')}</span></button>`;
  d.querySelector('.serve').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const k=board.findIndex((v,j)=>j!==GEN&&v===o.lv);if(k>=0)serve(i,k)});box.appendChild(d)});refreshReady()}
function refreshReady(){document.querySelectorAll('.cust').forEach(c=>{const o=orders[+c.dataset.o];c.classList.toggle('ready',!!o&&board.some((v,j)=>j!==GEN&&v===o.lv))})}
function serve(i,k){if(phase!=='merge')return;const o=orders[i];if(!o||board[k]!==o.lv)return;lastAct=performance.now();moves++;
  const from=centerOf(cellEl(k));setCell(k,0);const cu=document.querySelector(`.cust[data-o="${i}"]`);const cc=centerOf(cu);
  sfx('coin');haptic('success');pop(T('served'),cc.x,cc.y-30,true);coins(cc,7);setTimeout(()=>addScore(REWARD[o.lv]),500);sparks(from.x,from.y,['#FFC23D','#fff'],10);
  served++;energy+=3;const en=document.querySelector('#board .gen .en');if(en)en.textContent='⚡'+energy;setRight('🧾',`${served}/${need}`);updateBar();cu.classList.add('leave');orders[i]=null;refreshReady();
  if(served>=need){phase='mergewin';const left=Math.max(0,Math.ceil(tLeft));stopTimer();if(drag){drag.el&&drag.el.remove();drag=null}sfx('win');haptic('success');confetti(50);setTimeout(()=>{addScore(200+left*10,{x:innerWidth/2,y:innerHeight*.4},`+${200+left*10} ★`);setTimeout(passed,700)},800);return}
  setTimeout(()=>{if(phase!=='merge'||served>=need)return;orders[i]=mkOrder(orderQ.shift()||4);renderCounter()},650)}
function updateBar(){const pct=Math.round(served/need*100);const f=$('#fbfill');if(f){f.style.width=pct+'%';$('#fbpct').textContent=pct+'%'}}
/* idle hint: after 4 s with nothing done, show the next useful move */
function hintTick(){if(phase!=='merge')return;if(!hintOn&&!drag&&performance.now()-lastAct>(lastAct?4000:300)){
  const ready=orders.findIndex(o=>o&&board.some((v,j)=>j!==GEN&&v===o.lv));
  if(ready>=0){const k=board.findIndex((v,j)=>j!==GEN&&v===orders[ready].lv);const a=centerOf(cellEl(k)),b=centerOf(document.querySelector(`.cust[data-o="${ready}"]`));hand(a.x,a.y,b)}
  else{let pair=null;for(let lv=4;lv>=1&&!pair;lv--){const ks=board.map((v,j)=>v===lv&&j!==GEN?j:-1).filter(j=>j>=0);if(ks.length>=2)pair=ks}
   if(pair){const a=centerOf(cellEl(pair[0])),b=centerOf(cellEl(pair[1]));hand(a.x,a.y,b)}else{const g=centerOf(cellEl(GEN));hand(g.x,g.y)}}}
  setTimeout(hintTick,700)}
function mergeEnd(){if(phase!=='merge')return;phase='mergeend';handOff();if(drag){drag.el&&drag.el.remove();drag=null}failed()}

/* ================= END → (Kit) hook ending, name sheet, Record, CTA ================= */
function finish(){const pct=Math.min(BAR_CAP,Math.floor(score/FREE_AT*100));if(score>best){best=score;LS.set('lp_best_'+GAME,best)}
  const left=Math.max(1,need-(level%2?sortDone:served));const hookLine={en:level%2?`${left} drink${left===1?'':'s'} to level ${level+1}`:`${left} order${left===1?'':'s'} to level ${level+1}`,ar:level%2?`${left} مشروبات إلى المستوى ${level+1}`:`${left} طلبات إلى المستوى ${level+1}`};
  S.end({score,durationMs:Math.round(performance.now()-runStart),moves,seed:seed,hookLine,mode:'rank',
    lockedTiles:[{icon:'🪴',label:both('t1')},{icon:'🥤',label:both('t2')},{icon:'🌙',label:both('t3')},{icon:'⚡',label:both('t4')},{icon:'🎁',label:both('t5')}]
  }).then(a=>{if(a==='replay')play()})}
function play(){phase='idle';level=LP.level;hearts=3;score=0;moves=0;runStart=performance.now();$('#score').textContent='0';go()}
LP.state=()=>({score,level});
if(DEBUG)window.__cafe={get s(){return{phase,level,hearts,score,glasses,board,orders,need,served,tLeft}},tapGlass,bestFirstMove,serve,doMerge,tapGen,set t(v){tLeft=v}};

/* ================= BOOT ================= */
function init(){drawLights();let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(drawLights,200)});
  S.boot({}).then(()=>S.start({game:GAME,title:both('title'),hook:both('hook'),onPlay:play}))}
document.fonts&&document.fonts.ready?document.fonts.ready.then(init):init();
})();
