// El reloj es el del audio: nada del juego depende de los cuadros por segundo
export const CANCION={bpm:184,ochos:39,url:'s/barrio.mp3',plan:[...Array(1).fill('conteo'),...Array(3).fill('intro'),...Array(8).fill('tema'),...Array(8).fill('montuno'),...Array(8).fill('mambo'),...Array(4).fill('tema2'),...Array(6).fill('fuego'),'fin']}
export class Audio{
  constructor(){const C=window.AudioContext||window.webkitAudioContext;this.x=new C({latencyHint:'interactive'});this.m=this.x.createGain();this.m.connect(this.x.destination);this.musica=this.x.createGain();this.musica.connect(this.m);this.fx=this.x.createGain();this.fx.gain.value=.5;this.fx.connect(this.m);this.b={};this.ajuste=0}
  async carga(n,u){if(!this.b[n]){const r=await fetch(u);if(!r.ok)throw Error('No se pudo cargar '+u);this.b[n]=await this.x.decodeAudioData(await r.arrayBuffer())}return this.b[n]}
  // el MP3 agrega un silencio distinto en cada navegador: se mide con el primer golpe de clave, que va en el 2
  desfase(n,T){const b=this.b[n],d=b.getChannelData(0),s=b.sampleRate,fin=Math.min(d.length,s*1);let p=0;for(let i=0;i<fin;i++)p=Math.max(p,Math.abs(d[i]));for(let i=0;i<fin;i++)if(Math.abs(d[i])>p*.25){const f=i/s-T;return Math.abs(f)<.12?f:0}return 0}
  toca(n,{bpm,bucle=false,en=.06,off=0}){this.calla();const s=this.x.createBufferSource();s.buffer=this.b[n];s.loop=bucle;s.connect(this.musica);this.ini=this.x.currentTime+en+off;s.start(this.x.currentTime+en);this.src=s;this.T=60/bpm;this.musica.gain.cancelScheduledValues(0);this.musica.gain.value=1;s.onended=()=>{if(this.src===s)this.acabo=true};this.acabo=false}
  calla(){this.fuente?.para?.();this.fuente=this.compas=null;if(this.src){this.src.onended=null;try{this.src.stop()}catch{}this.src.disconnect();this.src=null}}
  get salida(){return this.x.outputLatency||this.x.baseLatency||0}
  // segundos de musica que se estan oyendo en este momento
  crudo(){return this.fuente?this.fuente.ahora():this.x.currentTime-this.ini-this.salida}
  // con canciones del jugador, el compás convierte segundos reales en tiempos parejos
  ahora(){const r=this.crudo();return this.compas?this.compas(r):r}
  // momento musical de una tecla: descuenta lo que tardó en llegar el evento y lo calibrado
  toque(e){const r=e?.timeStamp?Math.min(.1,Math.max(0,(performance.now()-e.timeStamp)/1000)):0;return this.ahora()-(this.x.state==='running'?r:0)-this.ajuste/1000}
  golpe(t){ // zapatazo y brillo segun el acierto; suena al instante
    const x=this.x,n=x.currentTime,g=x.createGain();g.connect(this.fx);if(t==='mal'){const o=x.createOscillator();o.type='triangle';o.frequency.setValueAtTime(130,n);o.frequency.exponentialRampToValueAtTime(70,n+.09);g.gain.setValueAtTime(.35,n);g.gain.exponentialRampToValueAtTime(.001,n+.11);o.connect(g);o.start(n);o.stop(n+.12);return}
    if(!this.r){this.r=x.createBuffer(1,x.sampleRate*.08,x.sampleRate);const d=this.r.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/d.length*7)}
    const s=x.createBufferSource(),f=x.createBiquadFilter();s.buffer=this.r;f.type='bandpass';f.frequency.value=t==='patada'?3200:t==='eso'?1500:900;f.Q.value=.8;g.gain.value=t==='bien'?.5:.9;s.connect(f);f.connect(g);s.start(n)
    if(t==='patada'){const o=x.createOscillator(),q=x.createGain();o.frequency.value=1174;q.gain.setValueAtTime(.16,n);q.gain.exponentialRampToValueAtTime(.001,n+.16);o.connect(q);q.connect(this.fx);o.start(n);o.stop(n+.17)}}
  pausa(){this.fuente?.pausa?.();return this.x.suspend()} sigue(){this.fuente?.sigue?.();return this.x.resume()}
}
