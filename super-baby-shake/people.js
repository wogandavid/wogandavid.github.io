// Skinned people (built from MakeHuman's CC0 output), props and shared materials.
import * as T from './lib/three.module.js';
const un=(s,C)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);return new C(u.buffer)};
const ldr=new T.TextureLoader(),tc={};
export function tex(n,rep){const k=n+(rep||'');if(tc[k])return tc[k];const t=ldr.load('t/'+n);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return tc[k]=t}
const json=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);return r.json()};
const cc={};export const loadChar=n=>cc[n]??=json(`c/${n}.json`).then(c=>{for(const p of c.parts)p.geo=geo(p);return c});
function geo(p){const g=new T.BufferGeometry(),at=(k,C,n,norm)=>g.setAttribute(k[0],new T.BufferAttribute(un(p[k[1]],C),n,norm));
  const f=s=>{const a=un(s,Int16Array),r=new Float32Array(a.length);for(let i=0;i<a.length;i++)r[i]=a[i]/1e4;return r};
  const nf=(s,m)=>{const a=un(s,Int8Array),n=a.length/4,r=new Float32Array(n*3);for(let i=0;i<n;i++)for(let j=0;j<3;j++)r[i*3+j]=a[i*4+j]/m;return r};
  g.setAttribute('position',new T.BufferAttribute(f(p.pos),3));at(['normal','nor'],Int8Array,4,true);at(['uv','uv'],Uint16Array,2,true);at(['skinIndex','si'],Uint8Array,4);at(['skinWeight','sw'],Uint8Array,4,true);
  // normals ship padded to 4 bytes; three wants 3 components
  g.setAttribute('normal',new T.BufferAttribute(nf(p.nor,127),3));
  g.setIndex(new T.BufferAttribute(un(p.idx,Uint16Array),1));
  if(p.mor){g.morphTargetsRelative=true;g.morphAttributes.position=[new T.BufferAttribute(f(p.mor),3)];g.morphAttributes.normal=[new T.BufferAttribute(nf(p.mno,63),3)]}
  return g}
const mc={};
export function mat(k,o){return mc[k]??=new T.MeshStandardMaterial({roughness:.8,...o})}
function partMat(p,c,o){const s=o.skin||c.skin,w=p.mat;
  if(o.all)return o.all;
  if(w=='skin')return mat('s'+s,{map:tex(s+'.jpg'),roughness:.55});
  if(w=='eye')return mat('eye',{map:tex('eye.webp'),roughness:.15});
  if(w=='teeth')return mat('teeth',{map:tex('teeth.webp'),roughness:.3});
  if(w=='tongue')return mat('tongue',{color:0xc4575a,roughness:.5});
  if(w=='brow'){const b=o.brow||'brow';return mat('br'+b+(o.hairC||''),{map:tex(b+'.webp'),color:o.hairC||0x332a26,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})}
  if(w=='lash')return mat('lash',{map:tex('lash.webp'),transparent:true,depthWrite:false,side:2,color:0x222222});
  if(w=='robe')return mat('robe'+o.robe,{color:o.robe||0x444444,roughness:.9,side:2});
  if(p.name=='hair')return mat('h'+(o.hairT||w)+(o.hairC||''),{map:tex((o.hairT||w)+'.webp'),color:o.hairC||0xffffff,alphaTest:.45,side:2,roughness:.55});
  return mat('c'+w+(o.cloth||'')+(o.light||''),{map:tex(w+(o.light&&w.includes('suit')?'_l':'')+'.jpg'),color:(w.includes('suit')&&o.cloth)||0xffffff,roughness:.85,side:2})}
const V=(x,y,z)=>new T.Vector3(x,y,z),CH={arm:'fore',fore:'hand',hand:'fing',thigh:'shin',shin:'foot'};
export class Person{
  constructor(c,o={}){this.c=c;this.o=o;this.root=new T.Group();this.body=new T.Group();this.root.add(this.body);const J=c.jt.map(j=>V(...j));this.J=J;
    this.bones=c.bones.map((n,i)=>{const b=new T.Bone();b.name=n;b.position.copy(J[i]);if(c.par[i]>=0)b.position.sub(J[c.par[i]]);return b});this.B={};this.bones.forEach((b,i)=>{this.B[b.name]=b;c.par[i]>=0?this.bones[c.par[i]].add(b):this.body.add(b)});
    this.body.updateMatrixWorld(true);const inv=J.map(j=>new T.Matrix4().makeTranslation(-j.x,-j.y,-j.z));this.sk=new T.Skeleton(this.bones,inv);
    this.meshes=[];this.face=[];
    for(const p of c.parts){if(o.skip?.includes(p.name))continue;const m=partMat(p,c,o);let me;
      if(p.name=='hair'){me=new T.Mesh(p.geo,m);const h=J[c.bones.indexOf('head')];me.position.set(-h.x,-h.y,-h.z);const g=new T.Group();g.add(me);this.B.head.add(g);this.hair=g}
      else{me=new T.SkinnedMesh(p.geo,m);me.frustumCulled=false;this.body.add(me);me.bind(this.sk,new T.Matrix4());if(p.mor)this.face.push(me)}
      me.castShadow=!['brow','lash','eyes','teeth','tongue'].includes(p.name);me.receiveShadow=me.castShadow;this.meshes.push(me)}
    this.eyes=c.eyes.map(([x,y,z,r])=>{const g=new T.Mesh(eyeGeo(),o.all||eyeMat()),h=J[c.bones.indexOf('head')];g.position.set(x-h.x,y-h.y,z-h.z);g.scale.setScalar(r*.97);this.B.head.add(g);g.userData={z:g.position.z,r:r*.97};return g});
    this.bind={};for(const b in this.B){const k=CH[b.slice(0,-1)],s=b.slice(-1);if(k)this.bind[b]=J[c.bones.indexOf(k+s)].clone().sub(J[c.bones.indexOf(b)]).normalize()}
    for(const s of'LR')this.bind['hand'+s]=V(...c.tip[s]).sub(J[c.bones.indexOf('hand'+s)]).normalize();
    this.cur=c.bones.map(()=>new T.Quaternion());this.to=c.bones.map(()=>new T.Quaternion());this.y=0;this.yTo=0;this.sh=0}
  // pose: {bone:[dx,dy,dz] aim direction in body space | {e:[x,y,z]} rotation on top of the parent, y: hip height}
  pose(p,now){const M={},q=new T.Quaternion();this.c.bones.forEach((b,i)=>{const pr=this.c.par[i],P=pr>=0?M[this.c.bones[pr]]:new T.Quaternion(),s=p[b]||(p[b.slice(0,-1)]&&mirror(p[b.slice(0,-1)],b.slice(-1)));const m=P.clone();
      if(s?.e)m.multiply(q.setFromEuler(new T.Euler(...s.e)));else if(s)m.setFromUnitVectors(this.bind[b]||V(0,-1,0),V(...s).normalize());
      M[b]=m;this.to[i]=P.clone().invert().multiply(m)});
    this.yTo=p.y!=null?p.y-this.J[0].y:0;if(now){this.cur.forEach((c,i)=>c.copy(this.to[i]));this.y=this.yTo;this.apply()}return this}
  step(dt,k=9){const a=1-Math.exp(-dt*k);this.cur.forEach((c,i)=>c.slerp(this.to[i],a));this.y+=(this.yTo-this.y)*a;this.apply()}
  apply(){this.bones.forEach((b,i)=>b.quaternion.copy(this.cur[i]));this.body.position.y=this.y}
  shock(v){this.sh=v;for(const m of this.face)m.morphTargetInfluences[0]=v;for(const e of this.eyes){e.scale.setScalar(e.userData.r*(1+v*.16));e.position.z=e.userData.z+v*.0045}}
  look(x,y){for(const e of this.eyes)e.rotation.set(-y,x,0)}
}
let eg,em;const eyeGeo=()=>eg??=new T.SphereGeometry(1,20,14).rotateY(-Math.PI/2);
const eyeMat=()=>{if(em)return em;const c=document.createElement('canvas');c.width=512;c.height=256;const q=c.getContext('2d');q.fillStyle='#f1ece6';q.fillRect(0,0,512,256);const d=(r,f)=>{q.fillStyle=f;q.beginPath();q.ellipse(256,128,r,r,0,0,7);q.fill()};d(33,'#1d1009');d(29,'#4a2812');d(15,'#050303');const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return em=new T.MeshStandardMaterial({map:t,roughness:.12})};
const mirror=(a,s)=>{const k=s=='L'?1:-1;return a.e?{e:[a.e[0],a.e[1]*k,a.e[2]*k]}:[a[0]*k,a[1],a[2]]};
const fist={fing:{e:[0,0,0]}};
export const POSE={
  stand:{arm:[.16,-1,.02],fore:[.06,-1,.12],hand:[0,-1,.1]},
  seiza:{y:.26,spine:{e:[.05,0,0]},thigh:[.2,-.14,1],shin:[-.05,-.02,-1],foot:{e:[1.2,0,0]},arm:[.2,-.95,.2],fore:[-.22,-.5,.85],hand:[-.3,-.25,.9]},
  sit:{y:.5,thigh:[.12,-.02,1],shin:[0,-1,.05],arm:[.18,-.95,.15],fore:[-.15,-.35,.9],hand:[-.15,-.2,1]},
  lotus:{y:.2,thigh:[.85,-.12,.55],shin:[-.95,-.05,.35],arm:[.3,-.95,.12],fore:[-.45,-.55,.75],hand:[-.95,-.1,.3]},
  ears:{arm:[.85,-.25,.4],fore:[-.55,.85,-.05],hand:[-.25,1,-.15]},
  up:{arm:[.62,.7,.25],fore:[.25,1,.15],hand:[.1,1,-.1],spine:{e:[-.16,0,0]},head:{e:[-.12,0,0]}},
  munch:{arm:[.55,-.6,.6],fore:[-.55,.85,.05],hand:[-.1,1,-.3],spine:{e:[-.1,0,0]}},
  hold:{arm:[.12,-.45,.9],fore:[-.16,.1,1],hand:[-.3,.15,1],fing:{e:[.2,1.1,0]},fin2:{e:[.2,1.1,0]}},
};
const legs=p=>Object.fromEntries(Object.entries(p).filter(([k])=>['y','thigh','shin','foot'].includes(k)));
export const mix=(base,over)=>({...base,...over,...legs(base)});
// ---------- props ----------
let PR;export const loadProps=async()=>PR??=await json('props.json');
export function prop(n,only,s=1,tx0){const g=new T.Group();for(const p of PR[n]){if(tx0&&!p.tx)continue;if(only&&!only.some(o=>p.name.includes(o)))continue;p.g??=(()=>{const q=new T.BufferGeometry();for(const[k,a,c]of[['position','pos',3],['normal','nor',3],['uv','uv',2]])q.setAttribute(k,new T.Float32BufferAttribute(p[a],c));q.setIndex(p.idx);return q})();
    const m=new T.Mesh(p.g,mat('p'+(p.tx||'x'),p.tx?{map:tex(p.tx),roughness:.55,metalness:/brass/.test(n)?.7:0}:{color:0x223,roughness:.2}));m.castShadow=m.receiveShadow=true;g.add(m)}
  const b=new T.Box3().setFromObject(g),c=b.getCenter(V(0,0,0));g.children.forEach(m=>m.position.set(-c.x,-b.min.y,-c.z));const o=new T.Group();g.scale.setScalar(s);o.add(g);return o}
