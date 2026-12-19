(() => {
'use strict';
const GAME_ID = 'last';

/* ===== TUNING - change numbers here ===== */
const CFG = {
  travel: 150,          // mm the vial rides before the edge (same every turn)
  /* THE RUN: one belt after another. A belt is a fixed pattern, identical on every try,
     so the player learns it by feel. Landing in the gold box solves it and moves on.
     Anywhere else, the vial breaks.
     box  = where the gold box sits: the mm before the edge at which a perfect jump lands in it.
            4 = far end (jump at the last instant). Bigger = closer box = jump earlier.
     plan = steps in order:  {to: mm position (0 = the edge), v: mm per second}  or  {wait: seconds}
     tunnel = [from, to] in mm: a hood that hides the vial over that stretch of belt
     TRICK BELTS (trick:true). Each trick is fixed, so it catches a player once and is then learnable:
       flap:  mm of belt beyond the real edge that looks solid and drops away when the vial reaches it
       dodge: {at, to}  when the vial reaches `at` mm, the gold box slides to position `to` (or a list of slides)
       decoy: {box, popAt}  a second, fake gold box at `box` that pops when the vial reaches `popAt` mm
       a negative v in the plan runs the belt backwards for that step
       edge:  mm the real end of the belt is moved out (the belt looks as long as a trapdoor belt but is solid)
       again: [second time round, third time round] - from the fourth lap they alternate. A trick belt keeps its name but its trick
              changes, so a player who remembers the old trap walks into a new one. Each entry replaces
              the belt's box, plan and tricks entirely. Speeds still go up 10% per loop.   */
  belts: [
    /* BELTS 1-5 TEACH (guard:true): slow, a wide box (win = half its width in mm), the gold JUMP HERE line,
       a tap that is too early only makes the vial hop on the belt, and if the player waits the belt stops
       at the line until they tap. So these five cannot be lost. `later` = the plan used when the run loops. */
    {name:'STEADY',      box:10, win:10, guard:true, plan:[{to:0, v:40}]},
    {name:'SHORT HOP',   box:24, win:10, guard:true, plan:[{to:0, v:45}]},
    {name:'FASTER',      box:8,  win:8,  guard:true, plan:[{to:0, v:55}], later:[{to:0, v:64}]},
    {name:'STALL',       box:14, win:8,  guard:true, plan:[{to:-45, v:60}, {wait:.6}, {to:0, v:60}], later:[{to:-45, v:76}, {wait:.6}, {to:0, v:76}]},
    {name:'SURGE',       box:6,  win:6,  guard:true, plan:[{to:-60, v:45}, {to:0, v:62}], later:[{to:-60, v:45}, {to:0, v:72}]},
    /* from belt 6: the real game. The first trick comes here; the JUMP HERE line stays up to belt 10 */
    {name:'EASY ONE',    box:4, plan:[{to:0, v:55}], flap:24, trick:true, again:[
       {box:4, plan:[{to:0, v:55}], edge:24},                                    // 2nd: same long belt, but no trapdoor - it is solid to the end
       {box:4, plan:[{to:0, v:55}], flap:24, dodge:{at:-30, to:14}}]},          // 3rd+: trapdoor AND the box slides nearer
    {name:'TUNNEL',      box:4, plan:[{to:0, v:70}], later:[{to:0, v:80}], tunnel:[-108, -18]},
    {name:'TRUST ME',    box:4, plan:[{to:0, v:60}], dodge:{at:-48, to:20}, trick:true, again:[
       {box:20, plan:[{to:0, v:60}], dodge:{at:-48, to:4}},                      // 2nd: starts near, slides out to the far end
       {box:20, plan:[{to:0, v:60}], dodge:[{at:-48, to:4}, {at:-22, to:11}]}]},  // 3rd: slides out, then back in
    {name:'BRAKE',       box:24,  plan:[{to:-40, v:110}, {to:0, v:50}]},
    {name:'TWO BOXES',   box:22,  plan:[{to:0, v:62}], decoy:{box:4, popAt:-11}, trick:true, again:[
       {box:4, plan:[{to:0, v:62}], decoy:{box:22, popAt:-14}},                  // 2nd: swapped - the near box is the fake one
       {box:22, plan:[{to:-30, v:62}, {to:-60, v:-90}, {to:0, v:62}], decoy:{box:4, popAt:-11}}]}, // 3rd+: first version, plus a backwards run
    {name:'NO TRICKS',   box:4, plan:[{to:-16, v:66}, {to:-52, v:-95}, {to:0, v:66}], trick:true, again:[
       {box:4, plan:[{to:-16, v:66}, {to:-52, v:-95}, {to:-10, v:66}, {to:-46, v:-95}, {to:0, v:66}]},           // 2nd: backwards twice
       {box:4, plan:[{to:-16, v:66}, {to:-52, v:-95}, {to:-10, v:66}, {to:-46, v:-95}, {to:-24, v:66}, {wait:.35}, {to:0, v:66}]}]}, // 3rd: twice, then a pause
    {name:'BLIND STALL', box:10,  plan:[{to:-62, v:86}, {wait:.5}, {to:0, v:86}], tunnel:[-112, -16]},
  ],
  loopFrom: 2,          // after the last belt, repeat from this one (0-based; teaching help is dropped)...
  loopSpeedUp: 1.1,     // ...with every speed multiplied by this, again each time round...
  loopSpeedUps: 2,      // ...but only this many times (laps 2 and 3); from lap 4 the speed stays, the extra vials are the challenge
  loopBoxes: [8, 28, 4, 18, 12],   // ...and the gold box moved through these positions (trick belts keep theirs)
  solveGrade: 4,        // grade index that solves a belt (4 = Golden Batch = in the box)
  help: [               // after this many misses on the same belt, the gold box grows so this grade lands in it
    {after:4, grade:3},  // 4 misses: a Released jump (within 7 mm) lands in the box
    {after:7, grade:2},  // 7 misses: an In Spec jump (within 12 mm) lands in the box
  ],
  reach: 40,            // mm before the edge where a jump still gains distance. Jumping at
                        // `reach` gives the shortest hop; jumping at 0 the longest flight.
  vialW: 24, vialH: 52, // mm, drawn to the same scale as the belt
  grades: [             // lowest first; max = mm away from the perfect jump moment that still earns it.
                        // The last one is "in the box": its max is half the width of the landing window.
    {name:'Rejected',     max:Infinity, color:'#ff6b6b'},
    {name:'Rework',       max:20,  color:'#ffb057'},
    {name:'In Spec',      max:12,  color:'#ffe066'},
    {name:'Released',     max:7,   color:'#ffd98a'},
    {name:'Golden Batch', max:4, color:'#FFC93C'},
  ],
  resultDelay: 0.8,     // seconds between landing and the result screen
  fallDelay: 1.35,       // seconds of slapstick before the result screen after a fall
  replayGuard: 0.45,    // seconds the result screen ignores taps (stops accidental skips)
  demoJump: 30,         // mm from the edge where the start-screen demo vial jumps too early
  trains: {             // later laps carry more than one vial; each tap launches the front one
    fromLap: 3,          // lap 3 (belt 23 on): 2 vials
    threeFromLap: 4,     // lap 4 (belt 33 on): 3 vials
    gaps: [46, 34, 60, 40, 54, 30, 66, 44, 36, 58],   // mm between vials, one per belt of the loop (fixed, so learnable)
    hopsFromLap: 5,      // lap 5 (belt 43 on): every vial has its own box spot; the box hops after each vial lands
    hops: [[4, 18, 8], [20, 4, 12], [10, 24, 4], [4, 12, 22], [16, 4, 26]],
    hopGapSec: 1.7,      // on hop belts the vials are this many seconds of belt apart, so each lands before the next must jump
  },
  flow: {               // a solved belt does not stop the game: "RECORDED" shows and the next belt starts
    solvedPause: 0.55,  // seconds after the last vial lands before the belt counts as solved
    nextPause: 0.5,     // then this long before the next belt starts rolling
  },
  marker: { belts: 10, after: 6 }, // the JUMP HERE line shows on belts 1-10, and later after this many misses on one belt
  tutorial: {           // first visit only: a guided turn before belt 1
    slowFrom: 18,       // mm before the perfect spot where the belt starts to slow down
    key: 'lastsecond_tut',   // remembered on the phone once the guided jump has landed
  },
};
const TOP = CFG.grades.length - 1, WIN = CFG.grades[TOP].max;




const ART = {
  bottles:new Image(), logo:new Image(),
  vee:{w:56,h:150,top:34.2,bot:136.9,inC:27.8,fy:.5,x:0,y:0,mx:58,my:0},
};
ART.bottles.src = 'bottles.webp'; ART.logo.src = '../brim/label.svg';
const artOK = im => im.complete && im.naturalWidth > 0;
const offc = document.createElement('canvas'), ox2 = offc.getContext('2d');
function mix(hex, k){ const n = parseInt(hex.slice(1),16), r = n>>16, gg = n>>8&255, b = n&255, t = k>0?255:0, a = Math.abs(k);
  return 'rgb(' + Math.round(r+(t-r)*a) + ',' + Math.round(gg+(t-gg)*a) + ',' + Math.round(b+(t-b)*a) + ')'; }

const cv = document.getElementById('c'), g = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
const L = {};   // layout, all in px, rebuilt on resize

function resize(){
  DPR = Math.min(window.devicePixelRatio || 1, 3);
  W = cv.clientWidth; H = cv.clientHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  g.setTransform(DPR,0,0,DPR,0,0);
  const GW = Math.min(W, H * 0.62);            // play column (full width on a phone)
  L.GW = GW; L.ox = (W - GW) / 2;
  L.beltY = H * 0.60;                          // top surface of the belt
  L.floorY = H * 0.80;
  L.edgeX0 = GW * 0.36;                        // where the belt normally ends
  L.pm = GW / 390;                             // px per mm
  L.vw = CFG.vialW * L.pm; L.vh = CFG.vialH * L.pm;
  L.rol = Math.max(8, GW * 0.026);             // end roller radius
  L.boxH = L.vh * 0.62; L.boxTop = L.floorY - L.boxH;
  layoutBelt();
}
function layoutBelt(){                         // the parts of the layout that depend on where this belt ends
  const GW = L.GW;
  L.edgeX = L.edgeX0 + ((S.def && S.def.edge) || 0) * L.pm;
  // landing line: a jump at `reach` mm lands at xNear, a jump at the perfect far moment at xFar
  L.xNear = L.edgeX + L.rol + L.vw*.8;
  L.k = (GW*0.985 - L.vw/2 - 3 - L.xNear) / CFG.reach;        // px of flight per mm of waiting
  L.hb = WIN*L.k + L.vw/2 + 3;                                // half the box width
  L.xFar = GW*0.985 - L.hb;
  if (S.def) setWindow();
}
window.addEventListener('resize', resize);

/* ===== STATE ===== */
const S = {
  demo:true,        // start screen: a ghost vial shows one jump, then one fall, on a loop
  mode:'ride',      // ride | fly | teeter | tumble | settle | over | demoWait
  turn:0, stage:0, tries:0, pendingNext:false, tapped:false,
  runTurns:0, runSolved:0, runSolveTurns:0,   // this run: turns played, belts solved, turns used when the last belt was solved
  def:{train:[0]}, tl:[], vEdge:55,   // this belt's pattern, its timeline, and its speed at the edge
  t0:0,             // time this turn's ride started
  d:null, e:null, err:0, fell:false, gi:0, brk:null,   // e = mm away from the perfect moment
  fly:null, body:null, markX:null,
  evT:0, landT:-9, bonkT:-9, overT:0, beltPhase:0,
  dodgeT:-9, dodgeTs:[], flapT:-9, decoyGone:false,   // tricks: when the box (first) started to slide / each slide, trapdoor opened, fake box popped
  win:{lo:0, hi:4}, helpLv:0, inBox:false,   // the landing window this turn (mm before the edge), how much help is on
  v:[], ti:0, hopTs:[], bestIn:0, boxed:0, wi:0,   // the vials on this turn, which one the box is waiting for, box hops, best vials-in-box
  tut:false, tutFrozen:false, tutT:0, tutScale:1,   // first-visit guided turn: on, belt stopped for the tap, when it stopped, belt speed now
  gFrozen:false, gT:0,   // a teaching belt (1-5) stopped at the line, waiting for the tap, and since when
  best:null, shake:0, fx:[], texts:[], now:0,
};
const TAU = Math.PI * 2;
const clock = () => performance.now() / 1000;

/* belt patterns to a timeline of segments, so position is exact at any instant */
function beltDef(n){                          // n is 0-based; past the list it loops, faster
  const B = CFG.belts;
  if (n < B.length) return {...B[n], train:[0]};
  const k = n - B.length, span = B.length - CFG.loopFrom;
  const li = Math.floor(k/span), base = B[CFG.loopFrom + k % span], m = Math.pow(CFG.loopSpeedUp, Math.min(li + 1, CFG.loopSpeedUps));
  const scale = plan => plan.map(st => st.v ? {...st, v: st.v*m} : st);
  let d;
  if (base.again){                                                   // trick belt: a new trick each time round
    const v = base.again[li % base.again.length];
    d = {name:base.name, trick:true, ...v, plan:scale(v.plan)};
  } else d = {...base, box: base.trick ? base.box : CFG.loopBoxes[k % CFG.loopBoxes.length], plan:scale(base.later || base.plan)};
  d.guard = false; d.win = 0;
  const T = CFG.trains, lap = li + 2, j = k % span;
  d.train = [0];
  if (lap >= T.fromLap){
    const nv = lap >= T.threeFromLap ? 3 : 2;
    if (lap >= T.hopsFromLap && !d.dodge && !d.decoy){               // every vial gets its own box spot
      const vEnd = d.plan.filter(st => st.v).slice(-1)[0].v, gap = Math.round(vEnd*T.hopGapSec);
      d.hops = T.hops[(j + li) % T.hops.length].slice(0, nv); d.box = d.hops[0];
      d.train = [...Array(nv).keys()].map(i => i*gap);
    } else {
      const g1 = T.gaps[j], g2 = T.gaps[(j + 4) % T.gaps.length];
      d.train = [0, g1, g1 + g2].slice(0, nv);
    }
  }
  return d;
}
function loadBelt(n){
  S.def = beltDef(n); S.tl = []; if (L.GW){ layoutBelt(); setWindow(); }
  let t = 0, p = -CFG.travel;
  for (const st of S.def.plan){
    if (st.wait){ S.tl.push({t0:t, t1:t+st.wait, p0:p, p1:p, v:0}); t += st.wait; }
    else { const dt = (st.to - p)/st.v; S.tl.push({t0:t, t1:t+dt, p0:p, p1:st.to, v:st.v}); t += dt; p = st.to; S.vEdge = st.v; }
  }
}
function pos(t){                              // mm; 0 = vial centre on the edge
  if (S.tutFrozen || S.gFrozen) return -S.def.box;   // guided turn / teaching belt: held at the perfect spot
  const r = t - S.t0, T = S.tl;
  for (const sg of T) if (r < sg.t1) return sg.p0 + sg.v*(r - sg.t0);
  const e = T[T.length-1]; return e.p1 + S.vEdge*(r - e.t1);
}
function vel(t){ const r = t - S.t0; for (const sg of S.tl) if (r < sg.t1) return sg.v; return S.vEdge; }
function timeAt(p){                           // last time the belt passes p (lead vial); past the end it runs on at edge speed
  const e = S.tl[S.tl.length-1]; if (p > e.p1) return e.t1 + (p - e.p1)/S.vEdge;
  let t = 0; for (const sg of S.tl) if (sg.v > 0 && p >= sg.p0 && p <= sg.p1) t = sg.t0 + (p - sg.p0)/sg.v; return t; }
const lerp = (a,b,k) => a + (b-a)*k;
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const landX = d => L.xFar - (clamp(d, 0, CFG.reach) - WIN) * L.k;   // where a jump at d mm lands
const slides = () => S.def.dodge ? [].concat(S.def.dodge) : [];
function tgt(i){                               // mm position that scores for vial i (where the box ends up for it)
  if (S.def.hops) return S.def.hops[Math.min(i, S.def.hops.length - 1)];
  const D = slides(); return D.length ? D[D.length-1].to : S.def.box;
}
const boxAt = () => tgt(S.ti || 0);            // the spot for the vial being aimed now
function boxCx(){                                                    // centre of the gold box (normal size) right now, in px
  let x = landX(S.def.box);
  const ease = t0 => { const u = clamp((S.now - t0)/.22, 0, 1); return u*u*(3 - 2*u); };
  slides().forEach((st, i) => { const t0 = S.dodgeTs[i]; if (t0 != null) x = lerp(x, landX(st.to), ease(t0)); });
  if (S.def.hops) (S.hopTs || []).forEach((t0, i) => { if (t0 != null) x = lerp(x, landX(S.def.hops[i]), ease(t0)); });
  return x;
}
function helpLevel(){                          // how far the box has grown after misses on this belt
  const misses = S.demo ? 0 : S.tries - 1; let gi = TOP, lv = 0;
  CFG.help.forEach((h, i) => { if (misses >= h.after){ gi = h.grade; lv = i + 1; } });
  return {gi, lv};
}
function winFor(i){                            // the landing window for vial i, in mm before the edge
  const w = Math.max(CFG.grades[helpLevel().gi].max, S.def.win || 0), b = tgt(i);
  let lo = Math.max(0, b - w), hi = Math.min(CFG.reach, b + w);
  if (S.def.decoy && L.k){                     // never let the real box grow into the fake one
    const dk = S.def.decoy.box, gap = WIN + (L.vw + 18)/L.k;   // keeps a 12 px gap between the boxes
    if (dk < b) lo = Math.max(lo, Math.min(b - WIN, dk + gap)); else hi = Math.min(hi, Math.max(b + WIN, dk - gap));
  }
  return {lo, hi};
}
function setWindow(){                          // the landing window, widened after repeated misses
  const lv = helpLevel().lv; S.win = winFor(S.ti || 0);
  const up = lv > S.helpLv; S.helpLv = lv; return up;
}
function boxExt(){                             // the real box's left and right edges right now, in px
  const pad = L.vw/2 + 3, sh = boxCx() - landX(boxAt());
  return [landX(S.win.hi) - pad + sh, landX(S.win.lo) + pad + sh];
}
function tutDone(){ try{ return localStorage.getItem(CFG.tutorial.key) === '1'; }catch(e){ return false; } }
function tutFinish(){ try{ localStorage.setItem(CFG.tutorial.key, '1'); }catch(e){} }
const fmt = mm => mm < 10 ? (Math.round(mm*10)/10).toFixed(1) : String(Math.round(mm));


/* ===== RECORDS: the player's own, and the game's among all players =====
   One number per player: belts solved in one run x 1000, plus a bonus for using fewer turns.
   So more belts always wins, and between two players on the same belt the one with fewer turns wins. */
const KIT = window.MINI || null;
let SHEET = (KIT && KIT.cached(GAME_ID)) || null;        // last answer from the record sheet
const runScore = () => S.runSolved ? S.runSolved*1000 + (999 - Math.min(999, S.runSolveTurns)) : 0;
const fmtRun = s => { const b = Math.floor(s/1000); return b ? b + (b === 1 ? ' belt' : ' belts') + ' in ' + (999 - s%1000) + (s%1000 === 998 ? ' turn' : ' turns') : 'no belt solved yet'; };
function localBest(){ try{ const v = localStorage.getItem('lastsecond_run'); return v === null || v === '' ? null : +v; }catch(e){ return null; } }
function showRecords(fresh){
  const mine = SHEET && SHEET.best != null ? SHEET.best : null, lb = localBest();
  const best = mine == null ? lb : lb == null ? mine : Math.max(mine, lb);
  const r = SHEET && SHEET.record;
  document.getElementById('mine').textContent = best == null ? '' :
    'Your record: ' + fmtRun(best) + (SHEET && SHEET.rank ? ' · #' + SHEET.rank + ' of ' + SHEET.players : '');
  document.getElementById('rec').textContent = !r ? '' : fresh && fresh.isRecord && r.score > 0 ? 'NEW GAME RECORD!' :
    r.you ? 'You hold the game record' : 'Game record: ' + fmtRun(r.score) + ' · ' + r.name;
  document.getElementById('rec0').textContent = r && r.score > 0 ? 'Record ' + fmtRun(r.score) + ' · ' + r.name : '';
}
function sendScore(){
  const sc = runScore(), lb = localBest();
  if (lb === null || sc > lb){ try{ localStorage.setItem('lastsecond_run', String(sc)); }catch(e){} }
  showRecords(null);
  if (!KIT) return;
  KIT.submit(GAME_ID, sc).then(v => { SHEET = v; showRecords(v); }).catch(() => {});   // offline: the phone still keeps your own record
}

/* ===== SOUND (synthesised, no files) ===== */
let AC = null, hum = null;
function audio(){ try{ if (navigator.audioSession && navigator.audioSession.type !== 'ambient') navigator.audioSession.type = 'ambient'; }catch(e){}   // solo game: follow the phone's silent switch
  try{ AC = AC || new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==='suspended') AC.resume(); }catch(e){ AC=null; } }
function tone(freq, dur, type='sine', vol=.25, slide=0){
  if(!AC || S.demo) return;
  try{
    const o=AC.createOscillator(), v=AC.createGain(), t=AC.currentTime;
    o.type=type; o.frequency.setValueAtTime(freq,t);
    if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),t+dur);
    v.gain.setValueAtTime(vol,t); v.gain.exponentialRampToValueAtTime(.001,t+dur);
    o.connect(v).connect(AC.destination); o.start(t); o.stop(t+dur);
  }catch(e){}
}
function noise(dur, vol=.3){
  if(!AC || S.demo) return;
  try{
    const n=Math.floor(AC.sampleRate*dur), b=AC.createBuffer(1,n,AC.sampleRate), d=b.getChannelData(0);
    for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*(1-i/n);
    const s=AC.createBufferSource(), v=AC.createGain(); s.buffer=b; v.gain.value=vol;
    s.connect(v).connect(AC.destination); s.start();
  }catch(e){}
}
function humSet(c){                 // wind-up tone that climbs as the vial nears the edge; c<0 = off
  if(!AC) return;
  try{
    if(!hum){ const o=AC.createOscillator(), v=AC.createGain(); o.type='triangle'; v.gain.value=0;
      o.connect(v).connect(AC.destination); o.start(); hum={o,v}; }
    const t=AC.currentTime;
    hum.o.frequency.setTargetAtTime(c<0 ? 120 : 120 + c*420, t, .03);
    hum.v.gain.setTargetAtTime(c<0 ? 0 : .025 + .05*c, t, .03);
  }catch(e){}
}
const buzz = ms => { if (S.demo) return; try{ navigator.vibrate && navigator.vibrate(ms); }catch(e){} };
const SFX = {
  jump(){ tone(260,.22,'sine',.3,420); buzz(10); },
  boxed(i){ tone(120+i*25,.14,'sine',.5,-60); noise(.06,.3); tone(392+i*110,.14,'triangle',.16); buzz(15); },
  golden(){ [523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.18,'triangle',.22),i*75)); buzz([20,30,40]); },
  uhoh(){ tone(700,.3,'triangle',.18,160); },
  whistle(){ tone(950,.45,'sine',.22,-760); },
  boing(n){ tone(Math.max(90,210-n*45),.16,'sine',.4,90); buzz(20); },
  bonk(){ tone(180,.1,'square',.14,-80); noise(.05,.25); buzz(25); },
  whoosh(){ tone(520,.2,'sine',.2,-330); },
  pop(){ tone(300,.08,'square',.2,320); noise(.06,.25); buzz(15); },
  smash(){ noise(.28,.55); [2100,2900,3700].forEach((f,i)=>setTimeout(()=>tone(f,.07,'triangle',.12),i*45)); buzz([30,20,50]); },
};

/* ===== SOUND PASS (19 Nov 2026) =====
   Players said the sound got annoying after a while. So: no wind-up hum (the gold line does the timing now),
   everything about half as loud, round tones only (no buzzy square or sawtooth), a small random pitch shift so
   no sound repeats exactly, a short low break instead of a crash with high glass, short vibrations only on a
   landing or a break, and a mute button (bottom right), remembered on the phone for every LAMP Play game. */
const SND = { vol: .5, muted: false };
try { SND.muted = localStorage.getItem('lp_sound') === '0'; } catch (e) {}
humSet = function(){};
tone = function(freq, dur, type, vol, slide){
  type = type || 'sine'; vol = vol == null ? .25 : vol; slide = slide || 0;
  if (!AC || S.demo || SND.muted) return;
  try {
    const o = AC.createOscillator(), v = AC.createGain(), t = AC.currentTime, j = 1 + (Math.random() - .5)*.06, f = Math.min(1400, freq*j);
    o.type = (type === 'square' || type === 'sawtooth') ? 'triangle' : type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide*j), t + dur);
    v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(Math.max(.0002, vol*SND.vol), t + .01); v.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(v).connect(AC.destination); o.start(t); o.stop(t + dur + .02);
  } catch (e) {}
};
noise = function(dur, vol){
  vol = vol == null ? .3 : vol;
  if (!AC || S.demo || SND.muted) return;
  try {
    const n = Math.floor(AC.sampleRate*dur), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random()*2 - 1)*Math.pow(1 - i/n, 2);
    const s = AC.createBufferSource(), lp = AC.createBiquadFilter(), v = AC.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 1600; s.buffer = b; v.gain.value = vol*SND.vol*.7;
    s.connect(lp).connect(v).connect(AC.destination); s.start();
  } catch (e) {}
};
const softBuzz = ms => { if (S.demo || SND.muted) return; try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };
Object.assign(SFX, {
  jump(){ tone(300, .1, 'sine', .14, 140); },
  land(){ tone(150, .14, 'sine', .38, -50); noise(.05, .18); tone(660, .14, 'sine', .1); softBuzz(12); },   // every landing: a soft thud and one chime
  fanfare(){ [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, .16, 'sine', .14), i*80)); softBuzz([15, 25, 15]); },   // only for something special
  uhoh(){ tone(520, .18, 'sine', .1, 80); },
  whistle(){ tone(760, .32, 'sine', .08, -420); },
  boing(){ tone(220, .12, 'sine', .16, 70); },
  bonk(){ tone(170, .08, 'sine', .18, -60); },
  whoosh(){ tone(440, .16, 'sine', .07, -220); },
  pop(){ tone(330, .07, 'sine', .12, 240); noise(.04, .12); },
  smash(){ tone(190, .16, 'sine', .26, -90); noise(.14, .3); setTimeout(() => tone(1250, .05, 'sine', .05), 40); softBuzz(25); },
  tick(){ tone(95, .07, 'sine', .22, -20); },
  horn(){ tone(196, .45, 'triangle', .14); tone(147, .45, 'triangle', .14); },
});
(function(){ try {                                   // the mute button
  const b = document.createElement('button');
  const paint = () => { b.textContent = String.fromCodePoint(SND.muted ? 0x1F507 : 0x1F50A); b.setAttribute('aria-label', SND.muted ? 'Sound off' : 'Sound on'); };
  b.id = 'sndBtn';
  b.style.cssText = 'position:fixed;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:6;width:40px;height:40px;border-radius:50%;border:1.5px solid rgba(255,255,255,.35);background:rgba(11,7,24,.55);color:#fff;font-size:18px;line-height:1;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent';
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); SND.muted = !SND.muted;
    try { localStorage.setItem('lp_sound', SND.muted ? '0' : '1'); } catch (er) {} paint(); if (!SND.muted){ audio(); tone(660, .1, 'sine', .12); } });
  paint(); document.body.appendChild(b);
} catch (e) {} })();
SFX.boxed = () => SFX.land(); SFX.golden = () => SFX.fanfare();

/* ===== TURN FLOW =====
   A turn is one ride of the belt. It carries one vial, or a train of vials on later belts (S.v).
   Each tap launches the front vial, the one nearest the edge. The turn ends when every vial has
   landed or broken; the belt is solved only if every vial is in the box. */
function newVial(off){ return {off, st:'ride', d:null, e:null, err:0, gi:0, fell:false, inBox:false,
  fly:null, body:null, brk:null, evT:0, landT:-9, boxOff:0}; }
const vpos = (v, t) => pos(t) - v.off;          // a vial's place on the belt, mm (0 = the edge)
const front = () => S.v.find(v => v.st === 'ride');
function startTurn(now){
  if (S.pendingNext){                            // solved: on to the next belt
    const before = S.def.train.length, hopsBefore = !!S.def.hops;
    S.pendingNext = false; S.stage++; S.tries = 0; S.best = null; S.bestIn = 0; S.helpLv = 0; loadBelt(S.stage);
    say('BELT ' + (S.stage+1) + ' · ' + S.def.name, L.ox + L.GW/2, H*.32, '#FFC93C', 1.9, 24);
    if (S.def.train.length > before) say(S.def.train.length + ' VIALS · ONE TAP EACH', L.ox + L.GW/2, H*.32 + 34, '#ffffff', 2.6, 17);
    else if (S.def.hops && !hopsBefore) say('THE BOX MOVES AFTER EACH VIAL', L.ox + L.GW/2, H*.32 + 34, '#ffffff', 2.6, 16);
  }
  S.turn++; S.tries++; if (!S.demo && !S.tut) S.runTurns++; S.t0 = now; S.mode = 'ride'; S.tutFrozen = false; S.tutScale = 1; S.gFrozen = false;
  S.v = S.def.train.map(newVial); S.ti = 0; S.hopTs = [];
  S.d = null; S.e = null; S.err = 0; S.gi = 0; S.fell = false; S.fly = null; S.body = null; S.brk = null; S.markX = null; S.landT = -9;
  S.dodgeT = -9; S.dodgeTs = []; S.flapT = -9; S.decoyGone = false; S.inBox = false;
  if (markOn() && S.stage >= CFG.marker.belts && S.tries - 1 === CFG.marker.after) say('FOLLOW THE JUMP MARK', L.ox + L.GW/2, H*.44, '#FFC93C', 1.8, 18);
  if (setWindow()){ say('BIGGER BOX', clamp(landX(boxAt()) + L.ox, 80, W - 80), L.boxTop - L.vh*.6, '#FFC93C', 1.6, 20); SFX.whoosh(); }
}

function gradeFor(e, fell){                      // e = mm away from the perfect jump moment
  if (fell) return 0;
  let gi = 0; CFG.grades.forEach((x,i) => { if (e <= x.max) gi = i; }); return gi;
}

function jump(v, d, now){
  slides().forEach((st, i) => { if (S.dodgeTs[i] == null) S.dodgeTs[i] = now - 1; });   // the box has finished moving by now
  if (S.dodgeTs.length && S.dodgeT < 0) S.dodgeT = S.dodgeTs[0];
  const i = S.v.indexOf(v), w = i === S.ti ? S.win : winFor(i);
  v.d = d; v.err = d - tgt(i); v.e = Math.round(Math.abs(v.err)*100)/100;     // err > 0: too early
  v.gi = gradeFor(v.e, false);
  const x0 = L.edgeX - d * L.pm, x1 = landX(d), inBox = v.inBox = d >= w.lo && d <= w.hi;
  const pad = L.vw/2 + 3, bx0 = landX(w.hi) - pad, bx1 = landX(w.lo) + pad;
  const rim = !inBox && x1 > bx0 - L.vw/2 + 1 && x1 < bx1 + L.vw/2 - 1;       // clips the box wall
  const k = clamp((x1 - L.xNear) / (L.xFar - L.xNear), 0, 1);                  // later jump = longer flight
  v.fly = {x0, y0:L.beltY, x1, y1: inBox ? L.floorY - 4 : rim ? L.boxTop + L.vh*.35 : L.floorY,
           h:L.GW*(.09 + .15*k), T:.42 + .4*k, t0:now, spin:TAU*(inBox ? (k > .5 ? 2 : 1) : .6 + k), inBox, rim};
  if (inBox) v.fly.x1 = clamp(x1, bx0 + pad, bx1 - pad);                        // a helped landing still drops inside the walls
  v.st = 'fly';
  S.d = d; S.err = v.err; S.e = v.e; S.gi = v.gi; S.inBox = inBox; S.fly = v.fly; S.markX = x0;   // the latest jump, for the jump mark and tests
  SFX.jump();
}

function landInBox(v, now){
  const gr = CFG.grades[v.gi], e2 = boxExt(), bx = (e2[0] + e2[1])/2 + L.ox;
  v.st = 'box'; v.landT = S.landT = now; v.boxOff = v.fly.x1 - boxCx();
  S.shake = 9; SFX.land();
  burst(bx, L.boxTop, '#FFC93C', 30); burst(bx, L.boxTop, '#FF8A4D', 14);
  say(S.demo || (S.def.guard && v.gi < TOP) ? 'IN THE BOX!' : gr.name.toUpperCase(), clamp(bx, 90, W - 90), L.boxTop - L.vh*.7, gr.color, 1, 20);
  if (S.tut){ tutFinish(); say('NOW YOU TRY', W/2, H*.3, '#ffffff', 1.6, 28); }
  resolved(now);
}
function breakAt(v, x, y, now){                  // the vial is gone; drawShatter() takes over
  v.brk = {x, y, t:now}; v.body = null; v.st = 'broke'; S.brk = v.brk; S.body = null; S.shake = 11; SFX.smash();
  resolved(now);
}
function resolved(now){                          // a vial is done: on box-hop belts, the box moves to the next vial's spot
  while (S.ti < S.v.length - 1 && (S.v[S.ti].st === 'box' || S.v[S.ti].st === 'broke')){
    S.ti++;
    if (S.def.hops){ const from = boxCx(); S.hopTs[S.ti] = now; S.win = winFor(S.ti); SFX.whoosh();
      say('NEW SPOT', clamp(from + L.ox, 60, W - 60), L.boxTop - L.vh*1.6, '#FFC93C', .9, 18); }
    else S.win = winFor(S.ti);
  }
}

function beginFall(v, now){
  v.st = 'teeter'; v.evT = now; v.fell = true; v.gi = 0; S.fell = true; S.gi = 0;
  SFX.uhoh();
  if (S.def.flap && S.flapT < 0) S.flapT = now;  // the trapdoor gives way
  say('!', L.edgeX + L.ox + L.vw*.2, L.beltY - L.vh - 14, '#FFC93C', .5, 30);
}

function tap(now = clock()){
  audio();
  if (S.demo){                                   // leave the start-screen demo, begin turn 1
    S.demo = false; document.getElementById('ready').classList.add('hidden');
    S.texts = []; S.fx = []; S.turn = 0; S.tries = 0; S.runTurns = 0; S.shake = 0; S.helpLv = 0;
    S.tut = !tutDone(); S.startBest = localBest(); startTurn(now); return;
  }
  if (S.mode !== 'ride') return;                 // taps only count while a vial is on the belt
  if (S.tut){                                    // guided turn: only the tap at the stop counts
    if (!S.tutFrozen) return;
    S.tutFrozen = false; S.tapped = true; jump(S.v[0], S.def.box, now); return;
  }
  const v = front(); if (!v) return;             // one tap = one vial, the front one
  S.tapped = true;
  if (guardOn()){                                // teaching belt: no way to lose
    if (S.gFrozen){ S.gFrozen = false; jump(v, S.def.box, now); return; }
    if (now - (v.hopT || -9) < .45) return;       // still hopping from an early tap
    if (vpos(v, now) < -(S.win.hi + 1)){          // too early: a little hop on the belt, no break
      v.hopT = now; SFX.boing(0); say('TOO EARLY · WAIT FOR THE GOLD LINE', W/2, H*.44, '#ffffff', 1.3, 17); return; }
  }
  const p = vpos(v, now);
  if (p >= 0) beginFall(v, now); else jump(v, Math.round(-p*100)/100, now);   // scored to 0.01 mm
}
function replay(now = clock()){
  if (S.mode !== 'over') return;
  audio(); document.getElementById('over').classList.add('hidden'); startTurn(now);
}

cv.addEventListener('pointerdown', e => { e.preventDefault(); tap(); });
document.getElementById('over').addEventListener('pointerdown', e => { e.preventDefault(); replay(); });
window.addEventListener('keydown', e => {
  if (e.target && e.target.tagName === 'INPUT') return;      // typing a name
  if (e.code === 'Space' || e.code === 'Enter'){ e.preventDefault(); S.mode === 'over' ? replay() : tap(); }
});
document.addEventListener('visibilitychange', () => {       // came back mid-ride: restart the ride
  if (!document.hidden && S.mode === 'ride' && S.v.every(v => v.st === 'ride')){ S.t0 = clock(); S.tutFrozen = false; S.gFrozen = false; }
});

/* ===== RESULT ===== */
function finishTurn(){                           // sum up the vials: the worst one speaks for the turn
  const n = S.v.length, boxed = S.v.filter(v => v.st === 'box').length;
  const rank = v => v.st === 'box' ? 100 + v.gi : v.gi;
  const w = S.v.reduce((a, v) => rank(v) < rank(a) ? v : a, S.v[0]);
  S.wi = S.v.indexOf(w); S.boxed = boxed; S.inBox = boxed === n;
  S.gi = w.gi; S.e = w.e; S.err = w.err; S.d = w.d; S.fell = w.fell;
}
function solvedOn(now){                          // belt solved: record it and keep playing (no result screen)
  const belt = S.stage + 1, before = S.startBest;
  S.pendingNext = true; S.runSolved = belt; S.runSolveTurns = S.runTurns; window.LP_SOLVED && LP_SOLVED(belt);
  if (belt % 5 === 0 || (before > 0 && belt === Math.floor(before/1000) + 1)) SFX.fanfare();   // every 5th belt, or the belt that takes you past your record
  sendScore();
  say('✔ BELT ' + belt, W/2, H*.44, '#ffd98a', 1.4, 18);
  S.mode = 'next'; S.evT = now;
}
const markOn = () => !S.demo && !S.tut && (S.stage < CFG.marker.belts || S.tries - 1 >= CFG.marker.after);   // learning or struggling: show where to jump
const guardOn = () => !S.demo && !S.tut && !!S.def.guard;        // a teaching belt (1-5): cannot be lost
function showResult(now){
  if (S.demo){ S.mode = 'demoWait'; S.evT = now; return; }
  if (window.LP_MISS && !S.inBox){ S.mode = 'over'; S.overT = now; LP_MISS(S, belt => 0); return; }
  S.mode = 'over'; S.overT = now;
  const G = CFG.grades, n = S.v.length, gi = S.gi, gr = G[gi], solved = S.inBox, belt = S.stage + 1;
  const vn = n > 1 ? 'Vial ' + (S.wi + 1) + ': ' : '';
  let isBest = false;
  if (n === 1){ if (!S.fell && (S.best === null || S.e < S.best)){ S.best = S.e; isBest = true; } }
  else if (S.boxed > S.bestIn){ S.bestIn = S.boxed; isBest = true; }
  if (solved){ S.pendingNext = true; S.runSolved = belt; S.runSolveTurns = S.runTurns; }
  sendScore();
  const early = S.err > 0;
  document.getElementById('again').textContent = solved ? 'NEXT BELT' : 'GO AGAIN';
  document.getElementById('why').textContent = solved ? 'Belt ' + belt + ' solved' + (gi < TOP ? ' · bigger box' : '')
    : n > 1 ? S.boxed + ' of ' + n + ' in the box · belt ' + belt
    : (S.fell ? 'Off the end' : early ? 'Too short' : 'Too far') + ' · belt ' + belt;
  const ge = document.getElementById('grade'); ge.textContent = gr.name; ge.style.color = gr.color;
  const marks = n > 1 ? S.v.map(v => v.st === 'box' ? '✔' : '✖').join(' ') + ' · ' : '';
  document.getElementById('stats').innerHTML = marks + (
      solved && n > 1 ? `every vial in the box`
    : S.fell ? `${vn}<b>0</b> · fell off the end and broke`
    : S.inBox ? `In the box · <b>${fmt(S.e)} mm</b> from a perfect jump`
    : `${vn}jumped <b>${fmt(S.e)} mm</b> too ${early ? 'early' : 'late'} · the vial broke`);
  document.getElementById('ladder').innerHTML = G.map((x,i) =>
    `<div class="rung${i===gi?' on':''}" style="background:${x.color}${i===gi?'':'55'}">
       <span>${x.name}</span><span>${i===0 ? 'over '+G[1].max+' mm off, or a fall' : i===TOP ? 'in the gold box' : 'within '+x.max+' mm'}</span></div>`).reverse().join('');
  const next = G[gi+1];
  let toNext;
  if (solved) toNext = 'Solved in ' + S.tries + (S.tries === 1 ? ' try' : ' tries') + '. Belt ' + (belt+1) + ' is next: ' + beltDef(S.stage+1).name + '.';
  else if (S.fell) toNext = vn + 'jump before the vial reaches the edge.';
  else toNext = vn + 'jump ' + fmt(Math.max(.1, S.e - next.max)) + ' mm ' + (early ? 'later' : 'earlier') + ' for ' + next.name;
  if (!solved){ const h = CFG.help.find(h => h.after > S.tries - 1);
    if (h && h.after === S.tries) toNext += '. The box gets bigger on your next try.';
    if (S.tries === CFG.marker.after && S.stage >= CFG.marker.belts) toNext += '. A jump mark shows on the belt from your next try.'; }
  const bestTxt = solved ? '' : 'Try ' + S.tries + ' · ' + (n > 1 ? (isBest ? 'best on this belt · ' : S.bestIn ? 'best ' + S.bestIn + ' of ' + n + ' · ' : '')
    : (isBest ? 'closest on this belt · ' : S.best === null ? '' : 'closest ' + fmt(S.best) + ' mm · '));
  document.getElementById('best').textContent = bestTxt + toNext.charAt(0).toUpperCase() + toNext.slice(1);
  document.getElementById('over').classList.remove('hidden');
}

/* ===== SLAPSTICK PHYSICS (the tumble off the end of the belt) ===== */
function bodyRadius(b){ return L.vw/2 + (L.vh/2 - L.vw/2) * Math.abs(Math.cos(b.rot)); }
function stepBody(v, dt){
  const b = v.body;
  b.vy += 2300*dt; b.cx += b.vx*dt; b.cy += b.vy*dt; b.rot += b.vr*dt;
  const r = bodyRadius(b), bx0 = boxExt()[0];
  if (b.cy + r*.6 > L.boxTop && b.cx + L.vw/2 > bx0){            // bonk off the box on the way down
    b.cx = bx0 - L.vw/2; if (b.vx > 0){ b.vx = -b.vx*.55 - 25; b.vr = -b.vr*.7; SFX.bonk(); S.shake = 8; S.bonkT = S.now; }
  }
  if (b.cy > L.beltY + L.rol*2 && b.cx - L.vw/2 < L.edgeX + L.rol*.3){   // and off the conveyor leg
    b.cx = L.edgeX + L.rol*.3 + L.vw/2; if (b.vx < 0){ b.vx = -b.vx*.55 + 25; SFX.bonk(); }
  }
  if (b.cy + r > L.floorY) breakAt(v, b.cx, L.floorY, S.now);
}

/* ===== UPDATE ===== */
const ACTIVE = {ride:1, fly:1, teeter:1, tumble:1};
function update(now, dt){
  if (S.tut && S.mode === 'ride' && S.v[0].st === 'ride'){   // guided turn: slow down, then stop at the perfect spot
    const target = -S.def.box, p = pos(now);
    if (S.tutFrozen){ S.t0 += dt; S.tutScale = 0; }
    else if (p >= target){ S.tutFrozen = true; S.tutT = now; S.t0 = now - timeAt(target); S.tutScale = 0; SFX.uhoh(); }
    else if (p > target - CFG.tutorial.slowFrom){
      S.tutScale = clamp((target - p)/CFG.tutorial.slowFrom, .12, 1); S.t0 += dt*(1 - S.tutScale);
    }
  }
  if (S.tut && S.v[0] && S.v[0].st !== 'ride') S.tutScale = 1;   // after the guided tap the belt runs again
  if (guardOn() && S.mode === 'ride' && S.v[0] && S.v[0].st === 'ride'){   // teaching belt: waited too long? stop at the line
    if (S.gFrozen) S.t0 += dt;
    else if (pos(now) >= -S.def.box){ S.gFrozen = true; S.gT = now; S.t0 = now - timeAt(-S.def.box); SFX.uhoh(); }
  }
  S.beltPhase += vel(now) * L.pm * dt * (S.tut ? S.tutScale : S.gFrozen ? 0 : 1);
  if (ACTIVE[S.mode]){
    const p = pos(now), D = S.def;
    slides().forEach((st, i) => {                                            // trick: the box slides away (once or more)
      if (S.dodgeTs[i] == null && (i === 0 || S.dodgeTs[i-1] != null) && p >= st.at){
        const from = boxCx(); S.dodgeTs[i] = now; if (S.dodgeT < 0) S.dodgeT = now; SFX.whoosh();
        say('NOPE', clamp(from + L.ox, 50, W - 50), L.boxTop - L.vh*.5, '#FFC93C', .9, 20);
      }
    });
    if (D.decoy && !S.decoyGone && p >= D.decoy.popAt){                      // trick: the fake box pops
      S.decoyGone = true; SFX.pop(); const fx = landX(D.decoy.box) + L.ox;
      burst(fx, L.boxTop + L.boxH*.4, '#FFC93C', 18); say('FAKE', clamp(fx, 50, W - 50), L.boxTop - L.vh*.5, '#FFC93C', .9, 20);
    }
    if (S.demo && S.v[0].st === 'ride'){         // demo cycle: in the box, too short, off the end
      const dm = S.turn % 3, p0 = vpos(S.v[0], now);
      if (dm === 1 && p0 >= -S.def.box) jump(S.v[0], S.def.box, now);
      else if (dm === 2 && p0 >= -CFG.demoJump) jump(S.v[0], CFG.demoJump, now);
    }
    for (const v of S.v){
      if (v.st === 'ride'){ if (vpos(v, now) >= 0) beginFall(v, now); }
      else if (v.st === 'fly'){
        const f = v.fly;
        if (now - f.t0 >= f.T){
          if (f.inBox) landInBox(v, now);
          else { breakAt(v, f.x1, f.rim ? L.boxTop : L.floorY, now);
            say(v.err > 0 ? 'TOO SHORT' : 'TOO FAR', clamp(f.x1 + L.ox, 70, W - 70), L.floorY - L.vh - 14, '#ff6b6b', 1, 20); }
        }
      } else if (v.st === 'teeter'){
        if (now - v.evT >= .32){
          const a = .95, x = L.edgeX + S.vEdge*L.pm*.16;
          v.body = S.body = {cx:x + Math.sin(a)*L.vh/2, cy:L.beltY - Math.cos(a)*L.vh/2,
                    vx:S.vEdge*L.pm*.6 + 40, vy:-40, rot:a, vr:8, n:0, rest:false};
          v.st = 'tumble'; SFX.whistle();
          say(S.def.flap ? 'TRAPDOOR' : 'TOO LATE', L.edgeX + L.ox + L.vw*1.6, L.beltY - L.vh*.6, '#ff5a5f', 1.1, 22);
        }
      } else if (v.st === 'tumble') stepBody(v, dt);
    }
    const riding = S.v.some(v => v.st === 'ride'), act = S.v.find(v => v.st !== 'ride' && ACTIVE[v.st]);
    if (riding) S.mode = 'ride';
    else if (act) S.mode = act.st;
    else { S.mode = 'settle'; S.evT = now; finishTurn(); }
  } else if (S.mode === 'settle' && S.tut){      // guided turn over: straight into belt 1, no result screen
    if (now - S.evT >= 1.5){ S.tut = false; S.tries = 0; S.texts = []; startTurn(now); }
  } else if (S.mode === 'settle'){
    if (S.inBox && !S.demo){ if (now - S.evT >= CFG.flow.solvedPause) solvedOn(now); }   // solved: no result screen
    else { const wait = CFG.resultDelay + (S.inBox && S.gi === TOP ? .35 : S.fell ? .5 : .15);
      if (now - S.evT >= wait) showResult(now); }
  } else if (S.mode === 'next'){                 // solved: a short beat, then the next belt rolls
    if (now - S.evT >= CFG.flow.nextPause) startTurn(now);
  } else if (S.mode === 'demoWait'){
    if (now - S.evT >= .5) startTurn(now);
  }
  const fv = front();
  humSet(fv && S.mode === 'ride' && !S.demo ? clamp(1 + vpos(fv, now)/CFG.travel, 0, 1) : -1);
}

/* where a vial is right now, as a pose for drawVial() */
function vialPose(v, now){
  const base = {w:L.vw, h:L.vh, rot:0, pivot:'base', mood:'ride', charge:0};
  if (v.st === 'ride'){ const p = vpos(v, now);
    const hu = (now - (v.hopT || -9))/.42, hy = hu >= 0 && hu < 1 ? Math.sin(Math.PI*hu)*L.vh*.55 : 0;   // early-tap hop
    return {...base, x:L.edgeX + p*L.pm, y:L.beltY - hy, rot: hy ? Math.sin(TAU*hu)*.25 : 0, charge: v === front() ? clamp(1 + p/CFG.travel, 0, 1) : 0}; }
  if (v.st === 'fly'){
    const f = v.fly, u = clamp((now - f.t0)/f.T, 0, 1);
    return {...base, x:lerp(f.x0,f.x1,u), y:lerp(f.y0,f.y1,u) - 4*f.h*u*(1-u), rot:f.spin*u, pivot:'mid', mood:'jump'};
  }
  if (v.st === 'teeter'){
    const u = clamp((now - v.evT)/.32, 0, 1);
    return {...base, x:L.edgeX + S.vEdge*L.pm*(now - v.evT)*.5, y:L.beltY, rot:.95*u*u, mood:'teeter'};
  }
  if (v.st === 'tumble') return {...base, x:v.body.cx, y:v.body.cy + L.vh/2, rot:v.body.rot, pivot:'mid', mood:'tumble'};
  if (v.st === 'box'){                           // in the box; it rides along if the box moves
    const t = now - v.landT, hop = Math.abs(Math.sin(t*13)) * L.vh*.3 * Math.exp(-t*5);
    return {...base, x:boxCx() + v.boxOff, y:L.floorY - 4 - hop, mood:'boxed'};
  }
  return null;                                   // broken: drawShatter() draws what is left
}

/* ===== EFFECTS ===== */
function say(txt,x,y,color,life=.8,size=18){ S.texts.push({txt,x,y,color,t:0,life,size}); }
function burst(x,y,color,n){
  for(let i=0;i<n;i++){ const a=Math.random()*TAU, v=150*(0.4+Math.random());
    S.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-90,t:0,life:.5+Math.random()*.3,color}); }
}

/* ===== DRAW: one function per thing =====
   Everything except drawBackground/drawHUD/drawEffects is drawn in "play column"
   coordinates: x = 0 is the left of the column, L.* holds the key positions.   */
let bgc = null;
function drawBackground(){                     // a factory hall at night: tall windows, pipes, one lamp over the box
  if (!bgc || bgc.w !== W || bgc.h !== H){
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W*DPR; c.height = H*DPR; x.scale(DPR, DPR);
    let gr = x.createLinearGradient(0,0,0,H); gr.addColorStop(0,'#1c1236'); gr.addColorStop(.62,'#2b1a52'); gr.addColorStop(1,'#0b0718'); x.fillStyle = gr; x.fillRect(0,0,W,H);
    const n = Math.max(3, Math.round(W/130)), ww = W/n, wt = H*.17, wh = H*.30;
    for (let i = 0; i < n; i++){ const wx = i*ww + ww*.14, w = ww*.72;
      gr = x.createLinearGradient(0,wt,0,wt+wh); gr.addColorStop(0,'#4a2c86'); gr.addColorStop(1,'#d8568a'); x.globalAlpha = .5; x.fillStyle = gr;
      x.beginPath(); x.moveTo(wx, wt+wh); x.lineTo(wx, wt+w*.4); x.quadraticCurveTo(wx, wt, wx+w/2, wt); x.quadraticCurveTo(wx+w, wt, wx+w, wt+w*.4); x.lineTo(wx+w, wt+wh); x.fill();
      x.globalAlpha = .75; x.fillStyle = '#1c1236';
      for (let k = 0; k < 4; k++){ const bh = wh*(.12 + ((i*37 + k*53) % 29)/100); x.fillRect(wx + k*w/4, wt+wh-bh, w/4 - 2, bh); }        // the city outside
      x.globalAlpha = 1; x.fillStyle = '#1f143d'; x.fillRect(wx + w/2 - 2, wt, 4, wh); x.fillRect(wx, wt + wh*.5, w, 4); }
    x.fillStyle = '#150d2b'; x.fillRect(0, H*.105, W, 13); x.fillRect(0, H*.13, W, 6); x.fillStyle = '#33235c'; x.fillRect(0, H*.105, W, 3);
    for (let i = 0; i < n*2; i++){ x.fillStyle = '#33235c'; x.fillRect(i*ww/2 + 12, H*.10, 7, 22); }
    const lx = W*.5 + L.GW*.30, ly = H*.13;                                          // the lamp
    gr = x.createLinearGradient(0,ly,0,L.floorY); gr.addColorStop(0,'rgba(255,224,160,.34)'); gr.addColorStop(1,'rgba(255,190,110,.05)');
    x.fillStyle = gr; x.beginPath(); x.moveTo(lx-9,ly+26); x.lineTo(lx+9,ly+26); x.lineTo(lx+L.GW*.27,L.floorY); x.lineTo(lx-L.GW*.27,L.floorY); x.fill();
    x.fillStyle = '#FFF6E6'; x.beginPath(); x.moveTo(lx, ly+2); x.lineTo(lx+17, ly+31); x.lineTo(lx-17, ly+31); x.fill();
    bgc = {c, w:W, h:H};
  }
  g.drawImage(bgc.c, 0, 0, W, H);
}
function drawFloor(){
  g.fillStyle = '#0c081a'; g.fillRect(-L.ox, L.floorY, W, H - L.floorY);
  g.fillStyle = '#1a1130'; g.fillRect(-L.ox, L.floorY, W, 5);
}
function drawConveyor(phase, endX){               // same family as the Fill Line belt: dark green slab, moving blocks
  const y = L.beltY, r = L.rol, ex = endX, left = -L.ox - 30;
  g.fillStyle = '#33235c';                                                             // legs
  g.fillRect(L.edgeX0 - r*2.4, y + r*2, r*.9, L.floorY - y - r*2);   // legs stay put, so a moved edge gives nothing away
  g.fillRect(L.edgeX0 - L.GW*.27, y + r*2, r*.9, L.floorY - y - r*2);
  g.fillStyle = '#1a1130';                                                             // belt slab with a rounded end
  g.beginPath(); g.moveTo(left, y); g.lineTo(ex, y); g.arc(ex, y + r, r, -Math.PI/2, Math.PI/2); g.lineTo(left, y + r*2); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,.28)';                                                     // moving blocks
  const gap = 40, off = ((phase % gap) + gap) % gap;
  for (let x = ex - gap + off; x > left; x -= gap) g.fillRect(x - 20, y + 4, 20, r*2 - 8);
  g.fillStyle = '#8f6bff'; g.fillRect(left, y, ex - left, 3);                          // lit top edge, so the belt reads against the wall
  g.strokeStyle = '#8f6bff'; g.lineWidth = 3; g.beginPath(); g.arc(ex, y + r, r - 1.5, -Math.PI/2, Math.PI/2); g.stroke();
  g.fillStyle = '#FFC93C'; g.globalAlpha = .8;                                         // gold edge marks on the top run
  for (let x = ex - 24 + (off % 24); x > left; x -= 24) g.fillRect(x, y, 10, 2.5);
  g.globalAlpha = 1;
  g.fillStyle = '#d9cdf5'; g.beginPath(); g.arc(ex, y + r, r - 4, 0, TAU); g.fill();   // end roller
  const a = phase / r;
  g.strokeStyle = '#2a1a4e'; g.lineWidth = 2; g.beginPath();
  g.moveTo(ex - Math.cos(a)*(r-5), y + r - Math.sin(a)*(r-5)); g.lineTo(ex + Math.cos(a)*(r-5), y + r + Math.sin(a)*(r-5)); g.stroke();
}
function drawFlap(len, u){                       // the trapdoor: a piece of belt hinged at the real edge, swinging down
  const r = L.rol;
  g.save(); g.translate(L.edgeX, L.beltY + r); g.rotate(1.35*u*(2 - u));
  g.fillStyle = '#1a1130'; g.beginPath(); g.moveTo(0, -r); g.lineTo(len, -r); g.arc(len, 0, r, -Math.PI/2, Math.PI/2); g.lineTo(0, r); g.closePath(); g.fill();
  g.fillStyle = '#8f6bff'; g.fillRect(0, -r, len, 3);
  g.restore();
}
const boxWobble = t => t >= 0 && t < .3 ? Math.sin(Math.PI*t/.3) : 0;   // squash when something lands or bonks
function drawBoxBack(cx, hw, t){
  const q = boxWobble(t), x0 = cx - hw, x1 = cx + hw, top = L.boxTop + q*4;
  g.fillStyle = '#6b4d1c'; g.fillRect(x0, top, x1 - x0, L.floorY - top);                 // inside
  g.fillStyle = '#c79a3a';                                                               // back flap
  g.beginPath(); g.moveTo(x0 + 2, top); g.lineTo(x1 - 2, top); g.lineTo(x1 - 7, top - L.boxH*.34); g.lineTo(x0 + 7, top - L.boxH*.34); g.fill();
}
function drawBoxFront(cx, hw, t){
  const q = boxWobble(t), x0 = cx - hw - q*2, w = hw*2 + q*4;
  const top = L.boxTop + q*4 + L.boxH*.1, h = L.floorY - top;
  g.fillStyle = 'rgba(255,201,74,.16)'; g.beginPath(); g.ellipse(cx, L.floorY, w*.85, 9, 0, 0, TAU); g.fill();   // glow on the floor
  g.fillStyle = '#e2b64f'; g.fillRect(x0, top, w, h);                                    // front face
  g.fillStyle = '#FFC93C'; g.fillRect(x0, top, w, Math.max(4, h*.2));                    // gold band
  drawLogoLabel(x0 + w/2, top + h*.6, Math.min(w*.86, L.hb*1.72), h*.68);               // label (same size when the box grows)
  if (t >= 0 && t < .5){ g.fillStyle = 'rgba(255,255,255,' + (.6*(1 - t/.5)) + ')'; g.fillRect(x0, top, w, h); }   // landing flash
}
/* the vial breaking at (x,y). Everything is worked out from t, so this can be swapped for a
   sprite sheet or a Rive clip that is simply played from t = 0. Pieces come to rest on the floor. */
function drawShatter(x, y, t){
  const fl = L.floorY - 2, G = 1500, s = L.vw/24;
  const piece = (a, v, fn) => {                          // launch angle, speed, painter(px, py, landed)
    const vx = Math.cos(a)*v, vy = Math.sin(a)*v;
    const tl = (-vy + Math.sqrt(vy*vy + 2*G*Math.max(0, fl - y))) / G, tt = Math.min(t, tl);
    fn(x + vx*tt, Math.min(fl, y + vy*tt + G/2*tt*tt), t >= tl, tt);
  };
  if (t < .12){ g.strokeStyle = 'rgba(255,255,255,' + (1 - t/.12) + ')'; g.lineWidth = 3; g.beginPath();   // impact star
    for (let i = 0; i < 8; i++){ const a = i*TAU/8 + .3; g.moveTo(x + Math.cos(a)*10*s, y + Math.sin(a)*10*s - 6); g.lineTo(x + Math.cos(a)*(18 + t*160)*s, y + Math.sin(a)*(18 + t*160)*s - 6); }
    g.stroke(); }
  const pr = Math.min(1, t/.35);                                                              // spill
  g.fillStyle = 'rgba(0,168,92,.6)'; g.beginPath(); g.ellipse(x, L.floorY + 2, 20*s*pr, 4*s*pr, 0, 0, TAU); g.fill();
  for (let i = 0; i < 6; i++) piece(-Math.PI*(i + .5)/6, (150 + (i*53 % 90))*s, (px, py, down) => {   // droplets
    if (down) return; g.fillStyle = '#FF8A4D'; g.beginPath(); g.arc(px, py, 2.6*s, 0, TAU); g.fill(); });
  for (let i = 0; i < 9; i++) piece(-Math.PI*(i + .5)/9, (120 + (i*71 % 130))*s, (px, py, down, tt) => {   // glass
    g.save(); g.translate(px, py); g.rotate(down ? (i % 2 ? .2 : -.25) : tt*(9 + i)); g.fillStyle = 'rgba(223,243,255,.92)';
    g.beginPath(); g.moveTo(-5*s, 2*s); g.lineTo(0, -4*s - (i % 3)*s); g.lineTo(5*s, 2*s); g.fill(); g.restore(); });
  piece(-1.1, 210*s, (px, py, down, tt) => {                                                  // the cap, which rolls away
    const roll = down ? Math.min(1, (t - tt)/.7) : 0, cx = px + 26*s*roll*(2 - roll);
    g.save(); g.translate(cx, py - 3*s); g.rotate(down ? roll*5 : tt*12);
    g.fillStyle = '#93a9bc'; rr(-8*s, -4*s, 16*s, 8*s, 2*s); g.fill(); g.fillStyle = '#FFC93C'; g.fillRect(-5*s, -6*s, 10*s, 2.5*s); g.restore(); });
}
/* pose.x, pose.y = centre of the vial's base when upright. pivot 'base' rotates about that
   point (tipping); pivot 'mid' rotates about the middle of the vial (spinning in the air).
   pose.charge (0 to 1) is the wind-up as it nears the edge: here a glow, a crouch and a shiver. */
function drawVial(pose){
  const w = pose.w, h = pose.h, c = pose.charge || 0;
  g.save(); g.translate(pose.x + (c > 0 ? (Math.random()-.5)*2.4*c*c : 0), pose.y);
  if (c > 0){
    const gl = g.createRadialGradient(0, -h*.5, 2, 0, -h*.5, h*.9);
    gl.addColorStop(0, 'rgba(255,138,77,' + (.38*c) + ')'); gl.addColorStop(1, 'rgba(255,138,77,0)');
    g.fillStyle = gl; g.beginPath(); g.arc(0, -h*.5, h*.9, 0, TAU); g.fill();
    g.scale(1 + .1*c, 1 - .14*c);
  }
  if (pose.pivot === 'mid'){ g.translate(0, -h/2); g.rotate(pose.rot); g.translate(0, h/2); }
  else g.rotate(pose.rot);
  if (artOK(ART.bottles)){                       // painted vial: liquid clipped to the glass, then the glass, then label
    const V = ART.vee, Hh = h*1.2, sc = Hh/V.h, Ww = V.w*sc, k = sc*DPR;
    offc.width = Math.ceil(V.w*k); offc.height = Math.ceil(V.h*k); ox2.setTransform(k,0,0,k,0,0);
    ox2.fillStyle = 'rgba(255,255,255,.24)'; ox2.fillRect(0,0,V.w,V.h);
    const ly = V.bot - (V.bot - V.top)*.86, t = S.now, gr = ox2.createLinearGradient(0,ly,0,V.bot);
    gr.addColorStop(0, mix('#FF8A4D',.3)); gr.addColorStop(1, mix('#FF8A4D',-.18));
    ox2.fillStyle = gr; ox2.beginPath(); ox2.moveTo(0,V.h);
    for (let x = 0; x <= V.w; x += 4) ox2.lineTo(x, ly + Math.sin(x*.12 + t*3)*1.6*(1 + 2*c));
    ox2.lineTo(V.w,V.h); ox2.closePath(); ox2.fill();
    ox2.globalCompositeOperation = 'destination-in'; ox2.drawImage(ART.bottles, V.mx, V.my, V.w, V.h, 0, 0, V.w, V.h);
    ox2.globalCompositeOperation = 'source-over';
    g.drawImage(offc, -Ww/2, -Hh, Ww, Hh);
    g.drawImage(ART.bottles, V.x, V.y, V.w, V.h, -Ww/2, -Hh, Ww, Hh);
    drawLogoLabel((V.inC - V.w/2)*sc, -Hh + (V.top + (V.bot - V.top)*.56)*sc, Ww*.86, Hh*.24);
    g.restore(); return;
  }
  g.fillStyle = 'rgba(223,243,255,.92)'; rr(-w/2, -h*.76, w, h*.76, w*.16); g.fill();     // plain fallback
  g.fillStyle = '#FF8A4D'; rr(-w/2 + w*.09, -h*.52, w*.82, h*.49, w*.1); g.fill();
  g.fillStyle = 'rgba(223,243,255,.92)'; g.fillRect(-w*.27, -h*.9, w*.54, h*.16);
  g.fillStyle = '#93a9bc'; rr(-w*.4, -h, w*.8, h*.2, w*.06); g.fill();
  drawLogoLabel(0, -h*.34, w*.9, h*.26);
  g.restore();
}
function drawLogoLabel(cx, cy, w, h){           // white label with the logo, centred on (cx, cy)
  g.fillStyle = '#ffffff'; rr(cx - w/2, cy - h/2, w, h, Math.min(w, h)*.18); g.fill();
  if (!artOK(ART.logo)) return;
  const r = ART.logo.naturalWidth/ART.logo.naturalHeight; let lh = h*.84, lw = lh*r; if (lw > w*.9){ lw = w*.9; lh = lw/r; }
  g.drawImage(ART.logo, cx - lw/2, cy - lh/2, lw, lh);
}
function drawTunnel(x0, x1){                    // hood over the belt; drawn in front of the vial
  const top = L.beltY - L.vh*1.3, h = L.beltY - top;
  g.fillStyle = '#33235c'; rr(x0, top, x1 - x0, h, 6); g.fill();
  g.fillStyle = '#1a1130'; g.fillRect(x0, top + h*.34, x1 - x0, h*.1);
  g.fillStyle = '#0b0718'; g.fillRect(x0, top + h*.5, 5, h*.5); g.fillRect(x1 - 5, top + h*.5, 5, h*.5);   // mouths
  g.fillStyle = '#FFC93C'; for (let x = x0 + 10; x < x1 - 16; x += 26) g.fillRect(x, top + 7, 13, 4);
}
function drawJumpMark(){                       // shown only after the jump: where it happened
  if (S.markX === null || S.demo) return;
  const y = L.beltY + L.rol*2 + 8;
  g.strokeStyle = 'rgba(242,247,251,.75)'; g.lineWidth = 2; g.setLineDash([4,4]);
  g.beginPath(); g.moveTo(S.markX, y); g.lineTo(L.edgeX, y); g.stroke(); g.setLineDash([]);
  g.beginPath(); g.moveTo(S.markX, y - 6); g.lineTo(S.markX, y + 6); g.moveTo(L.edgeX, y - 6); g.lineTo(L.edgeX, y + 6); g.stroke();
}
/* the help mark after many misses: a gold line on the belt. Tap when the middle of the front vial is on it. */
function drawMarker(now){
  if (!markOn() || S.mode !== 'ride') return;
  const v = front(); if (!v) return;
  const x = L.edgeX - tgt(S.v.indexOf(v))*L.pm, y = L.beltY, top = y - L.vh*1.75, a = .75 + .25*Math.sin(now*6);
  const p = vpos(v, now), go = guardOn() && (S.gFrozen || (p >= -S.win.hi && p <= -S.win.lo)), col = go ? '#FF8A4D' : '#FFC93C';
  if (guardOn()){                                // teaching belts: the stretch of belt where a tap lands in the box
    g.fillStyle = go ? 'rgba(255,138,77,.45)' : 'rgba(255,201,60,.35)';
    g.fillRect(L.edgeX - S.win.hi*L.pm, y - 2, (S.win.hi - S.win.lo)*L.pm, 7);
  }
  g.globalAlpha = go ? 1 : a; g.strokeStyle = col; g.lineWidth = go ? 4 : 3; g.setLineDash([6,5]);
  g.beginPath(); g.moveTo(x, top + 18); g.lineTo(x, y + L.rol*2 + 4); g.stroke(); g.setLineDash([]);
  g.fillStyle = col; g.beginPath(); g.moveTo(x - 8, top + 8); g.lineTo(x + 8, top + 8); g.lineTo(x, top + 18); g.closePath(); g.fill();
  g.textAlign = 'center'; g.font = (go ? '800 16px' : '800 12px') + ' Poppins,system-ui,sans-serif';
  g.fillText(go ? 'TAP!' : S.def.plan.some(st => st.v < 0) ? 'JUMP HERE · LAST PASS' : 'JUMP HERE', clamp(x, 60, L.GW - 60), top + 2);
  g.globalAlpha = 1;
}
function drawTapHint(now){                     // until the first jump of the session
  if (S.demo || S.tut || S.tapped || S.mode !== 'ride') return;
  g.globalAlpha = .55 + .45*Math.sin(now*7); g.textAlign = 'center';
  g.font = '800 17px Poppins,system-ui,sans-serif'; g.fillStyle = '#FF8A4D';
  g.fillText('TAP TO JUMP', L.GW/2, L.beltY - L.vh - 54); g.globalAlpha = 1;
}
function drawGuard(now){                       // teaching belts 1-5: the instruction, and TAP NOW + a finger when the belt has stopped
  if (!guardOn() || S.mode !== 'ride') return;
  g.textAlign = 'center';
  if (S.gFrozen){
    const t = now - S.gT, a = Math.min(1, t/.2);
    g.globalAlpha = a; g.font = '800 30px Poppins,system-ui,sans-serif'; g.fillStyle = '#FFC93C'; g.fillText('TAP NOW', W/2, H*.3);
    g.font = '500 14px Poppins,system-ui,sans-serif'; g.fillStyle = '#ffffff'; g.fillText('Tap anywhere.', W/2, H*.3 + 26);
    g.globalAlpha = 1;
    drawHand(L.ox + L.edgeX - S.def.box*L.pm + L.vw*1.3, L.beltY - L.vh*.55, t);
  } else if (S.stage < 1){
    g.font = '700 14px Poppins,system-ui,sans-serif'; g.fillStyle = '#ffffff'; g.globalAlpha = .9;
    g.fillText('Tap once when the vial reaches the gold line', W/2, H*.3); g.globalAlpha = 1;
  }
}
function drawTutorial(now){                     // first-visit guide, drawn on top of everything
  if (!S.tut || S.mode !== 'ride') return;
  g.textAlign = 'center';
  if (!S.tutFrozen){
    g.globalAlpha = .7 + .3*Math.sin(now*5); g.font = '800 20px Poppins,system-ui,sans-serif'; g.fillStyle = '#ffffff';
    g.fillText('WAIT FOR IT…', W/2, H*.3); g.globalAlpha = 1; return;
  }
  const t = now - S.tutT, a = Math.min(1, t/.25);
  const dh = L.beltY - L.vh*1.4, dg = g.createLinearGradient(0, 0, 0, dh);       // dim the sky so the words stand out
  dg.addColorStop(0, 'rgba(11,7,24,' + (.5*a) + ')'); dg.addColorStop(.7, 'rgba(11,7,24,' + (.4*a) + ')'); dg.addColorStop(1, 'rgba(11,7,24,0)');
  g.fillStyle = dg; g.fillRect(0, 0, W, dh);
  g.globalAlpha = a;
  g.font = '800 34px Poppins,system-ui,sans-serif'; g.fillStyle = '#FFC93C'; g.fillText('TAP NOW', W/2, H*.27);
  g.font = '500 15px Poppins,system-ui,sans-serif'; g.fillStyle = '#ffffff';
  g.fillText('Jump at the last second.', W/2, H*.27 + 30);
  g.fillText('The later you tap, the further it flies.', W/2, H*.27 + 52);
  g.globalAlpha = 1;
  drawHand(L.ox + L.edgeX - S.def.box*L.pm + L.vw*1.3, L.beltY - L.vh*.55, t);
}
/* a finger tapping at (x, y): the fingertip touches (x, y) at the bottom of each tap. Placeholder art. */
function drawHand(x, y, t){
  const k = Math.min(1, t/.25), ph = (t % .9)/.9, press = ph < .25 ? ph/.25 : ph < .4 ? 1 : Math.max(0, 1 - (ph - .4)/.3);
  const s = Math.max(.8, L.vw/24), lift = (1 - press)*16*s;
  if (press > .9){                               // ripple where the finger touches
    const r = (ph - .25)/.35; g.strokeStyle = 'rgba(255,255,255,' + Math.max(0, .8 - r) + ')'; g.lineWidth = 3;
    g.beginPath(); g.arc(x, y, 8*s + r*26*s, 0, TAU); g.stroke();
  }
  g.save(); g.globalAlpha = k; g.translate(x, y + lift); g.rotate(-.35);
  g.fillStyle = '#ffffff'; g.strokeStyle = '#2a1a4e'; g.lineWidth = 2.5*s/1.2;
  g.beginPath();                                 // index finger, pointing down to the tip at (0, 0)
  g.moveTo(-6*s, -38*s); g.lineTo(-6*s, -4*s); g.arc(0, -4*s, 6*s, Math.PI, 0, true); g.lineTo(6*s, -38*s);
  g.lineTo(26*s, -40*s); g.quadraticCurveTo(30*s, -66*s, 14*s, -74*s);   // back of the hand
  g.lineTo(-10*s, -74*s); g.quadraticCurveTo(-22*s, -60*s, -18*s, -44*s);
  g.quadraticCurveTo(-26*s, -40*s, -22*s, -32*s); g.quadraticCurveTo(-14*s, -30*s, -6*s, -38*s);   // thumb
  g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(6*s, -40*s); g.lineTo(6*s, -56*s); g.moveTo(14*s, -40*s); g.lineTo(14*s, -58*s); g.stroke();   // folded fingers
  g.restore();
}
function drawHUD(){
  const cx = W/2; if (!S.tut && window.LP_SCORE){ const v = LP_SCORE(); g.font = '800 34px Poppins,system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#FFC93C'; g.fillText(v.toLocaleString('en'), cx, 38); }
  g.textAlign = 'center';
  g.font = '800 15px Poppins,system-ui,sans-serif'; g.fillStyle = '#ffffff';
  if (S.tut){ g.fillText('HOW TO PLAY', cx, 62); return; }
  g.fillText('BELT ' + (S.stage+1) + '  ·  ' + S.def.name, cx, 62);
  g.font = '500 12px Poppins,system-ui,sans-serif'; g.fillStyle = '#d9cdf5';
  const n = S.v.length;
  g.fillText((n > 1 ? n + ' VIALS' + (S.bestIn ? '  ·  BEST ' + S.bestIn + '/' + n : '')
             : ''), cx, 82);
}
function drawEffects(dt){
  S.fx = S.fx.filter(p => (p.t+=dt) < p.life);
  for(const p of S.fx){ p.vy+=520*dt; p.x+=p.vx*dt; p.y+=p.vy*dt;
    g.globalAlpha=1-p.t/p.life; g.fillStyle=p.color; g.beginPath(); g.arc(p.x,p.y,3.2,0,TAU); g.fill(); }
  g.globalAlpha=1;
  S.texts = S.texts.filter(m => (m.t+=dt) < m.life);
  for(const m of S.texts){ const k=m.t/m.life; g.globalAlpha=1-k*k; g.textAlign='center';
    g.font='800 '+m.size+'px Poppins,system-ui,sans-serif'; g.fillStyle=m.color; g.fillText(m.txt,m.x,m.y-34*k); }
  g.globalAlpha=1;
}
function rr(x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }

/* ===== LOOP ===== */
let last = 0;
function frame(){
  const now = clock(), raw = now - last; last = now;
  const dt = Math.min(.05, raw || 0); S.now = now;
  if (raw > .3 && S.mode === 'ride' && S.v.every(v => v.st === 'ride')){ S.t0 = now; S.tutFrozen = false; S.gFrozen = false; }   // page was frozen: restart the ride
  update(now, dt);

  g.save();
  if (S.shake > .2 && !S.demo){ g.translate((Math.random()-.5)*S.shake, (Math.random()-.5)*S.shake); S.shake *= .82; }
  drawBackground();
  g.save(); g.translate(L.ox, 0);
  drawFloor();
  const flapPx = S.def.flap ? S.def.flap*L.pm : 0, flapOpen = S.flapT > 0;
  if (flapPx && flapOpen) drawFlap(flapPx, clamp((now - S.flapT)/.22, 0, 1));
  drawConveyor(S.beltPhase, L.edgeX + (flapOpen ? 0 : flapPx));
  const poses = S.v.map(v => [v, vialPose(v, now)]).filter(a => a[1]);
  const inside = ([v, p]) => p.mood === 'boxed' || (p.mood === 'jump' && v.fly.inBox);
  const be = boxExt(), bc = (be[0] + be[1])/2, bh = (be[1] - be[0])/2, boxT = Math.min(now - S.landT, now - S.bonkT), ghost = S.demo ? .6 : 1;
  if (S.def.decoy && !S.decoyGone){ const dx = landX(S.def.decoy.box); drawBoxBack(dx, L.hb, 99); drawBoxFront(dx, L.hb, -1); }   // the fake box
  drawBoxBack(bc, bh, boxT);
  g.globalAlpha = ghost; poses.filter(inside).forEach(a => drawVial(a[1])); g.globalAlpha = 1;
  drawBoxFront(bc, bh, now - S.landT);
  g.globalAlpha = ghost; poses.filter(a => !inside(a)).forEach(a => drawVial(a[1]));
  S.v.forEach(v => { if (v.brk) drawShatter(v.brk.x, v.brk.y, now - v.brk.t); }); g.globalAlpha = 1;
  if (S.def.tunnel) drawTunnel(L.edgeX + S.def.tunnel[0]*L.pm, L.edgeX + S.def.tunnel[1]*L.pm);
  drawMarker(now); drawJumpMark(); drawTapHint(now);
  g.restore();
  drawEffects(dt);
  if (!S.demo) drawHUD();
  drawTutorial(now); drawGuard(now);
  g.restore();
  requestAnimationFrame(frame);
}

/* test hook (used by the automated check; harmless in play) */
window.__last = { S, CFG, L, WIN, tutDone, runScore, fmtRun, landX, boxCx, boxAt, boxExt, tap, replay, pos, vel, timeAt, beltDef, clock, gradeFor,
  tgt, winFor, front, vpos, markOn, guardOn,
  jumpAt(mm){ const n = clock(), f = front() || S.v[0]; S.t0 = n - timeAt(-mm + f.off); tap(n); } };

resize(); loadBelt(0); last = clock(); startTurn(last); requestAnimationFrame(frame);
showRecords(null);
window.__last.SND = SND;
window.__last.restart = () => { S.demo = true; S.pendingNext = false; S.stage = LP.level - 1; if (S.stage > 0) tutFinish(); S.runSolved = 0; S.runSolveTurns = 0; S.best = null; S.bestIn = 0; S.mode = 'ride'; S.tapped = false; loadBelt(S.stage); tap(); };
window.__last.audio = audio;
})();
