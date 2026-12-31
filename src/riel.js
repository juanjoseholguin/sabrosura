// Las teclas caen por tres carriles: pie izquierdo, patadita y pie derecho. Se pisan al llegar al botón de abajo.
import {L} from './textos.js'
export const COL={i:'#1868a0',d:'#f9b81c',p:'#d0125a'}
const CREMA='#f3e6c8',TINTA='#21140f',ORDEN=['i','p','d'],DENTRO={i:CREMA,d:TINTA,p:CREMA}
// sello de tinta: borde irregular, siempre igual para cada nota
const sello=(g,x,y,w,h,k)=>{const r=i=>{const v=Math.sin(k*12.9+i*78.2)*43758.5;return(v-Math.floor(v)-.5)*6};g.beginPath();g.moveTo(x+r(1),y+r(2));g.lineTo(x+w*.5,y+r(3)*.6);g.lineTo(x+w+r(4),y+r(5));g.lineTo(x+w+r(6)*.6,y+h*.5);g.lineTo(x+w+r(7),y+h+r(8));g.lineTo(x+w*.45,y+h+r(9)*.6);g.lineTo(x+r(10),y+h+r(11));g.lineTo(x+r(12)*.6,y+h*.5);g.fill()}
export function huella(g,x,y,s,izq,c){g.save();g.translate(x,y);g.scale(izq?s:-s,s);g.rotate(.10);g.fillStyle=c;g.beginPath();g.moveTo(-.10,-.46);g.bezierCurveTo(-.26,-.40,-.25,-.08,-.17,.08);g.bezierCurveTo(-.10,.17,.14,.15,.17,.02);g.bezierCurveTo(.24,-.20,.18,-.52,-.10,-.46);g.fill();g.beginPath();g.moveTo(-.135,.17);g.lineTo(.135,.15);g.bezierCurveTo(.16,.30,.15,.50,.0,.50);g.bezierCurveTo(-.16,.50,-.16,.30,-.135,.17);g.fill();g.restore()}
// zapato de perfil que patea hacia adelante; izq: con cuál pie va
export function patada(g,x,y,s,izq,c){g.save();g.translate(x,y);g.scale(izq?-s:s,s);g.rotate(-.42);g.fillStyle=g.strokeStyle=c;g.beginPath();g.moveTo(-.34,-.30);g.lineTo(-.10,-.30);g.bezierCurveTo(-.06,-.12,.08,-.06,.24,-.02);g.bezierCurveTo(.40,.01,.44,.10,.42,.17);g.lineTo(-.10,.17);g.lineTo(-.14,.12);g.lineTo(-.20,.12);g.lineTo(-.22,.30);g.lineTo(-.34,.30);g.closePath();g.fill();g.lineWidth=.055;g.lineCap='round';for(const[r,a,b]of[[.56,.10,.62],[.70,.20,.55]]){g.beginPath();g.arc(-.05,0,r,a,b);g.stroke()}g.restore()}
export class Riel{
  constructor(c){this.c=c;this.g=c.getContext('2d');this.ch=[];this.on={};this.mide()}
  mide(){const d=Math.min(devicePixelRatio||1,2),r=this.c.getBoundingClientRect();this.w=r.width;this.h=r.height;this.c.width=r.width*d;this.c.height=r.height*d;this.d=d
    this.B=Math.round(Math.max(74,Math.min(132,this.h*.24)));this.Y=this.h-this.B/2-(this.h>420?22:12);this.P=Math.max(52,Math.min(118,(this.Y+this.B*.2)/5.2))}
  chispa(r,p){this.ch.push({r,p,t:performance.now()})}
  pulsa(p,v){this.on[p]=v}
  dibuja(t,notas,desde,T,quieto,teclas){const g=this.g,{w,h,B,Y,P}=this,W=w/3,b=t/T,N=performance.now(),m=Math.max(5,W*.05);g.setTransform(this.d,0,0,this.d,0,0);g.fillStyle=CREMA;g.fillRect(0,0,w,h)
    ORDEN.forEach((p,i)=>{const x=i*W;g.globalAlpha=this.on[p]?.38:.10;g.fillStyle=COL[p];g.fillRect(x,0,W,h);g.globalAlpha=1;if(i){g.fillStyle='rgba(33,20,15,.28)';g.fillRect(x-1,0,2,h)}})
    // cada tiempo cruza los tres carriles; el 1 va marcado
    for(let k=Math.max(0,Math.floor(b)-1);k<b+Y/P+1;k++){const y=Y-(k-b)*P,c=((k%8)+8)%8+1;if(y>h)continue;g.fillStyle=c===1?'rgba(208,18,90,.75)':'rgba(33,20,15,.13)';g.fillRect(0,y+P/2-1,w,c===1?3:1)}
    // botones de abajo
    g.lineWidth=4;ORDEN.forEach((p,i)=>{const x=i*W+m,on=this.on[p],q=on?.95:1,s=W-m*2,a=x+s*(1-q)/2;g.fillStyle=on?COL[p]:CREMA;g.fillRect(a,Y-B/2*q,s*q,B*q);g.strokeStyle=TINTA;g.strokeRect(a,Y-B/2*q,s*q,B*q);const c=on?DENTRO[p]:'rgba(33,20,15,.34)',z=Math.min(s*.62,B*.60);p==='p'?patada(g,x+s/2,Y-B*.09,z,false,c):huella(g,x+s/2,Y-B*.09,z,p==='i',c)
      g.fillStyle=on?DENTRO[p]:TINTA;g.textAlign='center';g.font=`800 ${Math.min(20,W*.16)}px Truculenta,sans-serif`;g.fillText((teclas?{i:'F',p:L('espacio'),d:'J'}:{i:L('izq'),p:L('pat'),d:L('der')})[p],x+s/2,Y+B/2-7)})
    // teclas
    const H=Math.min(P*.90,B*.86);for(let k=desde;k<notas.length;k++){const n=notas[k],y=Y-(n.b-b)*P;if(y<-P)break;if(y>h+P||(n.r&&n.r!=='fue'))continue;const x=ORDEN.indexOf(n.p)*W+m+3,s=W-m*2-6,c=DENTRO[n.p],z=Math.min(s*.56,H*.80);g.globalAlpha=n.r==='fue'?.22:1;g.fillStyle=COL[n.p];sello(g,x,y-H/2,s,H,k)
      n.p==='p'?patada(g,x+s*.62,y,z*1.12,n.f==='i',c):huella(g,x+s*.64,y,z,n.p==='i',c);g.fillStyle=c;g.textAlign='center';g.font=`900 ${Math.round(Math.min(H*.66,s*.42))}px Truculenta,sans-serif`;g.fillText(n.c,x+s*.23,y+H*.22);g.globalAlpha=1}
    this.ch=this.ch.filter(c=>N-c.t<300);for(const c of this.ch){const u=(N-c.t)/300,i=ORDEN.indexOf(c.p),k=quieto?1:1+u*.28,s=(W-m*2)*k,a=B*k;g.globalAlpha=(1-u)*(c.r==='eso'?.9:.6);if(c.r==='eso'){g.fillStyle=COL[c.p];g.fillRect(i*W+W/2-s/2,Y-a/2,s,a)}g.strokeStyle=c.r==='fue'?'#9a8468':c.r==='eso'?'#ee5a24':TINTA;g.lineWidth=c.r==='eso'?9:5;g.strokeRect(i*W+W/2-s/2,Y-a/2,s,a);g.globalAlpha=1}
  }
}
