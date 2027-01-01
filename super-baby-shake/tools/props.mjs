import fs from 'fs';import {execSync} from 'child_process';import {MeshoptSimplifier as M} from 'meshoptimizer';await M.ready;
const T=(await import('three'));const out='/mnt/project-files/super-baby-shake/3d/';const R={};
const CT={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
for(const d of fs.readdirSync('ph').filter(x=>fs.existsSync(`ph/${x}/m.gltf`))){const G=JSON.parse(fs.readFileSync(`ph/${d}/m.gltf`)),bufs=G.buffers.map(b=>fs.readFileSync(`ph/${d}/`+b.uri.split('/').pop()));
 const acc=i=>{const a=G.accessors[i],v=G.bufferViews[a.bufferView],C=CT[a.componentType],n=NC[a.type],o=(v.byteOffset||0)+(a.byteOffset||0),b=bufs[v.buffer],st=v.byteStride||n*C.BYTES_PER_ELEMENT,r=new C(a.count*n);for(let i=0;i<a.count;i++)r.set(new C(b.buffer.slice(b.byteOffset+o+i*st,b.byteOffset+o+i*st+n*C.BYTES_PER_ELEMENT)),i*n);return r};
 const list=[];const walk=(i,m)=>{const n=G.nodes[i],q=new T.Matrix4();if(n.matrix)q.fromArray(n.matrix);else q.compose(new T.Vector3(...(n.translation||[0,0,0])),new T.Quaternion(...(n.rotation||[0,0,0,1])),new T.Vector3(...(n.scale||[1,1,1])));q.premultiply(m);if(n.mesh!=null)for(const p of G.meshes[n.mesh].primitives)list.push([n.name,p,q]);(n.children||[]).forEach(c=>walk(c,q))};
 G.scenes[0].nodes.forEach(i=>walk(i,new T.Matrix4()));
 const budget=d=='tea_set_01'?800:2600/list.length;
 R[d]=list.map(([name,p,q])=>{let P=acc(p.attributes.POSITION),N=acc(p.attributes.NORMAL),U=acc(p.attributes.TEXCOORD_0),I=new Uint32Array(acc(p.indices));const v=new T.Vector3(),nm=new T.Matrix3().getNormalMatrix(q);P=P.slice();N=N.slice();
  for(let i=0;i<P.length;i+=3){v.fromArray(P,i).applyMatrix4(q).toArray(P,i);v.fromArray(N,i).applyMatrix3(nm).normalize().toArray(N,i)}
  if(I.length/3>budget){let[r]=M.simplify(I,P,3,Math.floor(budget)*3,.03);if(r.length>budget*6)[r]=M.simplifySloppy(I,P,3,null,Math.floor(budget)*3,.05);I=r}
  const mp=new Map(),ix=[];for(const k of I){if(!mp.has(k))mp.set(k,mp.size);ix.push(mp.get(k))}const g=(A,n,f)=>[...mp.keys()].flatMap(k=>Array.from(A.slice(k*n,k*n+n),x=>+x.toFixed(f)));
  const mt=G.materials[p.material],ti=mt.pbrMetallicRoughness?.baseColorTexture?.index;let tx=null;if(ti!=null){const u=G.images[G.textures[ti].source].uri.split('/').pop();tx='p_'+u.replace(/_1k|_diff|\.\w+$/g,'')+'.jpg';if(fs.existsSync(`ph/${d}/${u}`))execSync(`convert ph/${d}/${u} -resize 512 -quality 82 ${out}t/${tx}`);else tx=null}
  return{name,tx,pos:g(P,3,4),nor:g(N,3,2),uv:g(U,2,4),idx:ix}});
 console.log(d,R[d].map(p=>`${p.name}:${p.idx.length/3}:${p.tx}`).join(' '))}
fs.writeFileSync(out+'props.json',JSON.stringify(R));
for(const[f,n]of[['dark_wood','wood'],['grey_roof_tiles_02','roof'],['plastered_wall_02','plaster'],['dirty_carpet','carpet'],['forest_leaves_03','leaves'],['japanese_cedar_planks','cedar'],['leafy_grass','grass'],['marble_01','marble'],['oak_wood_planks','oak'],['asphalt_02','asphalt'],['concrete_floor_02','concrete']])execSync(`convert ph/${f}.jpg -resize 512 -quality 82 ${out}t/${n}.jpg`);
