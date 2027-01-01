// descargas con avance real en bytes y reintento si la red falla
const T={},Q={};let oye=()=>{}
export const alAvanzar=f=>{oye=f;f(junta())}
const junta=()=>{let a=0,b=0;for(const k in T){a+=T[k][0];b+=T[k][1]}return b?a/b:0}
// pide un archivo una sola vez; «peso» es lo que se espera que mida, para que la barra no salte
export const trae=(u,peso=0)=>Q[u]??=(async()=>{if(peso)T[u]=[0,peso]
  for(let n=0;;n++)try{const r=await fetch(u);if(!r.ok)throw Error(u+' '+r.status);if(!peso||!r.body)return await r.arrayBuffer().then(b=>{if(peso)T[u]=[peso,peso];return b})
    const l=r.body.getReader(),c=[];let m=0;for(;;){const{done,value}=await l.read();if(done)break;c.push(value);m+=value.length;T[u][0]=Math.min(m,peso);oye(junta())}
    T[u]=[peso,peso];oye(junta());return await new Blob(c).arrayBuffer()}catch(e){if(n>2){delete Q[u];throw e}if(peso)T[u][0]=0;await new Promise(q=>setTimeout(q,600*2**n))}})()
export const modelo=k=>`m/${k}.glb?v=2`
// lo mínimo para ver a la pareja; se pide apenas abre la página
export const primero=()=>[trae(modelo('ella'),1288000),trae(modelo('el'),995000)]
