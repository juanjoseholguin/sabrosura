// Encuentra los tiempos de una canción cualquiera. Todo pasa en el equipo del jugador: el archivo no sale de ahí.
const N=1024,H=256,SR=22050
function fft(re,im){for(let i=1,j=0;i<N;i++){let b=N>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
  for(let l=2;l<=N;l<<=1){const a=-2*Math.PI/l,wr=Math.cos(a),wi=Math.sin(a),h=l>>1;for(let i=0;i<N;i+=l){let cr=1,ci=0;for(let k=i;k<i+h;k++){const q=k+h,xr=re[q]*cr-im[q]*ci,xi=re[q]*ci+im[q]*cr;re[q]=re[k]-xr;im[q]=im[k]-xi;re[k]+=xr;im[k]+=xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}}
const cede=()=>new Promise(r=>setTimeout(r))
export async function tiempos(buf,avance=()=>{}){
  const O=window.OfflineAudioContext||window.webkitOfflineAudioContext,o=new O(1,Math.ceil(buf.duration*SR),SR),s=o.createBufferSource();s.buffer=buf;s.connect(o.destination);s.start()
  const x=(await o.startRendering()).getChannelData(0),F=Math.max(1,Math.floor((x.length-N)/H)),fps=SR/H,win=Float32Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/N))
  // 24 bandas: cuánto crece cada una de un cuadro al siguiente. Aparte, el bajo y el color de la armonía (bandas finas de 215 a 1500 Hz)
  const B=24,Q0=10,NQ=60,lim=Array.from({length:B+1},(_,i)=>Math.round(2*(380/2)**(i/B))),env=new Float32Array(F),baj=new Float32Array(F),col=new Float32Array(F*NQ),re=new Float32Array(N),im=new Float32Array(N);let ant=new Float32Array(B),act=new Float32Array(B),bg=0
  for(let f=0;f<F;f++){for(let i=0;i<N;i++){re[i]=x[f*H+i]*win[i];im[i]=0}fft(re,im);let e=0;for(let b=0;b<B;b++){let m=0;const z=Math.max(lim[b]+1,lim[b+1]);for(let k=lim[b];k<z;k++)m+=re[k]*re[k]+im[k]*im[k];act[b]=Math.log(1+60*Math.sqrt(m/(z-lim[b])));e+=Math.max(0,act[b]-ant[b])}{let m=0;for(let k=2;k<10;k++)m+=re[k]*re[k]+im[k]*im[k];const g=Math.log(1+20*Math.sqrt(m/8));baj[f]=f?Math.max(0,g-bg):0;bg=g}for(let k=0;k<NQ;k++){const r=re[Q0+k],i=im[Q0+k];col[f*NQ+k]=Math.log(1+4*Math.sqrt(r*r+i*i))}env[f]=f?e:0;[ant,act]=[act,ant];if(f%1500===0){avance(f/F*.8);await cede()}}
  // se quita el nivel local para que un coro fuerte no mande sobre todo lo demás
  const R=Math.round(fps*.7),lim2=new Float32Array(F);let sum=0;for(let i=0;i<Math.min(F,R);i++)sum+=env[i];for(let i=0;i<F;i++){if(i+R<F)sum+=env[i+R];if(i-R-1>=0)sum-=env[i-R-1];lim2[i]=Math.max(0,env[i]-sum/(Math.min(F,i+R+1)-Math.max(0,i-R)))}
  let v=0;for(const a of lim2)v+=a*a;v=Math.sqrt(v/F)||1;for(let i=0;i<F;i++)lim2[i]/=v
  // tempo: la salsa repite cada 8 golpes, así que su energía cae en múltiplos de esa vuelta. Gana el tempo que deja menos múltiplos vacíos.
  const W=Math.min(F,Math.round(fps*24)),paso=Math.max(1,W>>1),D0=.5,NF=1000,esp=new Float32Array(NF);let nv=0
  for(let a=0;a+W<=F;a+=paso,nv++){for(let q=8;q<NF;q++){const w=2*Math.PI*q*D0/60/fps,cw=Math.cos(w),sw=Math.sin(w);let cr=1,ci=0,A=0,Z=0;for(let i=0;i<W;i+=2){const h=(lim2[a+i]+lim2[a+i+1])*(.5-.5*Math.cos(2*Math.PI*i/W));A+=h*cr;Z+=h*ci;const t=cr*(cw*cw-sw*sw)-ci*2*sw*cw;ci=cr*2*sw*cw+ci*(cw*cw-sw*sw);cr=t}esp[q]+=Math.sqrt(A*A+Z*Z)}avance(.8+.08*a/F);await cede()}
  // se compara con lo que hay alrededor
  const bl=new Float32Array(NF);for(let q=8;q<NF;q++){let s=0,n=0;for(let k=Math.max(8,q-60);k<=Math.min(NF-1,q+60);k++){s+=esp[k];n++}bl[q]=esp[q]/(s/n)}
  const hay=c=>{const q=c/D0,i=Math.floor(q);return i+1<NF?Math.max(bl[i],bl[i+1],bl[i]+(bl[i+1]-bl[i])*(q-i)):0}
  let mejor=-9,bpm0=180;for(let b=118;b<=252;b+=.25){let s=0,n=0;for(let k=2;k<=32&&k*b/8<NF*D0-1;k++){const w=k%8===0?2:k%4===0?1.5:1;s+=w*Math.min(3.5,hay(k*b/8));n+=w}s/=n;s*=Math.exp(-.5*(Math.log2(b/180)/1.1)**2);if(s>mejor){mejor=s;bpm0=b}}
  avance(.9);await cede()
  // ¿tempo parejo? se busca una rejilla fija de medios golpes y se revisa que ningún tramo se corra
  const en=q=>{const i=Math.floor(q);return i<1||i+1>=F?0:lim2[i]+(lim2[i+1]-lim2[i])*(q-i)},P0=fps*30/bpm0
  const fase=(P,a,b)=>{let m=-1,o=0;for(let s=0;s<24;s++){const d=s/24*P;let t=0,n=0;for(let i=Math.ceil((a-d)/P)*P+d;i<b;i+=P){t+=en(i);n++}if(t/n>m){m=t/n;o=d}}return[m,o]}
  let G=[-1,P0,0];const df=30/(F/fps)/40;for(let b=bpm0-1.6;b<=bpm0+1.6;b+=Math.max(.02,Math.min(.1,df*bpm0/8))){const P=fps*30/b,[m,o]=fase(P,0,F);if(m>G[0])G=[m,P,o]}
  // la otra opción: seguir a la orquesta golpe a golpe (programación dinámica; Ellis, 2007) alrededor de ese tempo
  const viva=[];{const P=P0,C=new Float32Array(F),D=new Int32Array(F).fill(-1),a0=Math.round(P*.8),a1=Math.round(P*1.25),peso=[];for(let l=a0;l<=a1;l++)peso[l]=-160*Math.log(l/P)**2
    for(let i=0;i<F;i++){let b=0,j=-1;for(let l=a0;l<=a1&&l<=i;l++){const c=C[i-l]+peso[l];if(c>b){b=c;j=i-l}}C[i]=lim2[i]+b;D[i]=j}
    let i=F-1;for(let k=Math.max(0,F-Math.round(P*2));k<F;k++)if(C[k]>C[i])i=k;while(i>=0){viva.push(i);i=D[i]}viva.reverse()}
  // si los golpes seguidos caen casi todos sobre la rejilla, el tempo es parejo y la rejilla es más exacta
  let cae=0,sk=0,si=0,kk=0,ki=0;for(const i of viva){let d=(i-G[2])/G[1];const k=Math.round(d);d-=k;if(Math.abs(d)<.2){cae++;sk+=k;si+=i;kk+=k*k;ki+=k*i}}
  if(cae>50){const P=(cae*ki-sk*si)/(cae*kk-sk*sk);G=[G[0],P,(((si-P*sk)/cae)%P+P)%P]}cae/=viva.length||1 // recta por los golpes que coinciden: afina la rejilla
  const fija=cae>.8;let q=[];if(fija)for(let i=G[2];i<F-1;i+=G[1])q.push(i)
  else for(const i of viva){const a=lim2[i-1]||0,b=lim2[i],c=lim2[i+1]||0,d=a-2*b+c;q.push(i+(d<0?Math.max(-.5,Math.min(.5,.5*(a-c)/d)):0))}
  // cortes: con orquesta en vivo, después de una parada el 1 puede quedar en otro golpe. El bajo dice, compás por compás, dónde va la vuelta.
  const golB=f=>{f=Math.round(f);let m=0;for(let d=-2;d<=4;d++)m=Math.max(m,baj[f+d]||0);return m},cortes=[]
  if(!fija){const K=[.6,-.8,-.6,1,-.6,-.6,1,-.4],V=q.map(golB),me=V.filter(a=>a>0).sort((a,b)=>a-b),mm=2*me[me.length>>1]||1,nb=Math.floor(V.length/8)-1,E=[],PEN=9;for(let b=0;b<nb;b++)E.push(K.map((_,s)=>K.reduce((a,p,k)=>a+p*Math.min(2.5,V[b*8+s+k]/mm),0)))
    let ac=E[0]||[];const de=[];for(let b=1;b<nb;b++){let m=0;for(let s=1;s<8;s++)if(ac[s]>ac[m])m=s;const n=[],d=[];for(let s=0;s<8;s++){const c=ac[m]-PEN;d.push(ac[s]>=c?s:m);n.push(Math.max(ac[s],c)+E[b][s])}de.push(d);ac=n}
    if(nb>8){let s=ac.indexOf(Math.max(...ac));const cam=[s];for(let b=nb-2;b>=0;b--){s=de[b][s];cam.unshift(s)}
      const z=[];for(let b=1;b<nb;b++)if(cam[b]!==cam[b-1]){let c=b*8,w=1e9;for(let k=Math.max(8,b*8-24);k<=Math.min(q.length-10,b*8+24);k++){let e=0;for(let j=-4;j<4;j++)e+=en(q[k+j]);e*=1+Math.abs(k-b*8)/60;if(e<w){w=e;c=k}}let d=((cam[b-1]-cam[b])%8+8)%8;if(d>4)d-=8;z.push([c,d])}
      // en el corte se reparten los golpes para que la cuenta de 8 siga completa; ahí el juego no pide pasos
      const o=[];let i=0;for(const[c,d]of z){const a=Math.max(i,c-8),b=Math.min(q.length-1,c+8),m=Math.max(1,b-a+d);while(i<a)o.push(q[i++]);for(let k=0;k<m;k++)o.push(q[a]+(q[b]-q[a])*k/m);i=b;cortes.push([q[a]/fps,q[b]/fps])}while(i<q.length)o.push(q[i++]);q=o}}
  let t=q.map(i=>i/fps+N/2/SR+.003)
  if(!fija){const S=8;t=t.map((_,i)=>{let n=0,sx=0,sy=0,xx=0,xy=0;for(let k=Math.max(0,i-S);k<=Math.min(t.length-1,i+S);k++){const X=k-i;n++;sx+=X;sy+=t[k];xx+=X*X;xy+=X*t[k]}const d=n*xx-sx*sx;return d?(sy*xx-sx*xy)/d:t[i]})}
  // ¿cuál de los 16 medios golpes es el 1? votan tres pistas: el bajo (tumbao: 2 y medio, y 4), el cambio de acorde y el cambio de sección
  const n=q.length,fz=new Float32Array(16),cu=new Float32Array(16);q.forEach((f,k)=>{f=Math.round(f);let m=0;for(let d=-2;d<=4;d++)m=Math.max(m,baj[f+d]||0);fz[k%16]+=m;cu[k%16]++});for(let k=0;k<16;k++)fz[k]/=cu[k]||1
  const ac=new Float64Array((n+1)*NQ);for(let k=0;k<n;k++){const a=Math.round(q[k]),b=Math.min(F,Math.max(a+1,Math.round(q[k+1]??a+G[1])));for(let c=0;c<NQ;c++){let s=0;for(let f=a;f<b;f++)s+=col[f*NQ+c];ac[(k+1)*NQ+c]=ac[k*NQ+c]+s/(b-a)}}
  const nov=w=>{const r=new Float32Array(n);for(let k=w;k<n-w;k++){let s=0;for(let c=0;c<NQ;c++){const d=ac[(k+w)*NQ+c]-2*ac[k*NQ+c]+ac[(k-w)*NQ+c];s+=d*d}r[k]=Math.sqrt(s)/w}return r}
  // cuenta los picos, no el promedio: un cambio es un momento
  const picos=(w,sep,m)=>{const r=nov(w),o=new Float32Array(m);let g=0;for(const a of r)g+=a;g/=n;for(let k=w;k<n-w;k++){let p=r[k]>g;for(let d=-sep;d<=sep&&p;d++)if(r[k+d]>r[k])p=false;if(p)o[k%m]+=Math.min(3,r[k]/g)}return o}
  const z=a=>{const m=a.reduce((x,y)=>x+y,0)/a.length,s=Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length)||1;return a.map(x=>(x-m)/s)},dob=a=>Float32Array.from({length:16},(_,k)=>a[k%a.length])
  const M=[.1,-.5,-.4,1,-.3,-.4,1,-.5],tum=new Float32Array(16);{const y=z(Array.from(fz));for(let u=0;u<16;u++)for(let k=0;k<16;k++)tum[u]+=y[(u+k)%16]*M[k%8]}
  const pa=[tum,picos(8,3,16),picos(16,6,16),picos(32,12,16)].map(a=>z(Array.from(a))),w=[1,.7,.7,.7],tot=Array.from({length:16},(_,u)=>pa.reduce((s,a,i)=>s+a[u]*w[i],0));let u=0;for(let k=1;k<16;k++)if(tot[k]>tot[u])u=k
  // entre el 1 y el 5 deciden los cambios de sección, que casi siempre llegan con el 1
  const se=picos(32,12,16),s2=picos(16,6,16),cerca=(a,k)=>a[(k+15)%16]+a[k%16]+a[(k+1)%16],v1=2*cerca(se,u)+cerca(s2,u),v5=2*cerca(se,u+8)+cerca(s2,u+8);if(v5>1.15*v1)u=(u+8)%16
  t=t.filter((_,i)=>i%2===u%2);const dif=t.slice(1).map((b,i)=>b-t[i]).sort((a,b)=>a-b),T=dif[dif.length>>1]||60/bpm0;avance(1);return{t,T,uno:(u>>1)%8,cortes}}
// dieciséis toques seguidos: pulso y lugar del 1
export function deToques(q){const n=q.length,mx=(n-1)/2,my=q.reduce((a,b)=>a+b,0)/n;let a=0,b=0;q.forEach((y,i)=>{a+=(i-mx)*(y-my);b+=(i-mx)**2});const T=a/b,t0=my-T*mx;return{T,t0,ruido:Math.sqrt(q.reduce((s,y,i)=>s+(y-t0-T*i)**2,0)/n)}}
