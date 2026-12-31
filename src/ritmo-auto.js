// Encuentra los tiempos de una canción cualquiera. Todo pasa en el equipo del jugador: el archivo no sale de ahí.
const N=1024,H=256,SR=22050
function fft(re,im){for(let i=1,j=0;i<N;i++){let b=N>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
  for(let l=2;l<=N;l<<=1){const a=-2*Math.PI/l,wr=Math.cos(a),wi=Math.sin(a),h=l>>1;for(let i=0;i<N;i+=l){let cr=1,ci=0;for(let k=i;k<i+h;k++){const q=k+h,xr=re[q]*cr-im[q]*ci,xi=re[q]*ci+im[q]*cr;re[q]=re[k]-xr;im[q]=im[k]-xi;re[k]+=xr;im[k]+=xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}}
const cede=()=>new Promise(r=>setTimeout(r))
export async function tiempos(buf,avance=()=>{}){
  const O=window.OfflineAudioContext||window.webkitOfflineAudioContext,o=new O(1,Math.ceil(buf.duration*SR),SR),s=o.createBufferSource();s.buffer=buf;s.connect(o.destination);s.start()
  const x=(await o.startRendering()).getChannelData(0),F=Math.max(1,Math.floor((x.length-N)/H)),fps=SR/H,win=Float32Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N))
  // 24 bandas: cuánto crece cada una de un cuadro al siguiente
  const B=24,lim=Array.from({length:B+1},(_,i)=>Math.round(2*(380/2)**(i/B))),env=new Float32Array(F),baj=new Float32Array(F),re=new Float32Array(N),im=new Float32Array(N);let ant=new Float32Array(B),act=new Float32Array(B),bg=0
  for(let f=0;f<F;f++){for(let i=0;i<N;i++){re[i]=x[f*H+i]*win[i];im[i]=0}fft(re,im);let e=0;for(let b=0;b<B;b++){let m=0;const z=Math.max(lim[b]+1,lim[b+1]);for(let k=lim[b];k<z;k++)m+=re[k]*re[k]+im[k]*im[k];act[b]=Math.log(1+60*Math.sqrt(m/(z-lim[b])));const d=Math.max(0,act[b]-ant[b]);e+=d;}{let m=0;for(let k=2;k<10;k++)m+=re[k]*re[k]+im[k]*im[k];const g=Math.log(1+20*Math.sqrt(m/8));baj[f]=f?Math.max(0,g-bg):0;bg=g}env[f]=f?e:0;[ant,act]=[act,ant];if(f%1500===0){avance(f/F*.8);await cede()}}
  // se quita el nivel local para que un coro fuerte no mande sobre todo lo demás
  const R=Math.round(fps*.7),lim2=new Float32Array(F);let sum=0;for(let i=0;i<Math.min(F,R);i++)sum+=env[i];for(let i=0;i<F;i++){if(i+R<F)sum+=env[i+R];if(i-R-1>=0)sum-=env[i-R-1];lim2[i]=Math.max(0,env[i]-sum/(Math.min(F,i+R+1)-Math.max(0,i-R)))}
  let v=0;for(const a of lim2)v+=a*a;v=Math.sqrt(v/F)||1;for(let i=0;i<F;i++)lim2[i]/=v
  // pulso: la salsa se cuenta entre 120 y 240 golpes por minuto
  const ac=l=>{let a=0;for(let i=l;i<F;i++)a+=lim2[i]*lim2[i-l];return a/(F-l)},A=[];for(let l=0;l<=Math.ceil(fps*.5*4)+2;l++)A[l]=l>8?ac(l):0;const en=q=>{const i=Math.floor(q);return A[i]+(A[i+1]-A[i])*(q-i)}
  let mejor=-1,P=0;for(let bpm=120;bpm<240;bpm+=.5){const p=fps*60/bpm,z=(en(p)+en(2*p)+.5*en(3*p)+en(4*p))*Math.exp(-.5*(Math.log2(bpm/182)/.45)**2);if(z>mejor){mejor=z;P=p}}
  avance(.9);await cede();P/=2 // se sigue el medio tiempo: en la salsa el contratiempo suena tan fuerte como el tiempo y confunde
  // programación dinámica (Ellis, 2007): sigue la canción aunque la orquesta acelere o se demore
  const C=new Float32Array(F),D=new Int32Array(F).fill(-1),a0=Math.round(P*.8),a1=Math.round(P*1.25),peso=[];for(let l=a0;l<=a1;l++)peso[l]=-160*Math.log(l/P)**2
  for(let i=0;i<F;i++){let b=0,j=-1;for(let l=a0;l<=a1&&l<=i;l++){const c=C[i-l]+peso[l];if(c>b){b=c;j=i-l}}C[i]=lim2[i]+b;D[i]=j}
  let i=F-1;for(let k=Math.max(0,F-Math.round(P*2));k<F;k++)if(C[k]>C[i])i=k;const q=[];while(i>=0){q.push(i);i=D[i]}q.reverse()
  // afinar entre cuadros y suavizar
  let t=q.map(i=>{const a=lim2[i-1]||0,b=lim2[i],c=lim2[i+1]||0,d=a-2*b+c;return(i+(d<0?Math.max(-.5,Math.min(.5,.5*(a-c)/d)):0))/fps+N/2/SR-.006})
  const S=8;t=t.map((_,i)=>{let n=0,sx=0,sy=0,xx=0,xy=0;for(let k=Math.max(0,i-S);k<=Math.min(t.length-1,i+S);k++){const X=k-i;n++;sx+=X;sy+=t[k];xx+=X*X;xy+=X*t[k]}const d=n*xx-sx*sx;return d?(sy*xx-sx*xy)/d:t[i]})
  // el bajo de la salsa (tumbao) cae en el 2 y medio y en el 4: con eso se propone dónde va el 1. El jugador lo confirma.
  const fz=new Float32Array(16);q.forEach((f,k)=>{let m=0;for(let d=-2;d<=4;d++)m+=baj[f+d]||0;fz[k%16]+=m});const M=[-.6,-.3,-.3,1,-.3,-.3,1,-.2],nota=u=>{let a=0;for(let k=0;k<16;k++)a+=fz[(u+k)%16]*M[k%8];return a+.15*fz[u%16]};let u=0;for(let k=1;k<16;k++)if(nota(k)>nota(u))u=k
  t=t.filter((_,i)=>i%2===u%2);const dif=t.slice(1).map((b,i)=>b-t[i]).sort((a,b)=>a-b),T=dif[dif.length>>1]||120/P/fps;avance(1);return{t,T,uno:(u>>1)%8}}
// dieciséis toques seguidos: pulso y lugar del 1
export function deToques(q){const n=q.length,mx=(n-1)/2,my=q.reduce((a,b)=>a+b,0)/n;let a=0,b=0;q.forEach((y,i)=>{a+=(i-mx)*(y-my);b+=(i-mx)**2});const T=a/b,t0=my-T*mx;return{T,t0,ruido:Math.sqrt(q.reduce((s,y,i)=>s+(y-t0-T*i)**2,0)/n)}}
