// Materiales: lentejuela que titila, satén, piel y pelo
import * as THREE from 'three'
import {TRAJES} from './trajes.js'
export const U={tiempo:{value:0},vuelo:{value:new THREE.Vector3()},giro:{value:0}}
const RUIDO=`
vec3 lz(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
vec4 celda(vec3 p){vec3 i=floor(p-.5),f=p-i;float m=9.;vec3 id=vec3(0.);for(int k=0;k<8;k++){vec3 g=vec3(k&1,(k>>1)&1,(k>>2)&1),o=.5+(lz(i+g)-.5)*.35,r=g+o-f;float d=dot(r,r);if(d<m){m=d;id=lz(i+g+7.);}}return vec4(id,sqrt(m));}`
export function lentejuela(c,esc=150,des=.62){
  const m=new THREE.MeshStandardMaterial({color:c,metalness:.88,roughness:.27,envMapIntensity:1.5,side:THREE.DoubleSide})
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;')
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR;vec4 cel;'+RUIDO)
      .replace('#include <color_fragment>',`#include <color_fragment>\nfloat lej=clamp(length(fwidth(vR))*${esc.toFixed(1)}*.9,0.,1.);cel=celda(vR*${esc.toFixed(1)});diffuseColor.rgb*=mix(mix(1.15,.10,smoothstep(.42,.66,cel.w)),.72,lej);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\nnormal=normalize(normal+(cel.xyz-.5)*${des.toFixed(2)}*mix(1.,.55,lej));`)}
  m.customProgramCacheKey=()=>'lent'+esc+des;return m
}
export function fleco(c){
  const m=new THREE.MeshStandardMaterial({color:c,metalness:.75,roughness:.3,envMapIntensity:1.6,side:THREE.DoubleSide})
  m.onBeforeCompile=s=>{s.uniforms.uT=U.tiempo;s.uniforms.uV=U.vuelo;s.uniforms.uG=U.giro
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;uniform vec3 uV;uniform float uG;varying float vL;varying vec3 vR;')
      .replace('#include <skinning_vertex>',`#include <skinning_vertex>\nvL=1.-uv.y;vR=position;{float k=vL*vL;vec3 r=normalize(vec3(position.x,0.,position.z));transformed+=uV*k*.12+r*k*(.010+.085*uG)+vec3(sin(uT*7.+position.x*40.),0.,cos(uT*6.+position.z*40.))*.006*k;transformed.y+=(length(uV.xz)*.045+uG*.05)*k;}`)
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vL;varying vec3 vR;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.55+.9*step(.35,fract(vL*22.+vR.x*300.));')}
  m.customProgramCacheKey=()=>'fleco';return m
}
// piel: la luz se cuela por el borde de la sombra (rojiza) y los poros rompen el brillo
function piel(t){const m=new THREE.MeshPhysicalMaterial({map:t,roughness:.54,sheen:.25,sheenColor:0xff9a70,sheenRoughness:.5,clearcoat:.12,clearcoatRoughness:.38})
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;')
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vR;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rd(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor+=(rd(vR*90.)-.5)*.16;')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{float e=clamp(1.-length(fwidth(vR))*650.,0.,1.);if(e>0.){vec3 q=vR*1100.;float a=rd(q);normal=normalize(normal+e*.20*vec3(a-rd(q+vec3(1.3,0,0)),a-rd(q+vec3(0,1.3,0)),0.));}}`)
      .replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directSpecular += irradiance * specularBRDF','vec3 pw=vec3(.34,.13,.07);vec3 pi_=clamp((dot(geometryNormal,directLight.direction)+pw)/(1.+pw),0.,1.)*directLight.color;reflectedLight.directDiffuse += max(pi_-dotNL*directLight.color,0.) * BRDF_Lambert( material.diffuseColor );reflectedLight.directSpecular += irradiance * specularBRDF'))}
  m.customProgramCacheKey=()=>'piel';return m}
export function viste(raiz){const puntas=[]
  raiz.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;const n=o.material.name.replace('w_',''),t=o.material.map;if(t)t.anisotropy=4
    const flecos=/^Flecos/.test(o.name)
    if(flecos){o.material=fleco(0xd6156e);o.castShadow=false}
    else if(n==='LentejuelaFucsia')o.material=lentejuela(0xe0187a)
    else if(n==='LentejuelaNegra')o.material=lentejuela(0x2a2c38,150,.7)
    else if(n.startsWith('LentejuelaOro'))o.material=lentejuela(0xf0a92c,190,.5)
    else if(n==='SatenFucsia')o.material=new THREE.MeshPhysicalMaterial({color:0xc4155f,roughness:.42,sheen:1,sheenColor:0xff7ab8,sheenRoughness:.35,side:THREE.DoubleSide})
    else if(n==='PanoNegro')o.material=new THREE.MeshStandardMaterial({color:0x15151b,roughness:.72,side:THREE.DoubleSide})
    else if(n.startsWith('Plata'))o.material=new THREE.MeshStandardMaterial({color:0xdfe2ea,metalness:1,roughness:.20,side:THREE.DoubleSide})
    else if(n.startsWith('Piel')){o.material=piel(t)}
    else if(n.startsWith('Pelo')){const f=/Afro/.test(n);o.material=new THREE.MeshPhysicalMaterial({map:t,alphaTest:.45,roughness:f?.8:.52,side:THREE.DoubleSide,sheen:.4,sheenColor:0x4a3226});puntas.push(o)}
    else if(/eye(brow|lash)/.test(n)){o.material=new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.8,color:0x1a120e,side:THREE.DoubleSide});o.castShadow=false}
    else if(n==='Ojo')o.material=new THREE.MeshPhysicalMaterial({map:t,alphaTest:.5,roughness:.12,clearcoat:1,clearcoatRoughness:.05})
  })
  // las puntas del pelo van en una segunda pasada, transparentes: el borde queda suave
  for(const o of puntas){const c=o.clone();c.name=o.name+'_p';c.material=o.material.clone();Object.assign(c.material,{alphaTest:.02,transparent:true,depthWrite:false});c.castShadow=false;c.renderOrder=2;o.parent.add(c)}
  return raiz
}

// ---- trajes: cada pieza cambia de tela, y unas se esconden
const PIEZA=n=>/afro01/.test(n)?'afro':/ponytail01/.test(n)?'cola':/^Flecos/.test(n)?'Flecos':/^Vuelo/.test(n)?'Vuelo':/^Falda/.test(n)?'Falda':/^Top/.test(n)?'Top':/^(BandaTop|Gargantilla|Pretina|Pulsera|Arete)/.test(n)?'ribete':/^(Suela|Tacon|Talonera|Tira)|shoes03/.test(n)?'zapato':/^(Camisa|Pantalon|Franja|Sombrero|Flor)/.test(n)?n.match(/^(Camisa|Pantalon|Franja|Sombrero|Flor)/)[1]:/^(Solapa|Cuello|Faja|Punos)/.test(n)?'vivo':null
const FIJAS=new Set(['zapato','ribete','vivo'])
function lino(c){const m=new THREE.MeshPhysicalMaterial({color:c,roughness:.88,side:THREE.DoubleSide,sheen:.5,sheenColor:0xffffff,sheenRoughness:.6})
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR;').replace('#include <color_fragment>','#include <color_fragment>\n{float e=clamp(1.-length(fwidth(vR))*420.,0.,1.);diffuseColor.rgb*=1.-e*.13*(.5+.5*sin(vR.y*2600.)*sin((vR.x+vR.z)*2600.));}')};m.customProgramCacheKey=()=>'lino';return m}
// falda de vuelo: se abre con el giro, y el borde lleva otro color
export function vuelo(c,b,tela){const m=new THREE.MeshPhysicalMaterial({color:c,roughness:tela==='l'?.85:.40,sheen:.5,sheenColor:new THREE.Color(c).lerp(new THREE.Color(0xffffff),.25),sheenRoughness:.4,side:THREE.DoubleSide});const B=new THREE.Color(b)
  m.onBeforeCompile=s=>{s.uniforms.uV=U.vuelo;s.uniforms.uG=U.giro;s.uniforms.uT=U.tiempo;s.uniforms.uB={value:B}
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;uniform vec3 uV;uniform float uG;varying float vL;')
      .replace('#include <skinning_vertex>',`#include <skinning_vertex>\nvL=1.-uv.y;{float k=vL*vL;vec3 r=normalize(vec3(position.x,0.,position.z+.0001));float o=sin(uv.x*50.265+uT*2.2)*.012*k;transformed+=uV*k*.16+r*(k*.20*uG+o*(1.+uG));transformed.y+=k*(.15*uG+length(uV.xz)*.05);}`)
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uB;varying float vL;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,uB,step(.90,vL));if(!gl_FrontFacing)diffuseColor.rgb=mix(uB,diffuseColor.rgb,.25);')}
  m.customProgramCacheKey=()=>'vuelo';return m}
// arrugas: pliegues suaves en diagonal, más marcados en lino
const GRIS=`float h2(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float r2(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h2(i),h2(i+vec3(1,0,0)),f.x),mix(h2(i+vec3(0,1,0)),h2(i+vec3(1,1,0)),f.x),f.y),mix(mix(h2(i+vec3(0,0,1)),h2(i+vec3(1,0,1)),f.x),mix(h2(i+vec3(0,1,1)),h2(i+vec3(1,1,1)),f.x),f.y),f.z);}
float plg(vec3 p){vec3 q=vec3(p.x*9.+p.y*7.,p.y*19.-abs(p.x)*11.,p.z*9.);float a=r2(q),b=r2(q*2.3+4.);return pow(1.-abs(a*2.-1.),2.)*.75+(1.-abs(b*2.-1.))*.25;}`
function arruga(m,k,banda){const antes=m.onBeforeCompile,B=banda;m.onBeforeCompile=(s,r)=>{antes.call(m,s,r);if(!/varying vec3 vR/.test(s.vertexShader))s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;'),s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR;')
    s.fragmentShader=s.fragmentShader.replace('varying vec3 vR;','varying vec3 vR;'+GRIS).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{float e=.007,a=plg(vR);vec3 d=vec3(plg(vR+vec3(e,0,0))-a,plg(vR+vec3(0,e,0))-a,plg(vR+vec3(0,0,e))-a);normal=normalize(normal-(viewMatrix*vec4(d,0.)).xyz*${k.toFixed(2)});}`)
    if(B)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\nif(vR.y>${B[0].toFixed(4)}&&vR.y<${B[1].toFixed(4)}&&length(vR.xz-vec2(${B[2].toFixed(4)},${B[3].toFixed(4)}))<${B[4].toFixed(4)})diffuseColor.rgb=vec3(${B[5].map(v=>v.toFixed(3))});`)}
  m.customProgramCacheKey=()=>'arr'+k+(B||'');return m}
const CACHE={}
function tela([k,c,b]){return CACHE[k+c+(b||'')]??=k==='s'?lentejuela(new THREE.Color(c),c==='#f0a92c'?190:150,c==='#f0a92c'?.5:.64):k==='f'?fleco(c):k==='l'?arruga(lino(c),1.5):k==='p'?arruga(new THREE.MeshPhysicalMaterial({color:c,roughness:.74,sheen:.35,sheenColor:0x556077,side:THREE.DoubleSide}),1.1):k==='m'?new THREE.MeshStandardMaterial({color:c,metalness:1,roughness:.22,side:THREE.DoubleSide}):arruga(new THREE.MeshPhysicalMaterial({color:c,roughness:.46,sheen:.6,sheenColor:new THREE.Color(c).lerp(new THREE.Color(0xffffff),.25),sheenRoughness:.4,side:THREE.DoubleSide}),1.0)}
function sombrero(o,[,c,b]){return CACHE['h'+c+b]??=(()=>{o.geometry.computeBoundingBox();const{min:a,max:z}=o.geometry.boundingBox,h=z.y-a.y,q=new THREE.Color(b);return arruga(new THREE.MeshPhysicalMaterial({color:c,roughness:.85,side:THREE.DoubleSide}),.25,[a.y+h*.36,a.y+h*.60,(a.x+z.x)/2,(a.z+z.z)/2,(z.x-a.x)*.43,[q.r,q.g,q.b]])})()}
export function traje(raiz,quien,cual){const t=(TRAJES[cual]||TRAJES.fucsia)[quien]
  raiz.traverse(o=>{if(!o.isMesh)return;const p=PIEZA(o.name)||PIEZA(o.parent.name);if(!p)return;if(p==='afro'||p==='cola'){o.visible=(t.pelo||'cola')===p;return}const d=t[p];o.visible=!!d;if(!d)return;o.material=p==='Vuelo'?vuelo(d[1],d[2],d[0]):p==='Sombrero'?sombrero(o,d):tela(d);o.castShadow=p!=='Flecos'})}
