/* LAMP Event: one night, remembered. A single field of light becomes one memory after another. Raw WebGL2, no library. */
(()=>{
const $=s=>document.querySelector(s),F=$('#film'),S=$('#stage'),C=$('#sky'),L=$('#lamp'),B=[...document.querySelectorAll('.bt')],N=B.length,who=$('#co');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,gl=calm?null:C.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
let cur=0,t0go=0,move=i=>B.forEach((b,j)=>b.classList.toggle('now',j===i));
const RTL=()=>document.documentElement.dir==='rtl',nx=$('#start'),bk=$('#back'),sg=[...document.querySelectorAll('#seg i')];
/* one rule: the button moves one step. It never moves by itself, and scrolling only leaves the story. */
const label=()=>{const a=RTL();nx.textContent=cur===0?(a?'تذكّرها':'Remember it'):cur<N-1?(a?'التالي':'Next'):(a?'لنجعلها تحدث':'Make it happen');bk.hidden=cur===0;bk.setAttribute('aria-label',a?'السابق':'Back');$('#seg').hidden=cur===0||cur===N-1;$('#seg').setAttribute('aria-label',a?`الخطوة ${cur} من ${N-1}`:`Step ${cur} of ${N-1}`);sg.forEach((e,j)=>e.classList.toggle('k',j<cur))};
const step=i=>{i=Math.max(0,Math.min(N-1,i));if(i===cur)return;cur=i;t0go=performance.now();label();move(i)};
nx.onclick=()=>{if(cur===0)who.blur();if(cur<N-1)step(cur+1);else if(performance.now()-t0go>900)document.querySelector('footer .ask').click()};bk.onclick=()=>step(cur-1);
let hit=null,slid=0;S.addEventListener('pointerdown',e=>{hit=[e.clientX,e.clientY]},{passive:true});S.addEventListener('pointerup',e=>{if(!hit)return;const x=e.clientX-hit[0],y=e.clientY-hit[1];hit=null;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.5&&!e.target.closest('input')){slid=performance.now();step(cur+((x<0)!==RTL()?1:-1))}},{passive:true});
S.addEventListener('click',e=>{if(e.target.closest('a,button,input')||performance.now()-slid<400)return;if(cur>0&&cur<N-1)step(cur+1)});
addEventListener('keydown',e=>{if((e.key!=='ArrowRight'&&e.key!=='ArrowLeft')||e.target.closest('input,textarea,dialog')||document.querySelector('dialog[open]')||Math.abs(S.getBoundingClientRect().top)>innerHeight*.4)return;step(cur+((e.key==='ArrowRight')!==RTL()?1:-1))});
who.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();nx.click()}});
const film={redraw(){}};window.film=film;label();move(0);
if(!gl){F.classList.add('flat');document.querySelectorAll('.bt img').forEach(i=>{i.src=i.dataset.src});film.redraw=()=>{$('#nm').textContent=$('#nm2').textContent=who.value.trim()||who.placeholder;label()};who.oninput=film.redraw;film.redraw();return}
F.classList.add('live');
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'g');gl.bindAttribLocation(p,1,'r');gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
const edge=`float edge(vec2 g,float f){vec2 a=smoothstep(vec2(0.),vec2(.16,.2),g)*smoothstep(vec2(0.),vec2(.16,.2),1.-g);return mix(1.,a.x*a.y,f);}`;
/* the lamp: everything is half asleep until its light passes over */
const LIT=`uniform vec2 lp;uniform float la;float cone(vec2 w){vec2 d=w-lp;return 1.-smoothstep(.36,.54,abs(atan(d.x,-d.y)-la));}
vec3 lit(vec3 c,vec2 w,float d,float k){float q=dot(c,vec3(.3,.59,.11)),f=mix(1.,cone(w),k);return mix(mix(vec3(q),c,smoothstep(.05,.45,d))*d,c*1.12,f);}`;
const P=prog(`${LIT}in vec2 g;in vec3 r;uniform sampler2D A,B;uniform vec4 rA,rB,uA,uB;uniform vec2 res,ptr;uniform float t,time,dpr,fA,fB,cA,cB,wA,wB,dA,dB,kA,kB;out vec4 c;out float m;${edge}
void main(){float e=clamp(t*1.75-(r.x*.4+(1.-g.y)*.35),0.,1.);e=e*e*(3.-2.*e);m=sin(3.14159*e);
vec2 a=rA.xy+(g-.5)*rA.zw,b=rB.xy+(g-.5)*rB.zw,p=mix(a,b,e);float tw=mix(wA,wB,e);
p+=m*(40.+170.*r.z)*vec2(sin(p.y*.008+time*.6+r.y*6.3),cos(p.x*.007-time*.5+r.x*6.3));
p+=tw*(2.+9.*r.y)*vec2(sin(time*.7+r.x*40.),cos(time*.6+r.z*40.));
float z=m*(r.z*r.z*560.-60.)+tw*(r.y-.5)*70.;p+=ptr*(z*.07);float k=900./(900.-z);
vec4 ca=textureLod(A,uA.zw+vec2(g.x,1.-g.y)*uA.xy,1.),cb=textureLod(B,uB.zw+vec2(g.x,1.-g.y)*uB.xy,1.);
ca.a*=edge(g,fA);cb.a*=edge(g,fB);c=mix(ca,cb,e);c.rgb=lit(c.rgb,p,mix(dA,dB,e),mix(kA,kB,e));
c.rgb*=1.+.75*m;c.rgb+=m*.05;c.rgb*=mix(1.,.7+.6*abs(sin(time*1.1+r.x*60.)),tw);c.a*=1.-m*.45*step(.5,r.y);m=max(m,tw);
gl_Position=vec4(p*k*2./res,0.,1.);gl_PointSize=max(1.,mix(cA,cB,e)*dpr*k*mix(1.25,.8,m));}`,
`in vec4 c;in float m;out vec4 o;void main(){float d=length(gl_PointCoord-.5);o=vec4(c.rgb,c.a*mix(1.,smoothstep(.5,.12,d),m));if(o.a<.01)discard;}`);
const Q=prog(`in vec2 g;uniform vec4 rA,uA;uniform vec2 res;uniform float zm;out vec2 v,w;void main(){v=g;vec2 q=rA.xy+(g-.5)*rA.zw;w=q;gl_Position=vec4(q*2./res,0.,1.);}`,
`${LIT}in vec2 v,w;uniform sampler2D A;uniform vec4 uA;uniform float al,fA,zm,dA,kA;uniform vec2 ptr,res;out vec4 o;${edge}
void main(){vec2 g=(v-.5)/zm+.5;o=texture(A,uA.zw+vec2(g.x,1.-g.y)*uA.xy);o.rgb=lit(o.rgb,w,dA,kA);o.rgb+=kA*cone(w)*vec3(1.,.86,.58)*.13*clamp(1.-length(w-lp)/res.y,0.,1.);o.a*=al*edge(v,fA);}`);
/* what each moment looks like */
const tex=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
const put=(m,src,w,h)=>{gl.bindTexture(gl.TEXTURE_2D,m.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);m.a=w/h;m.ok=true;m.v=1};
const M=B.map(b=>({d:+(b.dataset.d||.5),kk:b.dataset.l==='0'||b.dataset.k!=='photo'?0:1,k:b.dataset.k,fx:+(b.dataset.x||.5),t:tex(),a:1,ok:false,img:b.querySelector('img'),r:[0,0,1,1],u:[1,1,0,0]}));
const word=()=>{const s=(who.value.trim()||who.placeholder),f='"Poppins","Noto Kufi Arabic",sans-serif',c=document.createElement('canvas'),x=c.getContext('2d'),ws=s.split(/\s+/),narrow=innerWidth<820;let L=[s];
 if(ws.length>1&&s.length>(narrow?8:15)){let best=1e9;for(let i=1;i<ws.length;i++){const a=ws.slice(0,i).join(' '),b=ws.slice(i).join(' '),d=Math.max(a.length,b.length);if(d<best){best=d;L=[a,b]}}}
 x.font='700 240px '+f;const w=Math.max(...L.map(l=>x.measureText(l).width))+80,lh=330;c.width=Math.min(2000,w);c.height=L.length*lh;const z=c.width/w;c.height*=z;x.scale(z,z);x.font='700 240px '+f;x.textAlign='center';x.textBaseline='middle';x.direction=/[\u0600-\u06ff]/.test(s)?'rtl':'ltr';const g=x.createLinearGradient(0,0,w,lh);g.addColorStop(0,'#FFF6DC');g.addColorStop(.4,'#FFE08A');g.addColorStop(.72,'#FF7A4E');g.addColorStop(1,'#D53BFF');x.fillStyle=g;L.forEach((l,i)=>x.fillText(l,w/2,lh*(i+.53)));
 M.forEach(m=>{if(m.k==='name')put(m,c,c.width,c.height)});$('#nm').textContent=$('#nm2').textContent=s;lay()};
const load=m=>m.p||(m.p=new Promise(r=>{const i=m.img;if(!i){r();return}const d=()=>{(i.decode?i.decode():Promise.resolve()).catch(()=>{}).then(()=>{put(m,i,i.naturalWidth,i.naturalHeight);lay();r()})};i.onerror=r;if(i.dataset.src){i.onload=d;i.src=i.dataset.src;delete i.dataset.src}else d()}));
/* grid of light */
let W=0,H=0,D=1,cnt=0,cap=9,fr=0,ft=0;const va=gl.createVertexArray(),vq=gl.createVertexArray(),vb=gl.createBuffer(),vr=gl.createBuffer(),qb=gl.createBuffer();
gl.bindVertexArray(vq);gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const lay=()=>{const ph=W<820,rtl=document.documentElement.dir==='rtl';M.forEach(m=>{let w,h,cx=0,cy=0;const fit=(mw,mh)=>{const s=Math.min(mw/m.a,mh);w=s*m.a;h=s};
 if(m.k==='photo'){w=ph?W*1.12:W*1.04;h=ph?H*(m===M[0]?.72:.6):H*1.08;cy=ph?H*(m===M[0]?.12:.15):0}
 else if(m.k==='thing'){fit(ph?W*.86:W*.46,ph?H*.5:H*.74);cy=ph?H*.12:H*.01;cx=ph?0:W*.2*(rtl?-1:1)}
 else if(m.k==='name'){fit(W*(ph?.92:.72),H*(ph?.2:.36));cy=H*(ph?.24:.14)}
 else{h=H*(ph?1.02:1.1);w=ph?W*1.5:h*1.15;cy=ph?0:-H*.03;cx=0}
 m.r=[cx,cy,w,h];if(m.k==='photo'){const r=w/h;m.u=m.a>r?[r/m.a,1,(1-r/m.a)*m.fx,0]:[1,m.a/r,0,(1-m.a/r)*.5];if(rtl&&m.img&&m.img.dataset.flip)m.u=[-m.u[0],m.u[1],m.u[2]+m.u[0],m.u[3]]}else m.u=[1,1,0,0];m.c=Math.sqrt(w*h/(cnt||1));m.f=m.k==='photo'?1:0;m.w=m.k==='name'?.12:0;if(m.k==='name')m.d=1});LX=ph?0:W*.15*(rtl&&M[0].img.dataset.flip?1:1)};
const size=()=>{const w=S.clientWidth,h=S.clientHeight;if(w===W&&Math.abs(h-H)<2)return;W=w;H=h;D=Math.min(devicePixelRatio||1,W<820?2.5:1.75,cap);C.width=W*D;C.height=H*D;gl.viewport(0,0,C.width,C.height);
 const cell=W<820?3.6:5,cols=Math.round(W/cell),rows=Math.round(H/cell);cnt=cols*rows;const a=new Float32Array(cnt*2),b=new Float32Array(cnt*3);for(let i=0;i<cnt;i++){a[i*2]=((i%cols)+.5)/cols;a[i*2+1]=((i/cols|0)+.5)/rows;b[i*3]=Math.random();b[i*3+1]=Math.random();b[i*3+2]=Math.random()}
 gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,vr);gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);word()};
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
let LX=0,ang=0,wang=0,pos=0,see=true,px=0,py=0,tx=0,ty=0,last=0,slow=0,lastT=0;
const plane=(m,al,zm)=>{if(al<.005||!m.ok)return;if(m.k==='name')zm=1;const u=Q.u;gl.useProgram(Q.p);gl.bindVertexArray(vq);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,m.t);gl.uniform1i(u.A,0);gl.uniform4fv(u.rA,m.r);gl.uniform4fv(u.uA,m.u);gl.uniform2f(u.res,W,H);gl.uniform2f(u.ptr,px,py);gl.uniform1f(u.al,al);gl.uniform1f(u.fA,m.f);gl.uniform1f(u.zm,zm);gl.uniform1f(u.dA,m.d);gl.uniform1f(u.kA,m.kk);gl.uniform2f(u.lp,LX,H*.5+10);gl.uniform1f(u.la,ang);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
const draw=now=>{if(!see)return;const s=now/1000;/* slower phones: fewer pixels, same film */if(cap>1.3&&pos>.3){if(ft&&now-ft<200){slow+=now-ft;if(++fr===30){if(slow/30>27){cap=cap>2?1.7:1.2;W=0;size()}fr=0;slow=0}}ft=now}
 if(now-last>2600){tx=Math.sin(s*.5)*.45;ty=Math.sin(s*.37)*.3+.1;wang=Math.sin(s*.75)*.3}else{wang=Math.max(-1.1,Math.min(1.1,Math.atan2(tx*W/2-LX,Math.max(60,H*.5-ty*H*.5))))}ang+=(wang-ang)*.07;px+=(tx-px)*.06;py+=(ty-py)*.06;
 const i=Math.min(N-2,Math.floor(pos)),f=pos-i,a=M[i],b=M[i+1],t=Math.max(0,Math.min(1,(f-.2)/.6)),same=a.k==='name'&&b.k==='name';
 gl.clearColor(.027,.016,.059,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
 S.style.setProperty('--g',(a.k==='photo'?1-f:0)+(b.k==='photo'?f:0));
 L.style.transform=`translateX(${LX}px) rotate(${(-ang*57.3).toFixed(1)}deg)`;L.style.opacity=(a.kk*(1-f)+b.kk*f).toFixed(2);
 const soft=m=>1;
 plane(a,(1-sm(.16,.34,f))*soft(a)+(same?sm(.16,.34,f):0),1+.035*f+.012*Math.sin(s*.4));if(!same)plane(b,sm(.78,.94,f)*soft(b),1.03-.03*f+.012*Math.sin(s*.4));
 if(t>0&&t<1&&!same){const u=P.u;gl.useProgram(P.p);gl.bindVertexArray(va);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,a.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,b.t);gl.uniform1i(u.A,0);gl.uniform1i(u.B,1);gl.uniform4fv(u.rA,a.r);gl.uniform4fv(u.rB,b.r);gl.uniform4fv(u.uA,a.u);gl.uniform4fv(u.uB,b.u);gl.uniform2f(u.res,W,H);gl.uniform2f(u.ptr,px,py);gl.uniform1f(u.dA,a.d);gl.uniform1f(u.dB,b.d);gl.uniform1f(u.kA,a.kk);gl.uniform1f(u.kB,b.kk);gl.uniform2f(u.lp,LX,H*.5+10);gl.uniform1f(u.la,ang);gl.uniform1f(u.t,same?0:t);gl.uniform1f(u.time,s);gl.uniform1f(u.dpr,D);gl.uniform1f(u.fA,a.f);gl.uniform1f(u.fB,b.f);gl.uniform1f(u.cA,a.c);gl.uniform1f(u.cB,b.c);gl.uniform1f(u.wA,a.w);gl.uniform1f(u.wB,b.w);gl.drawArrays(gl.POINTS,0,cnt)}
 B.forEach((e,j)=>{const d=Math.abs(pos-j),o=1-sm(.12,.36,d);e.style.opacity=o;e.style.visibility=o<.02?'hidden':'visible'});
 const n=Math.round(pos);for(let j=n;j<Math.min(N,n+3);j++)load(M[j]);
 requestAnimationFrame(draw)};
/* travel: the light carries us from where we are to the step that was asked for */
let mv=0;move=async i=>{const id=++mv;if(M[i].img)await Promise.race([load(M[i]),new Promise(r=>setTimeout(r,4000))]);if(id!==mv)return;const a=pos,d=Math.abs(i-a),dur=d<.7?900:1500,t0=performance.now();const f=n=>{if(id!==mv)return;const k=Math.min(1,Math.max(0,(n-t0)/dur)),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;pos=a+(i-a)*e;if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
film.redraw=()=>{label();word()};who.oninput=()=>{clearTimeout(who.z);who.z=setTimeout(word,250)};
addEventListener('load',async()=>{for(const m of M)if(m.img)await load(m)});
const aim=e=>{if(e.target.closest('button'))return;const r=S.getBoundingClientRect();tx=(e.clientX-r.left)/W*2-1;ty=1-(e.clientY-r.top)/H*2;last=performance.now()};S.addEventListener('pointermove',aim,{passive:true});S.addEventListener('pointerdown',aim,{passive:true});
new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!see){see=true;requestAnimationFrame(draw)}see=v}).observe(S);
C.addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});
addEventListener('resize',size);size();(document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>word());document.fonts&&document.fonts.load('700 100px Poppins').then(word).catch(()=>{});requestAnimationFrame(draw);
})();
