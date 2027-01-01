import fs from 'fs';import {MeshoptSimplifier as M} from 'meshoptimizer';await M.ready;
const out='/mnt/project-files/super-baby-shake/3d/';fs.mkdirSync(out+'c',{recursive:true});
const b64=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64');
for(const f of fs.readdirSync('raw')){const c=JSON.parse(fs.readFileSync('raw/'+f));let tot=0;
 for(const p of c.parts){let idx=new Uint32Array(p.idx),pos=new Float32Array(p.pos);
  if(p.simp<1){const at=new Float32Array(pos.length/3*(p.mor?6:3));const s=at.length/(pos.length/3);for(let i=0;i<pos.length/3;i++)for(let k=0;k<3;k++){at[i*s+k]=p.nor[i*3+k];if(p.mor)at[i*s+3+k]=p.mor[i*3+k]*10}
   const [r]=M.simplifyWithAttributes(idx,pos,3,at,s,Array(s).fill(.25),p.mor?Uint8Array.from({length:pos.length/3},(_,i)=>Math.hypot(p.mor[i*3],p.mor[i*3+1],p.mor[i*3+2])>.0012?1:0):null,Math.floor(idx.length*p.simp/3)*3,.02,[]);idx=r}
  const map=new Map(),ni=new Uint16Array(idx.length);idx.forEach((v,i)=>{if(!map.has(v))map.set(v,map.size);ni[i]=map.get(v)});const vs=[...map.keys()],n=vs.length;tot+=ni.length/3;
  const q=(A,src,k,st,m)=>{const a=new A(n*st);vs.forEach((v,i)=>{for(let j=0;j<k;j++)a[i*st+j]=Math.round(src[v*k+j]*m)});return b64(a)};
  const o={name:p.name,mat:p.mat,n,pos:q(Int16Array,p.pos,3,3,1e4),nor:q(Int8Array,p.nor,3,4,127),uv:q(Uint16Array,p.uv.map(x=>Math.min(1,Math.max(0,x))),2,2,65535),si:q(Uint8Array,p.si,4,4,1),sw:q(Uint8Array,p.sw,4,4,255),idx:b64(ni)};
  if(p.mor){o.mor=q(Int16Array,p.mor,3,3,1e4);o.mno=q(Int8Array,p.mno,3,4,63)}
  c.parts[c.parts.indexOf(p)]=o}
 fs.writeFileSync(out+'c/'+f,JSON.stringify(c));console.log(f,'tris',tot|0,(fs.statSync(out+'c/'+f).size/1024|0)+'KB')}
