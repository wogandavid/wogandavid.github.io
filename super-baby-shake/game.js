import * as T3 from './lib/three.module.js';
import {loadChar,loadProps,Person,POSE,mix} from './people.js';
import {buildStage,makeBaby,V} from './world.js';
// ---------- basics ----------
const $=i=>document.getElementById(i), cv=$('c'), g=cv.getContext('2d'), gl=$('gl');
const INK='#16110f', RED='#e5261f', YEL='#ffc814', DISP='"Dela Gothic One","Hiragino Sans",sans-serif', POP='"Mochiy Pop One","Hiragino Maru Gothic ProN",sans-serif';
const W=400; let H=780, K=1, calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0], lerp=(a,b,t)=>a+(b-a)*t, ease=t=>t*t*(3-2*t);
const yen=n=>'¥'+Math.round(n).toLocaleString('en-US');
const store={get(k,d){try{return localStorage.getItem('sbs-'+k)??d}catch{return d}},set(k,v){try{localStorage.setItem('sbs-'+k,v)}catch{}}};
const R=new T3.WebGLRenderer({canvas:gl,antialias:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T3.PCFShadowMap;R.toneMapping=T3.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.autoClear=false;
const cam=new T3.PerspectiveCamera(62,1,.06,320),cam2=new T3.PerspectiveCamera(24,1,.05,60);
function fit(){
  const w=innerWidth,h=innerHeight; H=clamp(W*h/w,640,880); K=Math.min(w/W,h/H);
  const dw=W*K,dh=H*K,x=(w-dw)/2,y=(h-dh)/2,d=Math.min(devicePixelRatio||1,2);
  cv.width=dw*d;cv.height=dh*d;cv.scale_=K*d;R.setPixelRatio(d);R.setSize(dw,dh,false);cam.aspect=dw/dh;cam.updateProjectionMatrix();
  for(const e of[gl,cv,$('ui')])Object.assign(e.style,{left:x+'px',top:y+'px',width:dw+'px',height:dh+'px'});
}
addEventListener('resize',fit);fit();
// ---------- 2D lettering on top of the scene ----------
const fs=(f,lw=3)=>{if(f){g.fillStyle=f;g.fill()}if(lw){g.lineWidth=lw;g.strokeStyle=INK;g.stroke()}};
const B=(x,y,w,h,f,r=3,lw=3)=>{g.beginPath();g.roundRect(x,y,w,h,r);fs(f,lw)};
function T(s,x,y,z,o={}){
  g.save();g.translate(x,y);if(o.r)g.rotate(o.r);g.textAlign=o.a||'center';g.textBaseline='middle';
  g.font=z+'px '+(o.f||DISP);let w=g.measureText(s).width,m=o.max||W*.96;if(w>m)g.font=z*m/w+'px '+(o.f||DISP);
  g.lineJoin='round';if(o.o!==0){g.lineWidth=(o.o||z*.11)*2;g.strokeStyle='#16110fdd';g.strokeText(s,0,0)}
  if(o.w){g.lineWidth=o.w;g.strokeStyle='#fff';g.strokeText(s,0,0)}
  g.fillStyle=o.c||'#fff';g.fillText(s,0,0);g.restore()
}
let lineSeed=0;
function focus(cx,cy,inner,n,c,a=1){let s=lineSeed*9301+49297;const r=()=>(s=(s*9301+49297)%233280)/233280;g.globalAlpha=a;g.fillStyle=c;g.beginPath();
  for(let i=0;i<n;i++){const t=r()*6.283,w=.006+r()*.02,d=inner*(.9+r()*.6),Q=780;g.moveTo(cx+Math.cos(t)*d,cy+Math.sin(t)*d);g.lineTo(cx+Math.cos(t-w)*Q,cy+Math.sin(t-w)*Q);g.lineTo(cx+Math.cos(t+w)*Q,cy+Math.sin(t+w)*Q)}g.fill();g.globalAlpha=1}
// ---------- stages ----------
const stages=[
 {jp:'深夜3時',en:'3 AM, living room',say:'The in-laws are staying. So is their baby.',hw:.155,drift:.015,fuss:4.6,jump:.7,kick:.5,rush:.15,need:5.5,bang:'家、崩壊。',bangEn:'There goes the house.'},
 {jp:'満員電車',en:'The silent commuter train',say:'Nobody has spoken since 1987. Except this baby.',hw:.14,drift:.025,fuss:4,jump:.85,kick:.7,rush:.2,need:6,bang:'運転見合わせ。',bangEn:'Service is suspended.'},
 {jp:'重要会議',en:'Very important meeting',say:'The President brought his son. Nobody dares complain.',hw:.128,drift:.035,fuss:3.5,jump:1,kick:.9,rush:.25,need:6,bang:'会議、終了。',bangEn:'Meeting adjourned.'},
 {jp:'結婚式',en:'Your ex’s wedding',say:'Your ex has a baby now. It hates you.',hw:.118,drift:.045,fuss:3.1,jump:1.1,kick:1.1,rush:.3,need:6.5,bang:'式、中止。',bangEn:'The wedding is off.'},
 {jp:'大仏殿',en:'Temple of the Great Buddha',say:'1,200 years of silence. Then a tourist’s baby.',hw:.108,drift:.055,fuss:2.7,jump:1.2,kick:1.3,rush:.35,need:7,bang:'国宝、消滅。',bangEn:'National treasure, gone.'},
];
const LAUGH=['ユサユサ','ブルンッ','キャッキャ','タプンッ'],HARD=['ガクガク','ブンブンッ','グワングワン','ギュンッ'];

// ---------- sound ----------
const A={on:store.get('mute','0')!='1'};
A.init=()=>{if(A.c){A.c.resume?.();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=A.c=new C();
  A.m=c.createGain();A.m.gain.value=A.on?.7:0;const lim=c.createDynamicsCompressor();A.m.connect(lim);lim.connect(c.destination);
  const nb=A.nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // crying: buzzy voice through two formants, pulsing "waa waa"
  const o=c.createOscillator();o.type='sawtooth';o.frequency.value=470;const v=c.createOscillator(),vg=c.createGain();v.frequency.value=7;vg.gain.value=16;v.connect(vg);vg.connect(o.frequency);
  const w=c.createOscillator(),wg=c.createGain(),am=c.createGain();w.frequency.value=1.5;wg.gain.value=.5;am.gain.value=.5;w.connect(wg);wg.connect(am.gain);const wf=c.createGain();wf.gain.value=70;w.connect(wf);wf.connect(o.frequency);
  A.cry=c.createGain();A.cry.gain.value=0;for(const[f,q,a]of[[1050,5,1],[2900,7,.6]]){const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=q;const ga=c.createGain();ga.gain.value=a;o.connect(b);b.connect(ga);ga.connect(am)}am.connect(A.cry);A.cry.connect(A.m);
  const n=c.createBufferSource();n.buffer=nb;n.loop=true;A.wf=c.createBiquadFilter();A.wf.type='bandpass';A.wf.Q.value=1.4;A.w=c.createGain();A.w.gain.value=0;n.connect(A.wf);A.wf.connect(A.w);A.w.connect(A.m);
  [o,v,w,n].forEach(x=>x.start());c.resume?.();setInterval(A.tick,60)};
A.tone=(f,d,{t=0,ty='triangle',v=.3,to=f,at:a=.005}={})=>{const c=A.c;if(!c)return;const s=c.currentTime+t,o=c.createOscillator(),q=c.createGain();o.type=ty;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),s+d);q.gain.setValueAtTime(.0001,s);q.gain.exponentialRampToValueAtTime(v,s+a);q.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(q);q.connect(A.m);o.start(s);o.stop(s+d+.05)};
A.noise=(d,f,{t=0,v=.4,to=f,q=.8}={})=>{const c=A.c;if(!c)return;const s=c.currentTime+t,n=c.createBufferSource(),b=c.createBiquadFilter(),q2=c.createGain();n.buffer=A.nb;n.loop=true;b.type='lowpass';b.Q.value=q;b.frequency.setValueAtTime(f,s);b.frequency.exponentialRampToValueAtTime(to,s+d);q2.gain.setValueAtTime(v,s);q2.gain.exponentialRampToValueAtTime(.0001,s+d);n.connect(b);b.connect(q2);q2.connect(A.m);n.start(s,Math.random());n.stop(s+d)};
A.taiko=(v=.7,t=0)=>{A.tone(150,.35,{t,ty:'sine',to:48,v});A.noise(.08,1500,{t,v:v*.35,to:300})};
A.pon=(f=620,t=0)=>A.tone(f,.16,{t,ty:'sine',to:f*1.35,v:.35});
A.gaan=()=>{for(const f of[98,104,147,208,311])A.tone(f,1.5,{ty:'sawtooth',v:.09});A.taiko(.8)};
A.giggle=()=>{for(let i=0;i<4;i++)A.tone(820+i%2*170,.09,{t:i*.1,to:1150,v:.12})};
A.burp=()=>{const c=A.c;if(!c)return;const s=c.currentTime,o=c.createOscillator(),m=c.createOscillator(),mg=c.createGain(),f=c.createBiquadFilter(),q=c.createGain(),D=3.1;
  o.type='sawtooth';o.frequency.setValueAtTime(62,s);o.frequency.linearRampToValueAtTime(118,s+.5);o.frequency.linearRampToValueAtTime(74,s+1.8);o.frequency.linearRampToValueAtTime(40,s+D);
  m.type='square';m.frequency.setValueAtTime(31,s);m.frequency.linearRampToValueAtTime(15,s+D);mg.gain.value=26;m.connect(mg);mg.connect(o.frequency);
  f.type='bandpass';f.Q.value=1.6;f.frequency.setValueAtTime(330,s);f.frequency.linearRampToValueAtTime(820,s+.6);f.frequency.linearRampToValueAtTime(360,s+D);
  q.gain.setValueAtTime(.001,s);q.gain.linearRampToValueAtTime(1.5,s+.06);q.gain.setValueAtTime(1.5,s+D-.7);q.gain.linearRampToValueAtTime(.001,s+D);o.connect(f);f.connect(q);q.connect(A.m);o.start(s);m.start(s);o.stop(s+D);m.stop(s+D);
  A.noise(2.6,900,{v:.5,to:90});A.taiko(1)};
const RIFF=[0,0,1,0,3,0,2,1, 0,0,4,3,2,0,1,0],SC=[330,349,440,494,523];let step=0,nextT=0;
A.tick=()=>{const c=A.c;if(!c||!A.music){nextT=0;return}if(nextT<c.currentTime)nextT=c.currentTime+.05;while(nextT<c.currentTime+.15){const d=nextT-c.currentTime,i=step%16,sp=A.fast?.1:.115;
  if(i%4==0)A.taiko(.32,d);if(i%8==6)A.taiko(.18,d);const n=RIFF[i];if(n||i%4==0)A.tone(SC[n]*(step%64>47?1.5:1),.16,{t:d,ty:'sawtooth',v:.05});if(i%2)A.tone(1900,.03,{t:d,ty:'square',v:.02});step++;nextT+=sp}};
A.level=(cry,E)=>{if(!A.c)return;const t=A.c.currentTime;A.cry.gain.setTargetAtTime(cry*.55,t,.08);A.w.gain.setTargetAtTime(clamp(E)*.3,t,.05);A.wf.frequency.setTargetAtTime(300+E*1500,t,.05)};
const drawMute=()=>$('mw').setAttribute('d',A.on?'M18 9q3 4 0 8M21 6q5 7 0 14':'M18 9l6 8M24 9l-6 8');drawMute();
$('mute').onclick=()=>{A.on=!A.on;store.set('mute',A.on?'0':'1');if(A.m)A.m.gain.value=A.on?.7:0;drawMute()};
document.addEventListener('visibilitychange',()=>{document.hidden?A.c?.suspend():A.c?.resume();last=0});


A.crash=(v=1,t=0)=>{A.noise(1.3,3200,{t,v:.55*v,to:120,q:.6});A.taiko(.8*v,t);for(let i=0;i<7;i++)A.noise(.07,rnd(700,4200),{t:t+rnd(.03,.9),v:.3*v,to:300,q:3})};

// ---------- input: motion sensor, with drag as the fallback ----------
let sens=+store.get('sens','1'),E=0,mAcc=0,mN=0,mLast=-1e9,mVal=0,grav=null,seen=false,drag=null,dVal=0,fx=0,fy=0,ax=0,ay=0;
//CTL
// The meter is a loose spring, not a readout: it lags your hand, overshoots, and gets livelier as the burp fills.
// The green zone keeps moving, and every few seconds the baby squirms: the meter gets kicked and the zone jumps.
let Ev=0,drv=0,zc=.5,zt=.5,fuT=3,fuW=0,fuD=1;
const SP={k:24,c:3.6};
function swing(dt,v){drv+=(Math.min(1.5,v)-drv)*(1-Math.exp(-dt/.1));
  if(st!='play'){E+=(Math.min(1.25,drv)-E)*(1-Math.exp(-dt/.2));Ev=0;return}
  const s=stages[si],aim=Math.min(1.4,Math.pow(drv,1.25)*1.06*(1+s.rush*G));
  Ev+=((aim-E)*SP.k-Ev*SP.c)*dt;E+=Ev*dt;if(E<0){E=0;Ev=0}if(E>1.3){E=1.3;Ev=Math.min(0,Ev)}}
function newZone(){const s=stages[si];zc=zt=.5;fuT=s.fuss*.8;fuW=0;zone=[zc-s.hw,zc+s.hw]}
function moveZone(dt){const s=stages[si];fuT-=dt;
  if(fuW>0){fuW-=dt;if(fuW<=0){const lo=.3+s.hw,hi=.92-s.hw;let n=zt+fuD*(.14+Math.random()*.16)*s.jump;if(n<lo||n>hi)n=zt-fuD*.2*s.jump;zt=clamp(n,lo,hi);Ev+=-fuD*s.kick;fuT=s.fuss*(.75+Math.random()*.5);onKick()}}
  else if(fuT<=0){fuW=.5;fuD=zt>.68?-1:zt<.48?1:Math.random()<.5?-1:1;onFuss()}
  zc+=(zt-zc)*(1-Math.exp(-dt*3.2));const c=zc+Math.sin(t*1.3)*s.drift;zone=[c-s.hw,c+s.hw]}
//END
const FULL=[13,19,28]; // average m/s² that counts as "100%"
function onMotion(e){let a=e.acceleration;const G=e.accelerationIncludingGravity;
  if(!a||a.x==null){if(!G||G.x==null)return;grav=grav||{x:G.x,y:G.y,z:G.z};for(const k of['x','y','z'])grav[k]+=(G[k]-grav[k])*.1;a={x:G.x-grav.x,y:G.y-grav.y,z:G.z-grav.z}}
  seen=true;mAcc+=Math.hypot(a.x,a.y,a.z);mN++;mLast=performance.now();fx+=a.x;fy-=a.y+a.z*.4}
cv.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY,ox:0,oy:0,d:0};try{cv.setPointerCapture(e.pointerId)}catch{}skip()});
cv.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const x=(e.clientX-drag.x)/K,y=(e.clientY-drag.y)/K;drag.d+=Math.hypot(x,y);drag.ox=clamp(drag.ox+x,-90,90);drag.oy=clamp(drag.oy+y,-110,80);drag.x=e.clientX;drag.y=e.clientY});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(drag?.id===e.pointerId)drag=null});
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
function readInput(dt){
  if(mN){mVal=mAcc/mN/FULL[sens];ax=clamp(fx/mN,-45,45);ay=clamp(fy/mN,-45,45);mAcc=mN=fx=fy=0}else if(performance.now()-mLast>150)mVal=ax=ay=0;
  const sp=drag?drag.d/Math.max(dt,.004)/(1500*[.75,1,1.35][sens]):0;if(drag)drag.d=0;dVal+=(sp-dVal)*(1-Math.exp(-dt/.06));
  swing(dt,Math.max(mVal,dVal));
  // the mochi baby hangs on a spring
  const k=170,c=9;const pw=950*19/FULL[sens];bb.vx+=(ax*pw-k*bb.x-c*bb.vx)*dt;bb.vy+=(ay*pw-k*bb.y-c*bb.vy)*dt;
  if(drag){bb.vx+=((drag.ox-bb.x)*900-bb.vx*30)*dt;bb.vy+=((drag.oy-bb.y)*900-bb.vy*30)*dt}
  bb.x=clamp(bb.x+bb.vx*dt,-95,95);bb.y=clamp(bb.y+bb.vy*dt,-95,95);
  bb.lx+=(bb.x-bb.lx)*(1-Math.exp(-dt*11));bb.ly+=(bb.y-bb.ly)*(1-Math.exp(-dt*11));
}


// ---------- scene ----------
const bb={x:0,y:0,vx:0,vy:0,lx:0,ly:0};
const scene=new T3.Scene();scene.fog=new T3.Fog('#ffffff',45,150);
const hemi=new T3.HemisphereLight('#fff','#987',1.4),sun=new T3.DirectionalLight('#fff',2.6),lamp=new T3.PointLight('#fff',5,9,1.6);scene.add(hemi,sun,sun.target,lamp);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.035;sun.shadow.bias=-.0004;
{const s=new T3.Scene(),m=(c,i)=>new T3.MeshBasicMaterial({color:new T3.Color(c).multiplyScalar(i),side:2});s.add(new T3.Mesh(new T3.SphereGeometry(10),m('#8a8176',.55)));const p=(x,y,z,w,h,i,c='#fff3e0')=>{const q=new T3.Mesh(new T3.PlaneGeometry(w,h),m(c,i));q.position.set(x,y,z);q.lookAt(0,0,0);s.add(q)};p(0,8,2,8,5,6);p(-8,2,2,3,6,4,'#dfeaff');p(8,2,0,3,6,3);p(0,1,9,5,3,2);const pm=new T3.PMREMGenerator(R);scene.environment=pm.fromScene(s,.03).texture;scene.environmentIntensity=.55}
const baby=makeBaby(),BS=.108,babyG=new T3.Group();baby.g.scale.setScalar(BS);babyG.add(baby.g);scene.add(babyG);
const flame=new T3.Group();for(let i=0;i<9;i++){const m=new T3.Mesh(new T3.SphereGeometry(.1,14,10),new T3.MeshBasicMaterial({color:['#ffffff','#fff3a0','#ffd23a','#ffab22','#ff7a18','#f24a14','#b8b2ac','#a8a29c','#98928c'][i],transparent:true,opacity:i>5?.75:1}));flame.add(m)}flame.visible=false;babyG.add(flame);
const ring=new T3.Mesh(new T3.SphereGeometry(1,40,24),new T3.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,side:2,depthWrite:false}));scene.add(ring);
const pt=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),r=q.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.45,'#ffffffa0');r.addColorStop(1,'#fff0');q.fillStyle=r;q.fillRect(0,0,64,64);return new T3.CanvasTexture(c)})();
const puffs=[];for(let i=0;i<60;i++){const m=new T3.Sprite(new T3.SpriteMaterial({map:pt,color:'#cfc4b2',transparent:true,opacity:0,depthWrite:false}));m.visible=false;scene.add(m);puffs.push({m,t:9,l:1,v:V(0,0,0)})}
let pi=0;const puff=(x,y,z,s,l=1.6,c='#cfc4b2',vy=.8)=>{const p=puffs[pi++%puffs.length];p.t=0;p.l=l;p.s=s;p.m.position.set(x,y,z);p.m.material.color.set(c);p.v.set(rnd(-1,1),vy,rnd(-1,1));p.m.visible=true};
let me,w=null;const cache={};const getStage=i=>cache[i]??=buildStage(i);
const PZ=.78,CZ=1.36,CY=1.52,BY=1.235; // baby distance, eye position
function setWorld(x){if(w)scene.remove(w.g);w=x;scene.add(w.g);scene.fog.color.set(w.fog);const l=w.light;hemi.color.set(l.hemi[0]);hemi.groundColor.set(l.hemi[1]);hemi.intensity=l.hemi[2];sun.color.set(l.sun[0]);sun.intensity=l.sun[1];sun.userData=l.sun[2];lamp.color.set(l.lamp[0]);lamp.intensity=l.lamp[1];lamp.position.set(...l.lamp[2]);resetWorld()}
function resetWorld(){for(const s of w.shell){s.o.position.copy(s.p);s.o.quaternion.copy(s.q);s.on=0;s.a=s.av=s.fall=0;s.v=s.flat=null}
  for(const e of[...w.items,...w.extra,...w.people]){e.o.position.copy(e.p0);e.o.quaternion.copy(e.q0);e.v=null;e.hit=0;e.down=e.lie=e.flat=0}
  for(const e of w.people){e.sh=0;e.p.shock(0);e.p.pose({...POSE[e.base]},true);if(e.p.hair){e.p.hair.position.set(0,0,0);e.p.hair.rotation.set(0,0,0)}e.wig=0}
  w.slide=0;w.g.position.set(0,0,0);w.g.rotation.set(0,0,0)}
function light(out){const k=out?17:4.2,c=sun.shadow.camera;if(c.right!=k){c.left=c.bottom=-k;c.right=c.top=k;c.near=.5;c.far=out?70:14;c.updateProjectionMatrix()}const[a,b,d]=sun.userData;const s=out?6:1.15;sun.position.set(a*s,b*s,d*s-1);sun.target.position.set(0,0,-1.2);
  for(const s2 of w.shell)if(s2.kind!='wall'&&s2.o.children){const cs=out;s2.o.traverse(m=>{if(m.isMesh)m.castShadow=cs})}else s2.o.traverse(m=>{if(m.isMesh)m.castShadow=out})}
// two-bone reach so the player's hands stay glued to the baby
const qa=new T3.Quaternion(),hand=new T3.Object3D();
function hold(dt){const p=me,P={...POSE.stand,fing:{e:[.1,0,-.95]},fin2:{e:[0,0,-1.1]},thum:{e:[.2,-.5,.3]}};P.fing=undefined;P.fin2=undefined;
  for(const s of'LR'){const k=s=='L'?1:-1,J=n=>p.J[p.c.bones.indexOf(n+s)],S=J('arm').clone(),a=J('fore').distanceTo(S),b=J('hand').distanceTo(J('fore'));S.y+=p.y;
    const t=V(-k*.108,-.17,.07).applyQuaternion(hand.quaternion).add(hand.position);p.root.worldToLocal(t);const d=t.clone().sub(S),L=Math.min(d.length(),a+b-.004),u=d.normalize(),c=clamp((a*a+L*L-b*b)/(2*a*L),-1,1),pole=V(k*.75,-.9,-.1);pole.addScaledVector(u,-pole.dot(u)).normalize();
    const e=u.clone().multiplyScalar(c).addScaledVector(pole,Math.sqrt(1-c*c)),h=u.clone().multiplyScalar(L).addScaledVector(e,-a);P['arm'+s]=e.toArray();P['fore'+s]=h.toArray();P['hand'+s]=[-k*.3,.45,1];P['fing'+s]={e:[0,k*.75,0]};P['fin2'+s]={e:[0,k*1.0,0]}}
  P.head={e:[.12,0,0]};p.pose(P);p.step(dt,60)}

// ---------- game state ----------
let st='title',si=0,tS=0,t=0,last=0,G=0,Ht=0,left=0,shock=0,shV=0,total=0,mult=null,pops=[],cut=null,shk=0,flash=0,dmg=0,sfxT=0,cutN=0,stillT=0,stopB=0,zone=[.3,.7],gigT=0,done=false,rk=null,order=[],shot=0,slow=1,busyLoad=false,grabT=-1,snap=false,again=-1;
const CUT2=[0,0,1,0,2],BACK=['かえして!!','GIVE HIM BACK!'],par=()=>w.people.find(e=>e.par);
const best=()=>+store.get('best','0'),TIME=24;
function go(s){st=s;tS=0;done=false;if(s!='result')shot=0}
function show(id){for(const e of document.querySelectorAll('.scr'))e.classList.toggle('on',e.id==id);$('mute').style.display=id?'none':'block'}
async function startStage(i){if(busyLoad)return;busyLoad=true;const ld=setTimeout(()=>$('load').style.display='flex',150);let x;try{x=await getStage(i)}finally{clearTimeout(ld);$('load').style.display='none';busyLoad=false}
  si=i;if(w!=x)setWorld(x);else resetWorld();G=Ht=shock=shV=dmg=0;cutN=0;pops=[];cut=null;rk=null;left=TIME;mult=null;drag=null;newZone();babyG.visible=true;flame.visible=false;me.root.visible=true;show(null);go('intro');grabT=-1;snap=false;if(again==i)tS=1.9;again=-1;A.music=false;A.gaan();getStage((i+1)%5).catch(()=>{})}
function skip(){if(st=='burp'&&tS>6.5)finish();else if((st=='over'||st=='cry')&&tS>3)finish()}
const pop=(s,x,y,z,o={})=>pops.push({s,x,y,z,t:0,l:.7,r:rnd(-.25,.25),c:'#fff',...o});
const boom=n=>{shk=Math.max(shk,calm?n*.2:n)};
// everything loose gets thrown; walls topple off their hinges; the roof goes last
function blast(pow,roof=.25,walls=.12){const c=V(0,1.0,PZ);
  for(const e of[...w.items,...w.people,...w.extra]){const p=e.o.position,d=p.clone().sub(c);d.y=0;d.normalize();const heavy=e.kind=='junk'?.55:e.k>2?.5:e.kind=='person'?.85:1;e.v=V(d.x*pow*.62+rnd(-1,1),pow*rnd(.55,.95),d.z*pow*.8+rnd(-1,.6)).multiplyScalar(heavy);e.w=V(rnd(-5,5),rnd(-4,4),rnd(-5,5)).multiplyScalar(e.kind=='person'?.55:e.kind=='junk'?.35:1);e.fl=Math.random();e.down=0}
  for(const s of w.shell){s.on=-(s.kind=='wall'?walls+Math.random()*.16:roof+Math.random()*.14);s.pow=pow}}
const qd=new T3.Quaternion(),eu=new T3.Euler();
const ground=(x,z)=>w.tower&&(Math.abs(x)>3.1||z<-5.4||z>3.5)?w.tower:(Math.abs(x)>3.9||z<-7.4||z>3.5)?-.5:0;
function spin(o,v,dt){const a=v.length()*dt;if(a>1e-5)o.quaternion.premultiply(qd.setFromAxisAngle(v.clone().normalize(),a))}
function physics(dt){
  for(const e of[...w.items,...w.people,...w.extra]){if(!e.v)continue;const o=e.o,p=o.position;e.v.y-=9.8*dt;p.addScaledVector(e.v,dt);if(!e.down)spin(o,e.w,dt);const gy=ground(p.x,p.z)+(e.kind=='person'?.12*e.k:.01);
    if(p.y<gy){p.y=gy;if(e.v.y<-1.4){if(e.r>.2&&gy>-3)puff(p.x,gy+.1,p.z,.35*(e.k||1));e.v.y*=-.32;e.v.x*=.6;e.v.z*=.6;e.w.multiplyScalar(.5)}else{e.v.set(0,0,0);e.w.multiplyScalar(0);e.down=1}
      if(e.kind=='person'&&!e.lie){e.lie=1;const f=e.fl<.6?-1:1;e.q=new T3.Quaternion().setFromEuler(eu.set(f*1.5,e.yaw+rnd(-1,1),0,'YXZ'));if(f>0)e.q.setFromEuler(eu.set(1.5,rnd(-3,3),0,'YXZ'))}}
    if(e.kind=='person'){if(e.lie){o.quaternion.slerp(e.q,1-Math.exp(-dt*9))}
      e.pt=(e.pt||0)-dt;if(e.pt<0){e.pt=.16;if(!e.lie){const r=()=>rnd(-1,1);e.p.pose({arm:[rnd(.2,1),rnd(-.6,1),r()],fore:[rnd(-.3,1),r(),r()],thigh:[rnd(0,.5),-1,rnd(-.3,1)],shin:[rnd(-.2,.3),-1,rnd(-1,.1)],head:{e:[rnd(-.3,.3),rnd(-.4,.4),0]}})}else if(!e.flat){e.flat=1;e.p.pose({arm:[.9,rnd(-.8,.8),.05],fore:[.7,rnd(-.6,.9),.1],thigh:[.25,-1,0],shin:[.1,-1,-.1]})}}
      e.p.step(dt,10);}}
  for(const s of w.shell){if(!s.on)continue;if(s.on<0){s.on=Math.min(0,s.on+dt)||1;if(s.on<0)continue;s.av=.5+s.pow*.16;if(s.kind!='wall'){s.v=V(s.p.x*.9+rnd(-1,1),s.pow*(s.kind=='roof'?1.0:.8),(s.p.z+2)*.8+rnd(-1,1)-1.5);if(s.kind=='roof'){s.v.x=Math.sign(s.p.x||rnd(-1,1))*rnd(4.2,6);s.v.z=-rnd(1,4);s.v.y*=1.15}else{s.v.x=(Math.random()<.5?-1:1)*rnd(3.8,6);s.v.z=-rnd(2,6)}s.w=V(rnd(-1,1),rnd(-.5,.5),rnd(-1,1)).multiplyScalar(s.kind=='roof'?.8:1.3)}}
    if(s.kind=='wall'){if(s.a>=1.57)continue;s.av+=dt*(1.2+Math.sin(s.a)*6);s.a+=s.av*dt;if(s.a>=1.57){s.a=1.57;if(!w.tower){puff(s.p.x*1.5,.1,s.p.z,.6);boom(7);A.crash(.25)}}
      const sgn=s.dir;qd.setFromAxisAngle(s.ax=='x'?V(1,0,0):V(0,0,1),s.ax=='x'?sgn*s.a:-sgn*s.a);s.o.quaternion.copy(s.q).premultiply(qd);if(w.tower&&s.a>1){s.fall=(s.fall||0)+dt*9;s.o.position.y-=s.fall*dt;if(s.ax=='x')s.o.position.z+=sgn*dt*2;else s.o.position.x+=sgn*dt*2;if(s.a>=1.57)s.a=1.56}else s.o.position.y=s.p.y-s.a/1.57*.42}
    else{s.v.y-=9.8*dt;s.o.position.addScaledVector(s.v,dt);spin(s.o,s.w,dt);const gy=ground(s.o.position.x,s.o.position.z)+.25;if(s.o.position.y<gy){s.o.position.y=gy;if(s.v.y<-2){boom(9);A.crash(.5);for(let i=0;i<4;i++)puff(s.o.position.x+rnd(-1,1),gy,s.o.position.z+rnd(-1,1),.9)}s.v.multiplyScalar(0);s.w.multiplyScalar(.0);s.flat=new T3.Quaternion().setFromEuler(eu.set(s.o.up.clone().applyQuaternion(s.o.quaternion).y<0?Math.PI:0,0,0))}if(s.flat)s.o.quaternion.slerp(s.flat,1-Math.exp(-dt*7))}}}

const annoy=()=>clamp((tS-.6)/2.6);
function onFuss(){pop('ジタバタ!',200,H*.51,46,{c:'#ffd75e',l:.8,r:0});pop('Squirm!',200,H*.51+36,20,{c:'#ffd75e',l:.8,r:0});A.taiko(.5)}
function onKick(){bb.vx+=rnd(-1,1)>0?900:-900;bb.vy-=500;boom(7);navigator.vibrate?.(60)}
function update(dt0){
  t+=dt0;tS+=dt0;readInput(dt0);const s=stages[si],dt=dt0;shk*=Math.exp(-dt*5);flash=Math.max(0,flash-dt*3);
  const hit=st=='play'||st=='stop';
  let want=st=='play'?clamp(E*1.25-.06):st=='stop'?1:st=='over'||st=='cry'||st=='burp'?1:.02;
  shV+=((want-shock)*120-shV*13)*dt;shock=clamp(shock+shV*dt,0,1.2);
  let cry=0;
  if(st=='intro'){const an=annoy();cry=grabT<0?.35+an*.65:.3;
    if(!snap&&an>=1){snap=true;pop('ブチッ!!',200,H*.3,84,{c:'#ff6a55',l:.8});flash=.5;boom(18);A.taiko(1);navigator.vibrate?.(80)}
    if(grabT<0&&tS>.9&&(E>.24||tS>7)){grabT=tS;snap=true;pops=[];pop('よこせ!!',200,H*.24,88,{l:.75});pop('GIVE ME THAT!',200,H*.24+56,24,{l:.75,r:0});A.noise(.3,500,{v:.6,to:4200});A.taiko(1);boom(14)}
    if(grabT>=0&&tS-grabT>.8){go('play');A.music=true;A.taiko(1);pop('ゆらせ!!',200,H*.34,76,{c:'#fff',l:1})}}
  if(st=='play'){
    left-=dt;moveZone(dt);A.fast=left<8;
    const inz=E>=zone[0]&&E<=zone[1];
    if(inz)G+=dt/s.need;else if(E<zone[0]){G=Math.max(0,G-dt*.06);cry=1-E/zone[0]*.6}
    if(E>zone[1])Ht+=dt*(.18+(E-zone[1])*1.5);else Ht=Math.max(0,Ht-dt*.2);
    sfxT-=dt*(1+E*3);if(E>.2&&sfxT<0){sfxT=.9;pop(pick(E>zone[1]?HARD:LAUGH),pick([rnd(40,110),rnd(290,360)]),H*rnd(.5,.66),24+E*26,{c:E>zone[1]?'#ff6a55':'#fff'})}
    gigT-=dt;if(inz&&gigT<0){gigT=.9;A.giggle()}
    if(G>(cutN+1)/3&&cutN<2){cut={e:cutN?w.people[CUT2[si]]:par(),t:0,d:cutN%2?-1:1};cutN++;A.gaan();boom(9)}
    if(Ht>=1)fail('over');else if(G>=1){G=1;go('stop');stillT=0;A.music=false;A.level(0,0);A.taiko(1);A.pon(900,.02);boom(14);flash=.6;cut=null}
    else if(left<=0)fail('cry')}
  if(st=='stop'){if(E<.17){stillT+=dt;if(stillT>.65){stopB=clamp(1-(tS-.65-.45)/1.8);go('burp');A.pon(500)}}else stillT=0;if(tS>3)fail('over')}
  slow=1;
  if(st=='burp'){
    if(tS>1.35&&!done){done=true;mult={t:left/TIME,s:stopB,c:1-Ht};blast(6.2,1.25,.75);A.burp();boom(34);flash=.9;navigator.vibrate?.([60,30,500]);order=[...w.items,...w.people].sort((a,b)=>(a.kind=='person')-(b.kind=='person'))}
    if(done){const q=tS-1.35;slow=q<.12?1:q<2.5?.2:q<4.6?.5:.8;if(q<2.5)boom(8);const i=Math.floor((q-.4)/.3);for(let j=0;j<=i&&j<order.length;j++){const e=order[j];if(!e.hit){e.hit=tS;dmg+=e.val;A.pon(520+j*45);A.tone(1400+j*60,.1,{t:.05,v:.1})}}
      if(q>2.5&&shot<1){shot=1;A.crash(1);boom(20);flash=.35}physics(dt*slow)}
    if(tS>10.2)finish()}
  if(st=='over'){if(tS>1&&!done){done=true;A.noise(3,2500,{v:.9,to:200});A.tone(160,2.6,{ty:'sawtooth',to:1500,v:.2});boom(26);flash=.8;rk={y:0,v:1};flame.visible=true;blast(2.6,9e9,9e9);for(const q of w.shell)if(q.kind!='wall')q.on=-rnd(.62,.8);navigator.vibrate?.(400)}
    if(rk){rk.v+=dt*(tS>1.8?8:4);rk.y+=rk.v*dt;slow=.6;physics(dt*slow);if(tS>1.8&&shot<1){shot=1;A.crash(1);boom(16)}if(shot&&Math.random()<dt*40)puff(babyG.position.x+rnd(-.1,.1),babyG.position.y-.5,babyG.position.z,rnd(.3,.55),2.2,'#ffffff',-.3)}
    if(done&&tS>4.3&&!rk.k){rk.k=1;babyG.visible=false;A.tone(2400,1.1,{ty:'sine',v:.25});A.tone(3600,1,{t:.08,ty:'sine',v:.12})}if(tS>6)finish()}
  if(st=='cry'){cry=1.5;boom(6);if(tS>.5&&!done){done=true;blast(4.4,9e9,1.2);A.crash(.8);boom(20)}if(done){slow=tS<2.2?.3:.8;physics(dt*slow)}if(tS>4.8)finish()}
  A.level(hit||st=='intro'||st=='cry'?cry:0,hit?E:0);
  for(const p of pops)p.t+=dt;pops=pops.filter(p=>p.t<p.l);if(cut&&(cut.t+=dt)>1.25)cut=null}
function fail(k){go(k);A.music=false;A.taiko(1);cut=null;G=Math.min(G,.99)}

const RANK=[[0,'見習い','Concerned bystander'],[2.8e9,'騒音の達人','Certified public nuisance'],[4.6e9,'ゲップ王','King of Burps'],[5.8e9,'伝説の子守り','Legendary uninvited babysitter']];
function finish(){const ok=st=='burp';if(st=='result')return;const k=st;go('result');A.level(0,0);
  const L=$('rl');L.replaceChildren();const li=(a,b)=>{const e=document.createElement('li');for(const q of[a,b]){const x=document.createElement('span');x.textContent=q;e.append(x)}L.append(e)};
  if(ok){const sum=[...w.items,...w.people].reduce((a,e)=>a+e.val,0),m=1+mult.t+mult.s*2+mult.c,sc=sum*m;total+=sc;
    const gr=m>3.9?['神!','Divine']:m>3.1?['お見事!','Magnificent']:m>2.2?['いい感じ!','Nicely shaken']:['ギリギリ!','Barely'];
    $('rj').textContent=gr[0];$('re').textContent=gr[1];$('rt').textContent=pick(['You hand him back. He feels much better. Nothing else does.','“Here. All done.” The parents have no words.','He has stopped crying. Now everyone else has started.']);
    li('Damage to the room',yen(sum));li('Speed',`+${mult.t.toFixed(2)}`);li('Sudden stop',`+${(mult.s*2).toFixed(2)}`);li('Restraint',`+${mult.c.toFixed(2)}`);$('rs').textContent=yen(sc);A.taiko(1);[523,659,784,1047].forEach((f,i)=>A.tone(f,.4,{t:i*.1,v:.2}));
    nextFn=si<4?()=>startStage(si+1):ending;btn(si<4?'次へ!':'結果!',si<4?'Next: '+stages[si+1].en:'See your final rank')}
  else{A.gaan();const o=k=='over';$('rj').textContent=o?'やりすぎ!!':'足りない!!';$('re').textContent=o?'Too much shaking':'Not enough shaking';
    $('rt').textContent=o?pick(['Their baby has left the atmosphere. The parents would like a word.','Their baby is now a satellite. He waves every 90 minutes.','Their baby has reached the Moon and is annoying it instead.']):pick(['The crying was heard in Osaka. You are in Tokyo.','“You’re just not good with kids,” says the parent.','Windows broke. So did you.']);
    li('Burp power',Math.round(G*100)+'%');li('Hint',o?'Ease off early, it overshoots':'Chase the green when it jumps');$('rs').textContent='';nextFn=()=>{again=si;startStage(si)};btn('もう一回!','Try again')}
  show('result')}
let nextFn=()=>{};function btn(a,b){const n=$('next');n.textContent=a;const s=document.createElement('small');s.textContent=b;n.append(s)}
$('next').onclick=()=>{A.init();nextFn()};
function ending(){const r=RANK.filter(x=>total>=x[0]).pop(),nb=total>best();if(nb)store.set('best',Math.round(total));$('rj').textContent=r[1];$('re').textContent=r[2];$('rt').textContent='Five buildings destroyed. One happy baby. You are banned from Japan.';
  $('rl').replaceChildren();const e=document.createElement('li');e.textContent=nb?'New record!':'Best: '+yen(best());$('rl').append(e);$('rs').textContent=yen(total);nextFn=async()=>{total=0;setWorld(await getStage(0));babyG.visible=true;flame.visible=false;st='title';show('title')};btn('タイトルへ','Back to title');A.gaan()}

// ---------- staging the 3D scene ----------
const FZ=-.16,CRADLE={arm:[.3,-.8,.45],fore:[-.34,.12,.9],hand:[-.55,.1,.8]}; // where the parent stands before you grab the baby
const look=V(0,0,0),cp=V(0,0,0),tv=V(0,0,0);let fov=62;
function pose3(dt){
  const inz=E>=zone[0]&&E<=zone[1],q=tS-1.35;
  let mood=st=='title'?(t%6<4?'smug':'cry'):st=='intro'?'cry':st=='play'?(E>zone[1]||Ht>.55?'dizzy':inz?'happy':E>zone[0]*.75?'smug':'cry'):st=='stop'?'puff':st=='burp'?(done?(q>3.6?'bliss':'burp'):'puff'):st=='over'?(done?'happy':'dizzy'):st=='cry'?'cry':($('rs').textContent?'bliss':'smug');
  const heat=st=='over'?(done?.3:1):st=='stop'?.35:Ht,bx=st=='title'?Math.sin(t*2.2)*12:bb.x,by=st=='title'?Math.sin(t*4.4)*5:-bb.y;
  const jt=(st=='over'&&!done)?rnd(-.012,.012):0;
  babyG.position.set(bx*.0019+jt,BY+by*.0016,PZ-.02);babyG.rotation.set(clamp(-bb.vy/3800,-.28,.28),clamp(bb.vx/5200,-.22,.22),clamp(-bb.vx/3600,-.34,.34));
  const sp=Math.hypot(bb.vx,bb.vy),sq=clamp(sp/5200,0,.24),ver=Math.abs(bb.vy)/(sp+1);baby.g.scale.set(BS*(1+sq*(1-2*ver)),BS*(1+sq*(2*ver-1)),BS*(1-sq*.3));
  if(mood=='puff'){const z=1.06+Math.sin(t*50)*.008;baby.g.scale.multiplyScalar(z)}
  if(rk){babyG.position.y+=rk.y;babyG.rotation.set(0,rk.y*.5,0);flame.children.forEach((m,i)=>{m.position.set(rnd(-.02,.02),-.33-i*.11,rnd(-.02,.02));m.scale.setScalar((1.25-Math.abs(i-3)*.09)*rnd(.85,1.15))})}
  baby.set(mood,t,dt,{heat,lx:clamp((bb.lx-bb.x)*.012,-.5,.5),ly:clamp((bb.y-bb.ly)*.012,-.5,.5)});
  const P0=par(),gt=st=='intro'?(grabT<0?-1:tS-grabT):9,got=ease(clamp((gt-.14)/.34)),off=ease(clamp((gt-.16)/.5));
  if(st=='intro'){const b=Math.sin(t*5)*.018;P0.o.position.set(lerp(0,P0.p0.x,off),P0.p0.y*off+Math.sin(off*3.14)*.35,lerp(FZ,P0.p0.z,off));P0.o.quaternion.identity().slerp(P0.q0,off);
    tv.set(Math.sin(t*2.5)*.02,1.17*P0.k+b,FZ+.33*P0.k);hand.position.copy(babyG.position);babyG.position.lerpVectors(tv,hand.position,got);babyG.position.y+=Math.sin(got*3.14)*.14;if(got<1)babyG.rotation.set(-.08,0,Math.sin(t*9)*.09*(1-got)+Math.sin(got*3.14)*.5)}
  if(rk){hand.position.set(0,BY,PZ-.02);hand.rotation.set(0,0,0)}else{hand.position.copy(babyG.position);hand.quaternion.copy(babyG.quaternion);if(gt<.14){tv.set(0,.7,CZ-.15);hand.position.lerpVectors(tv,babyG.position,gt<0?0:gt/.14)}}
  hold(dt);
  // bystanders: deadpan until you start shaking
  const play=st=='play'||st=='stop';
  for(const e of w.people){const live=!e.v,mine=e.par&&st=='intro'&&got<=0;const k=cut?.e==e?1.1:e.par&&live&&st!='title'?(mine?0:.95):live?clamp((shock-.18-e.delay)*1.5):1;e.sh+=(k-e.sh)*(1-Math.exp(-dt*(k>e.sh?16:6)));const sh=e.lie?Math.max(0,e.sh*.35):e.sh;e.p.shock(sh);
    tv.copy(e.o.position);tv.y+=(e.p.J[4].y+.1+e.p.y)*e.k;const dx=babyG.position.x-tv.x,dz=babyG.position.z-tv.z,dy=babyG.position.y-tv.y,ya=Math.atan2(dx,dz)-(mine?0:e.yaw);
    if(live){const mode=st=='title'?'base':e.sh>.45?'wild':(st=='intro'&&tS>1.1)||(st=='play'&&E<zone[0]*.6&&left<TIME-1.5)?'ears':'base';if(mode!=e.mode||e.mode==null){e.mode=mode}
      const P=mix({...POSE[e.base]},mode=='base'||mode=='ears'&&e.par?{}:mode=='ears'&&e.k<2?POSE.ears:mode=='wild'?POSE[e.wild]:{});P.head={e:[clamp(-dy*.35,-.2,.35)+(mode=='wild'?-.16+Math.sin(t*31+e.delay*50)*.03:0),clamp(ya,-.6,.6),0]};P.spine={e:[(P.spine?.e[0]||0),clamp(ya,-.35,.35)*.6,0]};if(mine){for(const k of['y','thigh','shin','foot'])delete P[k];Object.assign(P,POSE.stand,CRADLE);P.head={e:[.05,Math.sin(t*1.3)*.12,Math.sin(t*2.5)*.07]};P.spine={e:[-.04,Math.sin(t*2.5)*.06,0]}}e.p.pose(P);e.p.step(dt,mode=='wild'?15:7);
      const j=mode=='wild'&&play?Math.abs(Math.sin(t*17+e.delay*40))*.035*shock:0;if(!(e.par&&st=='intro'))e.o.position.y=e.p0.y+j*e.k}
    e.p.look(clamp(ya*.3,-.35,.35)+(e.sh>.6?Math.sin(t*37+e.delay*30)*.05:0),clamp(dy*.25,-.25,.25));
    if(e.p.c.name=='boss'&&e.p.hair){e.wig+=((e.sh>.5?1:0)-e.wig)*(1-Math.exp(-dt*12));e.p.hair.position.y=e.wig*(.13+Math.abs(Math.sin(t*11))*.05);e.p.hair.rotation.z=e.wig*Math.sin(t*13)*.35}}
  if(play)for(const e of w.items){e.o.position.y=e.p0.y+Math.random()*E*.022;e.o.rotation.z=(Math.random()-.5)*E*.06}
  if(w.straps)for(const[i,s]of w.straps.entries())s.rotation.z=Math.sin(t*2.6+i*.3)*.08-bb.x*.0035;
  for(const p of puffs){if(!p.m.visible)continue;p.t+=dt*slow;const a=p.t/p.l;if(a>1){p.m.visible=false;continue}p.m.position.addScaledVector(p.v,dt*slow);p.m.scale.setScalar(p.s*(1.2+a*3));p.m.material.opacity=.55*(1-a)}
  const rq=st=='burp'&&done?q*1.1%1.1:9;ring.visible=rq<1.1&&q<2.4;if(ring.visible){ring.position.copy(babyG.position);ring.scale.setScalar(.2+rq*6);ring.material.opacity=.1*(1-rq/1.1)}
  // camera
  let out=false;fov=62;
  if(st=='title'){const a=Math.sin(t*.22)*.16;cp.set(a,1.5,CZ+.22);look.set(a*.3,.62,-.6)}
  else if(st=='burp'&&done&&!shot){const a=clamp(q/2.5);cp.set(lerp(-1.15,-.7,a),lerp(1.35,1.9,a),lerp(2.45,2.8,a));look.set(.12,1.05,-.9);fov=70}
  else if((st=='burp'&&shot)||(st=='result'&&shot&&!rk)){const a=st=='result'?1:ease(clamp((q-2.5)/5)),an=lerp(.62,.28,a),d=(w.tower?13:12.5)*lerp(1,.66,a);cp.set(Math.sin(an)*d,lerp(3.4,3.2,a)+(si==4?1:0),Math.cos(an)*d-.5);look.set(0,lerp(2.1,1.0,a)+(si==4?.6:0),-.9);fov=54;out=true}
  else if(rk&&shot){const y=Math.min(babyG.position.y,26);cp.set(5.5,2.2,11.5);look.set(0,Math.max(2.6,y*.92),-.3);fov=58;out=true}
  else if(rk){cp.set(.35,1.5,2.75);look.set(0,1.25+Math.min(rk.y,1),.6)}
  else if(st=='cry'&&done){const a=clamp((tS-.5)/4);cp.set(lerp(.9,1.7,a),lerp(1.5,2.6,a),lerp(2.5,4.2,a));look.set(0,1,-.8);fov=70}
  else{const z=st=='stop'?clamp(tS*6)*.05:st=='burp'?ease(clamp(tS/1.2))*.2:st=='cry'?.1:0;cp.set(-bb.x*.0003,CY-z*.7-bb.y*.0002,CZ+.06-z);look.set(0,lerp(1.16,1.1,clamp(z*5)),-1+z*9*.2);if(st=='intro'){const a=ease(clamp(1-tS/1.5));cp.z+=a*.35;cp.y+=a*.12}}
  const sk=shk*(out?.006:.0011);cam.position.set(cp.x+rnd(-sk,sk),cp.y+rnd(-sk,sk),cp.z);cam.lookAt(look.x+rnd(-sk,sk),look.y+rnd(-sk,sk),look.z);if(cam.fov!=fov){cam.fov=fov;cam.updateProjectionMatrix()}
  const fp=cp.z<1.75&&!out&&!rk;for(const m of me.hide)m.visible=!fp;if(me.fp!==fp){me.fp=fp;me.skin.geometry=fp?me.cutG:me.full;me.skin.morphTargetInfluences=[0]}me.root.position.z=fp?CZ+.1:CZ+.02;if(st=='burp'&&done&&q<2.5)me.root.position.z=CZ+.02;
  if(out!=light.o||light.w!=w){light.o=out;light.w=w;light(out)}
}
const pj=V(0,0,0);const proj=(p,y=0)=>{pj.copy(p);pj.y+=y;pj.project(cam);return[(pj.x+1)*W/2,(1-pj.y)*H/2,pj.z<1]};

// ---------- 2D overlay ----------
function bubble(s,en,x,y,wild){const z=wild?19:15;g.font=z+'px '+POP;const bw=Math.max(g.measureText(s).width,(g.font='13px '+POP,g.measureText(en).width))+26,h=48;x=clamp(x,bw/2+6,W-bw/2-6);
  if(wild){g.beginPath();for(let i=0;i<28;i++){const a=i/28*6.283,q=i%2?1:1.26;g.lineTo(x+Math.cos(a)*bw*.6*q,y+Math.sin(a)*h*.62*q)}g.closePath();fs('#fffdf8',2.5)}else B(x-bw/2,y-h/2,bw,h,'#fffdf8',16,0);
  T(s,x,y-8,z,{f:POP,c:INK,o:0});T(en,x,y+12,13,{f:POP,c:INK,o:0})}
function gauge(){const x=34+(fuW>0&&!calm?Math.sin(t*70)*3:0),bw=332,y=58,h=20;const X=v=>x+4+clamp(v/1.2)*(bw-8);g.shadowColor='#0009';g.shadowBlur=8;B(x,y,bw,h,'#fff',10,0);g.shadowBlur=0;B(x+3,y+3,bw-6,h-6,'#2b2320',7,0);
  g.fillStyle='#3fa45b';g.fillRect(X(zone[0]),y+3,X(zone[1])-X(zone[0]),h-6);g.save();g.beginPath();g.roundRect(x+3,y+3,bw-6,h-6,7);g.clip();g.fillStyle='#b8392e';g.fillRect(X(zone[1]),y+3,bw,h-6);g.restore();
  const n=X(E);B(n-5,y-6,10,h+12,'#fff',5,2);
  const c=(X(zone[0])+X(zone[1]))/2;T('▲',c,y+h+9,13,{o:3});if(fuW>0&&Math.sin(t*30)>-.4)T(fuD>0?'▶▶':'◀◀',c+fuD*(X(zone[1])-X(zone[0]))*.5+fuD*26,y+h/2,17,{c:'#ffd75e',o:3});T(E<zone[0]?'もっとゆらす':E>zone[1]?'やりすぎ!':'いい感じ!',200,y+h+29,21,{o:4});T(E<zone[0]?'Shake more':E>zone[1]?'Too much!':'Just right',200,y+h+50,15,{f:POP,o:3.5});
  B(20,H-34,314,18,'#fff',9,0);B(23,H-31,308,12,'#2b2320',6,0);if(G>.02)B(23,H-31,308*clamp(G),12,Ht>.5?'#ff7a2a':'#f3c443',6,0);T('ゲップ Burp '+Math.round(G*100)+'%',177,H-48,15,{f:POP,o:3.5})}
function render(){
  R.clear();R.render(scene,cam);
  const k=cv.scale_;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(k,0,0,k,0,0);g.lineJoin='round';lineSeed=Math.floor(t*(calm?3:14))%50;
  const s=stages[si],q=tS-1.35;
  // close-up reaction strip: a second camera on one face
  if(cut){const a=cut.t<.14?cut.t/.14:cut.t>1.08?clamp(1-(cut.t-1.08)/.17):1,e=cut.e,y=H*.2,h=H*.27*a;if(h>6){e.p.B.head.getWorldPosition(tv);tv.y+=.035*e.k;const f=V(0,0,1).applyQuaternion(e.p.B.head.getWorldQuaternion(qa));const d=.86*e.k*(1-.14*clamp(cut.t*1.4));cam2.position.copy(tv).addScaledVector(f,d);cam2.position.x+=.1*cut.d;cam2.position.y-=.05;cam2.lookAt(tv.x+rnd(-.003,.003),tv.y+rnd(-.003,.003),tv.z);cam2.aspect=W/h;cam2.fov=26*h/(H*.27);cam2.updateProjectionMatrix();
      const pr=1,y0=(H-(y+(H*.27-h)/2)-h)*K;R.setScissorTest(true);R.setScissor(0,y0,W*K,h*K);R.setViewport(0,y0,W*K,h*K);baby.g.visible=me.root.visible=false;R.clear();R.render(scene,cam2);baby.g.visible=me.root.visible=true;R.setScissorTest(false);R.setViewport(0,0,W*K,H*K);
      const yy=y+(H*.27-h)/2;g.save();g.beginPath();g.rect(0,yy,W,h);g.clip();focus(200,yy+h/2,110,46,'#ffffff',.75);g.restore();g.fillStyle='#fff';g.fillRect(0,yy-4,W,5);g.fillRect(0,yy+h-1,W,5);T(e.s[0],200,yy+h-28,36*clamp(a+.1),{max:370});T(e.s[1],200,yy+h-7,17,{f:POP,o:4})}}
  if(st=='play'||st=='stop')focus(200,H*.55,250-E*50,Math.round(12+E*50),'#ffffff',clamp(E*.55-.12,0,.5));
  const bub=(i,wd,say)=>{const e=w.people[i];const[x,y]=proj(e.o.position,(e.p.J[4].y+.34+e.p.y)*e.k);const b=say||(wd?e.s:e.l);bubble(b[0],b[1],x,clamp(y-18,st=='intro'?172:150,H*.5),wd)};
  if(st=='intro'&&tS>1.1&&grabT<0){const pi=w.people.indexOf(par()),o=[0,1,2].filter(i=>i!=pi);bub([o[0],pi,o[1],pi][Math.min(3,Math.floor((tS-1.1)/.75))],false)}
  if(st=='play'&&!cut){const i=Math.floor(t/1.3)%w.people.length,e=w.people[i];if(shock>.55)bub(i,true);else if(e.par&&shock<.4)bub(i,true,BACK);else if(shock<.22)bub(i,false)}
  for(const p of pops){const q=Math.min(1,p.t*9),f=1+(1-q)*1.3;g.globalAlpha=clamp((p.l-p.t)*5);const hw=Math.min(188,p.s.length*p.z*.54+p.z*.2);T(p.s,clamp(p.x,hw,W-hw),p.y-p.t*18,p.z*f,{r:p.r,c:p.c,max:380});g.globalAlpha=1}
  if(st=='play'||st=='stop'){gauge();T(s.jp,20,26,20,{a:'left',o:4});T(Math.ceil(Math.max(0,left))+'',380,27,28,{a:'right',c:left<8?'#ff8a7a':'#fff',o:5});
    if(Ht>.25&&st=='play'){g.globalAlpha=clamp(Ht)*.4;g.fillStyle=RED;g.fillRect(0,0,W,H);g.globalAlpha=1}}
  if(st=='intro'){const a=clamp(tS*5);g.globalAlpha=a*(grabT<0?1:clamp(1-(tS-grabT)*8));const an=annoy();if(!snap){T(s.jp,200,H*.11,56);T(s.en,200,H*.11+44,19,{f:POP,o:4});T(s.say,200,H-90,16,{f:POP,o:4,max:380})}else if(tS>4){const f=1+Math.abs(Math.sin(t*9))*.1;T('うばえ!!',200,H*.16,74*f);T('Shake once to grab him!',200,H*.16+54,22,{f:POP,o:5})}
    if(grabT<0){B(20,H-34,314,18,'#fff',9,0);B(23,H-31,308,12,'#2b2320',6,0);if(an>.02)B(23,H-31,308*an,12,an>.7?'#ff4a2a':'#ff9a3a',6,0);T('イライラ Annoyance '+Math.round(an*100)+'%',177,H-48,15,{f:POP,o:3.5});if(an>.5)focus(200,H*.5,330-an*120,Math.round(an*26),'#ff6a55',(an-.5)*.6)}
    if(tS>.3)for(let i=0;i<2;i++)T('オギャー',[72,330][i],[H*.42,H*.5][i],32+Math.sin(t*9+i*2)*5,{r:[-.3,.3][i]});g.globalAlpha=1}
  if(st=='stop'){const f=1+Math.max(0,.18-tS)*9;T('止めろ!!',200,H*.3,88*f,{max:390*f});T('STOP! Hold still!',200,H*.3+62,26,{f:POP,o:5})}
  if(st=='burp'){if(!done){if(tS>.3)T('……',200,H*.25,56);if(tS>1)T('げ',300,H*.46,40,{r:.2})}
    else{const f=1+Math.max(0,.2-q)*8;if(q<2.3)T('ゲェェップ!!!',200,H*.2+rnd(-3,3),80*f+q*5,{max:392*f,r:-.06});
      for(const e of order)if(e.hit){const a=tS-e.hit;if(a>.8)continue;const[x,y]=proj(e.o.position,.2),z=1+Math.max(0,.15-a)*6;g.globalAlpha=clamp((.8-a)*5);g.save();g.translate(clamp(x,84,316),clamp(y,130,H-110)-a*14);g.scale(z,z);T(e.en,0,-12,15,{f:POP,o:3.5,max:160});T(yen(e.val),0,11,23,{c:'#ffe08a',o:4,max:160});g.restore();g.globalAlpha=1}
      T('被害総額  Total damage',200,24,15,{f:POP,o:3.5});T(yen(dmg),200,54,34,{max:360});
      if(q>4.9){g.globalAlpha=clamp((q-4.9)*3);T(s.bang,200,H*.8,46);T(s.bangEn,200,H*.8+38,18,{f:POP,o:4});g.globalAlpha=1}}}
  if(st=='over'){if(!done)T('やりすぎ!!',200,H*.26,80,{c:'#ff6a55',r:-.05});else if(tS<2.9)T('発射!!',200,H*.2,100,{r:-.06});if(rk?.k){const a=clamp((tS-4.3)*3),f=a*(1+.2*Math.sin(t*20)),x=205,y=H*.3;g.save();g.translate(x,y);g.scale(f,f);g.rotate(t);g.fillStyle='#fff';g.shadowColor='#fff';g.shadowBlur=20;g.beginPath();for(let i=0;i<8;i++){const r=i%2?7:42;g.lineTo(Math.cos(i*.785)*r,Math.sin(i*.785)*r)}g.fill();g.restore();T('キラーン',200,y+70,44*a+1)}}
  if(st=='cry'){const q=1+Math.sin(t*22)*.04;T('オギャアアア!!',200,H*.2,76*q,{r:-.05,max:390});if(done)focus(200,H*.5,150,60,'#ffffff',.5)}
  if(flash>0&&!calm){g.globalAlpha=flash;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalAlpha=1}
}
function frame(n){const dt=last?Math.min((n-last)/1000,.05):.016;last=n;if(w&&!document.hidden){update(dt);pose3(dt);render()}requestAnimationFrame(frame)}

// ---------- motion permission ----------
let listening=false,perms=null,pstate='';
const listen=()=>{if(!listening){listening=true;addEventListener('devicemotion',onMotion)}};
const phone=matchMedia('(pointer:coarse)').matches,DM=window.DeviceMotionEvent;
if(!phone)$('note').textContent='Best on a phone, where you shake it. Here, hold the baby and drag it about.';
(async()=>{try{perms=await window.claude?.use?.('permissions');if(perms)pstate=String(await perms.state('motion'))}catch{}})();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function ask(j,e,ok,fn){$('pj').textContent=j;$('pe').textContent=e;$('pgo').textContent=ok;$('pgo').onclick=fn;show('perm')}
const play=()=>{total=0;startStage(0)};
$('pdrag').onclick=()=>{A.init();play()};
async function native(){ // must run straight from a tap on iOS
  if(typeof DM?.requestPermission=='function'){try{if(await DM.requestPermission()!='granted')return false}catch{return false}}
  listen();for(let i=0;i<12&&!seen;i++)await wait(100);return seen}
async function begin(){A.init();A.pon(700);
  if(!phone||!DM){listen();return play()}
  if(perms&&pstate!='granted'&&pstate!='unavailable'){ // the page reloads once if this is allowed
    try{await perms.request(['motion']);pstate=String(await perms.state('motion'))}catch{}
    if(typeof DM.requestPermission=='function')return ask('もう一回!','Tap once more to switch the motion sensor on.','OK!',tryNative)}
  return tryNative()}
async function tryNative(){A.init();if(await native())return play();
  ask('センサーなし!','The motion sensor is not available here. If you are inside an app, open this page in Safari or Chrome and allow motion. You can also drag the baby.','Try again',tryNative)}
let busy=false;$('start').onclick=async()=>{if(busy)return;busy=true;try{await begin()}finally{busy=false}};
const setS=i=>{sens=i;store.set('sens',i);for(const b of document.querySelectorAll('[data-s]'))b.setAttribute('aria-pressed',+b.dataset.s==i)};
for(const b of document.querySelectorAll('[data-s]'))b.onclick=()=>setS(+b.dataset.s);setS(sens);

// ---------- boot ----------
document.fonts?.load('40px "Dela Gothic One"','超赤ゆらし無敵止めろ家崩壊ゲップ被害総額ABC123¥!');
(async()=>{let n=0;const tick=p=>p.then(v=>{$('lb').style.width=(++n/6*100)+'%';return v});
  try{const[c]=await Promise.all([tick(loadChar('dad')),tick(loadProps()),tick(document.fonts?.load('104px "Dela Gothic One"','無敵').catch(()=>{})||Promise.resolve())]);
    me=new Person(c,{skip:[]});me.root.rotation.y=Math.PI;me.root.position.set(0,0,CZ);me.pose(POSE.stand,true);scene.add(me.root);{const sk=me.meshes.find((m,i)=>c.parts[i].name=='skin'),f=sk.geometry,ix=f.index.array,si=f.attributes.skinIndex,sw=f.attributes.skinWeight,hd=v=>{let w=0;for(let k=0;k<4;k++)if(si.getComponent(v,k)==4||si.getComponent(v,k)==3)w+=sw.getComponent(v,k);return w>.3},keep=[];for(let i=0;i<ix.length;i+=3)if(!hd(ix[i])&&!hd(ix[i+1])&&!hd(ix[i+2]))keep.push(ix[i],ix[i+1],ix[i+2]);const q=new T3.BufferGeometry();for(const k in f.attributes)q.setAttribute(k,f.attributes[k]);q.setIndex(keep);me.skin=sk;me.full=f;me.cutG=q}
    me.hide=[...me.meshes.filter((m,i)=>['brow','lash','hair'].includes(c.parts[i].name)),...me.eyes];
    const s=await tick(getStage(0));setWorld(s);tick(Promise.resolve());R.compile(scene,cam);tick(Promise.resolve());$('load').style.display='none';requestAnimationFrame(frame);getStage(1).catch(()=>{})}
  catch(e){console.error(e);$('load').textContent='Could not load. Please refresh the page.'}})();
