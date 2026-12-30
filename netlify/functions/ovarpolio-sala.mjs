// Salas online do Ovarpólio. Guarda o estado de cada sala no Netlify Blobs.
import { getStore } from '@netlify/blobs';
const LETRAS='ABCDEFGHJKLMNPQRSTUVWXYZ',MAX=120000;
const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
const valido=e=>e&&typeof e==='object'&&Number.isInteger(e.v)&&Array.isArray(e.js)&&e.js.length>0&&e.js.length<=10&&e.js.every(j=>typeof j.nome==='string'&&j.nome.length<=24&&Number.isInteger(j.peca)&&j.peca>=0&&j.peca<10&&/^#[0-9a-f]{6}$/.test(j.cor));
export async function trata(req,loja){
 const u=new URL(req.url);
 if(req.method==='GET'){
  if(u.searchParams.get('ping'))return json({ok:true});
  const c=u.searchParams.get('c')||'';if(!/^[A-Z]{5}$/.test(c))return json({erro:'codigo'},400);
  const e=await loja.get(c,{type:'json'});if(!e)return json({erro:'nao existe'},404);
  if(e.v<=Number(u.searchParams.get('v')??-1))return new Response(null,{status:204});
  return json({estado:e})}
 if(req.method!=='POST')return json({erro:'metodo'},405);
 const t=await req.text();if(t.length>MAX)return json({erro:'grande'},413);
 let d;try{d=JSON.parse(t)}catch{return json({erro:'json'},400)}
 if(!valido(d.estado))return json({erro:'estado'},400);
 if(!d.c){for(let k=0;k<6;k++){const c=Array.from(crypto.getRandomValues(new Uint8Array(5)),x=>LETRAS[x%LETRAS.length]).join('');const r=await loja.setJSON(c,d.estado,{onlyIfNew:true,metadata:{t:Date.now()}});if(r.modified)return json({ok:true,c})}return json({erro:'cheio'},503)}
 if(!/^[A-Z]{5}$/.test(d.c))return json({erro:'codigo'},400);
 const a=await loja.getWithMetadata(d.c,{type:'json'});if(!a)return json({erro:'nao existe'},404);
 if(a.data.v!==d.base||d.estado.v<=d.base)return json({ok:false,erro:'conflito'},409);
 const r=await loja.setJSON(d.c,d.estado,{onlyIfMatch:a.etag,metadata:{t:Date.now()}});
 return r.modified?json({ok:true}):json({ok:false,erro:'conflito'},409)}
export default req=>trata(req,getStore({name:'ovarpolio-salas',consistency:'strong'}));
export const config={path:'/api/sala',rateLimit:{windowLimit:600,windowSize:60,aggregateBy:['ip','domain']}};
