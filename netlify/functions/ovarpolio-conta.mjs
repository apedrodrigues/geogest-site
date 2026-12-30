// Contagem anónima de partidas do Ovarpólio: guarda só totais por dia, sem dados pessoais.
import { getStore } from '@netlify/blobs';
const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
export default async req=>{
 const loja=getStore('ovarpolio-partidas');
 if(req.method==='POST'){
  let d;try{d=await req.json()}catch{return json({erro:'json'},400)}
  if(!['abre','inicio','fim'].includes(d?.e))return json({erro:'evento'},400);
  const n=Number.isInteger(d.n)&&d.n>0&&d.n<=10?d.n:0,m=Number.isInteger(d.m)&&d.m>=0&&d.m<=600?d.m:0;
  await loja.set(`${new Date().toISOString().slice(0,10)}/${d.e}/${n}/${m}/${crypto.randomUUID()}`,'1');
  return json({ok:true})}
 const t={};let jog=0,min=0,fins=0;
 for await(const p of loja.list({paginate:true}))for(const b of p.blobs){const[dia,e,n,m]=b.key.split('/');(t[dia]=t[dia]||{abre:0,inicio:0,fim:0})[e]++;if(e==='inicio')jog+=+n;if(e==='fim'){fins++;min+=+m}}
 const ini=Object.values(t).reduce((s,x)=>s+x.inicio,0);
 return json({dias:t,partidas_iniciadas:ini,partidas_concluidas:fins,jogadores_por_partida:ini?+(jog/ini).toFixed(1):null,minutos_medios:fins?Math.round(min/fins):null})};
export const config={path:'/api/ovarpolio-conta',rateLimit:{windowLimit:60,windowSize:60,aggregateBy:['ip','domain']}};
