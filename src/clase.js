// Gente real bailando: un tramo de la clase de la escuela Salsa Viva y Tango Vivo (El País Cali), en el reproductor oficial de YouTube
import {carga} from './youtube.js'
const ID='c0aBLZNistk';export const TRAMO={2:[18,55],3:[27,55],4:[36,55]}
let p=null,reloj=0,n=0
export function quita(){n++;clearInterval(reloj);p?.destroy?.();p=null}
export async function pon(caja,k,idioma){quita();const yo=n,[a,b]=TRAMO[k];await carga();if(yo!==n)return
  const d=document.createElement('div');caja.append(d)
  await new Promise((ok,mal)=>{const tope=setTimeout(()=>yo===n?mal(Error('red')):ok(),15000);p=new YT.Player(d,{width:'100%',height:'100%',videoId:ID,playerVars:{playsinline:1,rel:0,autoplay:1,start:a,origin:location.origin,...(idioma==='en'?{cc_load_policy:1,cc_lang_pref:'en',hl:'en'}:{})},events:{onReady:()=>{clearTimeout(tope);ok()},onError:e=>{clearTimeout(tope);yo===n&&mal(Error('yt'+e.data))}}})})
  if(yo!==n)return;caja.firstChild.remove();p.playVideo();reloj=setInterval(()=>{const t=p?.getCurrentTime?.();if(t>=b||(t>1&&t<a-2))p.seekTo(a,true)},250)}
export const para=()=>p?.pauseVideo?.(),sigue=()=>p?.playVideo?.()
