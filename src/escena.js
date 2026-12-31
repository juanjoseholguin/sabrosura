import * as THREE from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js'
import {Pareja,sm} from './baile.js'
import {viste,U} from './telas.js'
import {calle,luces} from './calle.js'
import {cargaGrabados} from './cartel.js'
import {Vecino} from './vecinos.js'
const V=(x,y,z)=>new THREE.Vector3(x,y,z)
// lugares de los vecinos, del más cercano a la acera al más metido en la fiesta
const LUGAR=[[-2.6,-2.5],[1.9,-2.7],[3.1,-2.1],[-1.5,-3.1],[-3.7,-1.9],[.6,-3.2],[4.1,-1.4],[-4.6,-1.1],[2.6,-3.3],[-.45,-3.35],[4.9,-2.2],[-5.3,-2.3]]
export const CAM={ // posicion, mira, campo de vision (para pantalla ancha)
  lobby:[V(.35,1.34,4.1),V(-.30,1.16,0),31],ancho:[V(0,1.45,4.9),V(0,1.02,0),32],medio:[V(.7,1.4,3.9),V(.02,1.05,0),31],bajo:[V(-1.0,.62,4.1),V(0,.86,0),33],pies:[V(.55,.62,2.5),V(0,.30,0),32],alto:[V(1.4,2.6,5.2),V(0,.95,-.5),33],
  leccion:[V(-.55,1.35,4.7),V(-.35,.98,0),31],espalda:[V(0,1.35,4.5),V(0,.92,0),30],espaldaPies:[V(.30,1.0,2.75),V(-.12,.36,-.05),30]}
export async function monta(lienzo,{baja=false,quieto=false,avance=()=>{}}={}){
  const r=new THREE.WebGLRenderer({canvas:lienzo,antialias:true,powerPreference:'high-performance'});r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.86;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap
  const s=new THREE.Scene();s.fog=new THREE.FogExp2(0x9a4a78,.0085);const c=new THREE.PerspectiveCamera(32,1,.1,90)
  const L=new GLTFLoader(),lista=['ella','el',...(baja?['v0','v1','v2','v4']:['v0','v1','v2','v3','v4','v5','v6','v7'])];let n=0;const cr=performance.now(),re=m=>performance.mark(m)
  const [G]=await Promise.all([Promise.all(lista.map(x=>L.loadAsync(`m/${x}.glb`).then(g=>{avance(++n/lista.length);return g}))),cargaGrabados()])
  re('glb');await new Promise(q=>setTimeout(q,20));const K=calle(baja);re('calle');s.add(K.grupo);const Z=luces(s,baja)
  viste(G[0].scene);viste(G[1].scene);const P=new Pareja(G[0].scene,G[1].scene);s.add(P.grupo)
  const gente=LUGAR.slice(0,baja?5:12).map((l,i)=>{const v=new Vecino(G[2+(i>7?i+3:i)%(G.length-2)],i,l);s.add(v.g);return v})
  const pm=new THREE.PMREMGenerator(r),cie=new THREE.Scene();cie.background=new THREE.Color(0x6a4460);s.environment=pm.fromScene(cie).texture;s.environmentIntensity=.8
  // compila todo en paralelo y sin congelar la página
  gente.forEach(g=>g.g.visible=true);await new Promise(q=>setTimeout(q,30));const RT=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});r.setRenderTarget(RT);await r.compileAsync(s,c);r.setRenderTarget(null);gente.forEach(g=>g.g.visible=false);P.grupo.visible=false
  // los brillos de la ropa salen de esta misma calle
  re('compila');const cub=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType}),cc=new THREE.CubeCamera(.1,80,cub);cc.position.set(0,1.3,0);cc.update(r,s);s.environment=pm.fromCubemap(cub.texture).texture;P.grupo.visible=true
  let comp=null,E={r,s,c,P,K,Z,gente,baja,quieto,plano:'lobby',brillo:0,golpe:0,sal:.2}
  const arma=()=>{{comp=new EffectComposer(r,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:baja?2:4}));comp.addPass(new RenderPass(s,c));comp.addPass(E.bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.26,.5,1.35));comp.addPass(new OutputPass())}E.calidad(E.baja)}
  E.mide=()=>{const w=innerWidth,h=innerHeight,p=Math.min(devicePixelRatio||1,E.baja>1?.72:E.baja?1:1.75);r.setPixelRatio(p);r.setSize(w,h,false);if(comp){comp.setPixelRatio(p);comp.setSize(w,h)}c.aspect=w/h;{const a=w<h?.115:0,q=Math.cos(a),z=Math.sin(a);K.loma.rotation.y=a;K.loma.position.set(1.9-(1.9*q-5*z),w<h?.25:0,-5-(-1.9*z-5*q))};const f=E.franja||0,ta=w<h?E.tapa||0:0;f?c.setViewOffset(w,h,0,Math.round((f+(ta?100:0)-ta)/2),w,h):c.clearViewOffset();if(f&&w>=h&&E.lado)c.setViewOffset(w,h,-E.lado,Math.round(f/2),w,h);c.updateProjectionMatrix()}
  E.programas=()=>r.info.programs.map(p=>p.name+' '+p.usedTimes+' '+p.cacheKey.length);
  E.calidad=b=>{E.baja=b;gente.forEach((g,i)=>g.c.raiz.traverse(o=>{if(o.isMesh)o.castShadow=!b&&!/Ceja/.test(o.name)}));E.bloom.enabled=!b;r.shadowMap.autoUpdate=!b;for(const q of[comp.renderTarget1,comp.renderTarget2]){q.samples=b>1?0:b||baja?2:4;q.dispose()}E.mide()}
  const cp=CAM.lobby[0].clone(),cm=CAM.lobby[1].clone();let cf=30,ant=null,fr=0
  E.corta=pl=>{E.plano=pl;const a=ajusta(CAM[pl]);cp.copy(a[0]);cm.copy(a[1]);cf=a[2]}
  // en vertical la cámara se aleja para que quepan los dos
  const ajusta=([p,m,f])=>{const A=c.aspect,k=A<1.05?Math.min(1.75,1.05/A)*(E.tapa?1.3:1):1+(E.franja||0)/innerHeight*.42,q=m.clone().add(p.clone().sub(m).multiplyScalar(k));if(A<1.05)q.y+=.12*(k-1);return[q,A<1.05?m.clone().add(V(-m.x*.8,(k-1)*(E.franja?0:-.20),0)):m,f]}
  E.cuadro=(t,dt,op={})=>{
    P.pose(t,dt,op);P.ella.g.visible=!op.solo;P.el.g.rotation.y+=op.solo?Math.PI:0
    U.tiempo.value+=dt;const pe=P.ella.B.pelvis.getWorldPosition(V(0,0,0)),gy=P.grupo.rotation.y+P.ella.g.rotation.y+Math.atan2(2*(P.ella.D.pelvis.w*P.ella.D.pelvis.y),1-2*P.ella.D.pelvis.y**2)
    if(ant&&dt>0){const v=pe.clone().sub(ant.p).divideScalar(dt).multiplyScalar(-.28);v.y=0;v.applyAxisAngle(V(0,1,0),-gy);v.clampLength(0,.55);const w=Math.abs(((gy-ant.g+Math.PI*3)%(Math.PI*2))-Math.PI)/dt;U.vuelo.value.lerp(v,Math.min(1,dt*11));U.giro.value+=(Math.min(1,w/6)-U.giro.value)*Math.min(1,dt*7)}ant={p:pe,g:gy}
    r.shadowMap.needsUpdate=!E.baja||fr%2===0;const cu=Math.round((E.baja>1?Math.min(5,gente.length):gente.length)*Math.min(1,Math.max(0,op.solo?0:E.sal)*1.12));gente.forEach((g,i)=>{const d=i<cu;if(d!==g.dentro)g.llega(d);if(g.g.visible&&(!E.baja||(i+fr)%2===0||Math.abs(g.x-g.lugar[0])>.05))g.paso(t,dt)});fr++
    // luces de la cuadra: prenden con la sabrosura, y laten apenas con el bajo
    const f=((t%1)+1)%1,lat=E.quieto?0:Math.exp(-f*5)*.10,sa=.45+.75*E.sal;E.golpe*=Math.exp(-dt*7);K.bombillos.color.setRGB(1,.62,.27).multiplyScalar((1.6+5.2*E.sal)*(1+lat*.6+E.golpe*.35));Z.fach.forEach(([p,i])=>p.intensity=i*sa*(1+lat));Z.contra.intensity=52*sa*(1+E.golpe*.35);Z.contra2.intensity=30*sa
    K.conos.forEach(k=>k.position.z=.335+(E.quieto?0:.016*Math.exp(-(((t*.5)%1+1)%1)*7)*(E.suena?1:0)))
    const a=ajusta(CAM[E.plano]),q=Math.min(1,dt*(E.rapida??1.6)),vi=E.quieto?0:1,h=U.tiempo.value;cp.lerp(a[0],q);cm.lerp(a[1],q);cf+=(a[2]-cf)*q
    c.position.set(cp.x+vi*.05*Math.sin(h*.31),cp.y+vi*.018*Math.sin(h*.47+1),cp.z);c.lookAt(cm.x+vi*.012*Math.sin(h*.4),cm.y,cm.z);const fv=cf-(E.quieto?0:E.golpe*.45);if(Math.abs(c.fov-fv)>.001){c.fov=fv;c.updateProjectionMatrix()}
    comp?comp.render(dt):r.render(s,c)}
  re('entorno');arma();E.corta('lobby');E.cuadro(1,.016,{});re('cuadro');E.marcas=[r.info.programs.length+' programas'].concat(performance.getEntriesByType('mark').map(m=>m.name+' '+Math.round(m.startTime)));return E
}
