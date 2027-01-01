// node comprime.mjs <carpeta de meshoptimizer> <entrada.glb> <salida.glb> [fino]
// Comprime la geometría con EXT_meshopt_compression (meshoptimizer, MIT). La forma, los huesos y las imágenes quedan iguales a la vista.
import fs from 'fs';import path from 'path';import {pathToFileURL} from 'url'
const [,,lib,ent,sal,fino]=process.argv,{MeshoptEncoder:E}=await import(pathToFileURL(path.resolve(lib,'meshopt_encoder.js')));await E.ready
const b=fs.readFileSync(ent),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n)),o0=28+n,V=j.bufferViews,A=j.accessors,nv=[],trozos=[];let tam=0,falso=0
const mete=u=>{const o=tam;trozos.push(Buffer.from(u.buffer,u.byteOffset,u.byteLength));tam+=u.byteLength;const r=(4-tam%4)%4;if(r){trozos.push(Buffer.alloc(r));tam+=r}return o}
const TA={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}
const lee=a=>{const v=V[a.bufferView],T=TA[a.componentType],c=NC[a.type],s=T.BYTES_PER_ELEMENT;if(v.byteStride&&v.byteStride!==c*s)throw Error('intercalado');const o=o0+(v.byteOffset||0)+(a.byteOffset||0);return new T(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+a.count*c*s))}
const pon=(d,count,stride,mode,filter,target)=>{const z=E.encodeGltfBuffer(new Uint8Array(d.buffer,d.byteOffset,d.byteLength),count,stride,mode),o=mete(z),x={buffer:0,byteOffset:o,byteLength:z.length,byteStride:stride,count,mode};if(filter)x.filter=filter;const v={buffer:1,byteOffset:falso,byteLength:count*stride,target,extensions:{EXT_meshopt_compression:x}};if(mode==='ATTRIBUTES')v.byteStride=stride;falso+=Math.ceil(count*stride/4)*4;nv.push(v);return nv.length-1}
const hechos=new Set()
for(const m of j.meshes)for(const p of m.primitives){const t=p.attributes,ia=A[p.indices],I=Uint32Array.from(lee(ia)),N=A[t.POSITION].count,mz=j.materials[p.material]||{}
  // en pelo y pestañas el orden de los triángulos importa: ahí solo se reordenan los vértices
  const [rm,un]=E.reorderMesh(I,mz.alphaMode!=='BLEND'&&!/fleco|vuelo/i.test(m.name),true)
  const ord=(d,c)=>{const r=new d.constructor(un*c);for(let i=0;i<N;i++)if(rm[i]<un)for(let k=0;k<c;k++)r[rm[i]*c+k]=d[i*c+k];return r}
  for(const [k,ai] of Object.entries(t)){if(hechos.has(ai))throw Error('compartido');hechos.add(ai);const a=A[ai],c=NC[a.type],d=ord(lee(a),c);delete a.byteOffset;a.count=un
    if(k==='POSITION'||k.startsWith('TEXCOORD')){a.bufferView=pon(E.encodeFilterExp(d,un,c*4,fino?15:14,'SharedComponent'),un,c*4,'ATTRIBUTES','EXPONENTIAL',34962)}
    else if(k==='NORMAL'){const q=new Float32Array(un*4);for(let i=0;i<un;i++){const l=Math.hypot(d[i*3],d[i*3+1],d[i*3+2])||1;for(let e=0;e<3;e++)q[i*4+e]=d[i*3+e]/l}const s=fino?8:4;a.bufferView=pon(E.encodeFilterOct(q,un,s,fino?11:8),un,s,'ATTRIBUTES','OCTAHEDRAL',34962);a.componentType=fino?5122:5120;a.normalized=true;delete a.min;delete a.max}
    else if(k==='WEIGHTS_0'){const q=new Uint8Array(un*4);for(let i=0;i<un;i++){const w=[0,1,2,3].map(e=>d[i*4+e]),s=w.reduce((x,y)=>x+y)||1,u=w.map(x=>Math.round(x/s*255));u[u.indexOf(Math.max(...u))]+=255-u.reduce((x,y)=>x+y);q.set(u,i*4)}a.bufferView=pon(q,un,4,'ATTRIBUTES',0,34962);a.componentType=5121;a.normalized=true;delete a.min;delete a.max}
    else if(k==='JOINTS_0')a.bufferView=pon(d,un,4,'ATTRIBUTES',0,34962);else throw Error(k)}
  if(ia.count!==I.length)throw Error('indices');hechos.add(p.indices);delete ia.byteOffset;delete ia.min;delete ia.max;const c=un<65535?Uint16Array:Uint32Array;ia.componentType=un<65535?5123:5125;ia.bufferView=pon(c.from(I),I.length,c.BYTES_PER_ELEMENT,'TRIANGLES',0,34963)}
A.forEach((a,i)=>{if(!hechos.has(i)){const d=lee(a);delete a.byteOffset;nv.push({buffer:0,byteOffset:mete(d),byteLength:d.byteLength});a.bufferView=nv.length-1}})
for(const i of j.images||[]){const v=V[i.bufferView],u=b.subarray(o0+(v.byteOffset||0),o0+(v.byteOffset||0)+v.byteLength);nv.push({buffer:0,byteOffset:mete(u),byteLength:v.byteLength});i.bufferView=nv.length-1}
j.bufferViews=nv;j.buffers=[{byteLength:tam},{byteLength:falso,extensions:{EXT_meshopt_compression:{fallback:true}}}];for(const k of['extensionsUsed','extensionsRequired'])j[k]=[...new Set([...(j[k]||[]),'EXT_meshopt_compression'])]
let J=Buffer.from(JSON.stringify(j));J=Buffer.concat([J,Buffer.alloc((4-J.length%4)%4,32)]);const B=Buffer.concat(trozos),h=Buffer.alloc(20),g=Buffer.alloc(8);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+J.length+B.length,8);h.writeUInt32LE(J.length,12);h.write('JSON',16);g.writeUInt32LE(B.length);g.write('BIN\0',4)
fs.writeFileSync(sal,Buffer.concat([h,J,g,B]));console.log(path.basename(ent),Math.round(b.length/1024),'→',Math.round((28+J.length+B.length)/1024),'KB')
