import {Audio,CANCION} from './audio.js'
import {notasDe,Jurado,TUNING,PIE} from './ritmo.js'
import {Riel} from './riel.js'
import {FIG} from './pasos.js'
const $=q=>document.querySelector(q),lee=(k,d)=>{try{return JSON.parse(localStorage.getItem('sabrosura.'+k))??d}catch{return d}},guarda=(k,v)=>{try{localStorage.setItem('sabrosura.'+k,JSON.stringify(v))}catch{}}
const op=Object.assign({vol:85,sinPerder:false,quieto:matchMedia('(prefers-reduced-motion: reduce)').matches,cal:'auto',ajuste:0},lee('ajustes',{}))
const tactil=matchMedia('(pointer: coarse)').matches,poca=tactil||(navigator.deviceMemory||8)<4
let E,A,riel,modo='menu',J=null,notas=[],T=60/CANCION.bpm,vuelta=null,am=.4,pat=0,pausado=false,ini=performance.now(),ult=ini,solo=false,manos=false,lec=0,vel=92,oc=-1,bien=0,cam=0,off=0,lento=0
const LECCIONES=[
 {t:'Oye dónde está el 1',x:'La salsa se cuenta del 1 al 8. Oye la campana y la clave, mira el número y toca una sola vez, cuando salga el 1.',n:[1],pl:'leccion',meta:4,am:.35,vel:92},
 {t:'Marca en el puesto',x:'Copia los pies de quien baila: izquierdo, derecho, izquierdo. En el 4 se espera. Luego derecho, izquierdo, derecho, y en el 8 se espera.',n:[1,2,3,5,6,7],pl:'espalda',solo:1,meta:3,am:.22,vel:92},
 {t:'Saca el pie atrás',x:'Mismos pies. Ahora el 1 y el 5 salen en diagonal hacia atrás, y el pie vuelve a su puesto. Ese es el básico.',n:[1,2,3,5,6,7],pl:'espaldaPies',solo:1,meta:3,am:1,vel:92},
 {t:'Llena el 4 y el 8',x:'En otros estilos ahí se espera. En Cali se mete una patadita antes de mandar el pie atrás.',n:[1,2,3,4,5,6,7,8],pl:'espaldaPies',solo:1,meta:3,am:1,pat:1,vel:92},
 {t:'Un poco más rápido',x:'Lo mismo, ya en pareja. Si te pierdes, busca el 1 y vuelve a entrar.',n:[1,2,3,4,5,6,7,8],pl:'medio',meta:4,am:1,pat:1,vel:132}]
// figuras que la pareja saca sola cuando el jugador va en racha
const SACA={tema:['vuelta','lado','el'],tema2:['lado','vuelta'],montuno:['doble','suelta','vuelta','lado'],mambo:['rueda','suelta','doble'],fuego:['suelta','rueda','doble','el']};let nf=0
function canta(m){const v=$('#figura');if(!m)return;v.firstChild.textContent=m;v.className='';void v.offsetWidth;v.className='ve'}
function figura(k){const P=E.P,s=CANCION.plan[k],L=SACA[s];if(!P||!P.libre(k))return;if(k===CANCION.ochos-1){P.pon(k,'final');return}
  if(!L||J.racha<TUNING.vuelta||k%(s==='tema'||s==='tema2'?4:2)!==(s==='tema'||s==='tema2'?3:1))return;let f=L[nf++%L.length];if(FIG[f][1]>1&&k+1>=CANCION.ochos-1)f='vuelta';P.pon(k,f);canta(FIG[f][0]);if(E.plano==='pies'||f==='rueda')E.plano='ancho'}
const di=(m,c='')=>{const v=$('#voz');if(!m)return;v.textContent=m;v.className='';void v.offsetWidth;v.className='ve '+c}
const ver=(...q)=>['#barra','#riel','#leccion','#menu','#toques','#cuenta'].forEach(x=>$(x).hidden=!q.includes(x))
const franja=v=>{E.franja=v?Math.round($('#riel').getBoundingClientRect().height)||0:0;E.tapa=v&&modo==='aprende'?Math.round($('#leccion').getBoundingClientRect().bottom):0;E.lado=E.tapa?Math.round($('#leccion').getBoundingClientRect().right*Math.min(.42,460/innerWidth)):0;E.mide()}
const tono=()=>{if(A)A.m.gain.value=(op.vol/100)**1.6*1.1}
async function audio(){if(!A){A=new Audio();A.ajuste=op.ajuste;tono()}if(A.x.state!=='running')await A.sigue();return A}
function eco(r,n,m){ // respuesta del jurado
  if(r==='nada'){if(modo==='aprende'||m)di(m||'','mal');return}
  riel.chispa(r,n.p);if(r==='fue'){A.golpe('mal');if(modo==='aprende'||n.p==='p'||m!=='Se fue')di(m,'mal');pat*=.6}
  else{A.golpe(n.p==='p'?'patada':r);E.golpe=r==='eso'?(n.p==='p'?1:.55):.2;if(n.p==='p')pat=Math.min(1,pat+.5);if(modo==='aprende'||r==='eso'&&(n.p==='p'||J.racha%8===0))di(m,r==='eso'?'':'regular')}
  tablero()}
function tablero(){const s=$('#sab'),p=Math.round(J.sal*100);s.querySelector('i').style.width=p+'%';s.querySelector('[role=meter]').setAttribute('aria-valuenow',p);s.classList.toggle('poca',p<18);$('#racha b').textContent=J.racha;$('#racha em').textContent='x'+J.mult;$('#racha').style.opacity=modo==='baile'&&J.racha>3?1:0}
async function bailar(){cierra();try{await audio();$('#menu').classList.add('esp');await A.carga('barrio',CANCION.url)}catch(e){di('No cargó la canción. Revisa la conexión.','mal');return}
  T=60/CANCION.bpm;off=A.desfase('barrio',T);notas=notasDe(CANCION.plan);J=new Jurado(notas,T,eco);if(E.P)E.P.figs={};nf=0;modo='baile';solo=false;manos=false;vuelta=null;am=.35;pat=0;cam=0;oc=-1;pausado=false
  ver('#barra','#riel','#toques');$('#sab').hidden=false;riel.mide();franja(1);E.sal=J.sal;E.suena=true;E.corta('ancho');tablero();A.toca('barrio',{bpm:CANCION.bpm,off});di('Entras en el 1','regular')}
async function aprende(k=0){cierra();await audio();try{await Promise.all([A.carga('l92','s/loop92.flac'),A.carga('l132','s/loop132.flac')])}catch{di('No cargó el sonido. Revisa la conexión.','mal');return}
  lec=k;if(E.P)E.P.figs={};const L=LECCIONES[k];modo='aprende';manos=false;bien=0;solo=!!L.solo;vel=L.vel;pausado=false;vuelta=null;$('#leccion h2').textContent=L.t;$('#leccion p').textContent=L.x;$('.prog i').style.width='0%';$('#lsig').textContent=k<4?'Saltar este paso':'Ir a la canción';ver('#barra','#riel','#leccion','#toques','#cuenta');$('#sab').hidden=true;$('#racha').style.opacity=0;riel.mide();franja(1);E.sal=.25;E.suena=true;E.corta(L.pl);arranca()}
function arranca(){const L=LECCIONES[lec];T=60/vel;notas=[];oc=-1;ocNota=0;am=L.am;pat=L.pat?1:0;J=new Jurado(notas,T,eco);J.v=.17;J.e=.085;A.toca('l'+vel,{bpm:vel,bucle:true});$('#lvel').textContent=vel===92?'Más rápido':'Más lento';$('#lsin').textContent=manos?'Volver a tocar':'Párate y hazlo';$('#riel').hidden=$('#toques').hidden=manos}
let ocNota=0
function ocho(n){ // al cerrar un ocho de la lección
  const L=LECCIONES[lec],g=notas.filter(x=>x.oc===n&&x.juega);if(!g.length||manos)return;const ok=g.filter(x=>x.r&&x.r!=='fue').length
  if(ok>=g.length-(g.length>5?1:0)){bien++;$('.prog i').style.width=Math.min(100,bien/L.meta*100)+'%';if(bien>=L.meta){if(lec<4){di('¡Eso es!');const k=lec+1;setTimeout(()=>modo==='aprende'&&lec===k-1&&aprende(k),900);bien=-99}else{guarda('sabe',true);di('Ya tienes el paso');bien=-99;setTimeout(()=>modo==='aprende'&&bailar(),1500)}}}
  else if(ok){const e=J.err.slice(-ok),m=e.reduce((a,b)=>a+b,0)/ok;if(Math.abs(m)>.06)di(m<0?'Vas antes: espera el golpe':'Vas tarde: suéltalo ya','mal')}J.n.splice(0,0)}
function cierra(){document.querySelectorAll('dialog[open]').forEach(d=>d.close())}
function menu(){cierra();A?.calla();modo='menu';oc=-1;if(E.P)E.P.figs={};ini=performance.now();E.suena=false;solo=false;E.sal=.22;franja(0);E.corta('lobby');ver('#menu');pausado=false;A?.sigue()}
function pausa(){if(pausado||(modo!=='baile'&&modo!=='aprende'))return;pausado=true;A.pausa();$('#dpausa').showModal()}
function sigue(){cierra();pausado=false;A.sigue()}
function repite(){pausado=false;modo==='aprende'?aprende(lec):bailar()}
function fin(gana){modo='fin';E.suena=false;if(!gana){A.musica.gain.setTargetAtTime(0,A.x.currentTime,.12)}
  const tot=notas.length,ac=J.cu.eso+J.cu.bien,p=Math.round(ac/tot*100),rec=lee('record',0),D=$('#dfin');const nivel=!gana?'Se apagó el equipo':p>=96?'Se paró la cuadra a verte':p>=85?'Ya la bailas':p>=65?'Vas cogiendo el paso':'Lo importante es que te paraste'
  D.querySelector('h2').textContent=nivel;D.querySelector('.lema').textContent=!gana?'La sabrosura llegó a cero. Vuelve a entrar en el 1.':J.cu.patada>=J.cu.patadas*.8?'Llenaste el 4 y el 8: eso ya suena a Cali.':'Para que suene a Cali, llena el 4 y el 8 con la patadita.'
  $('#puntos b').textContent=J.puntos.toLocaleString('es-CO');$('#puntos span').textContent=J.puntos>rec?(rec?`Récord nuevo. El anterior era ${rec.toLocaleString('es-CO')}.`:'Tu primer puntaje queda guardado aquí.'):`Te faltaron ${(rec-J.puntos).toLocaleString('es-CO')} para tu récord.`;if(J.puntos>rec)guarda('record',J.puntos)
  const m=J.err.length?J.err.reduce((a,b)=>a+b,0)/J.err.length*1000:0,f=[['¡Eso!',J.cu.eso],['Bien',J.cu.bien],['Se fueron',J.cu.fue],['Pataditas',`${J.cu.patada} de ${J.cu.patadas}`],['Racha más larga',J.mejor]];D.querySelector('dl').innerHTML=f.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')
  D.querySelector('.sigue').textContent=Math.abs(m)>32?`En promedio tocaste ${Math.abs(Math.round(m))} milisegundos ${m<0?'antes':'tarde'}. Si te pasa siempre, usa Calibrar en Ajustes.`:p<85&&gana?'Con 85 % de pasos llegas al siguiente nivel.':'';setTimeout(()=>{if(modo==='fin'){ver();D.showModal()}},gana?900:500)}
function pisa(p,e){if(modo==='calibra'){toque(e);return}if(pausado||manos||(modo!=='baile'&&modo!=='aprende'))return;if(modo==='aprende'&&lec===0)p='x';J.toca(p,A.toque(e))}
// --- controles
const TEC={KeyF:'i',ArrowLeft:'i',KeyJ:'d',ArrowRight:'d',Space:'p',ArrowDown:'p'}
addEventListener('keydown',e=>{if(e.repeat)return;if($('dialog[open]')){if(modo==='calibra'&&e.code==='Space'){e.preventDefault();toque(e)}else if(e.code==='KeyR'&&(pausado||modo==='fin')){e.preventDefault();repite()}return}
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pausa();return}if(e.code==='KeyR'&&(modo==='baile'||modo==='aprende')){repite();return}const p=TEC[e.code];if(p&&(modo==='baile'||modo==='aprende')){if(document.activeElement?.tagName==='BUTTON')document.activeElement.blur();e.preventDefault();pisa(p,e)}})
addEventListener('keyup',e=>{if(e.code==='Space'&&(modo==='baile'||modo==='aprende'||modo==='calibra')&&!pausado)e.preventDefault()})
document.querySelectorAll('#toques button').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');pisa(b.dataset.p,e);if(tactil)navigator.vibrate?.(8)});for(const v of['pointerup','pointercancel','pointerleave'])b.addEventListener(v,()=>b.classList.remove('on'));b.addEventListener('contextmenu',e=>e.preventDefault())})
$('#dpausa').addEventListener('cancel',e=>{e.preventDefault();sigue()});$('#dfin').addEventListener('cancel',e=>{e.preventDefault();menu()})
const cl=(q,f)=>$(q).addEventListener('click',f);cl('#aprender',()=>aprende(0));cl('#bailar',bailar);cl('#bpausa',pausa);cl('#sigue',sigue);cl('#otra',repite);cl('#salir',menu);cl('#repite',()=>{modo='baile';repite()});cl('#aapr',()=>aprende(3));cl('#finsal',menu)
cl('#lvel',()=>{vel=vel===92?132:92;bien=Math.max(0,bien);arranca()});cl('#lsin',()=>{manos=!manos;if(manos){solo=lec!==4;E.plano=solo?'espalda':'ancho';di('Sigue los pies con tu cuerpo','regular')}else E.plano=LECCIONES[lec].pl;arranca()});cl('#lsig',()=>lec<4?aprende(lec+1):bailar())
// --- ajustes
const pinta=()=>{$('#vol').value=op.vol;$('#sinf').checked=op.sinPerder;$('#quieto').checked=op.quieto;$('#cal').value=op.cal;$('#ajt').textContent=op.ajuste?`Corrección actual: ${op.ajuste>0?'+':''}${op.ajuste} ms.`:'Útil si usas audífonos Bluetooth.'},salva=()=>{guarda('ajustes',op);pinta()}
cl('#ajustes',()=>{pinta();$('#dajus').showModal()});cl('#ajsal',()=>$('#dajus').close());$('#vol').oninput=e=>{op.vol=+e.target.value;tono();salva()};$('#sinf').onchange=e=>{op.sinPerder=e.target.checked;salva()};$('#quieto').onchange=e=>{E.quieto=op.quieto=e.target.checked;salva()};$('#cal').onchange=e=>{op.cal=e.target.value;E.calidad(op.cal==='baja'||(op.cal==='auto'&&poca));lento=0;salva()}
let tq=[];const CLA=[1,2,4,5.5,7]
cl('#calib',async()=>{await audio();await A.carga('l92','s/loop92.flac');$('#dajus').close();tq=[];$('#cres').textContent='';modo='calibra';A.ajuste=0;T=60/92;const b=A.x.createBuffer(1,A.x.sampleRate*T,A.x.sampleRate),d=b.getChannelData(0);for(let i=0;i<A.x.sampleRate*.06;i++){const t=i/A.x.sampleRate;d[i]=.7*Math.sin(2*Math.PI*2480*t)*Math.exp(-t*60)}A.b.pulso=b;A.toca('pulso',{bpm:92,bucle:true,en:.5});$('#dcal').showModal()})
function toque(e){const t=A.toque(e);if(t<-.2)return;const x=t-Math.round(t/T)*T;tq.push(x*1000);$('#cres').textContent=`${tq.length} de 12`;if(tq.length>=12){const s=tq.slice(3).sort((a,b)=>a-b),m=s[4],des=s[7]-s[1];if(des>130){$('#cres').textContent='Los toques quedaron muy separados. Intentémoslo otra vez.';tq=[];return}op.ajuste=Math.round(m);A.ajuste=op.ajuste;salva();acabaCal();di(`Listo: ${op.ajuste>0?'+':''}${op.ajuste} ms`,'regular')}}
function acabaCal(){A.ajuste=op.ajuste;$('#dcal').close();menu();pinta();$('#dajus').showModal()}
$('#toc').addEventListener('pointerdown',e=>{e.preventDefault();toque(e)});cl('#cno',acabaCal);$('#dcal').addEventListener('cancel',e=>{e.preventDefault();acabaCal()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pausa()});addEventListener('resize',()=>{riel?.mide();if(E)franja(modo==='baile'||modo==='aprende')})
// --- cada cuadro
const PLANOS=['ancho','medio','bajo','ancho','alto','pies','medio','ancho']
function cuadro(){requestAnimationFrame(cuadro);const n=performance.now();let dt=Math.min(.05,(n-ult)/1000);const real=(n-ult)/1000;ult=n
  if(pausado)return
  let t,o={};if(modo==='baile'||modo==='aprende'||(modo==='fin'&&!A.acabo&&A.src)){const s=A.ahora()-A.ajuste/1000;t=s/T+1;const k=Math.floor((t-1)/8)
    if(modo==='baile'){J.avanza(A.ahora()-A.ajuste/1000);if(k!==oc&&k>=0){oc=k;if(k%4===0&&k>0)E.plano=PLANOS[++cam%PLANOS.length];figura(k);if(E.es2D&&k%4===3&&J.racha>=TUNING.vuelta){vuelta=k;canta(FIG.vuelta[0])}}
      if(vuelta===oc&&vuelta!==null)o.vuelta=Math.min(1,Math.max(0,(t-1-vuelta*8)/8));am+=((J.racha>0?Math.min(1,.62+J.racha*.03):.42)-am)*Math.min(1,dt*3);pat+=((J.racha>4?.75:.15)-pat)*dt*.6;E.sal+=(J.sal-E.sal)*Math.min(1,dt*2);
      if(J.sal<=0&&!op.sinPerder&&oc>4)fin(false);else if(A.acabo||s>(CANCION.ochos*8-3)*T+1.6)fin(true)}
    else if(modo==='aprende'){const L=LECCIONES[lec];while(ocNota<k+3){L.n.forEach(c=>notas.push({b:ocNota*8+c-1,c,p:PIE[c],oc:ocNota,juega:ocNota>0,r:ocNota>0?undefined:'x'}));ocNota++}J.avanza(A.ahora()-A.ajuste/1000);if(k!==oc){const v=oc;oc=k;if(v>0)setTimeout(()=>ocho(v),0)}
      const c=Math.max(1,Math.floor(((t-1)%8+8)%8)+1),q=$('#cuenta'),z=t<1?'':c;if(q.dataset.c!==String(z)){q.dataset.c=z;q.className=c===1?'uno':c%4===0&&L.pat?'pat':'';q.innerHTML=z?`${z}<small>${lec===0?(c===1?'¡aquí!':'&nbsp;'):c%4===0?(L.pat?'patadita':'espera'):PIE[c]==='i'?'izquierdo':'derecho'}</small>`:''}}
    o.amplitud=am;o.patada=pat;if(solo)o.solo=true}
  else{t=(n-ini)/1000/(60/112)+1;const k=Math.floor((t-1)/8);if(E.P&&modo==='menu'&&k!==oc){oc=k;if(k%3===1&&E.P.libre(k))E.P.pon(k,['vuelta','suelta','lado','doble','el'][(k/3|0)%5])}o.amplitud=.7;o.patada=.8}
  if(t<1&&modo!=='menu')o.amplitud=am*.6
  E.cuadro(t,dt,o);if(modo==='baile'||(modo==='aprende'&&!manos))riel.dibuja(A.ahora()-A.ajuste/1000,notas,Math.max(0,J.i-6),T,op.quieto,!tactil)
  if(op.cal==='auto'&&(E.baja|0)<2&&!E.es2D&&!document.hidden&&real<.5){lento=lento*.985+(real>.024?1:0)*.015;if(n-ini>4000&&lento>.55){E.calidad((E.baja|0)+1);lento=0;ini=n}}}
(async()=>{const c=$('#escena'),barra=$('#carga i');let gl=true;try{const q=document.createElement('canvas');gl=!!q.getContext('webgl2')&&!new URLSearchParams(location.search).has('2d')}catch{gl=false}
  if(gl)try{const {monta}=await import('./escena.js');E=await monta(c,{baja:op.cal==='baja'||(op.cal==='auto'&&poca),quieto:op.quieto,avance:v=>barra.style.width=v*100+'%'})}catch(e){console.error(e);const n=c.cloneNode();c.replaceWith(n);gl=false}
  if(!gl){const {plano}=await import('./plano.js');E=plano($('#escena'));document.body.classList.add('dosd');$('#carga span').textContent='';$('.baja').insertAdjacentHTML('beforeend','<br><small>Tu equipo no tiene 3D activo: verás los pies desde arriba. El juego es el mismo.</small>')}
  riel=new Riel($('#riel'));$('#carga').hidden=true;$('#menu nav').hidden=false;ini=ult=performance.now();window.__juego={get E(){return E},get J(){return J},get A(){return A},get modo(){return modo},get notas(){return notas},get T(){return T},pisa,get lec(){return lec},get am(){return am}};requestAnimationFrame(cuadro)})()
