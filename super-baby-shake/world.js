// Rooms, outdoor scenery and the mochi baby.
import * as T from './lib/three.module.js';
import {tex,mat,prop,Person,POSE,mix,loadChar} from './people.js';
export const V=(x,y,z)=>new T.Vector3(x,y,z);
const cnv=(w,h,fn,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t};
const noise=(q,w,h,n,a)=>{for(let i=0;i<n;i++){q.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},${Math.random()*a})`;q.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1)}};
const C={};const once=(k,f)=>C[k]??=f();
// ---------- painted surfaces ----------
const tatami=()=>once('tatami',()=>cnv(512,1024,(q,w,h)=>{q.fillStyle='#c3b374';q.fillRect(0,0,w,h);for(let y=0;y<h;y+=3){q.fillStyle=`rgba(90,80,30,${.1+Math.random()*.14})`;q.fillRect(0,y,w,1)}noise(q,w,h,5000,.08);q.fillStyle='#1d2420';q.fillRect(0,0,26,h);q.fillRect(w-26,0,26,h);q.fillStyle='#0008';q.fillRect(0,0,w,3)}));
const shoji=()=>once('shoji',()=>cnv(256,512,(q,w,h)=>{q.fillStyle='#f6f1e2';q.fillRect(0,0,w,h);noise(q,w,h,1500,.04);q.fillStyle='#4a2c1a';const l=(x,y,a,b)=>q.fillRect(x,y,a,b);l(0,0,16,h);l(w-16,0,16,h);l(0,0,w,14);l(0,h-18,w,18);l(0,h-120,w,12);q.fillStyle='#6b4429';l(16,h-108,w-32,90);q.fillStyle='#4a2c1a';for(let i=1;i<4;i++)l(i*w/4-2,0,5,h-120);for(let i=1;i<7;i++)l(0,i*(h-120)/7,w,5)}));
const gold=()=>once('gold',()=>cnv(512,512,(q,w,h)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){q.fillStyle=`hsl(${38+Math.random()*5},${62+Math.random()*12}%,${44+Math.random()*9}%)`;q.fillRect(x*128,y*128,128,128)}noise(q,w,h,4000,.07);q.strokeStyle='#2c2412';q.lineCap='round';q.lineWidth=20;q.beginPath();q.moveTo(40,500);q.quadraticCurveTo(120,300,260,250);q.quadraticCurveTo(380,200,480,80);q.stroke();for(const[x,y,r]of[[120,300,60],[220,210,70],[330,180,60],[440,70,64],[60,390,46]]){q.fillStyle='#1f4a33';for(let i=0;i<7;i++){q.beginPath();q.ellipse(x+(i-3)*r*.3,y+Math.abs(i-3)*7,r*.34,r*.26,0,0,7);q.fill()}}}));
const fusuma=()=>once('fusuma',()=>cnv(256,512,(q,w,h)=>{q.fillStyle='#e9dfc6';q.fillRect(0,0,w,h);noise(q,w,h,2500,.05);const g=q.createLinearGradient(0,h*.45,0,h);g.addColorStop(0,'#6d93a000');g.addColorStop(1,'#6d93a0aa');q.fillStyle=g;q.beginPath();q.moveTo(0,h*.72);q.quadraticCurveTo(w*.3,h*.5,w*.55,h*.68);q.quadraticCurveTo(w*.8,h*.82,w,h*.62);q.lineTo(w,h);q.lineTo(0,h);q.fill();q.strokeStyle='#26160d';q.lineWidth=16;q.strokeRect(0,0,w,h);q.fillStyle='#1c120c';q.beginPath();q.arc(36,h*.55,12,0,7);q.fill()}));
const M=(k,o)=>mat('w'+k,o);
const tx=(n,a,b,o)=>M(n+a+b,{map:tex(n+'.jpg',[a,b]),...o});
export const col=(c,o={})=>M(c+JSON.stringify(o),{color:c,...o});
const box=(w,h,d,m,x=0,y=0,z=0)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;return b};
const cyl=(a,b,h,m,x=0,y=0,z=0,n=20)=>{const c=new T.Mesh(new T.CylinderGeometry(a,b,h,n),m);c.position.set(x,y,z);c.castShadow=c.receiveShadow=true;return c};
const lathe=(p,m,n=28)=>{const l=new T.Mesh(new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),n),m);l.castShadow=l.receiveShadow=true;return l};
const grp=(...a)=>{const g=new T.Group();g.add(...a);return g};
// ---------- shell: a floor, hinged wall panels and roof pieces that can all come off ----------
// each panel is {o, hinge:[axis x|z, dir], kind}
function shell(w,o){
  const {W,zb,zf,h}=o,S=[];const add=(m,kind,ax,dir)=>{w.g.add(m);S.push({o:m,kind,ax,dir,p:m.position.clone(),q:m.quaternion.clone()});return m};
  const fl=new T.Mesh(new T.PlaneGeometry(W*2,zf-zb).rotateX(-Math.PI/2),o.floor);fl.position.set(0,0,(zf+zb)/2);fl.receiveShadow=true;w.g.add(fl);w.g.add(box(W*2+.9,.5,zf-zb+.9,o.base||tx('wood',4,1),0,-.27,(zf+zb)/2));
  const n=o.n||5,pw=W*2/n,nd=o.nd||6,pd=(zf-zb)/nd;
  const panel=(pw,i,side)=>{const g=new T.Group(),f=o.wall(pw,h,i,side);g.add(f);return g};
  for(let i=0;i<n;i++){const x=-W+pw*(i+.5);const a=panel(pw,i,'b');a.position.set(x,0,zb);add(a,'wall','x',-1);if(!o.openFront){const b=panel(pw,i,'f');b.position.set(x,0,zf);b.rotation.y=Math.PI;add(b,'wall','x',1)}}
  for(let i=0;i<nd;i++){const z=zb+pd*(i+.5);for(const s of[-1,1]){const a=panel(pd,i,s<0?'l':'r');a.position.set(s*W,0,z);a.rotation.y=-s*Math.PI/2;add(a,'wall','z',s)}}
  if(o.ceil){const nc=4,cd=(zf-zb)/nc;for(let i=0;i<nc;i++)add(box(W*2,.06,cd,o.ceil,0,h+.03,zb+cd*(i+.5)),'lid')}
  o.roof?.(add,o);w.shell=S;return S}
// curved Japanese roof, in four quarters
function jroof(m,ridge,H,ov){return(add,{W,zb,zf,h})=>{const zc=(zf+zb)/2,D=(zf-zb)/2+ov,X=W+ov,N=10;
  const P=(u,v,s)=>{const c=Math.pow(1-v,1.55);return[s*X*(v),h+.1+H*c+.28*Math.pow(Math.abs(u),3)*v,zc+u*(D*(.72+.28*v))]};
  for(const s of[-1,1])for(const half of[-1,1]){const g=new T.BufferGeometry(),p=[],uv=[],ix=[];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const u=half*i/N,v=j/N;p.push(...P(u,v,s));uv.push(u*D/1.6,v*X/1.6)}for(let i=0;i<N;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;ix.push(a,b,a+1,b,b+1,a+1)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingBox();const c=g.boundingBox.getCenter(V(0,0,0));g.translate(-c.x,-c.y,-c.z);const me=new T.Mesh(g,m);me.castShadow=me.receiveShadow=true;const o=grp(me);o.position.copy(c);add(o,'roof')}
  const r=box(.34,.34,D*1.5,ridge,0,h+H+.16,zc);add(r,'roof')}}
// ---------- outdoors ----------
const sky=(a,b,c)=>cnv(16,256,(q,w,h)=>{const g=q.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(.52,b);g.addColorStop(.62,c);g.addColorStop(1,c);q.fillStyle=g;q.fillRect(0,0,w,h)});
function outdoors(w,o){const g=w.g;const s=new T.Mesh(new T.SphereGeometry(140,24,16),new T.MeshBasicMaterial({map:sky(...o.sky),side:1,fog:false,depthWrite:false}));s.renderOrder=-9;g.add(s);
  const f=new T.Mesh(new T.CircleGeometry(130,40).rotateX(-Math.PI/2),o.ground);f.position.y=-.5;f.receiveShadow=true;g.add(f);w.fog=o.sky[2];
  const inst=(geo,m,l)=>{const im=new T.InstancedMesh(geo,m,l.length),d=new T.Object3D(),c=new T.Color();l.forEach((e,i)=>{d.position.set(e.x,e.y,e.z);d.scale.set(e.s*(e.sx||1),e.s*(e.sy||1),e.s*(e.sx||1));d.rotation.y=e.r||0;d.updateMatrix();im.setMatrixAt(i,d.matrix);if(e.c)im.setColorAt(i,c.set(e.c))});im.castShadow=true;im.frustumCulled=false;g.add(im)};
  let seed=7;const r=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*(seed/2147483647)};
  if(o.trees){const tr=[],lf=once('leaf',()=>cnv(128,128,(q,W,h)=>{for(let i=0;i<46;i++){const a=i*2.4,d=8+Math.sqrt(i)*7.6;q.save();q.translate(64+Math.cos(a)*d,64+Math.sin(a)*d);q.rotate(a*3);q.fillStyle=`hsl(0 0% ${62+(i*37)%38}%)`;q.beginPath();q.ellipse(0,0,9,5,0,0,7);q.fill();q.restore()}})),N=34,im=new T.InstancedMesh(new T.PlaneGeometry(1.5,1.5),new T.MeshStandardMaterial({map:lf,alphaTest:.5,side:2,roughness:1}),o.trees.n*N),d=new T.Object3D(),c=new T.Color();let n=0;
    for(let i=0;i<o.trees.n;i++){const a=r(0,6.28),e=r(17,52),x=Math.cos(a)*e,z=Math.sin(a)*e,s=r(1,2);tr.push({x,y:1.3*s-.5,z,s});for(let k=0;k<N;k++){const u=r(0,6.28),v=r(-.7,1),m=Math.sqrt(1-v*v*.8)*r(.7,1.05);d.position.set(x+Math.cos(u)*m*1.7*s,(3.1+v*1.7)*s-.5,z+Math.sin(u)*m*1.7*s);d.rotation.set(r(-1,1),r(0,6.28),r(0,3));d.scale.setScalar(s*r(.75,1.15));d.updateMatrix();im.setMatrixAt(n,d.matrix);im.setColorAt(n++,c.set(o.trees.c[i%o.trees.c.length]).multiplyScalar(r(.7,1.15)+v*.2))}}
    im.castShadow=true;im.frustumCulled=false;g.add(im);inst(new T.CylinderGeometry(.1,.2,3.4,7),tx('wood',1,1,{color:'#8a7a70'}),tr)}
  if(o.city){const lit=[];for(let i=0;i<120;i++)lit.push(r()<(o.city.lit||.15));const fc=(wall,dk)=>cnv(128,256,(q,w,h)=>{q.fillStyle=wall;q.fillRect(0,0,w,h);let i=0;for(let y=6;y<h;y+=18)for(let x=6;x<w;x+=16){q.fillStyle=lit[i++%120]?'#ffd98a':dk;q.fillRect(x,y,11,12)}}),t=fc('#8f9aa5',o.city.glass||'#4d6478'),te=fc('#000','#000');const l=[];for(let i=0;i<o.city.n;i++){const a=r(0,6.28),d=r(o.city.d||20,80),s=r(4,8),sy=r(1,o.city.h||3.2);l.push({x:Math.cos(a)*d,y:s*sy/2-.6+(o.city.y||0),z:Math.sin(a)*d,s,sy,r:r(0,1.5),c:['#ffffff','#d8cfc4','#c4d0da','#e2d6c8'][i%4]})}inst(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({map:t,roughness:.7,emissive:o.city.lit>.3?'#ffffff':'#000000',emissiveMap:o.city.lit>.3?te:null,emissiveIntensity:.8}),l)}
  if(o.hills){const l=[];for(let i=0;i<14;i++){const a=i/14*6.28;l.push({x:Math.cos(a)*100,y:4,z:Math.sin(a)*100,s:r(22,36),sy:r(.6,1),r:r(0,3),c:o.hills})}inst(new T.ConeGeometry(1.1,1,9,3),col('#ffffff',{roughness:1}),l)}}
// ---------- small things ----------
const sm={
 leek:()=>{const g=grp(cyl(.018,.022,.45,col('#f4f4ea'),0,.23,0));for(let i=0;i<4;i++){const l=cyl(.004,.018,.35,col('#3f8f3f'),(i-1.5)*.03,.58,0,8);l.rotation.z=-(i-1.5)*.2;g.add(l)}return g},
 bag:()=>{const g=grp(box(.44,.3,.12,col('#5b2f18',{roughness:.45}),0,.15,0),box(.06,.03,.13,col('#d8b24a',{metalness:.8,roughness:.3}),0,.2,0));const h=new T.Mesh(new T.TorusGeometry(.07,.012,8,16,Math.PI),col('#3b1d0e'));h.position.y=.3;g.add(h);return g},
 paper:()=>{const t=cnv(128,180,(q,w,h)=>{q.fillStyle='#e9e5d8';q.fillRect(0,0,w,h);q.fillStyle='#b3261e';q.fillRect(0,0,w,26);q.fillStyle='#fff';q.font='900 20px sans-serif';q.fillText('スポーツ',20,20);q.fillStyle='#222';q.fillRect(10,34,w-20,46);for(let y=90;y<h;y+=7)q.fillRect(10,y,w-20,2)});const g=grp(box(.28,.38,.006,new T.MeshStandardMaterial({map:t,side:2}),0,.19,0));return g},
 phone:()=>grp(box(.075,.15,.01,col('#111111',{roughness:.2}),0,.075,0),box(.066,.135,.002,col('#7fd0ff',{emissive:'#4aa0d0'}),0,.075,.006)),
 bento:()=>grp(box(.24,.05,.16,col('#8d1b1b',{roughness:.3}),0,.025,0),box(.1,.02,.13,col('#ffffff'),-.05,.055,0),box(.09,.02,.13,col('#5f9a3c'),.055,.055,0),new T.Mesh(new T.SphereGeometry(.014),col('#d8261e')).translateX(-.05).translateY(.068)),
 coffee:()=>grp(cyl(.042,.032,.13,col('#ffffff'),0,.065,0),cyl(.046,.046,.012,col('#5a3018'),0,.135,0),cyl(.0425,.037,.05,col('#b06a34'),0,.07,0)),
 papers:()=>{const g=new T.Group();for(let i=0;i<5;i++){const b=box(.21,.004,.297,col('#ffffff'),0,.004*i+.002,0);b.rotation.y=i*.12-.2;g.add(b)}const s=box(.12,.002,.05,col('#c9201c'),0,.023,0);s.rotation.y=.2;g.add(s);return g},
 chart:()=>{const t=cnv(512,320,(q,w,h)=>{q.fillStyle='#fff';q.fillRect(0,0,w,h);q.fillStyle='#222';q.font='40px "Dela Gothic One",sans-serif';q.fillText('売上',30,60);q.strokeStyle='#999';q.lineWidth=4;q.strokeRect(50,80,420,200);q.strokeStyle='#e5261f';q.lineWidth=14;q.beginPath();q.moveTo(60,110);q.lineTo(160,150);q.lineTo(230,130);q.lineTo(440,262);q.stroke()});return grp(box(1.5,.95,.04,col('#333333'),0,.48,0),box(1.42,.88,.02,new T.MeshStandardMaterial({map:t}),0,.48,.02))},
 cake:()=>{const ic=col('#fff6ee',{roughness:.5}),g=new T.Group();let y=0;for(const[r,h]of[[.3,.2],[.22,.18],[.14,.16]]){g.add(cyl(r,r,h,ic,0,y+h/2,0,36));const b=new T.Mesh(new T.TorusGeometry(r,.018,8,36).rotateX(Math.PI/2),col('#ffb6c8'));b.position.y=y+.015;g.add(b);for(let i=0;i<9;i++){const a=i/9*6.28,s=new T.Mesh(new T.SphereGeometry(.022,10,8),col('#d8202a',{roughness:.3}));s.position.set(Math.cos(a)*(r-.03),y+h+.012,Math.sin(a)*(r-.03));g.add(s)}y+=h}return g},
 flowers:()=>{const g=grp(cyl(.07,.01,.24,col('#ffffff'),0,.12,0));for(let i=0;i<14;i++){const a=i*2.4,r=.012*i**.8,s=new T.Mesh(new T.IcosahedronGeometry(.036,1),col(['#e0344a','#ff9ab8','#ffffff','#ffd24a'][i%4],{flatShading:true}));s.position.set(Math.cos(a)*r,.27-r*.4,Math.sin(a)*r);g.add(s)}return g},
 ring:()=>{const g=new T.Group(),r=new T.Mesh(new T.TorusGeometry(.03,.006,10,24),col('#ffd660',{metalness:1,roughness:.2}));r.position.y=.036;const d=new T.Mesh(new T.OctahedronGeometry(.018),col('#d8f6ff',{roughness:.05,metalness:.2}));d.position.y=.084;g.add(r,d,box(.1,.05,.1,col('#7a1230'),0,-.02,0));g.children.forEach(c=>c.position.y+=.045);return g},
 bell:()=>{const m=col('#3f5a48',{metalness:.55,roughness:.5}),g=grp(lathe([[0,.95],[.2,.94],[.31,.84],[.35,.5],[.38,.1],[.42,0],[.38,0]],m));for(const y of[.2,.62]){const t=new T.Mesh(new T.TorusGeometry(y<.5?.385:.355,.014,8,36).rotateX(Math.PI/2),m);t.position.y=y;g.add(t)}const k=new T.Mesh(new T.TorusGeometry(.07,.025,8,16),m);k.position.y=1;g.add(k);return g},
 mokugyo:()=>{const s=new T.Mesh(new T.SphereGeometry(.2,24,16),col('#a3261c',{roughness:.3}));s.scale.set(1.15,.85,1);s.position.y=.2;s.castShadow=true;return grp(s,box(.34,.03,.02,col('#1c0c08'),0,.17,.19),cyl(.24,.26,.06,col('#7a1f6a'),0,.03,0))},
 oranges:()=>{const m=col('#f38a14',{roughness:.5}),g=grp(cyl(.13,.07,.05,col('#6b1a14',{roughness:.3}),0,.025,0));for(const[x,y,z]of[[-.05,.09,.04],[.05,.09,.04],[0,.09,-.05],[0,.17,0]]){const s=new T.Mesh(new T.SphereGeometry(.055,16,12),m);s.position.set(x,y,z);s.castShadow=true;g.add(s)}return g},
 incense:()=>{const g=grp(lathe([[0,0],[.08,0],[.12,.07],[.1,.12],[.11,.13]],col('#b08a3c',{metalness:.7,roughness:.35})));for(const x of[-.025,0,.025])g.add(cyl(.003,.003,.16,col('#8a2a1c'),x,.19,0,5));return g},
 mackerel:()=>{const s=new T.Mesh(new T.SphereGeometry(.1,20,12),col('#6f93a8',{metalness:.5,roughness:.3}));s.scale.set(1.2,.22,.42);s.position.y=.035;const t=box(.06,.006,.08,col('#56788c'),.14,.035,0);return grp(cyl(.17,.13,.02,col('#f2f2ee',{roughness:.2}),0,.01,0),s,t)},
 rice:()=>{const s=new T.Mesh(new T.SphereGeometry(.062,16,10),col('#ffffff'));s.scale.y=.8;s.position.y=.07;const u=new T.Mesh(new T.SphereGeometry(.013),col('#d8261e'));u.position.y=.12;return grp(lathe([[.03,0],[.045,.01],[.068,.06],[.072,.075],[.064,.07]],col('#2f5fb8',{roughness:.2})),s,u)},
 bench:(len)=>grp(box(.5,.42,len,col('#6d757c'),0,.21,0),box(.52,.1,len,col('#2d7a4f',{roughness:1}),0,.46,0),box(.1,.5,len,col('#2d7a4f',{roughness:1}),-.24,.76,0)),
 table:(w,d,h)=>{const m=tx('cedar',1,1,{roughness:.4,color:'#b98a66'}),g=grp(box(w,.06,d,m,0,h-.03,0));for(const x of[-1,1])for(const z of[-1,1])g.add(box(.07,h-.06,.07,m,x*(w/2-.08),(h-.06)/2,z*(d/2-.08)));return g},
 chair:()=>grp(box(.5,.08,.5,col('#2b2d33'),0,.44,0),box(.5,.6,.07,col('#2b2d33'),0,.8,-.24),cyl(.03,.03,.4,col('#888888',{metalness:.8,roughness:.3}),0,.22,0),cyl(.26,.28,.04,col('#444444'),0,.02,0)),
 zabu:()=>box(.62,.06,.62,col('#5a1f35',{roughness:1}),0,.03,0),
};
// ---------- stages ----------
const plain=(m,extra)=>(w,h,i,s)=>{const g=grp(box(w,h,.1,m,0,h/2,0));extra?.(g,w,h,i,s);return g};
const jp=(a,b)=>(w,h,i,s)=>{const wd=tx('wood',.3,2),g=grp(box(w,.62,.07,tx('plaster',1,.4),0,h-.31,0),box(w,.1,.14,wd,0,h-.64,0),box(.12,h,.14,wd,w/2,h/2,0),box(w,.07,.14,wd,0,.03,0));const H=h-.72,f=(s=='b'?b:a)(i);g.add(box(w-.1,H,.05,f,0,H/2+.05,0));return g};
export const BUILD=[
 w=>{ // living room at 3 AM
  shell(w,{W:2.5,zb:-4,zf:3,h:2.5,n:4,nd:6,floor:M('tat',{map:(()=>{const t=tatami().clone();t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(5,3.5);t.needsUpdate=true;return t})()}),ceil:tx('cedar',3,1),wall:jp(()=>M('shj',{map:shoji(),emissive:'#8fa0d0',emissiveMap:shoji(),emissiveIntensity:.18}),()=>M('fus',{map:fusuma()})),roof:jroof(tx('roof',1,1),col('#4c5157'),2,.9)});
  outdoors(w,{sky:['#0b1230','#2c3f78','#56629a'],ground:tx('grass',26,26,{color:'#8890b0'}),trees:{n:26,c:['#2c4a3c','#34523e','#274238']},city:{n:34,d:34,h:1.3,lit:.45,glass:'#1c2740'},hills:'#232f58'});
  w.light={hemi:['#9fb0e8','#6b4f34',1.1],sun:['#ffd9a0',2.4,[1.4,4.4,2.6]],lamp:['#ffca80',7,[0,2.1,-.8]]};
  const lamp=grp(cyl(.24,.24,.08,M('lampo',{color:'#fff3d0',emissive:'#ffdf9a',emissiveIntensity:1.6}),0,2.2,-1.1,24),cyl(.008,.008,.3,col('#222222'),0,2.38,-1.1));w.g.add(lamp);
  w.item(prop('chinese_tea_table',null,.85),-.02,0,-1.75,'Tea table',28000).o.scale.set(1.5,.72,1);
  const t=.31;w.item(prop('tea_set_01',['teapot'],.9),-.3,t,-1.6,'Teapot',6800);w.item(sm.rice(),.28,t,-1.55,'Rice, extra large',450);w.item(sm.mackerel(),.05,t,-1.5,'Grilled mackerel',680);w.item(prop('wall_clock',null,1.1,1),.95,1.62,-3.9,'Wall clock',3980);
  const tv=grp(box(.8,.4,.42,tx('wood',1,1),0,.2,0));tv.position.set(-.95,0,-3.3);w.g.add(tv);w.item(prop('Television_01',null,1),-.95,.4,-3.3,'Television',49800,.35);
  for(const x of[-.72,.78])w.g.add(sm.zabu().translateX(x).translateZ(-1.35));
 },
 w=>{ // commuter train
  const al=col('#d9dde0',{metalness:.3,roughness:.45,side:2}),win=(W,h,i,s)=>{const g=new T.Group();if(s=='b'||s=='f'){g.add(box(W,h,.08,al,0,h/2,0));if(i==1)g.add(box(W*.8,1.9,.1,col('#b9c0c5',{metalness:.5,roughness:.3}),0,.95,.01),box(W*.5,.8,.11,col('#7db4d8',{roughness:.1}),0,1.4,.01));return g}
    g.add(box(W,.95,.08,al,0,.475,0),box(W,.5,.08,al,0,h-.25,0),box(.14,h,.08,al,W/2-.07,h/2,0),box(.14,h,.08,al,-W/2+.07,h/2,0),box(W,.16,.1,col('#2f8f5b'),0,.3,-.01));const gl=box(W,.9,.02,M('glass',{color:'#bfe4ff',transparent:true,opacity:.22,roughness:.05}),0,1.4,0);gl.castShadow=false;g.add(gl);return g};
  shell(w,{W:1.45,zb:-6,zf:3,h:2.35,n:3,nd:6,floor:M('lino',{roughness:.45,map:cnv(256,256,(q,w,h)=>{q.fillStyle='#8f979c';q.fillRect(0,0,w,h);noise(q,w,h,2600,.25)},[3,9])}),base:col('#555a5e'),ceil:col('#eceeee'),wall:win,roof:(add,{W,zb,zf,h})=>{for(let i=0;i<4;i++){const d=(zf-zb)/4;const r=new T.Mesh(new T.CylinderGeometry(W*1.35,W*1.35,d,18,1,true,-.83,1.66).rotateX(-Math.PI/2).rotateZ(0),al);r.castShadow=true;const o=grp(r);r.position.y=-W*.9;o.position.set(0,h+.05,zb+d*(i+.5));add(o,'roof')}}});
  outdoors(w,{sky:['#3d86d8','#a9d3f2','#e3eef2'],ground:tx('grass',26,26),city:{n:70,d:22,h:2.6},hills:'#8fb0b8',trees:{n:18,c:['#4f8f46','#5fa050']}});
  w.g.add(box(4.4,.1,200,tx('concrete',1,40),0,-.46,0));for(const x of[-.75,.75])w.g.add(box(.08,.12,200,col('#8a7f78',{metalness:.7,roughness:.4}),x,-.36,0));
  w.light={hemi:['#ffffff','#a8a8a0',1.5],sun:['#fff0d8',2.8,[3.5,5,2]],lamp:['#ffffff',3,[0,2.1,-1]]};
  for(const s of[-1,1]){const b=sm.bench(5.4);b.position.set(s*1.17,0,-3.1);if(s>0)b.rotation.y=Math.PI;w.g.add(b);w.extra.push({o:b,kind:'junk'});w.g.add(cyl(.015,.015,8.5,col('#cccccc',{metalness:.9,roughness:.25}),s*.62,2.05,-1.6).rotateX(Math.PI/2))}
  w.straps=[];for(const s of[-1,1])for(let i=0;i<8;i++){const g=new T.Group(),r=new T.Mesh(new T.TorusGeometry(.055,.011,8,18),col('#f4f4f0'));r.position.y=-.27;g.add(box(.025,.22,.006,col('#e6e6e0'),0,-.11,0),r);g.position.set(s*.62,2.04,-5+i*.72);w.g.add(g);w.straps.push(g)}
  for(let i=0;i<5;i++){const a=box(.36,.25,.004,col(['#e5261f','#ffc814','#2f7ad8'][i%3]),0,2.12,-.6-i*1.05);w.g.add(a)}
  w.item(sm.paper(),-.5,.0,-1.55,'Sports newspaper',160).o.rotation.x=-.3;w.item(sm.bag(),-.55,0,-2.5,'Briefcase',38000);w.item(sm.phone(),-.34,0,-2.05,'Smartphone',158000);w.item(sm.bento(),.98,.52,-.95,'Station bento',1480);w.item(sm.leek(),.66,0,-1.9,'Single leek',128);
 },
 w=>{ // board room
  const gl=M('glass2',{color:'#a8d4f0',transparent:true,opacity:.28,roughness:.05});const wl=(W,h,i,s)=>{const g=new T.Group();if(s=='r'||s=='l'){g.add(box(W,h,.1,tx('oak',.8,1.4),0,h/2,0),box(.03,h,.12,col('#3a2416'),W/2,h/2,0))}else{g.add(box(W,.5,.1,col('#c9c6c0'),0,.25,0),box(W,.25,.1,col('#c9c6c0'),0,h-.12,0),box(.07,h,.1,col('#4a4f55',{metalness:.6}),W/2,h/2,0));const q=box(W,h-.75,.02,gl,0,(h-.25+.5)/2,0);q.castShadow=false;g.add(q)}return g};
  shell(w,{W:2.6,zb:-5,zf:3,h:2.6,n:5,nd:5,floor:tx('carpet',5,7,{color:'#8d93b8'}),base:col('#8b9096'),ceil:col('#f2f0ea'),wall:wl,roof:(add,{W,zb,zf,h})=>{for(const x of[-1,1])for(const z of[-1,1])add(box(W+.3,.3,(zf-zb)/2+.3,tx('concrete',2,2),x*(W+.3)/2,h+.25,(zf+zb)/2+z*((zf-zb)/4+.15)),'roof')}});
  w.g.add(box(6.4,40,9.6,M('bld',{map:cnv(256,256,(q,w,h)=>{q.fillStyle='#8d98a2';q.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<4;x++){q.fillStyle=(x*y+x)%5?'#47637c':'#7fa2bd';q.fillRect(x*64+6,y*64+14,52,42)}},[2,12]),roughness:.4}),0,-20.6,-1));
  outdoors(w,{sky:['#3c7fd0','#a7d0ee','#e9eef0'],ground:tx('asphalt',30,30),city:{n:110,d:14,h:3.4,y:-24,glass:'#56748c'},hills:'#93a9ba'});w.tower=-40;w.g.children.at(-1).position.y-=18;
  w.g.traverse(o=>{if(o.geometry?.type=='CircleGeometry')o.position.y=-40});
  w.light={hemi:['#ffffff','#a59a90',1.5],sun:['#fff2dc',2.6,[2.5,5,2.5]],lamp:['#ffffff',5,[0,2.3,-1.5]]};
  const tb=sm.table(1.55,3.1,.74);tb.position.set(0,0,-2.1);w.g.add(tb);w.extra.push({o:tb,kind:'junk'});
  for(const[x,z,r]of[[0,-4.05,0],[-1.05,-2.3,1.1],[1.05,-2.3,-1.1]]){const c=sm.chair();c.position.set(x,0,z);c.rotation.y=r;w.g.add(c);w.extra.push({o:c,kind:'junk'})}
  w.item(sm.chart(),-.75,1.45,-4.85,'Sales chart',2000,.5);w.item(prop('classic_laptop',null,.62),-.42,.74,-2.1,'Laptop',248000);w.item(sm.coffee(),.25,.74,-1.5,'Iced coffee',550);w.item(sm.papers(),.42,.74,-2.25,'Secret documents',9800000);w.item(prop('tea_set_01',['cup_small_01'],1.1),.05,.74,-2.9,'Guest tea',400);w.item(sm.phone(),-.3,.74,-1.45,'Company phone',66000).o.rotation.x=-1.4;
 },
 w=>{ // chapel wedding
  const gls=once('stain',()=>cnv(256,512,(q,W,h)=>{q.fillStyle='#2a2230';q.fillRect(0,0,W,h);const c=['#d8344a','#3a7fd0','#f0b428','#3fa060','#8a4ac0','#f0e0c0'];for(let y=0;y<8;y++)for(let x=0;x<4;x++){q.fillStyle=c[(x*3+y*5+(x*y)%3)%6];q.beginPath();q.moveTo(x*64+5,y*64+32);q.lineTo(x*64+32,y*64+5);q.lineTo(x*64+59,y*64+32);q.lineTo(x*64+32,y*64+59);q.fill()}}));
  const wl=(W,h,i,s)=>{const pl=col('#f3ece2'),g=grp(box(W,h,.12,pl,0,h/2,0),box(W,.5,.15,tx('oak',1,.3),0,.25,0),box(.16,h,.2,col('#ffffff'),W/2,h/2,0));if(s!='f'&&!(s=='b'&&i==2)){const p=box(W*.5,h*.6,.14,M('stain',{map:gls,emissive:'#ffffff',emissiveMap:gls,emissiveIntensity:.75}),0,h*.56,0);g.add(p)}if(s=='b'&&i==2)g.add(box(.12,1.3,.16,col('#d8b24a',{metalness:.9,roughness:.25}),0,2.05,.02),box(.7,.12,.16,col('#d8b24a',{metalness:.9,roughness:.25}),0,2.3,.02));return g};
  shell(w,{W:2.6,zb:-4.8,zf:3,h:3.1,n:5,nd:5,floor:tx('marble',3,4),base:col('#d8d2c8'),wall:wl,roof:(add,{W,zb,zf,h})=>{const m=tx('roof',1.5,1.5,{color:'#d98a78'}),L=Math.hypot(W+.4,2.1);for(const s of[-1,1])for(const k of[0,1]){const r=box(L,.12,(zf-zb)/2+.3,m),o=grp(r);o.position.set(s*(W+.4)/2,h+1.05,zb+(zf-zb)*(.25+k*.5)+(k-.5)*.3);r.rotation.z=-s*Math.atan2(2.1,W+.4);add(o,'roof')}
    for(const z of[zb,zf]){const q=new T.Shape([new T.Vector2(-W,0),new T.Vector2(W,0),new T.Vector2(0,2)]),e=new T.Mesh(new T.ExtrudeGeometry(q,{depth:.12,bevelEnabled:false}),col('#f3ece2'));e.position.set(0,h-.05,z-.06);add(e,'lid')}
    const c=grp(box(.9,1.6,.9,col('#f3ece2'),0,.8,0),new T.Mesh(new T.ConeGeometry(.8,1.5,4).rotateY(.785),m).translateY(2.3),box(.08,.7,.08,col('#d8b24a',{metalness:.9,roughness:.25}),0,3.3,0),box(.4,.08,.08,col('#d8b24a',{metalness:.9,roughness:.25}),0,3.42,0));c.position.set(0,h+1.9,zb+.9);add(c,'roof')}});
  const red=col('#a3152a',{roughness:1});w.g.add(box(1.1,.012,7.6,red,0,.007,-.9));
  outdoors(w,{sky:['#4a92de','#b5dcf5','#f0f4ee'],ground:tx('grass',26,26,{color:'#d8ffc0'}),trees:{n:34,c:['#ffb7cf','#ffc9da','#f79fbe','#7fb060']},hills:'#9fc0a8'});
  w.light={hemi:['#ffffff','#c8b0a0',1.6],sun:['#fff2e0',2.6,[2.4,5.4,2.8]],lamp:['#ffe6c0',4,[0,2.6,-1.5]]};
  const tb=box(.72,.66,.6,col('#ffffff',{roughness:1}),-.85,.33,-1.35);w.g.add(tb);w.extra.push({o:tb,kind:'junk'});const t2=tb.clone();t2.position.x=.85;w.g.add(t2);w.extra.push({o:t2,kind:'junk'});
  w.item(sm.cake(),-.82,.66,-1.35,'Wedding cake',180000,.3);w.item(prop('brass_goblets',null,1),.8,.66,-1.3,'Golden goblets',420000);w.item(sm.flowers(),.35,0,-1.3,'Bouquet',25000);w.item(sm.ring(),-.3,0,-1.3,'Diamond ring',2800000).o.scale.setScalar(1.6);
 },
 w=>{ // temple of the Great Buddha
  shell(w,{W:3.4,zb:-7,zf:3,h:4.2,n:5,nd:6,floor:M('tat2',{map:(()=>{const t=tatami().clone();t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(7,5);t.needsUpdate=true;return t})()}),ceil:tx('wood',4,1),wall:jp(i=>M('shj2',{map:shoji(),emissive:'#ffffff',emissiveMap:shoji(),emissiveIntensity:.3}),()=>M('gol',{map:gold(),metalness:.35,roughness:.45})),roof:jroof(tx('roof',1,1),col('#4c5157'),3.2,1.6)});
  outdoors(w,{sky:['#3f82cf','#b4d6ec','#f0e9da'],ground:tx('leaves',26,26),trees:{n:60,c:['#d8481e','#e8941e','#c42a1c','#e8b92a','#3f6b3a']},hills:'#8a7a5c'});
  w.light={hemi:['#fff4e0','#8a6a40',1.35],sun:['#ffe6bc',3,[3.2,5.6,3]],lamp:['#ffc470',9,[0,2.6,-3.4]]};
  const rd=col('#8f1d16',{roughness:.45}),gd=col('#d9a034',{metalness:.7,roughness:.35});
  for(const s of[-1,1])for(const z of[-5.6,-2.2]){const c=grp(cyl(.17,.19,4.2,tx('wood',1,3),0,2.1,0),cyl(.2,.2,.14,gd,0,.1,0),cyl(.2,.2,.1,gd,0,3.9,0));c.position.set(s*1.75,0,z);w.g.add(c);w.extra.push({o:c,kind:'junk'})}
  const ped=grp(box(2.6,.5,1.9,rd,0,.25,0),box(2.7,.06,2,gd,0,.52,0),cyl(1.08,.85,.2,gd,0,.65,0,36));for(let i=0;i<16;i++){const a=i/16*6.28,p=new T.Mesh(new T.SphereGeometry(.24,12,8),gd);p.scale.set(.85,.75,.4);p.position.set(Math.cos(a)*1.02,.72,Math.sin(a)*1.02);p.rotation.y=-a+Math.PI/2;p.castShadow=true;ped.add(p)}ped.position.set(0,0,-5.3);w.g.add(ped);w.extra.push({o:ped,kind:'junk'});
  const halo=new T.Mesh(new T.TorusGeometry(.95,.07,10,48),gd);halo.position.set(0,3.05,-5.75);w.g.add(halo);w.extra.push({o:halo,kind:'junk'});
  w.item(sm.bell(),-1.02,.0,-3.1,'Bronze bell',88000000,.4);w.item(sm.mokugyo(),.34,.0,-2.1,'Wooden fish drum',76000);w.item(sm.oranges(),-.28,.0,-2.1,'Sacred oranges',900);w.item(sm.incense(),1.0,0,-3.1,'Incense, lit',3300).o.scale.setScalar(2);w.item(prop('brass_vase_01',null,1.05),-.62,0,-3.9,'Temple vase',540000);w.item(prop('brass_vase_01',null,1.05),.62,0,-3.9,'The other vase',540000);
  for(const x of[-.74,.74])w.g.add(sm.zabu().translateX(x).translateZ(-1.45));
 }];
const GOLD=()=>mat('buddhagold',{color:'#d9a034',metalness:.75,roughness:.32});
// who: char, options, base pose, shock pose, x,y,z, yaw, scale, name, value, idle line, shout
export const CAST=[
 [['gran',{robe:'#5d4a7a',hairT:'ponytail01_g'},'seiza','munch',-.74,.06,-1.35,.35,1,'Grandma',80000,['もう三時だよ…','It is 3 AM…'],['ひえぇぇ!','HIEEEE!']],['kid',{},'seiza','up',.78,.06,-1.35,-.35,1,'Brother-in-law',35000,['明日会議なのに','I have a meeting…'],['何してんの!?','WHAT ARE YOU DOING!?']],['mom',{},'stand','up',.3,0,-3,-.1,1,'Sister-in-law',222222,['元気でしょ?','Lively, isn’t he?'],['うちの子がぁ!!','MY BABY!!'],1]],
 [['boss',{},'sit','munch',-.98,0,-1.55,.95,1,'Department head',12000,['チッ…','tsk…'],['カツラがぁ!','MY HAIR!']],['gran',{robe:'#a84868',hairT:'ponytail01_g'},'sit','up',1.0,0,-1.5,-.95,1,'Auntie',64000,['まあ、いやね','how rude…'],['あらまぁぁ!','OH MYYY!']],['lady',{},'stand','munch',.0,0,-3.7,0,1,'Somebody’s mother',50000,['泣くのが仕事♪','Babies cry! What can you do?'],['誰アンタ!?','WHO ARE YOU!?'],1]],
 [['lady',{},'sit','munch',-1.02,0,-2.3,.85,1,'Manager',45000,['え、赤ちゃん?','is that a baby?'],['えええっ!?','EEEEH!?']],['kid',{},'sit','up',1.02,0,-2.3,-.85,1,'Intern',900,['帰りたい…','I want to go home'],['辞めます!!','I QUIT!!']],['boss',{},'sit','up',0,0,-4,0,1.12,'The President',5000000,['ワシに似とる','He takes after me.'],['ワシの子がぁ!','MY SON! MY HAIR!'],1]],
 [['dad',{light:1,cloth:'#ffffff'},'stand','munch',-.52,0,-2.5,.2,1,'Groom',300000,['誰の子…?','whose kid is that?'],['うそだろ!?','YOU ARE KIDDING!']],['bride',{robe:'#ffffff',hairC:'#aaaaaa'},'stand','up',.52,0,-2.5,-.2,1,'Your ex, the bride',3500000,['抱っこする?','Want to hold him?'],['そうじゃない!','NOT LIKE THAT!!'],1],['monk',{robe:'#23202c'},'stand','up',0,.28,-4,0,1.05,'Priest',77777,['お静かに','Silence, child.'],['オーマイガー!','OH MY GOD!']]],
 [['monk',{robe:'#d9781e'},'seiza','up',-.74,.06,-1.45,.35,1,'Monk',10800,['無の心…','Empty the mind…'],['無理ィィ!','IMPOSSIBLE!!']],['monk',{robe:'#7a4a8a'},'seiza','munch',.74,.06,-1.45,-.35,1,'Head priest',54000,['喝ッ!','Focus!'],['ぎゃああ!','GYAAAH!']],['buddha',{},'lotus','munch',0,.74,-5.3,0,2.3,'The Great Buddha',1300000000,['……','……'],['なんと!!','GOOD HEAVENS!!']],['dad',{light:1,cloth:'#ffc98a',hat:1},'stand','up',.66,0,-2.8,-.15,1,'Tourist',300,['写真とって!','Take our photo!'],['ヘルプミー!!','THAT IS NOT A CAMERA!'],1]],
];
export async function buildStage(i){
  const w={g:new T.Group(),items:[],people:[],extra:[],shell:[]};
  w.item=(o,x,y,z,en,v,r=.15)=>{o.position.set(x,y,z);w.g.add(o);const e={o,en,val:v,r,kind:'item'};w.items.push(e);return e};
  const cs=await Promise.all(CAST[i].map(c=>loadChar(c[0])));BUILD[i](w);
  CAST[i].forEach((c,k)=>{const o={...c[1]};if(c[0]=='buddha')o.all=GOLD();const p=new Person(cs[k],o);p.pose({...POSE[c[2]]},true);p.root.position.set(c[4],c[5],c[6]);p.root.rotation.y=c[7];p.root.scale.setScalar(c[8]);w.g.add(p.root);
    if(c[0]=='buddha'){const m=col('#26346a',{roughness:.5}),h=p.B.head,j=p.J[4],geo=new T.SphereGeometry(.013,8,6),im=new T.InstancedMesh(geo,m,230),d=new T.Object3D();for(let n=0;n<230;n++){const u=n/230,a=n*2.4,y=1-u*.98,r=Math.sqrt(1-y*y);d.position.set(Math.cos(a)*r*.088,.1+y*.088,-.0+Math.sin(a)*r*.1-.012);if(Math.sin(a)*r>.45&&y<.6)d.scale.setScalar(.001);else d.scale.setScalar(1);d.updateMatrix();im.setMatrixAt(n,d.matrix)}h.add(im);const u=new T.Mesh(new T.SphereGeometry(.042,14,10),m);u.position.set(0,.2,-.01);h.add(u);const u2=new T.Mesh(new T.SphereGeometry(.0075,10,8),col('#ffffff'));u2.position.set(0,.088,.1);h.add(u2)}
    if(o.hat){const m=col('#e6cf96',{roughness:1}),t=grp(cyl(.19,.2,.012,m,0,0,0,28),cyl(.085,.1,.09,m,0,.045,0,24),cyl(.102,.103,.025,col('#b3332a'),0,.015,0,24));t.position.set(0,.165,.005);t.rotation.x=-.12;p.B.head.add(t)}
    w.people.push({p,o:p.root,base:c[2],wild:c[3],en:c[9],val:c[10],l:c[11],s:c[12],par:!!c[13],r:.25,kind:'person',home:p.root.position.clone(),yaw:c[7],sh:0,k:c[8],delay:k*.07})});
  for(const e of[...w.items,...w.extra,...w.people]){e.p0=e.o.position.clone();e.q0=e.o.quaternion.clone()}
  return w}
// ---------- the baby ----------
export function makeBaby(){
  const g=new T.Group(),skin=new T.MeshStandardMaterial({color:'#ffdcc6',roughness:.38,emissive:'#7a2a18',emissiveIntensity:.16}),ink=col('#1a120e',{roughness:.35}),red=col('#7d1019',{roughness:.5}),ton=col('#ff7482',{roughness:.35}),wh=col('#ffffff',{roughness:.15});
  const S=(r,m,x,y,z,sx=1,sy=1,sz=1)=>{const s=new T.Mesh(new T.SphereGeometry(r,28,20),m);s.position.set(x,y,z);s.scale.set(sx,sy,sz);return s};
  const hg=new T.SphereGeometry(1,56,40),p=hg.attributes.position;
  const sh=(x,y,z)=>{const c=Math.exp(-((y+.38)**2)/.16);return[x*(1.1+.2*c),y*.84,z*(.95+.08*c)]};
  for(let i=0;i<p.count;i++)p.setXYZ(i,...sh(p.getX(i),p.getY(i),p.getZ(i)));hg.computeVertexNormals();
  const head=new T.Group(),H=new T.Mesh(hg,skin);H.castShadow=H.receiveShadow=true;head.add(H);g.add(head);
  const surf=(x,y)=>{let yy=y/.84,c=Math.exp(-((yy+.38)**2)/.16),xx=x/(1.1+.2*c);return Math.sqrt(Math.max(.02,1-xx*xx-yy*yy))*(.95+.08*c)};
  const tube=(pts,r,m=ink,lift=.01)=>{const c=new T.CatmullRomCurve3(pts.map(([x,y])=>V(x,y,surf(x,y)+lift)));const t=new T.Mesh(new T.TubeGeometry(c,20,r,10),m);const a=pts[0],b=pts.at(-1);const o=grp(t);for(const e of[a,b])o.add(S(r,m,e[0],e[1],surf(e[0],e[1])+lift));return o};
  // curl
  const cu=new T.CatmullRomCurve3([V(0,.78,0),V(-.05,.98,.01),V(.0,1.17,.02),V(.16,1.24,.03),V(.27,1.13,.04),V(.2,1.0,.05),V(.09,1.03,.06),V(.1,1.11,.07)]);const curl=new T.Mesh(new T.TubeGeometry(cu,70,.042,12),ink);curl.castShadow=true;head.add(curl);
  for(const s of[-1,1]){const e=S(.17,skin,s*1.13,-.02,0,.5,1,.7);head.add(e);const b=S(.22,new T.MeshStandardMaterial({color:'#ff7f7a',transparent:true,opacity:.55,roughness:.5,depthWrite:false}),s*.74,-.3,surf(s*.74,-.3)-.055,1,.68,.35);b.rotation.y=s*.75;head.add(b)}
  const nose=S(.07,skin,0,-.12,surf(0,-.12)+.015,1.1,.8,.8);head.add(nose);
  const brow=[-1,1].map(s=>{const b=new T.Mesh(new T.CapsuleGeometry(.055,.26,6,12).rotateZ(Math.PI/2),ink);b.userData.s=s;head.add(b);return b});
  const F={};const set=(n,...a)=>{F[n]=grp(...a);head.add(F[n])};const gr=(f)=>[-1,1].map(f);
  const eye=(s,y=.06,r=.115)=>{const x=s*.38;return grp(S(r,ink,x,y,surf(x,y)-.03,1,1.12,.6),S(r*.33,wh,x+.035,y+.05,surf(x,y)+.035,1,1,.5))};
  set('eOpen',...gr(s=>eye(s)));
  set('eHalf',...gr(s=>grp(eye(s),tube([[s*.24,.13],[s*.38,.12],[s*.53,.09]],.045,skin,.045),tube([[s*.24,.1],[s*.38,.085],[s*.54,.06]],.02,ink,.07))));
  set('eHappy',...gr(s=>tube([[s*.24,.0],[s*.32,.12],[s*.44,.12],[s*.53,-.01]],.035)));
  set('eBliss',...gr(s=>tube([[s*.24,.08],[s*.33,-.01],[s*.44,-.01],[s*.53,.07]],.03)));
  set('eCry',...gr(s=>grp(tube([[s*.55,.17],[s*.4,.1],[s*.24,.05]],.04),tube([[s*.55,-.08],[s*.4,-.01],[s*.24,.05]],.04))));
  const sp=cnv(128,128,q=>{q.fillStyle='#fff';q.fillRect(0,0,128,128);q.strokeStyle='#1a120e';q.lineWidth=9;q.beginPath();for(let a=0;a<19;a+=.2)q.lineTo(64+Math.cos(a)*a*2.9,64+Math.sin(a)*a*2.9);q.stroke()}),sm2=new T.MeshStandardMaterial({map:sp,roughness:.3});
  F.spin=[];set('eDizzy',...gr(s=>{const d=new T.Mesh(new T.CircleGeometry(.19,28),sm2),r=new T.Mesh(new T.TorusGeometry(.19,.022,10,30),ink);const o=grp(d,r);o.position.set(s*.4,.05,surf(s*.4,.05)+.035);o.rotation.y=s*.34;F.spin.push(d);return o}));
  const mouth=grp(S(1,red,0,0,0,1,1,.35),S(.62,ton,0,-.52,.16,1,.6,.34));const rim=new T.Mesh(new T.TorusGeometry(1,.1,10,36),col('#e58a80',{roughness:.5}));mouth.add(rim);const tooth=box(.34,.26,.1,wh,0,.82,.32);mouth.add(tooth);head.add(mouth);
  set('mSmug',tube([[-.16,-.33],[.02,-.38],[.2,-.28]],.03));set('mBliss',tube([[-.13,-.32],[0,-.39],[.13,-.32]],.028));set('mWave',tube([[-.28,-.38],[-.18,-.31],[-.07,-.4],[.05,-.31],[.16,-.4],[.28,-.33]],.032));
  const ch=gr(s=>{const c=S(.34,skin,s*.86,-.3,.5,1,.92,.9);c.castShadow=true;head.add(c);return c});
  const halo=new T.Mesh(new T.TorusGeometry(.5,.045,10,40).rotateX(1.35),new T.MeshStandardMaterial({color:'#ffd84a',emissive:'#ffb800',emissiveIntensity:.9}));halo.position.y=1.35;head.add(halo);
  // body, bib, limbs
  const bd=new T.Group();g.add(bd);const suit=col('#7fc4ea',{roughness:.95});const tor=S(.62,suit,0,-1.22,0,1,1.05,.82);tor.castShadow=true;bd.add(tor);
  const bt=cnv(256,256,q=>{q.fillStyle='#fff';q.fillRect(0,0,256,256);q.fillStyle='#e5261f';q.textAlign='center';q.textBaseline='middle';q.font='104px "Dela Gothic One","Hiragino Sans",sans-serif';q.fillText('無敵',128,132)});
  const bib=new T.Mesh(new T.SphereGeometry(.66,24,16,Math.PI/2-.62,1.24,1.12,.92),new T.MeshStandardMaterial({map:bt,roughness:.95,side:2}));bib.scale.set(1,1.05,.86);bib.position.set(0,-1.2,.01);bd.add(bib);
  const limbs=[];for(const s of[-1,1]){const a=grp(new T.Mesh(new T.CapsuleGeometry(.14,.28,8,14),suit).translateY(-.18),S(.15,skin,0,-.46,0));a.position.set(s*.52,-.92,.08);a.rotation.z=s*.9;const l=grp(new T.Mesh(new T.CapsuleGeometry(.19,.24,8,14),suit).translateY(-.2),S(.2,skin,0,-.5,.08,.9,.75,1.35));l.position.set(s*.32,-1.66,.05);a.userData={s,z:s*.9,k:1};l.userData={s,z:s*.16,k:.6};limbs.push(a,l);bd.add(a,l)}bd.traverse(o=>{if(o.isMesh)o.castShadow=true});
  const drop=new T.InstancedMesh(new T.SphereGeometry(.075,10,8),new T.MeshStandardMaterial({color:'#7fd0ff',roughness:.05,transparent:true,opacity:.85}),22);drop.frustumCulled=false;head.add(drop);
  const d=new T.Object3D(),hot=new T.Color('#ff4a2a'),cool=new T.Color('#ffdcc6');
  const MO={cry:{e:'eCry',b:[-.42,.36],m:[.34,.33]},happy:{e:'eHappy',b:[.1,.4],m:[.27,.2]},dizzy:{e:'eDizzy',b:[-.25,.42],mm:'mWave'},puff:{e:'eOpen',b:[.35,.33],m:[.06,.05],puff:1},burp:{e:'eCry',b:[.5,.38],m:[.5,.5],nt:1},bliss:{e:'eBliss',b:[.02,.36],mm:'mBliss',halo:1},smug:{e:'eHalf',b:[.34,.27],mm:'mSmug'}};
  let mw=.2,mh=.1,pf=0;
  return{g,head,body:bd,skin,set(mood,t,dt,o={}){const c=MO[mood];for(const k in F)if(F[k].isObject3D)F[k].visible=k==c.e||k==c.mm;mouth.visible=!!c.m;if(c.m){const a=1-Math.exp(-dt*18),w=c.m[0],h=c.m[1]*(mood=='cry'?1+.14*Math.sin(t*9):mood=='burp'?1+.1*Math.sin(t*46):1);mw+=(w-mw)*a;mh+=(h-mh)*a;mouth.scale.set(mw,mh,.3);const y=-.3-mh*.25;mouth.position.set(0,y,surf(0,Math.max(-.6,y))-.02)}tooth.visible=mood=='cry'||mood=='happy';
    for(const b of brow){const s=b.userData.s,x=s*.4,y=c.b[1];b.position.set(x,y,surf(x,y)+.015);b.rotation.set(0,s*.35,s*c.b[0])}
    pf+=((c.puff?1:0)-pf)*(1-Math.exp(-dt*9));ch.forEach((q,i)=>{const s=i?1:-1;q.scale.setScalar(.55+pf*.62);q.position.set(s*(.72+pf*.2),-.3,.42+pf*.1)});halo.visible=!!c.halo;halo.position.y=1.35+Math.sin(t*3)*.04;F.spin.forEach((q,i)=>q.rotation.z=-t*11*(i?1:-1));
    const h=o.heat||0;skin.color.copy(cool).lerp(hot,h*.62);skin.emissiveIntensity=.16+h*.35;
    const lx=o.lx||0,ly=o.ly||0;bd.position.set(lx*.5,ly*.35,0);bd.rotation.z=lx*.5;curl.rotation.z=-lx*1.1;for(const l of limbs){const u=l.userData;l.rotation.z=u.z+lx*1.6*u.k+Math.sin(t*(mood=='cry'?17:9)+u.s)*(mood=='bliss'||mood=='puff'?.03:.16);l.rotation.x=-ly*1.5*u.k-(mood=='happy'&&u.k==1?1.1:.2)+Math.cos(t*13+u.s*2)*.1}
    drop.visible=mood=='cry';if(drop.visible)for(let i=0;i<22;i++){const s=i%2?1:-1,q=(t*1.7+i/22)%1;d.position.set(s*(.5+q*1.15),.05+Math.sin(q*3.3)*.62-q*.75,.75-q*.2);d.scale.setScalar(1.25-q*.7);d.updateMatrix();drop.setMatrixAt(i,d.matrix)}drop.instanceMatrix.needsUpdate=true}}}
