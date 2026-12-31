// Materiales: lentejuela que titila, satén, piel y pelo
import * as THREE from 'three'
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
      .replace('#include <skinning_vertex>',`#include <skinning_vertex>\nvL=uv.y;vR=position;{float k=uv.y*uv.y;vec3 r=normalize(vec3(position.x,0.,position.z));transformed+=uV*k*.12+r*k*(.010+.085*uG)+vec3(sin(uT*7.+position.x*40.),0.,cos(uT*6.+position.z*40.))*.006*k;transformed.y+=(length(uV.xz)*.045+uG*.05)*k;}`)
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vL;varying vec3 vR;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.55+.9*step(.35,fract(vL*22.+vR.x*300.));')}
  m.customProgramCacheKey=()=>'fleco';return m
}
export function viste(raiz){
  raiz.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;const n=o.material.name.replace('w_',''),t=o.material.map;if(t)t.anisotropy=4
    const flecos=/^Flecos/.test(o.name)
    if(flecos){o.material=fleco(0xd6156e);o.castShadow=false}
    else if(n==='LentejuelaFucsia')o.material=lentejuela(0xe0187a)
    else if(n==='LentejuelaNegra')o.material=lentejuela(0x2a2c38,150,.7)
    else if(n.startsWith('LentejuelaOro'))o.material=lentejuela(0xf0a92c,190,.5)
    else if(n==='SatenFucsia')o.material=new THREE.MeshPhysicalMaterial({color:0xc4155f,roughness:.42,sheen:1,sheenColor:0xff7ab8,sheenRoughness:.35,side:THREE.DoubleSide})
    else if(n==='PanoNegro')o.material=new THREE.MeshStandardMaterial({color:0x15151b,roughness:.72,side:THREE.DoubleSide})
    else if(n.startsWith('Plata'))o.material=new THREE.MeshStandardMaterial({color:0xdfe2ea,metalness:1,roughness:.20,side:THREE.DoubleSide})
    else if(n.startsWith('Piel')){o.material=new THREE.MeshPhysicalMaterial({map:t,roughness:.50,sheen:.35,sheenColor:0xff9a70,sheenRoughness:.5,clearcoat:.10,clearcoatRoughness:.45})}
    else if(n.startsWith('Pelo')){o.material=new THREE.MeshPhysicalMaterial({map:t,alphaTest:.3,alphaToCoverage:true,roughness:.45,side:THREE.DoubleSide,sheen:.4,sheenColor:0x2a1c16})}
    else if(/eye(brow|lash)/.test(n)){o.material=new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.8,color:0x1a120e,side:THREE.DoubleSide});o.castShadow=false}
    else if(n==='Ojo')o.material=new THREE.MeshPhysicalMaterial({map:t,alphaTest:.5,roughness:.12,clearcoat:1,clearcoatRoughness:.05})
  });return raiz
}
