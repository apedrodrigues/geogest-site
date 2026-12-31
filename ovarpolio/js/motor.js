// Motor do jogo: estado em JSON simples, sem DOM. act(S,a) altera S e junta acontecimentos a S.ev.
if(typeof require!=='undefined'&&typeof CASAS==='undefined')Object.assign(globalThis,require('./dados.js'));
const Motor=(()=>{
const eur=n=>Math.round(n).toLocaleString('pt-PT').replace(/\s/g,' ')+'\u00a0€';
const rnd=n=>Math.floor(Math.random()*n);
const baralha=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const ev=(S,t,o)=>{S.n++;S.ev.push({n:S.n,t,...o});if(S.ev.length>60)S.ev.shift()};
const msg=(S,x,o)=>{ev(S,'msg',{x,...o});S.log.unshift(x);if(S.log.length>40)S.log.pop()};
function novo(js,op){const S={v:1,n:0,ev:[],log:[],js:js.map(j=>({nome:j.nome,peca:j.peca,cor:j.cor,bot:!!j.bot,dev:j.dev||'',din:op.din,pos:0,preso:0,cartas:[],fora:false})),
 dono:Array(40).fill(-1),casas:Array(40).fill(0),hip:Array(40).fill(0),vez:0,fase:'lancar',dup:0,pote:0,mes:0,volta:1,op,mare:baralha(MARE.length),trad:baralha(TRAD.length),dados:[1,1],propos:0,quest:baralha(PERG.length),par:{ria:0,natureza:0,praia:0,nobre:0},obras:OBRAS.map(()=>0),t0:Date.now(),deu:0};S.js.forEach(j=>{j.mer=0;j.cert=0});
 if(op.min){const q=baralha(40).filter(i=>CASAS[i].g),k=js.length>6?1:2;S.js.forEach((j,p)=>{for(let n=0;n<k;n++)S.dono[q.pop()]=p})}return S}
const alvoObra=(S,k)=>Math.max(200,Math.round(OBRAS[k].base*S.js.length/4/50)*50),feita=(S,k)=>!!S.op.ter&&S.obras[k]>=alvoObra(S,k);
const cond=(S,g)=>S.op.ter&&COND[g]||null;
const custoCasa=(S,i)=>{const g=CASAS[i].g;return (GRUPOS[g].casa||0)*(cond(S,g)&&S.par[g]===2?1.5:1)};
const podeParecer=(S,p,g)=>!!cond(S,g)&&todo(S,g,p)&&(S.par[g]===0||(S.par[g]<0&&S.volta>-S.par[g]))&&S.js[p].din>=40;
const ator=S=>S.fase==='fim'?-1:S.fase==='leilao'?S.lei.vez:S.fase==='troca'?S.tr.para:S.vez;
const todo=(S,g,p)=>GR[g].every(i=>S.dono[i]===p);
function renda(S,i,soma){const c=CASAS[i],p=S.dono[i];if(p<0||S.hip[i])return{v:0};if(S.js[p].sem)return{v:0,sem:1};let v;
 const k=GR[c.g].filter(j=>S.dono[j]===p).length;
 if(c.g==='comboio')v=25*2**(k-1);else if(c.g==='servico')v=soma*(k===2?10:4);
 else v=S.casas[i]?c.r[S.casas[i]]:c.r[0]*(todo(S,c.g,p)?(cond(S,c.g)?COND[c.g].val:2):1);
 const m=MESES[S.mes];let x=1;if(S.op.cal&&m.tag===c.tag)x=m.x;OBRAS.forEach((o,q)=>{if(o.gs.includes(c.g)&&feita(S,q))x*=o.x});return{v:Math.round(v*x),x}}
const valor=(S,p)=>S.js[p].din+Math.round((S.js[p].mer||0)*1.5)+CASAS.reduce((s,c,i)=>S.dono[i]!==p?s:s+(S.hip[i]?c.p/2:c.p)+(S.casas[i]*(GRUPOS[c.g].casa||0)),0);
const liquidavel=(S,p)=>S.js[p].din+CASAS.reduce((s,c,i)=>S.dono[i]!==p?s:s+(S.hip[i]?0:c.p/2)+S.casas[i]*(GRUPOS[c.g].casa||0)/2,0);
const din=(S,p,d)=>{if(!d)return;S.js[p].din+=d;ev(S,'din',{p,d})};
const vivos=S=>S.js.map((j,i)=>i).filter(i=>!S.js[i].fora);
function depois(S){S.pend=null;if(S.js[S.vez].fora)return proximo(S);S.fase=S.dup&&!S.js[S.vez].preso?'lancar':'fimvez'}
function deve(S,v,a,porque){const p=S.vez;if(v<=0)return depois(S);S.pend={v,a,porque};
 if(S.js[p].din>=v)paga(S);else S.fase='divida'}
function paga(S){const{v,a,porque}=S.pend,p=S.vez;din(S,p,-v);
 if(a==='todos'){const o=vivos(S).filter(i=>i!==p);o.forEach(i=>din(S,i,v/o.length))}
 else if(a>=0)din(S,a,v);else S.pote+=v;
 msg(S,`${S.js[p].nome} paga ${eur(v)}${a>=0&&a!=='todos'?' a '+S.js[a].nome:''}. ${porque}`,{p});depois(S)}
function prende(S){const j=S.js[S.vez];j.preso=1;S.dup=0;ev(S,'salta',{p:S.vez,a:10});j.pos=10;msg(S,`${j.nome} ficou encalhado na ria.`,{p:S.vez});S.pend=null;S.fase='fimvez'}
function anda(S,q){const p=S.vez,j=S.js[p],de=j.pos;let a=(de+q+40)%40;ev(S,'anda',{p,de,q});j.pos=a;
 if(q>0&&de+q>=40){din(S,p,200);msg(S,`${j.nome} passou na Partida e recebe 200 €.`,{p,b:1})}}
function pousa(S,soma,dobro){const p=S.vez,j=S.js[p],i=j.pos,c=CASAS[i];
 if(c.tipo==='lote'){const d=S.dono[i];
  if(d<0){S.fase='comprar';return}
  if(d===p)return depois(S);
  if(S.hip[i]){msg(S,`${c.n} está hipotecada. Não há renda.`);return depois(S)}
  let r=renda(S,i,soma);if(r.sem){msg(S,`Há obras na rua de ${S.js[d].nome}. Desta vez não há renda.`);return depois(S)}if(dobro)r.v*=2;
  return deve(S,r.v,d,`Renda de ${c.n}${r.x!==1?` (×${String(Math.round(r.x*100)/100).replace('.',',')})`:''}.`)}
 if(c.tipo==='taxa')return deve(S,c.v,-1,c.n+'.');
 if(c.tipo==='nevoeiro')return prende(S);
 if(c.tipo==='parque'){if(S.pote){const v=S.pote;S.pote=0;din(S,p,v);msg(S,`${j.nome} leva o pote do arraial: ${eur(v)}.`,{p})}return depois(S)}
 if(c.tipo==='mare'||c.tipo==='trad'){const k=c.tipo,d=S[k];if(!d.length)S[k]=baralha((k==='mare'?MARE:TRAD).length);
  const q=S[k].shift();S.pend={k,q};S.fase='carta';ev(S,'carta',{p,k,q});return}
 if(c.tipo==='quest'){if(!S.quest.length)S.quest=baralha(PERG.length);const q=S.quest.shift();S.pend={q,ord:baralha(3),r:-1};S.fase='pergunta';ev(S,'pergunta',{p,q});return}
 depois(S)}
function carta(S){const{k,q}=S.pend,e=(k==='mare'?MARE:TRAD)[q][2],p=S.vez,j=S.js[p],nm=(k==='mare'?MARE:TRAD)[q][0];
 if(e.t!=='livre')S[k].push(q);S.log.unshift(`${j.nome}: ${nm}.`);S.pend=null;
 if(e.t==='din'){if(e.n>0){din(S,p,e.n);depois(S)}else deve(S,-e.n,-1,nm+'.')}
 else if(e.t==='cada'){const o=vivos(S).filter(i=>i!==p);if(e.n<0)deve(S,-e.n*o.length,'todos',nm+'.');else{o.forEach(i=>{const v=Math.min(e.n,S.js[i].din);din(S,i,-v);din(S,p,v)});depois(S)}}
 else if(e.t==='ir'){anda(S,(e.a-j.pos+40)%40||40);pousa(S,S.dados[0]+S.dados[1])}
 else if(e.t==='rel'){anda(S,e.n);pousa(S,S.dados[0]+S.dados[1])}
 else if(e.t==='perto'){let d=1;while(CASAS[(j.pos+d)%40].g!==e.g)d++;anda(S,d);pousa(S,S.dados[0]+S.dados[1])}
 else if(e.t==='preso')prende(S);
 else if(e.t==='semrenda'){j.sem=1;depois(S)}
 else if(e.t==='livre'){j.cartas.push([k,q]);depois(S)}
 else if(e.t==='obras'){let v=0;S.casas.forEach((h,i)=>{if(S.dono[i]===p&&h)v+=h===5?e.h:h*e.c});if(!v)msg(S,`${j.nome} não tem casas. Não paga nada.`);deve(S,v,-1,nm+'.')}}
function proximo(S){const v=vivos(S);if(v.length<2)return acaba(S);let i=S.vez,deu=false;
 do{i++;if(i>=S.js.length){i=0;deu=true}}while(S.js[i].fora);
 if(deu){if((S.op.voltas&&S.volta>=S.op.voltas)||(S.op.min&&Date.now()-S.t0>=S.op.min*6e4))return acaba(S);S.volta++;S.mes=(S.mes+1)%12;ev(S,'mes',{m:S.mes});S.log.unshift(`${MESES[S.mes].m}: ${MESES[S.mes].e}.`);if(S.op.ter&&S.mes===10)temporal(S)}
 S.vez=i;S.js[i].sem=0;S.dup=0;S.fase='lancar';S.propos=0;S.deu=0;ev(S,'vez',{p:i})}
function temporal(S){if(feita(S,1)){ev(S,'temporal',{l:[],ok:1});msg(S,'O temporal chegou, mas a duna protegida aguentou.');return}
 const l=COSTA_LOTES.filter(i=>S.casas[i]>0&&Math.random()<.65);l.forEach(i=>S.casas[i]--);ev(S,'temporal',{l,ok:0});msg(S,l.length?`O temporal destruiu uma casa em: ${l.map(i=>CASAS[i].curto).join(', ')}.`:'O temporal passou sem estragos nas casas.')}
const fregs=(S,p)=>new Set(S.dono.map((d,i)=>d===p?FR[i]:-1).filter(x=>x>=0)).size;
function premio(S){S.js.forEach((j,p)=>{if(!j.fora&&!j.conc&&fregs(S,p)>=5){j.conc=1;din(S,p,200);msg(S,`${j.nome} já tem terras em cinco freguesias e recebe 200 €.`,{p})}})}
function acaba(S){S.fase='fim';S.pend=null;S.rank=S.js.map((j,i)=>({i,v:j.fora?0:valor(S,i)})).sort((a,b)=>b.v-a.v);ev(S,'fim',{})}
function fimLeilao(S){const l=S.lei;S.lei=null;if(l.lider>=0){din(S,l.lider,-l.v);S.dono[l.i]=l.lider;ev(S,'compra',{p:l.lider,i:l.i});msg(S,`${S.js[l.lider].nome} arremata ${CASAS[l.i].n} por ${eur(l.v)}.`,{p:l.lider})}else msg(S,`Ninguém quis ${CASAS[l.i].n}.`);depois(S)}
function segueLeilao(S){const l=S.lei;l.em=l.em.filter(i=>S.js[i].din>l.v||i===l.lider);
 if(!l.em.length||(l.em.length===1&&l.lider===l.em[0]))return fimLeilao(S);
 let i=l.vez;do{i=(i+1)%S.js.length}while(!l.em.includes(i));if(i===l.lider&&l.em.length===1)return fimLeilao(S);l.vez=i}
const podeCasa=(S,p,i)=>{const c=CASAS[i],g=c.g&&GRUPOS[c.g];return!!(g&&g.casa&&S.dono[i]===p&&todo(S,c.g,p)&&S.casas[i]<(cond(S,c.g)?COND[c.g].max:5)&&(!cond(S,c.g)||S.par[c.g]>0)&&GR[c.g].every(j=>!S.hip[j]&&S.casas[j]>=S.casas[i])&&S.js[p].din>=custoCasa(S,i))};
const podeVender=(S,p,i)=>S.dono[i]===p&&S.casas[i]>0&&GR[CASAS[i].g].every(j=>S.casas[j]<=S.casas[i]);
const podeHip=(S,p,i)=>S.dono[i]===p&&!S.hip[i]&&GR[CASAS[i].g].every(j=>!S.casas[j]);
const custoLev=i=>Math.ceil(CASAS[i].p*55/100);
const podeLev=(S,p,i)=>S.dono[i]===p&&!!S.hip[i]&&S.js[p].din>=custoLev(i);
const trocavel=(S,i)=>S.dono[i]>=0&&GR[CASAS[i].g].every(j=>!S.casas[j]);
const trocaOk=(S,t)=>{const p=S.js[t.de],q=S.js[t.para];return q&&!q.fora&&t.de!==t.para&&[t.dd,t.dq].every(n=>Number.isInteger(n)&&n>=0)&&p.din>=t.dd&&q.din>=t.dq&&t.da.every(i=>S.dono[i]===t.de&&trocavel(S,i))&&t.quer.every(i=>S.dono[i]===t.para&&trocavel(S,i))&&(t.da.length+t.quer.length>0)};
function act(S,a){const p=S.vez,j=S.js[p],f=S.fase,gere=f==='lancar'||f==='fimvez',i=a.i;let ok=true;
 switch(a.a){
 case'lancar':{if(f!=='lancar')return false;const x=a.d||[1+rnd(6),1+rnd(6)];S.dados=x;const dup=x[0]===x[1],s=x[0]+x[1];ev(S,'dados',{p,x});
  if(j.preso){if(dup){j.preso=0;S.dup=0;msg(S,`Duplo! ${j.nome} desencalhou.`,{p});anda(S,s);pousa(S,s)}
   else if(j.preso>=3){j.preso=0;S.dup=0;if(j.din>=50){din(S,p,-50);S.pote+=50;msg(S,`${j.nome} pagou 50 € de reboque.`,{p});anda(S,s);pousa(S,s)}else deve(S,50,-1,'Reboque.')}
   else{j.preso++;msg(S,`${j.nome} continua à espera da maré.`,{p});S.dup=0;S.fase='fimvez'}break}
  S.dup=dup?S.dup+1:0;if(S.dup===3){msg(S,`Três duplos seguidos: ${j.nome} ia depressa demais.`,{p});prende(S);break}
  anda(S,s);pousa(S,s);break}
 case'reboque':if(f!=='lancar'||!j.preso||j.din<50)return false;din(S,p,-50);S.pote+=50;j.preso=0;msg(S,`${j.nome} pagou 50 € de reboque.`,{p});break;
 case'usar':if(f!=='lancar'||!j.preso||!j.cartas.length)return false;{const[k,q]=j.cartas.shift();S[k].push(q);j.preso=0;msg(S,`${j.nome} usou a carta Maré cheia.`,{p})}break;
 case'comprar':{const n=j.pos,c=CASAS[n];if(f!=='comprar'||j.din<c.p)return false;din(S,p,-c.p);S.dono[n]=p;ev(S,'compra',{p,i:n});msg(S,`${j.nome} comprou ${c.n} por ${eur(c.p)}.${todo(S,c.g,p)?' Grupo completo!':''}`,{p});depois(S);break}
 case'leilao':{if(f!=='comprar')return false;const em=vivos(S).filter(q=>S.js[q].din>=10);S.lei={i:j.pos,v:0,lider:-1,em,vez:p};S.fase='leilao';msg(S,`${CASAS[j.pos].n} vai a leilão.`);segueLeilao(S);break}
 case'licitar':{const l=S.lei;if(f!=='leilao'||!(a.v>l.v)||S.js[l.vez].din<a.v)return false;l.v=a.v;l.lider=l.vez;msg(S,`${S.js[l.vez].nome} oferece ${eur(a.v)}.`,{p:l.vez,b:1});segueLeilao(S);break}
 case'passar':{const l=S.lei;if(f!=='leilao')return false;const q=l.vez;l.em=l.em.filter(x=>x!==q);segueLeilao(S);break}
 case'ok':if(f==='pergunta'&&S.pend.r>=0){depois(S);break}if(f!=='carta')return false;carta(S);break;
 case'casa':if(!gere||!podeCasa(S,p,i))return false;din(S,p,-custoCasa(S,i));S.casas[i]++;ev(S,'obra',{p,i});msg(S,`${j.nome} construiu ${S.casas[i]===5?'um hotel':'uma casa'} em ${CASAS[i].n}.`,{p});break;
 case'parecer':{const g=a.g;if(!gere||!podeParecer(S,p,g))return false;din(S,p,-40);S.pote+=40;const x=Math.random();S.par[g]=x<.65?1:x<.85?2:-S.volta;ev(S,'parecer',{p,g,r:S.par[g]});msg(S,`Parecer para ${COND[g].n}: ${S.par[g]===1?'favorável':S.par[g]===2?'favorável com condições, cada casa custa mais 50%':'desfavorável, tenta no próximo mês'}.`,{p});break}
 case'obra':{if(!gere||!S.op.ter||feita(S,i)||!OBRAS[i])return false;const v=Math.min(50,alvoObra(S,i)-S.obras[i]);if(j.din<v)return false;din(S,p,-v);S.obras[i]+=v;j.mer+=v;S.deu=1;ev(S,'obracol',{p,i});if(feita(S,i)){ev(S,'obrafim',{i});msg(S,`Obra concluída: ${OBRAS[i].n}!`)}break}
 case'responder':{if(f!=='pergunta'||S.pend.r>=0)return false;const x=a.r;if(![0,1,2,9].includes(x))return false;S.pend.r=x;if(x===0){j.cert++;din(S,p,100)}ev(S,'resposta',{p,q:S.pend.q,r:x});S.log.unshift(`${j.nome} ${x===0?'acertou e recebe 100 €':'não acertou'}: ${PERG[S.pend.q][0]}`);break}
 case'contra':{const o=S.tr;if(f!=='troca'||(o.k||0)>=3||a.t.de!==o.para||a.t.para!==o.de||!trocaOk(S,a.t))return false;S.tr={...a.t,volta:o.volta,k:(o.k||0)+1};msg(S,`${S.js[o.para].nome} faz uma contraproposta a ${S.js[o.de].nome}.`,{p:o.para});break}
 case'volta':if(!S.js[a.p]||S.js[a.p].fora||!S.js[a.p].aus)return false;S.js[a.p].bot=false;S.js[a.p].aus=false;msg(S,`${S.js[a.p].nome} voltou ao jogo.`);break;
 case'vender':if(!(gere||f==='divida')||!podeVender(S,p,i))return false;S.casas[i]--;din(S,p,GRUPOS[CASAS[i].g].casa/2);break;
 case'hip':if(!(gere||f==='divida')||!podeHip(S,p,i))return false;S.hip[i]=1;din(S,p,CASAS[i].p/2);msg(S,`${j.nome} hipotecou ${CASAS[i].n}.`,{p,b:1});break;
 case'lev':if(!gere||!podeLev(S,p,i))return false;S.hip[i]=0;din(S,p,-custoLev(i));break;
 case'pagar':if(f!=='divida'||j.din<S.pend.v)return false;paga(S);break;
 case'falir':{if(f!=='divida')return false;falir(S,p,S.pend.a);S.pend=null;proximo(S);break}
 case'propor':if(!gere||!trocaOk(S,a.t)||a.t.de!==p)return false;S.tr={...a.t,volta:f};S.fase='troca';S.propos++;msg(S,`${j.nome} propõe uma troca a ${S.js[a.t.para].nome}.`,{p});break;
 case'aceitar':{if(f!=='troca')return false;const t=S.tr;S.fase=t.volta;S.tr=null;if(!trocaOk(S,t))break;t.da.forEach(x=>S.dono[x]=t.para);t.quer.forEach(x=>S.dono[x]=t.de);
  din(S,t.de,t.dq-t.dd);din(S,t.para,t.dd-t.dq);msg(S,`${S.js[t.para].nome} aceitou a troca com ${S.js[t.de].nome}.`,{p:t.para});break}
 case'recusar':{if(f!=='troca')return false;const t=S.tr;S.fase=t.volta;S.tr=null;msg(S,`${S.js[t.para].nome} recusou a troca.`,{p:t.para});break}
 case'fimvez':if(f!=='fimvez')return false;proximo(S);break;
 case'robo':if(!S.js[a.p]||S.js[a.p].fora)return false;if(S.js[a.p].bot)return false;S.js[a.p].bot=true;S.js[a.p].aus=true;msg(S,`${S.js[a.p].nome} passa a ser jogado por um robô.`);break;
 case'acabar':if(f==='fim')return false;acaba(S);break;
 default:ok=false}
 if(ok){if(S.op.ter&&S.fase!=='fim'&&['comprar','licitar','passar','aceitar','falir'].includes(a.a))premio(S);S.v++}return ok}
function falir(S,p,a){const j=S.js[p];let v=j.din;S.dono.forEach((d,i)=>{if(d!==p)return;v+=S.casas[i]*(GRUPOS[CASAS[i].g].casa||0)/2;S.casas[i]=0;if(a>=0)S.dono[i]=a;else{S.dono[i]=-1;S.hip[i]=0}});
 v=Math.floor(v);if(a>=0&&v)din(S,a,v);j.din=0;j.fora=true;j.cartas.forEach(([k,q])=>S[k].push(q));j.cartas=[];ev(S,'fora',{p});msg(S,`${j.nome} foi à falência${a>=0?' e entrega tudo a '+S.js[a].nome:''}.`,{p})}
// ---- robô
function vale(S,p,i,sem){const c=CASAS[i],o=GR[c.g].filter(j=>j!==i&&S.dono[j]===p).length,t=GR[c.g].length-1;let k=c.g==='comboio'?1+.15*o:c.g==='servico'?.95+.2*o:o===t?1.9:o?1.25:1;return c.p*k*(S.hip[i]?.55:1)}
function robo(S){const p=ator(S),j=S.js[p],f=S.fase,res=150;
 const pior=()=>{let m=-1;S.casas.forEach((h,i)=>{if(podeVender(S,p,i)&&(m<0||CASAS[i].p<CASAS[m].p))m=i});if(m>=0)return{a:'vender',i:m};
  CASAS.forEach((c,i)=>{if(c.g&&podeHip(S,p,i)&&(m<0||vale(S,p,i)<vale(S,p,m)))m=i});return m>=0?{a:'hip',i:m}:null};
 if(f==='leilao'){const l=S.lei,mx=Math.min(vale(S,p,l.i)*.92,j.din-40),v=l.v+(l.v<100?10:20);return v<=mx?{a:'licitar',v}:{a:'passar'}}
 if(f==='troca'){const t=S.tr,g=t.da.reduce((s,i)=>s+vale(S,p,i),t.dd),d=t.quer.reduce((s,i)=>{const de=t.de,fecha=GR[CASAS[i].g].filter(x=>x!==i).every(x=>S.dono[x]===de||t.quer.includes(x));return s+vale(S,p,i)*(fecha?1.45:1.1)},t.dq);if(g>=d)return{a:'aceitar'};const falta=Math.ceil((d-g)/10)*10+10;if((t.k||0)<2&&g>d*.55&&S.js[t.de].din>=t.dd+falta){const c={de:t.para,para:t.de,da:t.quer.slice(),quer:t.da.slice(),dd:t.dq,dq:t.dd+falta};if(trocaOk(S,c))return{a:'contra',t:c}}return{a:'recusar'}}
 if(f==='carta')return{a:'ok'};
 if(f==='pergunta')return S.pend.r>=0?{a:'ok'}:{a:'responder',r:Math.random()<.6?0:1+rnd(2)};
 if(f==='divida')return j.din>=S.pend.v?{a:'pagar'}:pior()||{a:'falir'};
 if(f==='comprar'){const c=CASAS[j.pos],b=GR[c.g].some(x=>S.dono[x]===p);return j.din-c.p>=(b?20:90)?{a:'comprar'}:{a:'leilao'}}
 if(f==='lancar'||f==='fimvez'){
  let m=-1;CASAS.forEach((c,i)=>{if(podeCasa(S,p,i)&&j.din-custoCasa(S,i)>=res&&(m<0||c.r[S.casas[i]+1]-c.r[S.casas[i]]>CASAS[m].r[S.casas[m]+1]-CASAS[m].r[S.casas[m]]))m=i});if(m>=0)return{a:'casa',i:m};
  for(const g in COND)if(podeParecer(S,p,g)&&j.din>320)return{a:'parecer',g};
  const h=S.hip.findIndex((x,i)=>x&&podeLev(S,p,i)&&j.din-custoLev(i)>350);if(h>=0)return{a:'lev',i:h};
  if(f==='lancar'){if(j.preso){if(j.cartas.length)return{a:'usar'};if(j.din>350&&S.dono.filter((d,i)=>CASAS[i].g&&d<0).length>6)return{a:'reboque'}}return{a:'lancar'}}
  if(S.op.ter&&!S.deu&&j.din>450&&Math.random()<.4){const q=[feita(S,0)?-1:GR.natureza.some(i=>S.dono[i]===p)?3:.5,feita(S,1)?-1:COSTA_LOTES.some(i=>S.dono[i]===p)?3.5:.6,feita(S,2)?-1:[...GR.ria,...GR.nobre].some(i=>S.dono[i]===p)?3:.5].map(x=>x*Math.random()),k=q.indexOf(Math.max(...q));if(q[k]>.35)return{a:'obra',i:k}}
  if(!S.propos&&Math.random()<.3)for(const g in GR){if(!GRUPOS[g].casa)continue;const falta=GR[g].filter(i=>S.dono[i]!==p);if(falta.length===1&&S.dono[falta[0]]>=0&&trocavel(S,falta[0])){const i=falta[0],dd=Math.round(CASAS[i].p*(1.5+Math.random()*.4)/10)*10;if(j.din-dd>100)return{a:'propor',t:{de:p,para:S.dono[i],da:[],quer:[i],dd,dq:0}}}}
  return{a:'fimvez'}}
 return null}
return{novo,act,ator,renda,valor,robo,eur,podeCasa,podeVender,podeHip,podeLev,custoLev,trocavel,trocaOk,todo,liquidavel,alvoObra,feita,cond,custoCasa,podeParecer,fregs}})();
if(typeof module!=='undefined')module.exports=Motor;
