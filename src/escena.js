import * as THREE from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js'
import {Pareja,sm} from './baile.js'
import {viste,traje,U} from './telas.js'
import {calle,luces} from './calle.js'
import {salsoteca,feria,funde} from './lugares.js'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import {cargaGrabados} from './cartel.js'
import {trae,modelo} from './trae.js'
import {Vecino} from './vecinos.js'
const V=(x,y,z)=>new THREE.Vector3(x,y,z)
// lugares de los vecinos, del más cercano a la acera al más metido en la fiesta
const LUGAR=[[-2.6,-2.5],[1.9,-2.7],[3.1,-2.1],[-1.5,-3.1],[-3.7,-1.9],[.6,-3.2],[4.1,-1.4],[-4.6,-1.1],[2.6,-3.3],[-.45,-3.35],[4.9,-2.2],[-5.3,-2.3]]
export const CAM={ // posicion, mira, campo de vision (para pantalla ancha)
  lobby:[V(.45,1.34,4.3),V(0,1.0,0),31],ancho:[V(0,1.45,4.9),V(0,1.02,0),32],medio:[V(.7,1.4,3.9),V(.02,1.05,0),31],bajo:[V(-1.0,.62,4.1),V(0,.86,0),33],pies:[V(.55,.62,2.5),V(0,.30,0),32],alto:[V(1.4,2.6,5.2),V(0,.95,-.5),33],
  leccion:[V(0,1.35,4.7),V(0,.98,0),31],espalda:[V(0,1.35,4.0),V(0,.92,0),30,.62],espaldaPies:[V(.35,1.3,3.75),V(0,.86,-.05),30,.62],ropero:[V(.2,1.25,4.0),V(0,.95,0),30,.98]}
export async function monta(lienzo,{baja=false,quieto=false}={}){
  const r=new THREE.WebGLRenderer({canvas:lienzo,antialias:true,powerPreference:'high-performance'});r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.86;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap
  const s=new THREE.Scene();s.fog=new THREE.FogExp2(0x9a4a78,.0085);const c=new THREE.PerspectiveCamera(32,1,.1,90)
  const L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),cr=performance.now(),re=m=>performance.mark(m),abre=k=>trae(modelo(k)).then(b=>L.parseAsync(b,''))
  const [ga,gl]=await Promise.all([abre('ella'),abre('el'),cargaGrabados()]),G=[ga,gl]
  re('glb');await new Promise(q=>setTimeout(q,20));const K=calle(baja);re('calle');s.add(K.grupo);const Z=luces(s,baja)
  viste(G[0].scene);viste(G[1].scene);const P=new Pareja(G[0].scene,G[1].scene);s.add(P.grupo)
  const gente=[],NG=baja?5:12
  const pm=new THREE.PMREMGenerator(r),cie=new THREE.Scene();cie.background=new THREE.Color(0x6a4460);s.environment=pm.fromScene(cie).texture;s.environmentIntensity=.8
  // compila todo en paralelo y sin congelar la página
  await new Promise(q=>setTimeout(q,30));const RT=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});r.setRenderTarget(RT);await r.compileAsync(s,c);r.setRenderTarget(null);P.grupo.visible=false
  // los brillos de la ropa salen de esta misma calle
  re('compila');funde(K.grupo,[...K.conos,K.loma,...K.focos.filter(o=>o?.isObject3D)]);const cub=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType}),cc=new THREE.CubeCamera(.1,80,cub);cc.position.set(0,1.3,0);cc.update(r,s);s.environment=pm.fromCubemap(cub.texture).texture;P.grupo.visible=true
  P.grupo.traverse(o=>o.layers.enable(1));s.traverse(o=>{if(o.isLight)o.layers.enable(1)}) // capa 1: lo que se refleja en el piso
  // cada sitio se arma la primera vez que se escoge
  const SIT={cuadra:K},HAZ={salsoteca,feria};SIT.cuadra.amb=s.environment
  let comp=null,E={r,s,c,P,K,Z,gente,baja,quieto,plano:'lobby',brillo:0,golpe:0,sal:.2}
  const arma=()=>{{comp=new EffectComposer(r,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:baja?2:4}));comp.addPass(new RenderPass(s,c));comp.addPass(E.bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.26,.5,1.35));comp.addPass(new OutputPass())}E.calidad(E.baja)}
  E.mide=()=>{const w=innerWidth,h=innerHeight,p=Math.min(devicePixelRatio||1,E.baja>1?.72:E.baja?1:1.75);r.setPixelRatio(p);r.setSize(w,h,false);if(comp){comp.setPixelRatio(p);comp.setSize(w,h)}c.aspect=w/h;{const a=w<h?.115:0,q=Math.cos(a),z=Math.sin(a);K.loma.rotation.y=a;K.loma.position.set(1.9-(1.9*q-5*z),w<h?.25:0,-5-(-1.9*z-5*q))};const z=E.zona;z?c.setViewOffset(w,h,Math.round(w/2-(z[0]+z[2])/2),Math.round(h/2-(z[1]+z[3])/2),w,h):c.clearViewOffset();c.updateProjectionMatrix()}
  E.viste=(q,k)=>traje(G[q==='ella'?0:1].scene,q,k)
  E.lugar=async q=>{if(!HAZ[q])q='cuadra';E.pide=q;let N=SIT[q];if(!N){N=SIT[q]=HAZ[q](baja);N.grupo.visible=false;s.add(N.grupo)}
    const z=N.luz,pon=()=>{for(const x of Object.values(SIT))x.grupo.visible=x===N;s.background=z.fondo===null?null:new THREE.Color(z.fondo);s.fog.color.set(z.niebla[0]);s.fog.density=z.niebla[1];r.toneMappingExposure=z.exp;Z.hemi.color.set(z.hemi[0]);Z.hemi.groundColor.set(z.hemi[1]);Z.hemi.intensity=z.hemi[2];for(const k of['clave','relleno'])Z[k].color.set(z[k][0]),Z[k].intensity=z[k][1];Z.contra.color.set(z.contra[0]);Z.contra2.color.set(z.contra2[0]);Z.fach.forEach(([p],i)=>{const a=z.fach[i];p.position.set(a[0],a[1],a[2]);p.color.set(a[3])});E.K=N;E.luz=z;if(N.espejo)N.espejo.visible=!E.baja}
    if(!N.amb){const an=E.K,al=E.luz;pon();if(N.espejo)N.espejo.visible=false;const g=gente.map(x=>x.g.visible);P.grupo.visible=false;gente.forEach(x=>x.g.visible=false);N.vive?.(1,{sal:.5,golpe:0,quieto:false});r.shadowMap.needsUpdate=true;cc.update(r,s);N.amb=pm.fromCubemap(cub.texture).texture;P.grupo.visible=true;gente.forEach((x,i)=>x.g.visible=g[i])}
    if(E.pide!==q)return;pon();s.environment=N.amb;s.environmentIntensity=q==='cuadra'?.8:1.05;r.shadowMap.needsUpdate=true}
  E.programas=()=>r.info.programs.map(p=>p.name+' '+p.usedTimes+' '+p.cacheKey.length);
  const sombra=g=>g.c.raiz.traverse(o=>{if(o.isMesh)o.castShadow=!E.baja&&!/Ceja/.test(o.name)})
  // los vecinos llegan después del menú, de a uno, para no hacer esperar a nadie
  E.vecinos=async()=>{const ks=baja?['v0','v1','v2','v4']:['v0','v1','v2','v3','v4','v5','v6','v7'],M=[],pausa=()=>new Promise(q=>setTimeout(q,60));const mete=async(m,i)=>{const v=new Vecino(m,i,LUGAR[i]);sombra(v);r.setRenderTarget(RT);const listo=r.compileAsync(v.g,c,s);r.setRenderTarget(null);await listo;const tx=new Set;v.g.traverse(o=>{const m=o.material;if(m)for(const k of['map','normalMap','roughnessMap'])if(m[k])tx.add(m[k])});for(const t of tx){r.initTexture(t);await pausa()}s.add(v.g);gente.push(v);await pausa()}
    for(const[i,k]of ks.entries()){if(ks[i+1])trae(modelo(ks[i+1])).catch(()=>{});try{M[i]=await abre(k)}catch(e){console.warn(e);continue}await mete(M[i],gente.length)}
    const H=M.filter(Boolean);while(H.length&&gente.length<NG){const i=gente.length;await mete(H[(i>7?i+3:i)%H.length],i)}E.completa=true}
  E.calidad=b=>{E.baja=b;gente.forEach(sombra);E.bloom.enabled=!b;for(const x of Object.values(SIT))if(x.espejo)x.espejo.visible=!b;r.shadowMap.autoUpdate=!b;for(const q of[comp.renderTarget1,comp.renderTarget2]){q.samples=b>1?0:b||baja?2:4;q.dispose()}E.mide()}
  const cp=CAM.lobby[0].clone(),cm=CAM.lobby[1].clone();let cf=30,ant=null,fr=0
  E.corta=pl=>{E.plano=pl;const a=ajusta(CAM[pl]);cp.copy(a[0]);cm.copy(a[1]);cf=a[2]}
  // la cámara se acerca o se aleja para que la pareja quepa en el espacio libre
  const ajusta=([p,m,f,an=1.0])=>{const w=innerWidth,h=innerHeight,z=E.zona||[0,0,w,h],k=Math.min(3,Math.max(.9,h/(z[3]-z[1])*.93,an*h/(z[2]-z[0])));return[m.clone().add(p.clone().sub(m).multiplyScalar(k)).add(V(0,.10*(k-1),0)),m,f]}
  E.cuadro=(t,dt,op={})=>{
    P.pose(t,dt,op);{const q=op.solo&&op.sigue?P.ella:P.el;P.ella.g.visible=!op.solo||!!op.sigue;P.el.g.visible=!op.solo||!op.sigue;if(op.solo&&!op.frente)q.g.rotation.y+=Math.PI}
    U.tiempo.value+=dt;const pe=P.ella.B.pelvis.getWorldPosition(V(0,0,0)),gy=P.grupo.rotation.y+P.ella.g.rotation.y+Math.atan2(2*(P.ella.D.pelvis.w*P.ella.D.pelvis.y),1-2*P.ella.D.pelvis.y**2)
    if(ant&&dt>0){const v=pe.clone().sub(ant.p).divideScalar(dt).multiplyScalar(-.28);v.y=0;v.applyAxisAngle(V(0,1,0),-gy);v.clampLength(0,.55);const w=Math.abs(((gy-ant.g+Math.PI*3)%(Math.PI*2))-Math.PI)/dt;U.vuelo.value.lerp(v,Math.min(1,dt*11));U.giro.value+=(Math.min(1,w/6)-U.giro.value)*Math.min(1,dt*7)}ant={p:pe,g:gy}
    r.shadowMap.needsUpdate=!E.baja||fr%2===0;const cu=Math.round((E.baja>1?5:NG)*Math.min(1,Math.max(0,op.solo?0:E.sal)*1.12));gente.forEach((g,i)=>{const d=i<cu;if(d!==g.dentro)g.llega(d);if(g.g.visible&&(!E.baja||(i+fr)%2===0||Math.abs(g.x-g.lugar[0])>.05))g.paso(t,dt)});fr++
    // luces de la cuadra: prenden con la sabrosura, y laten apenas con el bajo
    const h0=U.tiempo.value,f=((t%1)+1)%1,lat=E.quieto?0:Math.exp(-f*5)*.10,sa=.45+.75*E.sal;E.golpe*=Math.exp(-dt*7);E.K.vive?.(h0,E);const L_=E.luz||K.luz;E.K.bombillos.color.setRGB(1,.62,.27).multiplyScalar((1.6+5.2*E.sal)*(E.K.zc?.34:1)*(1+lat*.6+E.golpe*.35));Z.fach.forEach(([p,i],k)=>p.intensity=i*sa*(1+lat)*L_.fach[k][4]);Z.contra.intensity=52*sa*L_.contra[1]*(1+E.golpe*.35);Z.contra2.intensity=30*sa*L_.contra2[1]
    E.K.conos.forEach(k=>k.position.z=.335+(E.quieto?0:.016*Math.exp(-(((t*.5)%1+1)%1)*7)*(E.suena?1:0)))
    const a=ajusta(CAM[E.plano]),q=Math.min(1,dt*(E.rapida??1.6)),vi=E.quieto?0:1,h=U.tiempo.value;cp.lerp(a[0],q);cm.lerp(a[1],q);cf+=(a[2]-cf)*q
    c.position.set(cp.x+vi*.05*Math.sin(h*.31),cp.y+vi*.018*Math.sin(h*.47+1),cp.z);c.lookAt(cm.x+vi*.012*Math.sin(h*.4),cm.y,cm.z);const fv=cf-(E.quieto?0:E.golpe*.45);if(Math.abs(c.fov-fv)>.001){c.fov=fv;c.updateProjectionMatrix()}
    comp?comp.render(dt):r.render(s,c)}
  re('entorno');arma();E.corta('lobby');E.cuadro(1,.016,{});re('cuadro');E.marcas=[r.info.programs.length+' programas'].concat(performance.getEntriesByType('mark').map(m=>m.name+' '+Math.round(m.startTime)));return E
}
