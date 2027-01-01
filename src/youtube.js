// Reproductor oficial de YouTube, siempre a la vista. El juego sólo le pregunta en qué segundo va.
let api
export const carga=()=>api||=new Promise((ok,mal)=>{if(window.YT?.Player)return ok();window.onYouTubeIframeAPIReady=ok;const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{api=null;mal(Error('red'))};document.head.append(s);setTimeout(()=>mal(Error('red')),15000)})
export function lee(u){let q;try{q=new URL(/^https?:/i.test(u.trim())?u.trim():'https://'+u.trim())}catch{return null}const h=q.hostname.replace(/^(www|m|music)\./,'')
  if(/(^|\.)spotify\.(com|link)$/.test(h))return{no:'spotify'};if(/(^|\.)music\.apple\.com$/.test(q.hostname)||h==='apple.co')return{no:'apple'};if(!/^(youtube\.com|youtu\.be|youtube-nocookie\.com)$/.test(h))return null
  const id=s=>/^[\w-]{11}$/.test(s||'')?s:null,v=h==='youtu.be'?id(q.pathname.slice(1)):id(q.searchParams.get('v'))||id(q.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1]),l=q.searchParams.get('list'),lista=/^[\w-]{10,}$/.test(l||'')?l:null;return v||lista?{v,lista}:null}
export class Tubo{
  constructor(caja){this.caja=caja;this.of=null;this.v=-1;this.visto=0;this.est=-1;this.ids=[]}
  async pon({v,lista}){await carga();const d=document.createElement('div');this.caja.replaceChildren(d)
    await new Promise((ok,mal)=>{const tope=setTimeout(()=>mal(Error('red')),20000);this.p=new YT.Player(d,{width:'100%',height:'100%',...(v?{videoId:v}:{}),playerVars:{playsinline:1,rel:0,origin:location.origin,...(lista?{listType:'playlist',list:lista}:{})},events:{onReady:()=>{clearTimeout(tope);ok()},onStateChange:e=>{this.est=e.data;if(e.data!==1)this.of=null;this.cambio?.(e.data)},onError:e=>this.falla?.(e.data)}})})
    if(lista){for(let i=0;i<50&&!this.ids.length;i++){await new Promise(r=>setTimeout(r,160));this.ids=this.p.getPlaylist?.()||[]}if(!this.ids.length){if(!v)throw Error('lista');this.ids=[v]}}else this.ids=[v];return Math.max(0,this.ids.indexOf(v))}
  abre(id){this.id=id;this.of=null;this.v=-1;this.est=-1;this.p.loadVideoById(id)}
  desde0(){this.of=null;this.v=-1;this.vuelve=performance.now();this.p.seekTo(0,true);this.p.playVideo()}
  get titulo(){return this.p?.getVideoData?.()?.title||''} get dura(){return this.p?.getDuration?.()||0}
  // YouTube avisa el segundo cada tanto y con algo de demora: entre avisos se completa con el reloj del equipo
  ahora(){const n=performance.now()/1000,c=this.p?.getCurrentTime?.()??0;if(this.vuelve){if(c>2.5&&performance.now()-this.vuelve<8000)return 0;this.vuelve=0}this.est=this.p?.getPlayerState?.()??-1;if(this.est!==1){this.v=c;this.of=null;return c}if(c!==this.v){this.v=c;this.visto=n;const o=c-n;this.of=this.of===null||Math.abs(o-this.of)>.35?o:o>this.of?this.of+(o-this.of)*.5:this.of+(o-this.of)*.02}
    return this.of===null||n-this.visto>1.2?c:n+this.of}
  volumen(v){this.p?.setVolume?.(v)} pausa(){this.p?.pauseVideo?.()} sigue(){this.p?.playVideo?.()} para(){this.p?.stopVideo?.();this.est=-1;this.of=null}
  quita(){this.p?.destroy?.();this.p=null;this.caja.replaceChildren()}
}
