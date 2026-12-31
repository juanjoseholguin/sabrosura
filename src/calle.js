// Una cuadra inventada de Barrio Obrero, de noche. Todo se dibuja aquí: texturas en canvas y geometría propia.
import * as THREE from 'three'
import {cartel,mural,lamina,tipo,chontaduros,palma,TINTAS,NUM} from './cartel.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
let sem=7;const rnd=()=>{sem=(sem*16807)%2147483647;return sem/2147483647},R=(a,b)=>a+rnd()*(b-a)
const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
export const tex=(c,srgb=true,rx=1,ry=1)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
export function ruido(g,w,h,n,a,b,al){for(let i=0;i<n;i++){const r=R(a,b);g.fillStyle=rnd()<.5?`rgba(0,0,0,${al})`:`rgba(255,255,255,${al})`;g.beginPath();g.ellipse(R(0,w),R(0,h),r,r*R(.3,1),R(0,3),0,7);g.fill()}}
const std=(o)=>new THREE.MeshStandardMaterial(o)
function pared(color,zoc,w,h){
  const P=120,W=Math.round(w*P),H=Math.round(h*P),c=lienzo(W,H,g=>{g.fillStyle=color;g.fillRect(0,0,W,H);ruido(g,W,H,320,4,60,.028);ruido(g,W,H,1100,.6,3,.05)
    for(let i=0;i<26;i++){const x=R(0,W),l=R(40,H*.6),q=g.createLinearGradient(0,0,0,l);q.addColorStop(0,'rgba(30,20,15,.20)');q.addColorStop(1,'rgba(30,20,15,0)');g.fillStyle=q;g.fillRect(x,0,R(4,30),l)}
    g.fillStyle=zoc;g.fillRect(0,H-1.02*P,W,1.02*P);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(0,H-1.05*P,W,.035*P)
    const q=g.createLinearGradient(0,H-P*.55,0,H);q.addColorStop(0,'rgba(25,18,14,0)');q.addColorStop(1,'rgba(25,18,14,.55)');g.fillStyle=q;g.fillRect(0,H-P*.55,W,P*.55)
    for(let i=0;i<12;i++){g.fillStyle=`rgba(196,186,170,${R(.25,.6)})`;g.beginPath();let x=R(0,W),y=H-R(0,P*.9);g.moveTo(x,y);for(let k=0;k<9;k++)g.lineTo(x+=R(-14,16),y+=R(-9,10));g.fill()}
    g.strokeStyle='rgba(20,14,10,.35)';for(let i=0;i<7;i++){g.lineWidth=R(.6,1.6);g.beginPath();let x=R(0,W),y=R(0,H);g.moveTo(x,y);for(let k=0;k<14;k++)g.lineTo(x+=R(-8,8),y+=R(2,14));g.stroke()}})
  const b=(pared.b??=lienzo(512,512,g=>{g.fillStyle='#808080';g.fillRect(0,0,512,512);ruido(g,512,512,3500,.6,7,.09)}))
  return std({map:tex(c),bumpMap:tex(b,false,w/2,h/2),bumpScale:2.2,roughness:.92})
}
export const madera=(c)=>{const l=lienzo(256,512,g=>{g.fillStyle=c;g.fillRect(0,0,256,512);for(let i=0;i<220;i++){g.fillStyle=`rgba(0,0,0,${R(.02,.13)})`;g.fillRect(R(0,256),0,R(.5,3),512)}ruido(g,256,512,200,1,5,.06)});return std({map:tex(l),roughness:.6})}
export const caja=(w,h,d,m,x,y,z,p,som=true)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=som;o.receiveShadow=true;p.add(o);return o}
const interior=(tono)=>tex(lienzo(256,320,g=>{const q=g.createRadialGradient(150,60,10,128,150,260);q.addColorStop(0,'#ffe9b8');q.addColorStop(.35,tono);q.addColorStop(1,'#3a1c0c');g.fillStyle=q;g.fillRect(0,0,256,320);g.fillStyle='rgba(52,24,12,.7)';g.fillRect(0,232,120,88);g.fillRect(150,196,62,124);g.fillStyle='rgba(70,34,18,.55)';g.fillRect(158,70,46,60);g.fillRect(40,60,60,42);for(let x=0;x<256;x+=2){const d=Math.abs(x-128)/128;if(d>.52){const k=.5+.5*Math.sin(x*.33+Math.sin(x*.07)*3);g.fillStyle=`rgba(${190+50*k|0},${140+50*k|0},${90+40*k|0},.86)`;g.fillRect(x,0,2,320)}}}))
function reja(w,h,m,p,x,y,z){const g=new THREE.CylinderGeometry(.009,.009,1,6),n=Math.round(w/.11),I=new THREE.InstancedMesh(g,m,n+1+3),M=new THREE.Matrix4(),q=new THREE.Quaternion(),q2=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,Math.PI/2));for(let i=0;i<=n;i++)I.setMatrixAt(i,M.compose(new THREE.Vector3(x-w/2+w*i/n,y,z),q,new THREE.Vector3(1,h,1)));for(let i=0;i<3;i++)I.setMatrixAt(n+1+i,M.compose(new THREE.Vector3(x,y-h/2+h*i/2,z),q2,new THREE.Vector3(1,w,1)));p.add(I)}
function casa({w,h,color,zoc,puerta,pisos=1,abierta,liso}){
  const G=new THREE.Group(),hierro=std({color:0x17120f,roughness:.5,metalness:.6}),marco=madera(puerta),muro=pared(color,zoc,w,h),blanco=std({color:0xd8cdb8,roughness:.85})
  caja(w,h,.3,muro,0,h/2,-.15,G);const luz=(x,y,a,b,t,z=.012)=>{const m=new THREE.MeshBasicMaterial({map:interior(t),color:new THREE.Color(1,1,1).multiplyScalar(a*1.25)}),o=new THREE.Mesh(new THREE.PlaneGeometry(b[0],b[1]),m);o.position.set(x,y,z);G.add(o)}
  if(!liso){
  // puerta de dos hojas
  const px=-w*.24;caja(1.22,2.42,.10,blanco,px,1.21,.02,G);if(abierta){luz(px,1.15,1.5,[1.02,2.28],'#e39a4a',.075);const a=caja(.5,2.26,.045,marco,px-.70,1.14,.28,G);a.rotation.y=1.15;const b=caja(.5,2.26,.045,marco,px+.70,1.14,.28,G);b.rotation.y=-1.15}else{for(const s of[-1,1]){caja(.50,2.26,.05,marco,px+s*.255,1.14,.075,G);for(const y of[.45,1.12,1.80])caja(.34,.48,.02,marco,px+s*.255,y,.108,G)}caja(.03,.12,.03,std({color:0xc9a24a,metalness:1,roughness:.3}),px+.05,1.12,.12,G)}
  caja(1.4,.12,.34,std({color:0x8d857a,roughness:.9}),px,.06,.14,G)
  const vent=(x,y,ww,hh,on)=>{caja(ww+.2,hh+.2,.09,blanco,x,y,.02,G);if(on)luz(x,y,1.05,[ww,hh],on,.07);else{caja(ww,hh,.02,std({color:0x0c1016,roughness:.15,metalness:.2}),x,y,.065,G,false)}caja(.045,hh,.03,marco,x,y,.085,G);caja(ww,.045,.03,marco,x,y+hh*.12,.085,G);reja(ww+.1,hh+.12,hierro,G,x,y,.17);caja(ww+.3,.07,.2,blanco,x,y-hh/2-.12,.07,G)}
  vent(w*.22,1.55,1.05,1.25,rnd()<.75?'#d98f45':null)
  if(pisos>1){const y=h*.70;for(const x of[-w*.24,w*.22]){vent(x,y+.12,.85,1.35,rnd()<.6?'#cf8a4b':null)}
    caja(w*.86,.12,.85,blanco,0,y-.78,.40,G);const n=Math.round(w*.86/.13),B=new THREE.InstancedMesh(new THREE.CylinderGeometry(.018,.028,.78,8),std({color:0xe4d9c4,roughness:.7}),n+1),M=new THREE.Matrix4();for(let i=0;i<=n;i++)B.setMatrixAt(i,M.makeTranslation(-w*.43+w*.86*i/n,y-.33,.80));B.castShadow=true;G.add(B);caja(w*.88,.06,.09,marco,0,y+.08,.80,G)}
  }
  // alero de teja de barro
  const nt=Math.round(w/.17),teja=std({color:0x9a4a2c,roughness:.85}),T=new THREE.InstancedMesh(new THREE.CylinderGeometry(.088,.10,.52,9,1,true,-Math.PI/2,Math.PI),teja,nt*3),M=new THREE.Matrix4(),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2+.42,0,0,'YXZ'));T.material.side=2
  for(let i=0;i<nt;i++)for(let j=0;j<3;j++){M.compose(new THREE.Vector3(-w/2+.085+i*w/nt,h+.02+(2-j)*.17,.42-(2-j)*.40),q,new THREE.Vector3(1,1,1));T.setMatrixAt(i*3+j,M);T.setColorAt(i*3+j,new THREE.Color().setHSL(.035+R(-.012,.015),R(.35,.6),R(.42,.85)))}
  T.castShadow=true;G.add(T);const al=caja(w,.05,1.2,marco,0,h-.02,.05,G);al.rotation.x=.42
  return G
}
export function parlante(){ // equipo de sonido de caja, de los que se sacan a la puerta
  const G=new THREE.Group(),mad=madera('#4a2415'),neg=std({color:0x0d0c0c,roughness:.75}),cromo=std({color:0xd9d4c8,metalness:1,roughness:.25}),cart=std({color:0x1b1816,roughness:.6,side:2});G.conos=[]
  for(const[y,h,r]of[[.55,1.1,.30],[1.45,.70,.17]]){const c=new THREE.Mesh(new RoundedBoxGeometry(.92,h,.62,3,.02),mad);c.position.y=y;c.castShadow=c.receiveShadow=true;G.add(c);caja(.82,h-.1,.02,neg,0,y,.312,G,false)
    for(const x of r>.2?[0]:[-.21,.21]){const a=new THREE.Mesh(new THREE.TorusGeometry(r,.018,10,40),cromo);a.position.set(x,y,.33);G.add(a);const k=new THREE.Mesh(new THREE.LatheGeometry([[0,-.10],[r*.3,-.09],[r*.36,-.105],[r*.86,-.01],[r*.93,.012],[r,0]].map(p=>new THREE.Vector2(...p)),40),cart);k.rotation.x=Math.PI/2;k.position.set(x,y,.335);G.add(k);G.conos.push(k)}}
  for(const x of[-.46,.46])for(const y of[.03,1.07]){caja(.05,.06,.64,cromo,x,y,0,G,false)}return G
}
export function silla(c){const G=new THREE.Group(),m=std({color:c,roughness:.45});const s=new THREE.Mesh(new RoundedBoxGeometry(.42,.035,.42,3,.015),m);s.position.y=.44;s.castShadow=true;G.add(s);const e=new THREE.Mesh(new RoundedBoxGeometry(.42,.42,.03,3,.014),m);e.position.set(0,.70,-.21);e.rotation.x=-.16;e.castShadow=true;G.add(e);for(const x of[-.18,.18])for(const z of[-.18,.18]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.018,.013,.44,8),m);p.position.set(x*1.05,.22,z*1.05);p.castShadow=true;G.add(p)}return G}
// la calle que sube a la loma: casitas de colores y, arriba, una capilla blanca con torre de ladrillo
function loma(baja){
  const G=new THREE.Group(),C=new THREE.CatmullRomCurve3([[1.9,.02,-5],[2.1,.35,-11],[3.4,1.2,-18],[5.6,2.3,-27],[7.6,3.3,-36]].map(p=>new THREE.Vector3(...p))),e=.16
  const cinta=(a,b,m,dy)=>{const n=40,P=[],U=[],I=[];for(let i=0;i<=n;i++){const p=C.getPoint(i/n);for(const w of[a,b]){P.push(p.x+w,p.y+dy,p.z);U.push(w<b?0:1,i/n*14)}if(i<n){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();G.add(new THREE.Mesh(g,m))}
  const adoq=tex(lienzo(256,256,g=>{g.fillStyle='#8a5a48';g.fillRect(0,0,256,256);for(let y=0;y<16;y++)for(let x=0;x<9;x++){g.fillStyle=`hsl(${R(8,26)},${R(20,36)}%,${R(46,68)}%)`;g.fillRect(x*32-(y%2)*16+1,y*16+1,29,13)}}));cinta(-1.7,1.7,std({map:adoq,roughness:.85,side:2}),0);cinta(-14,-1.7,std({color:0x2f6b3a,roughness:1,side:2}),-.05);cinta(1.7,16,std({color:0x2f6b3a,roughness:1,side:2}),-.05)
  const COL=['#e8a91c','#1f7fa6','#d9472b','#1f8f74','#d63a7c','#7b4fa3','#f0e2c0','#e8743a'],fr=COL.map((c,i)=>tex(lienzo(256,256,g=>{g.fillStyle=c;g.fillRect(0,0,256,256);ruido(g,256,256,200,1,14,.05);g.fillStyle=COL[(i+3)%8];g.fillRect(0,196,256,60);const v=(x,y,w,h,on)=>{g.fillStyle='#f3e6c8';g.fillRect(x-7,y-7,w+14,h+14);g.fillStyle=on?'#ffce6a':'#2a2030';g.fillRect(x,y,w,h);g.fillStyle=COL[(i+5)%8];g.fillRect(x+w/2-2,y,4,h);g.fillRect(x,y+h*.4,w,4)};v(28,96,56,100,i%3===0);v(112,150,0,0);g.fillStyle='#f3e6c8';g.fillRect(108,88,64,168);g.fillStyle=COL[(i+5)%8];g.fillRect(115,95,50,161);v(192,96,42,84,i%2);v(34,16,44,46,i%2===0);v(116,16,44,46,i%4===1);v(194,16,38,46,1)}))),teja=std({color:0xa64a2a,roughness:.9})
  for(let i=0;i<9;i++)for(const s of[-1,1]){const u=.17+i*.086,p=C.getPoint(u),k=(i*3+(s>0?4:0))%8,le=s>0?(i>5?.9:0):0,w=2.7+rnd()*.7,h=2.4+rnd()*.7+(i%3===1&&i<6?.7:0)-(i>6?.5:0),m=std({map:fr[k],roughness:.9,emissive:0xffffff,emissiveMap:fr[k],emissiveIntensity:.16}),c=new THREE.Mesh(new THREE.BoxGeometry(w,h,2.6),m);c.position.set(p.x+s*(1.75+w/2)+le,p.y+h/2-.25,p.z);G.add(c);const t=new THREE.Mesh(new THREE.BoxGeometry(w+.35,.16,3.0),teja);t.position.set(c.position.x,p.y+h-.18,p.z+.1);t.rotation.x=.16;G.add(t)}
  const cer=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),std({color:0x2c7a42,roughness:1,emissive:0x1c5a30,emissiveIntensity:.35}));cer.scale.set(15,3.9,7);cer.position.set(6.6,.75,-43);G.add(cer)
  const K=new THREE.Group(),bl=std({color:0xfaf2e0,roughness:.9,emissive:0xffd9a8,emissiveIntensity:.42}),lad=tex(lienzo(128,256,g=>{g.fillStyle='#d8b090';g.fillRect(0,0,128,256);for(let y=0;y<32;y++)for(let x=0;x<6;x++){g.fillStyle=`hsl(${R(10,20)},${R(48,62)}%,${R(36,48)}%)`;g.fillRect(x*24-(y%2)*12+1,y*8+1,22,6)}})),la=std({map:lad,roughness:.9,emissive:0xffffff,emissiveMap:lad,emissiveIntensity:.35}),os=std({color:0x2a1710,roughness:.8})
  const S=new THREE.Shape([[-1.15,0],[-1.15,1.25],[0,2.0],[1.15,1.25],[1.15,0]].map(p=>new THREE.Vector2(...p))),na=new THREE.Mesh(new THREE.ExtrudeGeometry(S,{depth:3,bevelEnabled:false}),bl);na.position.z=-3;K.add(na)
  for(const s of[-1,1]){const t=caja(1.55,.10,3.3,teja,s*.62,1.70,-1.45,K,false);t.rotation.z=-s*.578}caja(.5,.85,.06,os,0,.42,.02,K,false);const ar=new THREE.Mesh(new THREE.CircleGeometry(.25,20,0,Math.PI),os);ar.position.set(0,.85,.052);K.add(ar);const oj=new THREE.Mesh(new THREE.CircleGeometry(.13,20),os);oj.position.set(0,1.42,.03);K.add(oj)
  caja(.82,2.35,.82,la,1.62,1.17,-.3,K,false);caja(.92,.09,.92,bl,1.62,2.36,-.3,K,false);caja(.34,.5,.04,os,1.62,1.95,.12,K,false);const pi=new THREE.Mesh(new THREE.ConeGeometry(.66,.62,4),teja);pi.rotation.y=Math.PI/4;pi.position.set(1.62,2.7,-.3);K.add(pi);for(const[x,y,z]of[[0,2.0,0],[1.62,3.0,-.3]]){caja(.05,.46,.05,os,x,y+.2,z,K,false);caja(.24,.05,.05,os,x,y+.27,z,K,false)}
  K.scale.setScalar(1.12);K.position.set(6.1,4.05,-39);K.rotation.y=-.16;G.add(K)
  const pal=tex(lamina(256,256,g=>{palma(g,128,252,236,'#17301f')}));for(const[x,y,z,h]of[[3.9,3.6,-38,3.4],[9.4,3.7,-39,3.9],[10.4,3.3,-38,3.0],[2.9,3.1,-37,2.6]]){const o=new THREE.Mesh(new THREE.PlaneGeometry(h,h),new THREE.MeshBasicMaterial({map:pal,transparent:true,alphaTest:.2}));o.position.set(x,y+h/2,z);G.add(o)}
  return G}
function carrito(){ // chontaduro con sal y miel
  const G=new THREE.Group(),cr=std({color:0xd9d4c8,metalness:.9,roughness:.3}),neg=std({color:0x15110f,roughness:.7}),le=lamina(640,300,(g,w,h)=>{g.fillStyle='#0f8a66';g.fillRect(0,0,w,h);g.fillStyle='#f9b81c';g.fillRect(14,14,w-28,h-28);g.fillStyle='#d8145f';g.fillRect(24,24,w-48,h-48);tipo(g,'CHONTADURO',44,46,w-88,126,'#f3e6c8','#21140f');tipo(g,'con sal y miel',120,196,w-240,54,'#f9b81c');chontaduros(g,72,236,96);chontaduros(g,w-72,236,96)})
  caja(1.35,.64,.72,std({color:0x0f8a66,roughness:.5}),0,.72,0,G);const l=new THREE.Mesh(new THREE.PlaneGeometry(1.31,.61),std({map:tex(le),roughness:.6}));l.position.set(0,.72,.365);G.add(l);caja(1.45,.05,.82,cr,0,1.06,0,G)
  for(const x of[-.48,.48]){const r=new THREE.Mesh(new THREE.TorusGeometry(.21,.035,10,26),neg);r.position.set(x,.23,.40);r.castShadow=true;G.add(r);const y=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.86,8),cr);y.rotation.x=Math.PI/2;y.position.set(x,.23,0);G.add(y);for(let k=0;k<4;k++){const b=caja(.40,.012,.012,cr,x,.23,.40,G,false);b.rotation.z=k*Math.PI/4}}
  const fr=new THREE.InstancedMesh(new THREE.SphereGeometry(.052,12,10),std({roughness:.38}),64),M=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color();let i=0;for(let y=0;y<4;y++)for(let a=0;a<6-y;a++)for(let b=0;b<4-y&&i<64;b++){M.compose(new THREE.Vector3(-.42+(a-(5-y)/2)*.10+R(-.01,.01),1.13+y*.078,(b-(3-y)/2)*.10),q.setFromEuler(new THREE.Euler(R(0,3),0,R(0,3))),new THREE.Vector3(1,1.12,1));fr.setMatrixAt(i,M);fr.setColorAt(i++,c.setHSL(R(.02,.09),.9,R(.36,.5)))}fr.count=i;fr.castShadow=true;G.add(fr)
  for(const[x,z,k]of[[.18,.1,0xe0a020],[.34,-.05,0xf0e6cc],[.50,.12,0xe0a020]]){const b=new THREE.Mesh(new THREE.CylinderGeometry(.05,.055,.24,14),std({color:k,roughness:.2,transparent:true,opacity:.92}));b.position.set(x,1.20,z);b.castShadow=true;G.add(b)}
  const pa=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1.5,8),cr);pa.position.set(.05,1.75,-.15);G.add(pa);const so=tex(lienzo(512,8,g=>{for(let k=0;k<8;k++){g.fillStyle=['#d8145f','#f3e6c8','#f9b81c','#f3e6c8'][k%4];g.fillRect(k*64,0,64,8)}})),pr=new THREE.Mesh(new THREE.ConeGeometry(1.0,.40,24,1,true),std({map:so,side:2,roughness:.8,emissive:0xffffff,emissiveMap:so,emissiveIntensity:.10}));pr.position.set(.05,2.42,-.15);pr.castShadow=true;G.add(pr);return G}
export function cielo(G,cs=['#151a55','#2c2570','#6a2c86','#b82c78','#ee5a3c','#fbb040','#5a2a3a']){
  // atardecer sobre los Farallones y el cerro con sus tres cruces
  const cie=new THREE.Mesh(new THREE.SphereGeometry(70,24,24),new THREE.MeshBasicMaterial({side:1,fog:false,map:tex(lienzo(64,1024,g=>{const q=g.createLinearGradient(0,0,0,1024);[0,.30,.40,.445,.475,.50,.52].forEach((p,i)=>q.addColorStop(p,cs[i]));g.fillStyle=q;g.fillRect(0,0,64,1024)}))}));G.add(cie)
  const mon=new THREE.Mesh(new THREE.PlaneGeometry(120,24),new THREE.MeshBasicMaterial({fog:false,transparent:true,map:tex(lienzo(2048,410,g=>{
    for(let i=0;i<9;i++){const y=R(20,190),x=R(0,2048),w=R(120,420);g.fillStyle=`rgba(${rnd()<.5?'255,170,120':'240,90,130'},${R(.18,.4)})`;for(let k=0;k<5;k++){g.beginPath();g.ellipse(x+R(-w/2,w/2),y+R(-7,7),R(w*.2,w*.5),R(3,9),0,0,7);g.fill()}}
    const cr=(c,b,a,f,p)=>{g.fillStyle=c;g.beginPath();g.moveTo(0,410);for(let x=0;x<=2048;x+=4)g.lineTo(x,b-a*(.6*Math.sin(x*f+p)+.3*Math.sin(x*f*2.3+p*2)+.12*Math.sin(x*f*7+p)+.05*Math.sin(x*f*19)));g.lineTo(2048,410);g.fill()};cr('#8a3a78',212,44,.0052,1.2);cr('#5a2a6a',258,34,.0068,3.9);cr('#3a2456',300,20,.0088,.4)
    const cx=742,cy=236;g.fillStyle='#3a2456';g.beginPath();g.moveTo(cx-190,330);g.quadraticCurveTo(cx-40,cy-8,cx,cy);g.quadraticCurveTo(cx+60,cy,cx+230,330);g.fill();g.fillStyle='#f3e6c8';for(const[x,h]of[[-17,17],[0,23],[17,17]]){g.fillRect(cx+x-1.3,cy-h+3,2.6,h);g.fillRect(cx+x-5,cy-h+8,10,2.4)}
    for(let i=0;i<620;i++){const x=R(0,2048),y=312+R(0,1)**1.3*80;g.fillStyle=rnd()<.8?`rgba(255,${R(180,225)|0},120,${R(.35,.95)})`:'rgba(230,235,255,.7)';g.fillRect(x,y,R(1,2.3),R(1,2.2))}}))}));mon.position.set(0,7.2,-56);G.add(mon)
}
export function calle(baja){
  const G=new THREE.Group(),v={grupo:G,focos:[],conos:[],luz:{fondo:null,niebla:[0x9a4a78,.0085],hemi:[0xc48ad8,0x8a4630,.95],exp:.86,clave:[0xffc98c,92],relleno:[0xb4bcf0,30],contra:[0xffa24e,1],contra2:[0xff8a5a,1],fach:[[-6,3.3,-3.6,0xffb060,1],[-1.7,2.7,-3.6,0xffb060,1],[3.6,3.4,-3.6,0xffb060,1],[8.5,3.2,-3.6,0xffb060,1]]}}
  // piso: asfalto gastado, con humedad y remiendos
  const A=lienzo(1024,1024,g=>{g.fillStyle='#4a4644';g.fillRect(0,0,1024,1024);ruido(g,1024,1024,260,20,130,.03);ruido(g,1024,1024,9000,.5,2.4,.13);g.strokeStyle='rgba(12,10,10,.55)';for(let i=0;i<9;i++){g.lineWidth=R(1,3);g.beginPath();let x=R(0,1024),y=R(0,1024);g.moveTo(x,y);for(let k=0;k<30;k++)g.lineTo(x+=R(-18,20),y+=R(-16,18));g.stroke()}})
  const Ru=lienzo(512,512,g=>{g.fillStyle='#d2d2d2';g.fillRect(0,0,512,512);for(let i=0;i<13;i++){const x=R(0,512),y=R(0,512),r=R(25,85),q=g.createRadialGradient(x,y,r*.35,x,y,r);q.addColorStop(0,'rgba(48,48,48,.95)');q.addColorStop(1,'rgba(48,48,48,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}ruido(g,512,512,1500,.5,2,.07)})
  const Bu=lienzo(512,512,g=>{g.fillStyle='#808080';g.fillRect(0,0,512,512);ruido(g,512,512,5000,.6,2.4,.16)})
  const piso=new THREE.Mesh(new THREE.PlaneGeometry(34,22),std({map:tex(A,true,9,6),roughnessMap:tex(Ru,false,4,2.6),bumpMap:tex(Bu,false,14,9),bumpScale:1.6,roughness:1}));piso.rotation.x=-Math.PI/2;piso.position.z=3;piso.receiveShadow=true;G.add(piso)
  const cem=std({map:tex(lienzo(512,256,g=>{g.fillStyle='#8a8378';g.fillRect(0,0,512,256);ruido(g,512,256,4000,.5,3,.08);ruido(g,512,256,50,20,60,.05);g.fillStyle='rgba(20,15,10,.5)';for(let i=0;i<4;i++)g.fillRect(i*128,0,2,256)}),true,6,1),roughness:.9})
  caja(30,.16,1.7,cem,0,.08,-4.65,G);caja(30,.17,.12,std({color:0xb9b0a0,roughness:.85}),0,.085,-3.82,G)
  // baldosa de patio pintada en la calle: la pista
  const pal=['#cbb48c','#8f3324','#1d6553','#c98f22'],BA=lienzo(1024,1024,g=>{const n=16,q=1024/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=i*q,y=j*q,o=(i+j)&1;g.fillStyle=o?pal[1]:pal[0];g.fillRect(x,y,q,q);g.fillStyle=o?pal[0]:pal[2];g.beginPath();for(let k=0;k<16;k++){const a=k*Math.PI/8,r=q*(k&1?.17:.40);g.lineTo(x+q/2+Math.cos(a)*r,y+q/2+Math.sin(a)*r)}g.fill();g.fillStyle=o?pal[3]:pal[1];g.beginPath();g.arc(x+q/2,y+q/2,q*.10,0,7);g.fill();g.fillStyle=pal[3];for(const[u,v]of[[0,0],[1,0],[0,1],[1,1]]){g.beginPath();g.arc(x+u*q,y+v*q,q*.13,0,7);g.fill()}g.strokeStyle='rgba(40,25,18,.55)';g.lineWidth=1.6;g.strokeRect(x,y,q,q)}ruido(g,1024,1024,5000,.5,3,.09);ruido(g,1024,1024,90,20,130,.07);for(let i=0;i<34;i++){const x=R(0,1024),y=R(0,1024),r=R(30,120),w=g.createRadialGradient(x,y,0,x,y,r);w.addColorStop(0,`rgba(40,26,22,${R(.15,.42)})`);w.addColorStop(1,'rgba(40,26,22,0)');g.fillStyle=w;g.fillRect(x-r,y-r,2*r,2*r)}
    g.globalCompositeOperation='destination-out';for(let i=0;i<1500;i++){const a=R(0,7),r=512*(1-R(0,1)**2.6*.55);g.fillStyle=`rgba(0,0,0,${R(.2,.8)})`;g.beginPath();g.ellipse(512+Math.cos(a)*r,512+Math.sin(a)*r,R(2,16),R(2,9),a,0,7);g.fill()}const v=g.createRadialGradient(512,512,400,512,512,512);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=v;g.fillRect(0,0,1024,1024)})
  const pista=new THREE.Mesh(new THREE.CircleGeometry(3.3,48),std({map:tex(BA),transparent:true,roughness:.62,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,depthWrite:false}));pista.rotation.x=-Math.PI/2;pista.position.set(0,.004,-.1);pista.receiveShadow=true;G.add(pista)
  // fachadas, con el hueco por donde sube la calle a la loma
  const F=[[-12,4.6,4.0,'#1f8f74','#f0dcb0','#3b2415',1],[-7.55,4.4,5.9,'#1f7fa6','#f3d9a0','#7a2f1c',2,1],[-3.05,4.6,3.95,'#e8a91c','#1f6f8c','#1f4a3f',1,0,1],[6.9,4.6,5.9,'#d63a7c','#f0dcb0','#1f4a6f',2,1],[11.4,4.4,3.9,'#7b4fa3','#e8c98a','#7a3a1e',1]]
  F.forEach(([x,w,h,color,zoc,puerta,pisos,abierta,liso])=>{const c=casa({w,h,color,zoc,puerta,pisos,abierta,liso});c.position.set(x,.16,-5.5);G.add(c)})
  caja(.3,3.95,7,pared('#e8a91c','#1f6f8c',7,3.95),-.90,2.1,-9.1,G);caja(.3,5.9,7,pared('#d63a7c','#f0dcb0',7,5.9),4.75,3.1,-9.1,G)
  for(const s of[-1,1]){const c=casa({w:5,h:s>0?4.0:5.8,color:s>0?'#d9472b':'#e8a91c',zoc:'#1f6f8c',puerta:'#30414a',pisos:s>0?1:2});c.position.set(s*11.5,.1,0);c.rotation.y=-s*Math.PI/2*.92;G.add(c)}
  // mural y carteles pegados con engrudo
  const pega=(c,w,h,x,y,z,ry=0,rz=0)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h,1,1),std({map:tex(c),roughness:.88}));o.position.set(x,y,z);o.rotation.set(0,ry,rz);o.receiveShadow=true;G.add(o);return o}
  pega(mural(1300,1010),3.42,2.66,-3.42,1.93,-5.325)
  const PO=Array.from({length:NUM},(_,i)=>baja?cartel(i,320,450):cartel(i)),po=(i,x,y,z,ry,rz,k=1)=>pega(PO[i],.66*k,.93*k,x,y,z,ry,rz)
  po(3,-1.26,2.36,-5.31,0,.02);po(1,-1.25,1.34,-5.305,0,-.025);
  ;[[8,-6.2,2.3],[2,-6.9,2.24],[5,-7.5,2.34]].forEach(([i,z,y],k)=>po(i,4.59,y,z,-Math.PI/2,k%2?.03:-.02,1.1));[[6,-6.35],[9,-7.15]].forEach(([i,z],k)=>po(i,-.74,2.2,z,Math.PI/2,k?.02:-.03,1.1))
  po(7,5.05,2.34,-5.31,0,.03);po(4,9.0,2.2,-5.31,0,-.02);po(0,-5.52,2.3,-5.31,0,-.02);po(2,-9.6,2.2,-5.31,0,.02)
  { // buganvilla que se asoma por el muro
    const hoj=new THREE.InstancedMesh(new THREE.PlaneGeometry(.10,.12),std({side:2,roughness:.8}),baja?260:620),M=new THREE.Matrix4(),q=new THREE.Quaternion(),co=new THREE.Color();for(let i=0;i<hoj.count;i++){const u=R(0,1),a=i%5<3,x=a?-1.05-R(0,1)**2*1.5:4.7+R(-.1,1.1),y=(a?4.05:3.0)-R(0,1)**2*(a?1.15*(1-(-1.05-x)/1.7):1.0)+R(-.05,.2),z=-5.2+R(0,.30);M.compose(new THREE.Vector3(x,y,z),q.setFromEuler(new THREE.Euler(R(-1.2,1.2),R(-1.2,1.2),R(0,6))),new THREE.Vector3(1,1,1).multiplyScalar(R(.7,1.4)));hoj.setMatrixAt(i,M);hoj.setColorAt(i,co.set(u<.68?(u<.35?'#d8145f':'#f0408c'):'#2f7a3c'))}hoj.castShadow=true;G.add(hoj)}
  v.loma=loma(baja);G.add(v.loma);const ca=carrito();ca.position.set(3.55,.16,-4.55);ca.rotation.y=-.28;G.add(ca)
  // sonido, sillas, canastas
  for(const[x,r]of[[-3.35,.22],[5.55,-.3]]){const p=parlante();p.position.set(x,.16,-4.3);p.rotation.y=r;G.add(p);v.conos.push(...p.conos)}
  const col=[0xb3231f,0xf1ede2,0x1f4d8c,0xb3231f,0xe2b021];[[-5.1,-3.4,.5],[-5.8,-2.7,.9],[4.6,-3.5,-.4],[5.4,-3.0,-.8],[6.0,-2.3,-1.1]].forEach(([x,z,r],i)=>{const s=silla(col[i]);s.position.set(x,0,z);s.rotation.y=r;G.add(s)})
  const can=std({color:0x9c2a1c,roughness:.55});for(let i=0;i<3;i++){const c=new THREE.Mesh(new RoundedBoxGeometry(.44,.28,.34,2,.02),can);c.position.set(-4.35+(i%2)*.03,.30+i*.29,-4.4);c.rotation.y=i*.12;c.castShadow=true;G.add(c)}
  // poste, cables
  const pos=new THREE.Mesh(new THREE.CylinderGeometry(.11,.17,7.5,14),cem);pos.position.set(-3.95,3.75,-3.55);pos.castShadow=true;G.add(pos);const hi=std({color:0x201c1a,roughness:.6});const br=caja(1.5,.06,.06,hi,-3.3,6.3,-3.3,G);br.rotation.y=-.5
  const cab=new THREE.MeshBasicMaterial({color:0x0b0a0c});const cuerda=(a,b,f,r=.012)=>{const m=a.clone().lerp(b,.5);m.y-=f;const c=new THREE.QuadraticBezierCurve3(a,m,b);G.add(new THREE.Mesh(new THREE.TubeGeometry(c,24,r,5),cab));return c}
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);[[6.9,.5],[6.7,.7],[6.4,.6]].forEach(([y,f])=>{cuerda(V(-14,y+.3,-4.2),V(-3.95,y,-3.55),f);cuerda(V(-3.95,y,-3.55),V(13,y+.2,-4.4),f+.5)})
  // bombillos: tres guirnaldas
  const bo=new THREE.MeshBasicMaterial({color:new THREE.Color(1,.66,.30).multiplyScalar(5)}),pts=[]
  for(const[a,b,f]of[[V(-9,3.7,-4.3),V(7.5,3.9,-3.1),1.15],[V(-7.5,4.3,-1.6),V(9,4.1,-4.2),1.25],[V(-8,4.6,2.4),V(8,4.9,1.2),1.3]]){const c=cuerda(a,b,f,.008);for(let i=1;i<24;i++){const p=c.getPoint(i/24);p.y-=.07;pts.push(p)}}
  const I=new THREE.InstancedMesh(new THREE.SphereGeometry(.042,12,8),bo,pts.length),M=new THREE.Matrix4();pts.forEach((p,i)=>I.setMatrixAt(i,M.makeTranslation(p.x,p.y,p.z)));G.add(I);v.bombillos=bo
  // festones de papel
  const pal2=['#f9b81c','#d8145f','#1868a0','#f3e6c8','#0f8a66','#ee5a24'],pap=new THREE.PlaneGeometry(.26,.30),nP=70,PI=new THREE.InstancedMesh(pap,std({side:2,roughness:.9,emissive:0xffffff,emissiveIntensity:.06}),nP*2);let k=0
  for(const[a,b,f]of[[V(-8,5.2,-3.2),V(9,5.4,-3.6),1.1],[V(-9,5.3,.2),V(9,5.2,-.8),1.0]]){const c=cuerda(a,b,f,.006);for(let i=0;i<nP;i++){const p=c.getPoint((i+.5)/nP);M.compose(V(p.x,p.y-.16,p.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(R(-.35,.35),R(-.2,.2),R(-.1,.1))),V(1,1,1));PI.setMatrixAt(k,M);PI.setColorAt(k++,new THREE.Color(pal2[i%6]))}}G.add(PI)
  cielo(G)
  return v
}
export function luces(s,baja){
  const hemi=new THREE.HemisphereLight(0xc48ad8,0x8a4630,.95);s.add(hemi)
  const L=(c,i,p,a,ang,pen,som)=>{const l=new THREE.SpotLight(c,i,0,ang,pen,1.6);l.position.set(...p);l.target.position.set(...a);if(som){l.castShadow=true;l.shadow.mapSize.set(baja?1024:2048,baja?1024:2048);l.shadow.bias=-.0009;l.shadow.normalBias=.05;l.shadow.radius=4;l.shadow.camera.near=1;l.shadow.camera.far=16}s.add(l,l.target);return l}
  const r={hemi,clave:L(0xffc98c,92,[-2.6,4.6,4.4],[0,.9,-.4],.62,.8,true),relleno:L(0xb4bcf0,30,[4.4,2.6,4.2],[0,1,0],.6,1),contra:L(0xffa24e,95,[1.6,4.0,-3.9],[0,1,0],.7,.7,!baja),contra2:L(0xff8a5a,55,[-3.4,2.6,-3.4],[0,1.1,0],.7,.8)}
  r.fach=[];for(const[x,y,i]of[[-6,3.3,8],[-1.7,2.7,9],[3.6,3.4,9],[8.5,3.2,7]]){const p=new THREE.PointLight(0xffb060,i,9,1.7);p.position.set(x,y,-3.6);s.add(p);r.fach.push([p,i])}
  return r
}
