import {Audio,CANCION,CANCIONES} from './audio.js'
import {primero,alAvanzar} from './trae.js'
import * as clase from './clase.js'
import {notasDe,Jurado,TUNING,PIE} from './ritmo.js'
import {Riel} from './riel.js'
import {FIG} from './pasos.js'
import {mapa} from './mapa.js'
import {tiempos,deToques} from './ritmo-auto.js'
import {Tubo,lee as enlace} from './youtube.js'
import {TRAJES} from './trajes.js'
import {L,idioma,cambia,traduce} from './textos.js'
const $=q=>document.querySelector(q),lee=(k,d)=>{try{return JSON.parse(localStorage.getItem('sabrosura.'+k))??d}catch{return d}},guarda=(k,v)=>{try{localStorage.setItem('sabrosura.'+k,JSON.stringify(v))}catch{}}
const op=Object.assign({vol:85,sinPerder:false,quieto:matchMedia('(prefers-reduced-motion: reduce)').matches,cal:'auto',ajuste:0,rol:'guia',lugar:'cuadra',ella:'fucsia',el:'fucsia'},lee('ajustes',{}))
const tactil=matchMedia('(pointer: coarse)').matches,poca=tactil||(navigator.deviceMemory||8)<4
let C=CANCION;let E,A,riel,modo='menu',J=null,notas=[],T=60/CANCION.bpm,vuelta=null,am=.4,pat=0,pausado=false,ini=performance.now(),ult=ini,solo=false,manos=false,frente=false,fase=0,lec=0,vel=92,oc=-1,bien=0,cam=0,off=0,lento=0
// n: tiempos que se marcan; am: tamaño del paso; pat: patadita; los textos están en textos.js
const N6=[1,2,3,5,6,7],N8=[1,2,3,4,5,6,7,8],LECCIONES=[
 {n:[1],pl:'leccion',meta:4,am:.35,vel:92},{n:N6,pl:'espaldaPies',solo:1,meta:2,am:.22,vel:70},{n:N6,pl:'espaldaPies',solo:1,meta:3,am:1,vel:70},
 {n:N8,pl:'espaldaPies',solo:1,meta:3,am:1,pat:1,vel:70},{n:N8,pl:'espalda',solo:1,meta:3,am:1,pat:1,vel:92},{n:N8,pl:'medio',meta:4,am:1,pat:1,vel:132}],ULT=LECCIONES.length-1,VELS=[70,92,132]
// el rol cambia los pies: quien sigue hace lo mismo que quien guía, en espejo
const pieDe=(p,c)=>{const o={i:'d',d:'i'},s=op.rol==='sigue';return p==='p'?{p,f:(c===8)!==s?'i':'d'}:{p:s?o[p]:p}}
// figuras que la pareja saca sola cuando el jugador va en racha
const SACA={tema:['vuelta','lado','el'],tema2:['lado','vuelta'],montuno:['doble','suelta','vuelta','lado'],mambo:['rueda','suelta','doble'],fuego:['suelta','rueda','doble','el']};let nf=0
function canta(m){const v=$('#figura');if(!m)return;v.firstChild.textContent=m;v.className='';void v.offsetWidth;v.className='ve'}
function figura(k){const P=E.P,s=C.plan[k],S=SACA[s];if(!P||!P.libre(k))return;if(k===C.ochos-1){P.pon(k,'final');return}
  if(!S||J.racha<TUNING.vuelta||k%(s==='tema'||s==='tema2'?4:2)!==(s==='tema'||s==='tema2'?3:1))return;let f=S[nf++%S.length];if(FIG[f][1]>1&&k+1>=C.ochos-1)f='vuelta';P.pon(k,f);canta(L('fig')[f]);if(E.plano==='pies'||f==='rueda')E.plano='ancho'}
const di=(m,c='')=>{const v=$('#voz');if(!m)return;v.textContent=m;v.className='';void v.offsetWidth;v.className='ve '+c}
let real3=true;const ver=(...q)=>{const vd=q.includes('#clase');if(!vd)clase.quita();if(E?.P?.grupo)E.P.grupo.visible=!vd;if(riel)riel.on={};['#barra','#riel','#leccion','#menu','#toques','#cuenta','#ropero','#usa','#disco','#yt','#clase'].forEach(x=>$(x).hidden=!q.includes(x))}
// rectángulo libre donde se ve la pareja: lo que no tapan las teclas ni la lección
function zona(){if(!E)return;const W=innerWidth,H=innerHeight,q=x=>$(x).hidden?null:$(x).getBoundingClientRect(),z=[0,0,W,H];let r=q('#riel');if(r)r.width>W*.7?z[3]=r.top:z[2]=r.left;if((r=q('#leccion')))r.width>W*.7?z[1]=r.bottom:z[0]=r.right;if((r=q('#ropero')))r.width>W*.7?z[3]=r.top:z[2]=r.left;if((r=q('#usa')||q('#disco')))r.width>W*.7?z[3]=r.top:z[2]=r.left;if((r=q('#yt')))r.width>W*.7?z[1]=r.bottom:z[0]=r.right;if((r=modo==='menu'?$('.hoja').getBoundingClientRect():null))r.width>W*.7?z[3]=r.top:z[0]=r.right
  if(modo==='baile'&&z[2]===W)z[1]+=56;E.zona=z;const s=document.documentElement.style;['x0','y0','x1','y1'].forEach((k,i)=>s.setProperty('--'+k,z[i]+'px'));E.mide()}
const tono=()=>{if(A)A.m.gain.value=(op.vol/100)**1.6*1.1;tubo?.volumen(op.vol)}
async function audio(){if(!A){A=new Audio();A.ajuste=op.ajuste;tono()}if(A.x.state!=='running')await A.sigue();return A}
function eco(r,n,m){ // respuesta del jurado
  if(r==='nada'){if(modo==='aprende'||m)di(m,'mal');return}
  riel.chispa(r,n.p);if(r==='fue'){A.golpe('mal');if(modo==='aprende'||n.p==='p'||m!==L('sefue'))di(m,'mal');pat*=.6}
  else{A.golpe(n.p==='p'?'patada':r);E.golpe=r==='eso'?(n.p==='p'?1:.55):.2;if(n.p==='p')pat=Math.min(1,pat+.5);if(modo==='aprende'||r==='eso'&&(n.p==='p'||J.racha%8===0))di(m,r==='eso'?'':'regular')}
  if(C.anc&&modo==='baile'&&r!=='fue'){const x=J.err.at(-1)/T,h=A.crudo(),b=(h-C.anc.r)/C.anc.T+C.anc.b;C.anc={r:h,b:b-.15*x,T:C.anc.T*(1+.006*x)}}tablero()}
function tablero(){const s=$('#sab'),p=Math.round(J.sal*100);s.querySelector('i').style.width=p+'%';s.querySelector('[role=meter]').setAttribute('aria-valuenow',p);s.classList.toggle('poca',p<18);$('#racha b').textContent=J.racha;$('#racha em').textContent='x'+J.mult;$('#racha').style.opacity=modo==='baile'&&J.racha>3?1:0}
async function bailar(){if(C.tuya)return bailaTuya();const c=C,v=++vez;cierra();try{await audio();for(const q of CANCIONES)if(q!==c)delete A.b[q.id];await A.carga(c.id,c.url)}catch(e){if(v===vez)di(L('nocancion'),'mal');return false}if(v!==vez)return
  T=60/c.bpm;A.ajuste=op.ajuste;off=A.arranque(c);notas=notasDe(c.plan).map(n=>({...n,...pieDe(n.p,n.c)}));J=new Jurado(notas,T,eco);if(E.P)E.P.figs={};nf=0;modo='baile';solo=false;manos=false;vuelta=null;am=.35;pat=0;cam=0;oc=-1;pausado=false
  ver('#barra','#riel','#toques');$('#sab').hidden=false;riel.mide();zona();E.sal=J.sal;E.suena=true;E.corta('ancho');tablero();A.toca(c.id,{bpm:c.bpm,off});di(L('entras'),'regular')}
async function aprende(k=0,f=0){cierra();await audio();sueltaTuya();A.ajuste=op.ajuste;try{await Promise.all(VELS.map(v=>A.carga('l'+v,`s/loop${v}.flac`)))}catch{di(L('nosonido'),'mal');return}
  if(k!==lec||modo!=='aprende'){vel=LECCIONES[k].vel;frente=false}lec=k;fase=f;manos=f<2;if(E.P)E.P.figs={};const q=LECCIONES[k];modo='aprende';bien=0;solo=!!q.solo;pausado=false;vuelta=null;$('.prog i').style.width='0%';const vid=f===0&&real3&&clase.TRAMO[k];letrero()
  ver('#barra','#leccion',vid?'#clase':'#cuenta',...(manos?[]:['#riel','#toques']));$('#sab').hidden=true;$('#racha').style.opacity=0;riel.mide();zona();E.sal=.25;E.suena=true;E.corta(manos&&solo?(f?'espalda':q.pl):q.pl);arranca();if(vid){A.pausa();acomoda();$('#clase>div').textContent=L('cargay');clase.pon($('#clase>div'),k,idioma).catch(e=>{console.warn(e);if(modo==='aprende'&&lec===k&&fase===0){real3=false;aprende(k,0)}})}}
function acomoda(){const z=E.zona||[0,0,innerWidth,innerHeight],b=$('#barra').getBoundingClientRect().bottom,s=$('#clase').style,an=Math.min(z[2]-z[0]-24,(z[3]-Math.max(z[1],b)-70)*16/9,1000);s.width=an+'px';s.left=(z[0]+z[2])/2-an/2+'px';const al=an*9/16+34,y=Math.max(z[1],b);s.top=y+Math.max(6,(z[3]-y-al)/2)+'px'}
function letrero(){const q=LECCIONES[lec],t=L('lec')[lec];$('#leccion').dataset.f=fase;$('#leccion .num').textContent=L('leccion',lec+1,ULT+1);$('#leccion h2').textContent=t[0];$('#leccion .txt').textContent=t[fase+1];document.querySelectorAll('[data-fase]').forEach(b=>{b.textContent=L('fases')[b.dataset.fase];b.setAttribute('aria-pressed',+b.dataset.fase===fase)})
  $('#lsig').textContent=fase===2&&lec===ULT?L('alacancion'):L('pasa')[fase];$('#lsig').classList.toggle('fuerte',fase<2);$('#lvel').textContent=vel>=(lec===ULT?132:92)?L('lento'):L('rapido');const hay=fase===0&&!!clase.TRAMO[lec],vd=hay&&real3;$('#lreal').hidden=!hay;$('#lreal').textContent=L(vd?'muneco':'gente');$('#lvel').hidden=vd;$('#lver').hidden=!q.solo||vd;$('#lver').textContent=L(frente?'espalda':'frente');$('#mapa').hidden=lec===0;$('.prog').hidden=fase<2}
function arranca(){const q=LECCIONES[lec];T=60/vel;notas=[];oc=-1;ocNota=0;am=q.am;pat=q.pat?1:0;J=new Jurado(notas,T,eco);J.v=.17;J.e=.085;A.toca('l'+vel,{bpm:vel,bucle:true});letrero()}
let ocNota=0
function ocho(n){ // al cerrar un ocho de la lección
  const q=LECCIONES[lec],g=notas.filter(x=>x.oc===n&&x.juega);if(!g.length||manos)return;const ok=g.filter(x=>x.r&&x.r!=='fue').length
  if(ok>=g.length-(g.length>5?1:0)){bien++;$('.prog i').style.width=Math.min(100,bien/q.meta*100)+'%';if(bien>=q.meta){if(lec<ULT){di(L('buena'));const k=lec+1;setTimeout(()=>modo==='aprende'&&lec===k-1&&aprende(k),900);bien=-99}else{guarda('sabe',true);di(L('yatienes'));bien=-99;setTimeout(()=>modo==='aprende'&&propia(),1500)}}}
  else if(ok){const e=J.err.slice(-ok),m=e.reduce((a,b)=>a+b,0)/ok;if(Math.abs(m)>.06)di(L(m<0?'esperag':'sueltaya'),'mal')}}
function cierra(){document.querySelectorAll('dialog[open]').forEach(d=>d.close())}
function menu(){cierra();A?.calla();sueltaTuya();modo='menu';oc=-1;if(E.P)E.P.figs={};ini=performance.now();E.suena=false;solo=false;E.sal=.22;ver('#menu');zona();E.corta('lobby');pausado=false;A?.sigue()}
function pausa(){if(pausado||(modo!=='baile'&&modo!=='aprende'))return;pausado=true;A.pausa();clase.para();$('#remarca').hidden=!C.tuya||modo!=='baile';$('#dpausa').showModal()}
function sigue(){cierra();pausado=false;if(!$('#clase').hidden){clase.sigue();return}A.sigue();if(C.tipo==='fuera'&&modo==='baile'){const s=A.ahora()+T*3;for(const n of notas)if(!n.r&&n.b*T<s)n.r='x'}}
function repite(){pausado=false;modo==='aprende'?aprende(lec,fase):bailar()}
function fin(gana){modo='fin';if(C.tuya)A.fuente?.pausa?.();$('#otrac').hidden=C.tuya&&lista.length<2;$('#otrac').textContent=L(C.tuya?'sig':'elegir');E.suena=false;if(!gana){A.musica.gain.setTargetAtTime(0,A.x.currentTime,.12)}
  const tot=notas.length,ac=J.cu.eso+J.cu.bien,p=Math.round(ac/tot*100),kr='record'+(C===CANCION?'':':'+C.id),rec=lee(kr,0),D=$('#dfin');const F=n=>n.toLocaleString(idioma==='es'?'es-CO':'en-US'),R=L('res'),nivel=L('niv')[!gana?0:p>=96?1:p>=85?2:p>=65?3:4]
  D.querySelector('h2').textContent=nivel;D.querySelector('.lema').textContent=L('lema')[!gana?0:J.cu.patada>=J.cu.patadas*.8?1:2]
  $('#puntos b').textContent=F(J.puntos);$('#puntos span').textContent=J.puntos>rec?(rec?L('record',F(rec)):L('primero')):L('faltaron',F(rec-J.puntos));if(J.puntos>rec)guarda(kr,J.puntos)
  const m=J.err.length?J.err.reduce((a,b)=>a+b,0)/J.err.length*1000:0,f=[J.cu.eso,J.cu.bien,J.cu.fue,`${J.cu.patada} ${L('de')} ${J.cu.patadas}`,J.mejor].map((v,i)=>[R[i],v]);D.querySelector('dl').innerHTML=f.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')
  D.querySelector('.sigue').textContent=Math.abs(m)>32?L('tarde',Math.abs(Math.round(m)),m<0):p<85&&gana?L('meta'):'';setTimeout(()=>{if(modo==='fin'){ver();D.showModal()}},gana?900:500)}
function pisa(p,e){if(modo==='marca'){marcaUno(e);return}if(modo==='calibra'){toque(e);return}if(pausado||manos||(modo!=='baile'&&modo!=='aprende'))return;if(modo==='aprende'&&lec===0)p='x';J.toca(p,A.toque(e))}
// --- controles
const TEC={KeyF:'i',ArrowLeft:'i',KeyJ:'d',ArrowRight:'d',Space:'p',ArrowDown:'p'}
addEventListener('keydown',e=>{if(e.repeat)return;if($('dialog[open]')){if(modo==='calibra'&&e.code==='Space'){e.preventDefault();toque(e)}else if(e.code==='KeyR'&&(pausado||modo==='fin')){e.preventDefault();repite()}return}
  if(modo==='marca'||modo==='usa'){if(e.code==='Escape')menu();else if(modo==='marca'&&e.code==='Space'&&!e.target.closest?.('#ubaila,#uotra,#usal')){e.preventDefault();marcaUno(e)}return}if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pausa();return}if(e.code==='KeyR'&&(modo==='baile'||modo==='aprende')){repite();return}const p=TEC[e.code];if(p)riel?.pulsa(p,1);if(p&&(modo==='baile'||modo==='aprende')){if(document.activeElement?.tagName==='BUTTON')document.activeElement.blur();e.preventDefault();pisa(p,e)}})
addEventListener('blur',()=>{if(riel)riel.on={}})
addEventListener('keyup',e=>{if(TEC[e.code])riel?.pulsa(TEC[e.code],0);if(e.code==='Space'&&(modo==='baile'||modo==='aprende'||modo==='calibra')&&!pausado)e.preventDefault()})
document.querySelectorAll('#toques button').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();riel.pulsa(b.dataset.p,1);pisa(b.dataset.p,e);if(tactil)navigator.vibrate?.(8)});for(const v of['pointerup','pointercancel','pointerleave'])b.addEventListener(v,()=>riel.pulsa(b.dataset.p,0));b.addEventListener('contextmenu',e=>e.preventDefault())})
$('#dpausa').addEventListener('cancel',e=>{e.preventDefault();sigue()});$('#dfin').addEventListener('cancel',e=>{e.preventDefault();menu()})
const cl=(q,f)=>$(q).addEventListener('click',f);cl('#aprender',()=>aprende(0));cl('#bailar',propia);cl('#bpausa',pausa);cl('#sigue',sigue);cl('#otra',repite);cl('#salir',menu);cl('#repite',()=>{modo='baile';repite()});cl('#aapr',()=>aprende(3,2));cl('#finsal',menu)
cl('#lvel',()=>{const t=lec===ULT?132:92;vel=vel>=t?VELS[VELS.indexOf(t)-1]:t;bien=Math.max(0,bien);arranca()});cl('#lver',()=>{frente=!frente;letrero()});cl('#lsig',()=>fase<2?aprende(lec,fase+1):lec<ULT?aprende(lec+1):propia());document.querySelectorAll('[data-fase]').forEach(b=>b.addEventListener('click',()=>aprende(lec,+b.dataset.fase)))
// --- idioma y trajes
document.querySelectorAll('[data-idioma]').forEach(b=>b.addEventListener('click',()=>{cambia(b.dataset.idioma);ropero();pinta();if(modo==='menu')zona()}))
const LUG={cuadra:['#b82c78','#fbb040','#e8a91c'],salsoteca:['#5a1430','#d9772e','#8a4bff'],feria:['#141450','#d8145f','#ffb347']}
function lugares(){const d=$('.lu');d.innerHTML='';for(const[k,c]of Object.entries(LUG)){const b=document.createElement('button');b.innerHTML=`<i style="background:linear-gradient(${c[0]} 0 45%,${c[1]} 45% 68%,${c[2]} 68%)"></i>${L('lug')[k]}`;b.setAttribute('aria-pressed',op.lugar===k);b.onclick=()=>{op.lugar=k;salva();lugares();$('.lu [aria-pressed=true]').focus();requestAnimationFrame(()=>setTimeout(()=>E.lugar?.(k),20))};d.append(b)}}
function ropero(){lugares();for(const q of['ella','el']){const d=$(`.tj[data-q=${q}]`);d.innerHTML='';for(const[k,t]of Object.entries(TRAJES)){const b=document.createElement('button');b.innerHTML=`<i style="background:linear-gradient(105deg,${t.muestra[q].map((c,i,l)=>`${c} ${i/l.length*100}% ${(i+1)/l.length*100}%`).join(',')})"></i>${L('tj')[k]}`;b.setAttribute('aria-pressed',op[q]===k);b.onclick=()=>{op[q]=k;salva();E.viste(q,k);ropero();$(`.tj[data-q=${q}] [aria-pressed=true]`).focus()};d.append(b)}}}
cl('#trajes',()=>{modo='ropero';ropero();ver('#ropero');zona();E.corta('ropero')});cl('#tjsal',menu)
// --- tu canción: un archivo del equipo, un enlace de YouTube o música que suena en otra parte
let lista=[],cual=0,tubo=null,uno=null,mq=[],vez=0
const avisa=(m='',c='')=>{const v=$('#uav');v.textContent=m;v.className=c}
function propia(){A?.calla();sueltaTuya();cierra();modo='usa';pausado=false;E.suena=false;if(E.P)E.P.figs={};$('#racha').style.opacity=0;discos();ver('#disco');zona();E.corta('ropero');$('.di button').focus()}
// las cuatro canciones que trae el juego
function discos(){const d=$('.di');d.innerHTML='';for(const c of CANCIONES){const b=document.createElement('button'),r=lee('record'+(c===CANCION?'':':'+c.id),0);b.innerHTML=`<i style="--c:${c.color}"></i><span><b>${idioma==='en'&&c.en||c.titulo}</b><small>${c.autor}. ${L('vels')[c.vel]}, ${c.dura/60|0}:${String(c.dura%60).padStart(2,'0')}</small>${r?`<small>${L('turec',r.toLocaleString(idioma==='es'?'es-CO':'en-US'))}</small>`:''}</span>`
  b.onclick=async()=>{d.querySelectorAll('button').forEach(x=>x.removeAttribute('aria-busy'));b.setAttribute('aria-busy','true');C=c;if(await bailar()===false)b.removeAttribute('aria-busy')};d.append(b)}}
function sueltaTuya(){vez++;C=CANCION;lista=[];if(tubo){tubo.quita();tubo=null}if(A?.b.tuya)delete A.b.tuya}
function usa(){modo='usa';avisa();$('#usa .elige').hidden=false;$('#usa .marca').hidden=true;ver('#usa');zona();E.corta('ropero')}
cl('#usar',usa);cl('#usal',()=>modo==='marca'?(menu(),usa()):menu());cl('#uarch',()=>$('#ufile').click())
$('#ufile').onchange=async e=>{const f=[...e.target.files];e.target.value='';if(!f.length)return;await audio();sueltaTuya();lista=f.map(x=>({tipo:'archivo',f:x,titulo:x.name.replace(/\.\w+$/,''),id:x.name+x.size}));abre(0)}
$('#uform').onsubmit=async e=>{e.preventDefault();const q=enlace($('#uurl').value);if(!q||q.no){avisa(L(q?'no'+q.no:'noenlace'),'mal');return}await audio();sueltaTuya();const v=vez;avisa(L('cargay'));$('#usa .elige').hidden=true;ver('#usa','#yt');zona()
  const t=tubo=new Tubo($('#yt'));t.cambio=s=>{if(t!==tubo)return;if(s===2&&modo==='baile')pausa();if(s===0&&modo==='baile')A.acabo=true;if(s===1){t.volumen(op.vol);if(modo==='marca'&&C.tipo==='yt'){C.titulo=t.titulo;titula();avisa()}}};t.falla=c=>{if(t!==tubo)return;if(modo==='baile'){menu();usa()}$('#umarca').hidden=$('#ubaila').hidden=true;$('#usa .ay').textContent='';avisa(L(c===2||c===5?'nored':'noembed'),'mal')}
  try{const i=await t.pon(q);if(v!==vez)return;lista=t.ids.map(id=>({tipo:'yt',id,titulo:''}));abre(i)}catch(x){if(v!==vez)return;console.warn(x);sueltaTuya();usa();avisa(L(x.message==='lista'?'nolista':'nored'),'mal')}}
cl('#ufuera',async()=>{await audio();sueltaTuya();lista=[{tipo:'fuera',id:'fuera',titulo:''}];abre(0)})
const titula=()=>{$('#usa .tit').textContent=[lista.length>1?L('de2',cual+1,lista.length):'',C.titulo].filter(Boolean).join(': ')}
async function abre(i){cierra();const v=++vez;A.calla();pausado=false;if(A.x.state!=='running')A.x.resume();cual=(i+lista.length)%lista.length;C=lista[cual];C.tuya=true;C.anc=C.tt=null;A.ajuste=0;modo='marca';mq=[];uno=null
  $('#usa .elige').hidden=true;$('#usa .marca').hidden=false;$('#umarca').hidden=true;$('#ubaila').hidden=true;$('#uotra').hidden=lista.length<2;$('#usa .ay').textContent='';avisa();titula();ver('#usa',...(C.tipo==='yt'?['#yt']:[]));zona();E.corta('ropero');E.suena=true
  if(C.tipo==='archivo'){try{avisa(L('oyendo',0));const b=await A.x.decodeAudioData(await C.f.arrayBuffer());if(v!==vez)return;if(b.duration<30){avisa(L('corta'),'mal');return}A.b.tuya=b;const r=await tiempos(b,p=>v===vez&&avisa(L('oyendo',Math.round(p*100))));if(v!==vez)return;if(r.t.length<24)throw Error('ritmo');C.dura=b.duration;C.tt=r.t;C.T=r.T;C.cortes=r.cortes;C.uno=lee('uno:'+C.id,r.uno);if(lee('medio:'+C.id,false))medio()
      avisa(L('mok'));A.ajuste=op.ajuste;suena();$('#usa .ay').textContent=L('m1');$('#umarca').textContent=L('m1b')}catch(e){if(v===vez)avisa(L('noabre'),'mal');return}}
  else{if(C.tipo==='yt'){avisa(L('mplay'));tubo.abre(C.id);A.fuente=tubo}else A.fuente={ahora:()=>performance.now()/1000};$('#usa .ay').textContent=L(C.tipo==='yt'?'m16':'m16f');$('#umarca').textContent=L('mgol');const g=C.tipo==='yt'&&lee('ritmo:'+C.id,null);if(g){C.g=g;uno=g.t0;$('#ubaila').hidden=false}else C.g=null}
  $('#umarca').hidden=false;zona()}
const medio=()=>{C.tt=C.tt.map((x,i)=>i+1<C.tt.length?(x+C.tt[i+1])/2:x+C.T/2);C.medio=!C.medio}
// número de golpe (con decimales) en un segundo de la canción
function golpeEn(r){const t=C.tt,n=t.length;if(r<=t[0])return(r-t[0])/C.T;if(r>=t[n-1])return n-1+(r-t[n-1])/C.T;let a=0,b=n-1;while(b-a>1){const m=a+b>>1;t[m]<=r?a=m:b=m}return a+(r-t[a])/(t[b]-t[a])}
function suena(){A.toca('tuya',{bpm:60/C.T});$('#ubaila').hidden=false}
function marcaUno(e){if($('#umarca').hidden)return;const s=(e?.timeStamp?Math.min(.1,Math.max(0,(performance.now()-e.timeStamp)/1000)):0),r=A.crudo()-s-A.ajuste/1000;$('#umarca').classList.remove('ya');void $('#umarca').offsetWidth;$('#umarca').classList.add('ya')
  if(C.tipo==='archivo'){const g=golpeEn(r),d=g-Math.round(g);if(Math.abs(d)>.25){medio();guarda('medio:'+C.id,C.medio)}C.uno=((Math.round(golpeEn(r))%8)+8)%8;guarda('uno:'+C.id,C.uno);return}
  const u=mq.at(-1);if(u!==undefined&&(r-u>1.1||r<u))mq=[];if(!mq.length){C.g=null;$('#ubaila').hidden=true;avisa()}mq.push(r);if(mq.length<16)return
  const g=deToques(mq);mq=[];if(g.ruido>.06||g.T<.22||g.T>.62){avisa(L('mal16'),'mal');return}C.g={T:g.T,t0:g.t0};if(C.tipo==='yt')guarda('ritmo:'+C.id,C.g);avisa(L('mok'));$('#ubaila').hidden=false;if(C.tipo==='fuera')bailaTuya()}
$('#umarca').addEventListener('pointerdown',e=>{e.preventDefault();marcaUno(e)});cl('#ubaila',()=>bailaTuya());cl('#uotra',()=>abre(cual+1));cl('#otrac',()=>C.tuya?abre(cual+1):propia());cl('#disal',menu);cl('#remarca',()=>{const g='ritmo:'+C.id;if(C.tipo==='yt')guarda(g,null);abre(cual)})
function ocheo(){let b=null;if(C.tt&&A.src)b=golpeEn(A.crudo()-A.ajuste/1000)-C.uno;else if(C.g)b=(A.crudo()-C.g.t0)/C.g.T;const k=b===null?mq.length?(mq.length-1)%8:-1:((Math.floor(b)%8)+8)%8;document.querySelectorAll('.ocho i').forEach((x,i)=>x.classList.toggle('si',i===k));return b}
function planDe(n,cuenta){const p=cuenta?['conteo']:[],c=['tema','montuno','mambo','tema2','montuno','fuego'];p.push('intro','intro','intro');for(let i=0;p.length<n-1;i++)for(let j=0;j<(c[i%6]==='tema2'?4:8)&&p.length<n-1;j++)p.push(c[i%6]);p.length=n-1;p.push('fin');return p}
function bailaTuya(){cierra();vez++;pausado=false;let ini1,dura,u0=0
  if(C.tipo==='archivo'){A.ajuste=op.ajuste;T=C.T;let u=C.uno;while(C.tt[u]<T*4)u+=8;u0=u;ini1=C.tt[u];dura=C.dura;const c=r=>(golpeEn(r)-u)*T;A.toca('tuya',{bpm:60/T});A.compas=c}
  else{A.ajuste=0;T=C.g.T;if(C.tipo==='yt'){ini1=((C.g.t0%(8*T))+8*T)%(8*T);if(ini1<T*4)ini1+=8*T;dura=tubo.dura||200;A.fuente=tubo;A.acabo=false;tubo.desde0()}else{const h=A.crudo();ini1=C.g.t0+Math.ceil((h+T*4-C.g.t0)/(8*T))*8*T;dura=ini1+210}C.anc={r:ini1,b:0,T};A.compas=r=>((r-C.anc.r)/C.anc.T+C.anc.b)*T}
  C.ochos=Math.max(4,Math.floor((dura-ini1-1.2)/(8*T)));C.plan=planDe(C.ochos,false);notas=notasDe(C.plan).map(n=>({...n,...pieDe(n.p,n.c)}));if(C.tt&&C.cortes?.length){const z=C.cortes.map(c=>c.map(x=>golpeEn(x)-u0));notas=notas.filter(n=>!z.some(([a,b])=>n.b>a-.3&&n.b<b-.3))}J=new Jurado(notas,T,eco);if(C.tipo!=='archivo'){J.v=Math.min(.15,T*.42);J.e=.065}
  if(E.P)E.P.figs={};nf=0;modo='baile';solo=manos=false;vuelta=null;am=.35;pat=0;cam=0;oc=-1;ver('#barra','#riel','#toques',...(C.tipo==='yt'?['#yt']:[]));$('#sab').hidden=false;riel.mide();zona();E.sal=J.sal;E.suena=true;E.corta('ancho');tablero();di(L('entras'),'regular')}
// --- ajustes
const pinta=()=>{$('#vol').value=op.vol;$('#sinf').checked=op.sinPerder;$('#quieto').checked=op.quieto;$('#cal').value=op.cal;$('#ajt').textContent=op.ajuste?L('corr',(op.ajuste>0?'+':'')+op.ajuste):L('blue');document.querySelectorAll('[data-rol]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.rol===op.rol))},salva=()=>{guarda('ajustes',op);pinta()}
document.querySelectorAll('[data-rol]').forEach(b=>b.addEventListener('click',()=>{op.rol=b.dataset.rol;salva()}));cl('#ajustes',()=>{pinta();$('#dajus').showModal()});cl('#ajsal',()=>$('#dajus').close());$('#vol').oninput=e=>{op.vol=+e.target.value;tono();salva()};$('#sinf').onchange=e=>{op.sinPerder=e.target.checked;salva()};$('#quieto').onchange=e=>{E.quieto=op.quieto=e.target.checked;salva()};$('#cal').onchange=e=>{op.cal=e.target.value;E.calidad(op.cal==='baja'||(op.cal==='auto'&&poca));lento=0;salva()}
let tq=[];const CLA=[1,2,4,5.5,7]
cl('#lreal',()=>{real3=!real3;aprende(lec,0)});addEventListener('resize',()=>{if(!$('#clase').hidden)requestAnimationFrame(acomoda)})
cl('#calib',async()=>{await audio();await A.carga('l92','s/loop92.flac');$('#dajus').close();tq=[];$('#cres').textContent='';modo='calibra';A.ajuste=0;T=60/92;const b=A.x.createBuffer(1,A.x.sampleRate*T,A.x.sampleRate),d=b.getChannelData(0);for(let i=0;i<A.x.sampleRate*.06;i++){const t=i/A.x.sampleRate;d[i]=.7*Math.sin(2*Math.PI*2480*t)*Math.exp(-t*60)}A.b.pulso=b;A.toca('pulso',{bpm:92,bucle:true,en:.5});$('#dcal').showModal()})
function toque(e){const t=A.toque(e);if(t<-.2)return;const x=t-Math.round(t/T)*T;tq.push(x*1000);$('#cres').textContent=L('caln',tq.length);if(tq.length>=12){const s=tq.slice(3).sort((a,b)=>a-b),m=s[4],des=s[7]-s[1];if(des>130){$('#cres').textContent=L('calmal');tq=[];return}op.ajuste=Math.round(m);A.ajuste=op.ajuste;salva();acabaCal();di(L('calok',(op.ajuste>0?'+':'')+op.ajuste),'regular')}}
function acabaCal(){A.ajuste=op.ajuste;$('#dcal').close();menu();pinta();$('#dajus').showModal()}
$('#toc').addEventListener('pointerdown',e=>{e.preventDefault();toque(e)});cl('#cno',acabaCal);$('#dcal').addEventListener('cancel',e=>{e.preventDefault();acabaCal()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pausa()});addEventListener('resize',()=>{riel?.mide();zona()})
// --- cada cuadro
const PLANOS=['ancho','medio','bajo','ancho','alto','pies','medio','ancho']
function cuadro(){requestAnimationFrame(cuadro);const n=performance.now();let dt=Math.min(.05,(n-ult)/1000);const real=(n-ult)/1000;ult=n
  if(pausado)return
  let t,o={};if(modo==='baile'||modo==='aprende'||(modo==='fin'&&!A.acabo&&(A.src||A.fuente))){const s=A.ahora()-A.ajuste/1000;t=s/T+1;const k=Math.floor((t-1)/8)
    if(modo==='baile'){J.avanza(A.ahora()-A.ajuste/1000);if(k!==oc&&k>=0){oc=k;if(k%4===0&&k>0)E.plano=PLANOS[++cam%PLANOS.length];figura(k);if(E.es2D&&k%4===3&&J.racha>=TUNING.vuelta){vuelta=k;canta(L('fig').vuelta)}}
      if(vuelta===oc&&vuelta!==null)o.vuelta=Math.min(1,Math.max(0,(t-1-vuelta*8)/8));am+=((J.racha>0?Math.min(1,.62+J.racha*.03):.42)-am)*Math.min(1,dt*3);pat+=((J.racha>4?.75:.15)-pat)*dt*.6;E.sal+=(J.sal-E.sal)*Math.min(1,dt*2);
      if(J.sal<=0&&!op.sinPerder&&oc>4)fin(false);else if(A.acabo||s>(C.ochos*8-3)*T+1.6)fin(true)}
    else if(modo==='aprende'){const Q=LECCIONES[lec];while(ocNota<k+3){Q.n.forEach(c=>notas.push({b:ocNota*8+c-1,c,...pieDe(PIE[c],c),oc:ocNota,juega:ocNota>0,r:ocNota>0?undefined:'x'}));ocNota++}J.avanza(A.ahora()-A.ajuste/1000);if(k!==oc){const v=oc;oc=k;if(v>0)setTimeout(()=>ocho(v),0)}
      const c=Math.max(1,Math.floor(((t-1)%8+8)%8)+1),q=$('#cuenta'),z=t<1?'':c;if(q.dataset.c!==String(z)){q.dataset.c=z;q.className=c===1?'uno':c%4===0&&Q.pat?'pat':'';q.innerHTML=z?`${z}<small>${lec===0?(c===1?L('aqui'):'&nbsp;'):c%4===0?L(Q.pat?'pat':'espera'):L(pieDe(PIE[c],c).p==='i'?'izq':'der')}</small>`:''}}
    o.amplitud=am;o.patada=pat;if(solo){o.solo=true;o.frente=frente;o.sigue=op.rol==='sigue'}if(modo==='aprende'&&lec)mapa($('#mapa'),t,am,pat,op.rol==='sigue')}
  else{t=(n-ini)/1000/(60/112)+1;if(modo==='marca'){const b=ocheo();if(b!==null)t=b+1}const k=Math.floor((t-1)/8);if(E.P&&(modo==='menu'||modo==='ropero'||modo==='usa')&&k!==oc){oc=k;if(k%3===1&&E.P.libre(k))E.P.pon(k,['vuelta','suelta','lado','doble','el'][(k/3|0)%5])}o.amplitud=.7;o.patada=.8}
  if(t<1&&modo!=='menu'&&modo!=='ropero'&&modo!=='usa'&&modo!=='marca')o.amplitud=am*.6
  E.cuadro(t,dt,o);if(modo==='baile'||(modo==='aprende'&&!manos))riel.dibuja(A.ahora()-A.ajuste/1000,notas,Math.max(0,J.i-6),T,op.quieto,!tactil)
  if(op.cal==='auto'&&(E.baja|0)<2&&!E.es2D&&!document.hidden&&real<.5){lento=lento*.985+(real>.024?1:0)*.015;if(n-ini>4000&&lento>.55){E.calidad((E.baja|0)+1);lento=0;ini=n}}}
traduce();(async()=>{const c=$('#escena'),barra=$('#carga i');let gl=true;try{const q=document.createElement('canvas');gl=!!q.getContext('webgl2')&&!new URLSearchParams(location.search).has('2d')}catch{gl=false}
  if(gl)try{primero().forEach(q=>q.catch(()=>{}));alAvanzar(v=>{barra.style.width=v*94+'%';$('#cpor').textContent=Math.round(v*94)+' %'});const {monta}=await import('./escena.js');E=await monta(c,{baja:op.cal==='baja'||(op.cal==='auto'&&poca),quieto:op.quieto})}catch(e){console.error(e);const n=c.cloneNode();c.replaceWith(n);gl=false}
  if(!gl){const {plano}=await import('./plano.js');E=plano($('#escena'));document.body.classList.add('dosd');$('.cab').insertAdjacentHTML('afterend',`<small data-t="no3d">${L('no3d')}</small>`)}
  riel=new Riel($('#riel'));$('#carga').hidden=true;$('#menu nav').hidden=false;E.viste('ella',op.ella);E.viste('el',op.el);if(op.lugar!=='cuadra')await E.lugar?.(op.lugar);zona();E.corta('lobby');ini=ult=performance.now();window.__juego={get E(){return E},get J(){return J},get A(){return A},get modo(){return modo},get notas(){return notas},get T(){return T},get C(){return C},get tubo(){return tubo},pisa,get lec(){return lec},get am(){return am}};requestAnimationFrame(cuadro);E.vecinos?.().catch(e=>console.warn(e))})()
