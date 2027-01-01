// Motor do jogo: estado em JSON simples, sem DOM. act(S,a) altera S e junta acontecimentos a S.ev.
if(typeof require!=='undefined'&&typeof CASAS==='undefined')Object.assign(globalThis,require('./dados.js'));
const Motor=(()=>{
const eur=n=>Math.round(n).toLocaleString('pt-PT').replace(/\s/g,' ')+'\u00a0€';
const rnd=n=>Math.floor(Math.random()*n);
const baralha=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const ev=(S,t,o)=>{S.n++;S.ev.push({n:S.n,t,...o});if(S.ev.length>60)S.ev.shift()};
// Histórico: cada linha guarda a volta, a jogada, o jogador, o texto e os valores movidos.
let mov=[];
const reg=(S,x,p)=>{const l={v:S.volta,j:S.jg||1,p:p==null?-1:p,t:x};if(mov.length){l.m=mov;mov=[]}S.log.unshift(l);const mx=S.op.hist||40;if(S.log.length>mx)S.log.length=mx};
const msg=(S,x,o)=>{ev(S,'msg',{x,...o});reg(S,x,o&&o.p)};
const inteiro=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
// Nomes repetidos ficam distintos: Rita, Rita 2
const nomes=l=>{const us=[];return l.map(n=>{n=String(n||'').trim().slice(0,16)||'Jogador';let x=n,k=2;while(us.includes(x.toLowerCase()))x=n.slice(0,13)+' '+k++;us.push(x.toLowerCase());return x})};
function novo(js,op){if(!Array.isArray(js)||js.length<2||js.length>10)return null;const nm=nomes(js.map(j=>j.nome));mov=[];const S={v:1,n:0,jg:1,ev:[],log:[],js:js.map((j,i)=>({nome:nm[i],peca:j.peca,cor:j.cor,bot:!!j.bot,dev:j.dev||'',din:op.din,pos:0,preso:0,cartas:[],fora:false})),
 dono:Array(40).fill(-1),casas:Array(40).fill(0),hip:Array(40).fill(0),vez:0,fase:'lancar',dup:0,pote:0,mes:0,volta:1,op,mare:baralha(MARE.length),trad:baralha(TRAD.length),dados:[1,1],propos:0,quest:baralha(PERG.length),par:{ria:0,natureza:0,praia:0,nobre:0},obras:OBRAS.map(()=>0),t0:Date.now(),deu:0};S.js.forEach(j=>{j.mer=0;j.cert=0});
 if(op.min&&op.min<=30){const q=baralha(40).filter(i=>CASAS[i].g),k=js.length>6?1:2;S.js.forEach((j,p)=>{for(let n=0;n<k;n++)S.dono[q.pop()]=p});reg(S,'Partida curta: cada jogador começa com terrenos sorteados.')}return S}
const alvoObra=(S,k)=>Math.max(200,Math.round(OBRAS[k].base*S.js.length/4/50)*50),feita=(S,k)=>!!S.op.ter&&S.obras[k]>=alvoObra(S,k);
const cond=(S,g)=>S.op.ter&&COND[g]||null;
const custoCasa=(S,i)=>{const g=CASAS[i].g;return (GRUPOS[g].casa||0)*(cond(S,g)&&S.par[g]===2?ECON.condicao:1)};
const podeParecer=(S,p,g)=>!!cond(S,g)&&todo(S,g,p)&&(S.par[g]===0||(S.par[g]<0&&S.volta>-S.par[g]))&&S.js[p].din>=ECON.parecer;
const ator=S=>S.fase==='fim'?-1:S.fase==='leilao'?S.lei.vez:S.fase==='troca'?S.tr.para:S.vez;
const todo=(S,g,p)=>GR[g].every(i=>S.dono[i]===p);
function renda(S,i,soma){const c=CASAS[i],p=S.dono[i];if(p<0||S.hip[i])return{v:0};if(S.js[p].sem)return{v:0,sem:1};let v;
 const k=GR[c.g].filter(j=>S.dono[j]===p).length;
 if(c.g==='comboio')v=ECON.estacao*2**(k-1);else if(c.g==='servico')v=soma*ECON.servico[k===2?1:0];
 else v=S.casas[i]?c.r[S.casas[i]]:c.r[0]*(todo(S,c.g,p)?(cond(S,c.g)?COND[c.g].val:ECON.grupo):1);
 const m=MESES[S.mes];let x=1;if(S.op.cal&&m.tag===c.tag)x=m.x;OBRAS.forEach((o,q)=>{if(o.gs.includes(c.g)&&feita(S,q))x*=o.x});return{v:Math.round(v*x),x}}
// Contas de cada jogador. Total = dinheiro + terrenos + construções + obras - hipotecas - dívida por pagar
const contas=(S,p)=>{const j=S.js[p],r={din:j.din,n:0,terrenos:0,casas:0,hoteis:0,construcoes:0,hip:0,obras:Math.round((j.mer||0)*ECON.obraConta),divida:S.fase==='divida'&&S.vez===p&&S.pend?S.pend.v:0};
 CASAS.forEach((c,i)=>{if(S.dono[i]!==p)return;r.n++;r.terrenos+=c.p;if(S.hip[i])r.hip+=c.p*ECON.hipoteca;const h=S.casas[i];if(h===5)r.hoteis++;else r.casas+=h;r.construcoes+=h*(GRUPOS[c.g].casa||0)});
 r.total=r.din+r.terrenos+r.construcoes+r.obras-r.hip-r.divida;return r};
const valor=(S,p)=>contas(S,p).total;
const liquidavel=(S,p)=>S.js[p].din+CASAS.reduce((s,c,i)=>S.dono[i]!==p?s:s+(S.hip[i]?0:c.p*ECON.hipoteca)+S.casas[i]*(GRUPOS[c.g].casa||0)*ECON.venda,0);
const din=(S,p,d)=>{if(!d)return;S.js[p].din+=d;mov.push([p,d]);ev(S,'din',{p,d})};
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
 if(q>0&&de+q>=40){din(S,p,ECON.partida);msg(S,`${j.nome} passou na Partida e recebe ${eur(ECON.partida)}.`,{p,b:1})}}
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
 if(e.t!=='livre')S[k].push(q);reg(S,`${j.nome} tirou a carta «${nm}».`,p);S.pend=null;
 if(e.t==='din'){if(e.n>0){din(S,p,e.n);reg(S,`${j.nome} recebe ${eur(e.n)}. ${nm}.`,p);depois(S)}else deve(S,-e.n,-1,nm+'.')}
 else if(e.t==='cada'){const o=vivos(S).filter(i=>i!==p);if(e.n<0)deve(S,-e.n*o.length,'todos',nm+'.');else{o.forEach(i=>{const v=Math.min(e.n,S.js[i].din);din(S,i,-v);din(S,p,v)});reg(S,`${j.nome} recebe dos outros jogadores. ${nm}.`,p);depois(S)}}
 else if(e.t==='ir'){anda(S,(e.a-j.pos+40)%40||40);pousa(S,S.dados[0]+S.dados[1])}
 else if(e.t==='rel'){anda(S,e.n);pousa(S,S.dados[0]+S.dados[1])}
 else if(e.t==='perto'){let d=1;while(CASAS[(j.pos+d)%40].g!==e.g)d++;anda(S,d);pousa(S,S.dados[0]+S.dados[1])}
 else if(e.t==='preso')prende(S);
 else if(e.t==='semrenda'){j.sem=1;reg(S,`${j.nome} não cobra rendas até à próxima jogada.`,p);depois(S)}
 else if(e.t==='livre'){j.cartas.push([k,q]);reg(S,`${j.nome} guarda a carta Maré cheia.`,p);depois(S)}
 else if(e.t==='obras'){let v=0;S.casas.forEach((h,i)=>{if(S.dono[i]===p&&h)v+=h===5?e.h:h*e.c});if(!v)msg(S,`${j.nome} não tem casas. Não paga nada.`);deve(S,v,-1,nm+'.')}}
function proximo(S){const v=vivos(S);if(v.length<2)return acaba(S);let i=S.vez,deu=false;
 do{i++;if(i>=S.js.length){i=0;deu=true}}while(S.js[i].fora);
 if(deu){if((S.op.voltas&&S.volta>=S.op.voltas)||(S.op.min&&Date.now()-S.t0>=S.op.min*6e4))return acaba(S);S.volta++;S.mes=(S.mes+1)%12;ev(S,'mes',{m:S.mes});reg(S,`${MESES[S.mes].m}: ${MESES[S.mes].e}.`);if(S.op.ter&&S.mes===10)temporal(S)}
 S.vez=i;S.jg=(S.jg||1)+1;S.js[i].sem=0;S.dup=0;S.fase='lancar';S.propos=0;S.deu=0;ev(S,'vez',{p:i})}
function temporal(S){if(feita(S,1)){ev(S,'temporal',{l:[],ok:1});msg(S,'O temporal chegou, mas a duna protegida aguentou.');return}
 const l=COSTA_LOTES.filter(i=>S.casas[i]>0&&Math.random()<.65);l.forEach(i=>S.casas[i]--);ev(S,'temporal',{l,ok:0});msg(S,l.length?`O temporal destruiu uma casa em: ${l.map(i=>CASAS[i].curto).join(', ')}.`:'O temporal passou sem estragos nas casas.')}
const fregs=(S,p)=>new Set(S.dono.map((d,i)=>d===p?FR[i]:-1).filter(x=>x>=0)).size;
function premio(S){S.js.forEach((j,p)=>{if(!j.fora&&!j.conc&&fregs(S,p)>=ECON.freguesias){j.conc=1;din(S,p,ECON.premio);msg(S,`${j.nome} já tem terras em ${ECON.freguesias} freguesias e recebe ${eur(ECON.premio)}.`,{p})}})}
// Terminar a meio: a dívida por pagar sai do devedor e conta para o credor; leilão e troca em aberto ficam sem efeito.
function acaba(S){const v=S.js.map((j,i)=>j.fora?0:valor(S,i));if(S.fase==='divida'&&S.pend){const p=S.vez,a=S.pend.a,d=Math.max(0,Math.min(S.pend.v,v[p]+S.pend.v)),o=a==='todos'?vivos(S).filter(i=>i!==p):a>=0?[a]:[];v[p]=Math.max(0,v[p]);o.forEach(i=>v[i]+=Math.floor(d/o.length));reg(S,`A dívida de ${S.js[p].nome}, ${eur(S.pend.v)}, foi descontada nas contas finais.`,p)}
 S.fase='fim';S.pend=null;S.lei=null;S.tr=null;S.rank=S.js.map((j,i)=>({i,v:v[i]})).sort((a,b)=>S.js[a.i].fora-S.js[b.i].fora||b.v-a.v);reg(S,`Fim da partida. ${S.js[S.rank[0].i].nome} ficou em primeiro, com ${eur(S.rank[0].v)}.`,S.rank[0].i);ev(S,'fim',{})}
function fimLeilao(S){const l=S.lei;S.lei=null;if(l.lider>=0){din(S,l.lider,-l.v);S.dono[l.i]=l.lider;ev(S,'compra',{p:l.lider,i:l.i});msg(S,`${S.js[l.lider].nome} arremata ${CASAS[l.i].n} por ${eur(l.v)}.`,{p:l.lider})}else msg(S,`Ninguém quis ${CASAS[l.i].n}.`);depois(S)}
function segueLeilao(S){const l=S.lei;l.em=l.em.filter(i=>S.js[i].din>=l.v+ECON.lance||i===l.lider);
 if(!l.em.length||(l.em.length===1&&l.lider===l.em[0]))return fimLeilao(S);
 let i=l.vez;do{i=(i+1)%S.js.length}while(!l.em.includes(i));if(i===l.lider&&l.em.length===1)return fimLeilao(S);l.vez=i}
const podeCasa=(S,p,i)=>{const c=CASAS[i],g=c.g&&GRUPOS[c.g];return!!(g&&g.casa&&S.dono[i]===p&&todo(S,c.g,p)&&S.casas[i]<(cond(S,c.g)?COND[c.g].max:5)&&(!cond(S,c.g)||S.par[c.g]>0)&&GR[c.g].every(j=>!S.hip[j]&&S.casas[j]>=S.casas[i])&&S.js[p].din>=custoCasa(S,i))};
const podeVender=(S,p,i)=>S.dono[i]===p&&S.casas[i]>0&&GR[CASAS[i].g].every(j=>S.casas[j]<=S.casas[i]);
const podeHip=(S,p,i)=>S.dono[i]===p&&!S.hip[i]&&GR[CASAS[i].g].every(j=>!S.casas[j]);
const custoLev=i=>Math.ceil(CASAS[i].p*Math.round(ECON.levantar*100)/100);
const podeLev=(S,p,i)=>S.dono[i]===p&&!!S.hip[i]&&S.js[p].din>=custoLev(i);
const trocavel=(S,i)=>S.dono[i]>=0&&GR[CASAS[i].g].every(j=>!S.casas[j]);
const trocaOk=(S,t)=>{const p=S.js[t.de],q=S.js[t.para];return p&&q&&Array.isArray(t.da)&&Array.isArray(t.quer)&&!q.fora&&t.de!==t.para&&[t.dd,t.dq].every(n=>Number.isInteger(n)&&n>=0)&&p.din>=t.dd&&q.din>=t.dq&&t.da.every(i=>S.dono[i]===t.de&&trocavel(S,i))&&t.quer.every(i=>S.dono[i]===t.para&&trocavel(S,i))&&(t.da.length+t.quer.length>0)};
function act(S,a){const p=S.vez,j=S.js[p],f=S.fase,gere=f==='lancar'||f==='fimvez',i=a.i;let ok=true;mov=[];
 if(['casa','vender','hip','lev'].includes(a.a)&&!(inteiro(i,0,39)&&CASAS[i].g))return false;
 switch(a.a){
 case'lancar':{if(f!=='lancar'||(a.d&&!(a.d.length===2&&a.d.every(n=>inteiro(n,1,6)))))return false;const x=a.d||[1+rnd(6),1+rnd(6)];S.dados=x;const dup=x[0]===x[1],s=x[0]+x[1];ev(S,'dados',{p,x});reg(S,`${j.nome} tirou ${x[0]} e ${x[1]}${dup?', duplo':''}.`,p);
  if(j.preso){if(dup){j.preso=0;S.dup=0;msg(S,`Duplo! ${j.nome} desencalhou.`,{p});anda(S,s);pousa(S,s)}
   else if(j.preso>=3){j.preso=0;S.dup=0;if(j.din>=ECON.reboque){din(S,p,-ECON.reboque);S.pote+=ECON.reboque;msg(S,`${j.nome} pagou ${eur(ECON.reboque)} de reboque.`,{p});anda(S,s);pousa(S,s)}else deve(S,ECON.reboque,-1,'Reboque.')}
   else{j.preso++;msg(S,`${j.nome} continua à espera da maré.`,{p});S.dup=0;S.fase='fimvez'}break}
  S.dup=dup?S.dup+1:0;if(S.dup===3){msg(S,`Três duplos seguidos: ${j.nome} ia depressa demais.`,{p});prende(S);break}
  anda(S,s);pousa(S,s);break}
 case'reboque':if(f!=='lancar'||!j.preso||j.din<ECON.reboque)return false;din(S,p,-ECON.reboque);S.pote+=ECON.reboque;j.preso=0;msg(S,`${j.nome} pagou ${eur(ECON.reboque)} de reboque.`,{p});break;
 case'usar':if(f!=='lancar'||!j.preso||!j.cartas.length)return false;{const[k,q]=j.cartas.shift();S[k].push(q);j.preso=0;msg(S,`${j.nome} usou a carta Maré cheia.`,{p})}break;
 case'comprar':{const n=j.pos,c=CASAS[n];if(f!=='comprar'||S.dono[n]>=0||j.din<c.p)return false;din(S,p,-c.p);S.dono[n]=p;ev(S,'compra',{p,i:n});msg(S,`${j.nome} comprou ${c.n} por ${eur(c.p)}.${todo(S,c.g,p)?' Grupo completo!':''}`,{p});depois(S);break}
 case'leilao':{if(f!=='comprar')return false;const em=vivos(S).filter(q=>S.js[q].din>=ECON.lance);S.lei={i:j.pos,v:0,lider:-1,em,vez:p};S.fase='leilao';msg(S,`${CASAS[j.pos].n} vai a leilão.`);segueLeilao(S);break}
 case'licitar':{const l=S.lei;if(f!=='leilao'||!Number.isInteger(a.v)||a.v<l.v+ECON.lance||S.js[l.vez].din<a.v)return false;l.v=a.v;l.lider=l.vez;msg(S,`${S.js[l.vez].nome} oferece ${eur(a.v)}.`,{p:l.vez,b:1});segueLeilao(S);break}
 case'passar':{const l=S.lei;if(f!=='leilao')return false;const q=l.vez;l.em=l.em.filter(x=>x!==q);reg(S,`${S.js[q].nome} desiste do leilão.`,q);segueLeilao(S);break}
 case'ok':if(f==='pergunta'&&S.pend.r>=0){depois(S);break}if(f!=='carta')return false;carta(S);break;
 case'casa':if(!gere||!podeCasa(S,p,i))return false;din(S,p,-custoCasa(S,i));S.casas[i]++;ev(S,'obra',{p,i});msg(S,`${j.nome} construiu ${S.casas[i]===5?'um hotel':'uma casa'} em ${CASAS[i].n}.`,{p});break;
 case'parecer':{const g=a.g;if(!gere||!podeParecer(S,p,g))return false;din(S,p,-ECON.parecer);S.pote+=ECON.parecer;const x=Math.random();S.par[g]=x<.65?1:x<.85?2:-S.volta;ev(S,'parecer',{p,g,r:S.par[g]});msg(S,`Parecer para ${COND[g].n}: ${S.par[g]===1?'favorável':S.par[g]===2?'favorável com condições, cada casa custa mais 50%':'desfavorável, tenta no próximo mês'}.`,{p});break}
 case'obra':{if(!gere||!S.op.ter||!inteiro(i,0,OBRAS.length-1)||feita(S,i))return false;const v=Math.min(ECON.obra,alvoObra(S,i)-S.obras[i]);if(j.din<v)return false;din(S,p,-v);S.obras[i]+=v;j.mer+=v;S.deu=1;reg(S,`${j.nome} investiu ${eur(v)} em ${OBRAS[i].n}.`,p);ev(S,'obracol',{p,i});if(feita(S,i)){ev(S,'obrafim',{i});msg(S,`Obra concluída: ${OBRAS[i].n}!`)}break}
 case'responder':{if(f!=='pergunta'||S.pend.r>=0)return false;const x=a.r;if(![0,1,2,9].includes(x))return false;S.pend.r=x;if(x===0){j.cert++;din(S,p,ECON.pergunta)}ev(S,'resposta',{p,q:S.pend.q,r:x});reg(S,`${j.nome} ${x===0?'acertou e recebe '+eur(ECON.pergunta):'não acertou'}: ${PERG[S.pend.q][0]}`,p);break}
 case'contra':{const o=S.tr;if(f!=='troca'||(o.k||0)>=3||a.t.de!==o.para||a.t.para!==o.de||!trocaOk(S,a.t))return false;S.tr={...a.t,volta:o.volta,k:(o.k||0)+1};msg(S,`${S.js[o.para].nome} faz uma contraproposta a ${S.js[o.de].nome}.`,{p:o.para});break}
 case'volta':if(!S.js[a.p]||S.js[a.p].fora||!S.js[a.p].aus)return false;S.js[a.p].bot=false;S.js[a.p].aus=false;msg(S,`${S.js[a.p].nome} voltou ao jogo.`);break;
 case'vender':if(!(gere||f==='divida')||!podeVender(S,p,i))return false;S.casas[i]--;{const r=GRUPOS[CASAS[i].g].casa*ECON.venda;din(S,p,r);reg(S,`${j.nome} vendeu ${S.casas[i]===4?'o hotel':'uma casa'} em ${CASAS[i].n} por ${eur(r)}.`,p)}break;
 case'hip':if(!(gere||f==='divida')||!podeHip(S,p,i))return false;S.hip[i]=1;din(S,p,CASAS[i].p*ECON.hipoteca);msg(S,`${j.nome} hipotecou ${CASAS[i].n} por ${eur(CASAS[i].p*ECON.hipoteca)}.`,{p,b:1});break;
 case'lev':if(!gere||!podeLev(S,p,i))return false;S.hip[i]=0;din(S,p,-custoLev(i));reg(S,`${j.nome} levantou a hipoteca de ${CASAS[i].n} por ${eur(custoLev(i))}.`,p);break;
 case'pagar':if(f!=='divida'||j.din<S.pend.v)return false;paga(S);break;
 case'falir':{if(f!=='divida'||liquidavel(S,p)>=S.pend.v)return false;falir(S,p,S.pend.a);S.pend=null;proximo(S);break}
 case'propor':if(!gere||!trocaOk(S,a.t)||a.t.de!==p)return false;S.tr={...a.t,volta:f};S.fase='troca';S.propos++;msg(S,`${j.nome} propõe uma troca a ${S.js[a.t.para].nome}.`,{p});break;
 case'aceitar':{if(f!=='troca')return false;const t=S.tr;S.fase=t.volta;S.tr=null;if(!trocaOk(S,t))break;t.da.forEach(x=>S.dono[x]=t.para);t.quer.forEach(x=>S.dono[x]=t.de);
  din(S,t.de,t.dq-t.dd);din(S,t.para,t.dd-t.dq);msg(S,`${S.js[t.para].nome} aceitou a troca com ${S.js[t.de].nome}: ${[...t.da,...t.quer].map(x=>CASAS[x].curto).join(', ')}.`,{p:t.para});break}
 case'recusar':{if(f!=='troca')return false;const t=S.tr;S.fase=t.volta;S.tr=null;msg(S,`${S.js[t.para].nome} recusou a troca.`,{p:t.para});break}
 case'fimvez':if(f!=='fimvez')return false;proximo(S);break;
 case'robo':if(!S.js[a.p]||S.js[a.p].fora)return false;if(S.js[a.p].bot)return false;S.js[a.p].bot=true;S.js[a.p].aus=true;msg(S,`${S.js[a.p].nome} passa a ser jogado por um robô.`);break;
 case'acabar':if(f==='fim')return false;acaba(S);break;
 default:ok=false}
 if(ok){if(mov.length){if(S.log.length)S.log[0].m=(S.log[0].m||[]).concat(mov);mov=[]}if(S.op.ter&&S.fase!=='fim'&&['comprar','licitar','passar','aceitar','falir'].includes(a.a))premio(S);S.v++}return ok}
function falir(S,p,a){const j=S.js[p];let v=j.din;S.dono.forEach((d,i)=>{if(d!==p)return;v+=S.casas[i]*(GRUPOS[CASAS[i].g].casa||0)/2;S.casas[i]=0;if(a>=0)S.dono[i]=a;else{S.dono[i]=-1;S.hip[i]=0}});
 v=Math.floor(v);if(a>=0&&v)din(S,a,v);else if(a==='todos'){const o=vivos(S).filter(i=>i!==p),q=Math.floor(Math.min(v,S.pend.v)/o.length);if(q)o.forEach(i=>din(S,i,q))}j.din=0;j.fora=true;j.cartas.forEach(([k,q])=>S[k].push(q));j.cartas=[];ev(S,'fora',{p});msg(S,`${j.nome} foi à falência${a>=0?' e entrega tudo a '+S.js[a].nome:''}.`,{p})}
// ---- robô
function vale(S,p,i,sem){const c=CASAS[i],o=GR[c.g].filter(j=>j!==i&&S.dono[j]===p).length,t=GR[c.g].length-1;let k=c.g==='comboio'?1+.15*o:c.g==='servico'?.95+.2*o:o===t?1.9:o?1.25:1;return c.p*k*(S.hip[i]?.55:1)}
function robo(S){const p=ator(S),j=S.js[p],f=S.fase,res=150;
 const pior=()=>{let m=-1;S.casas.forEach((h,i)=>{if(podeVender(S,p,i)&&(m<0||CASAS[i].p<CASAS[m].p))m=i});if(m>=0)return{a:'vender',i:m};
  CASAS.forEach((c,i)=>{if(c.g&&podeHip(S,p,i)&&(m<0||vale(S,p,i)<vale(S,p,m)))m=i});return m>=0?{a:'hip',i:m}:null};
 if(f==='leilao'){const l=S.lei,mx=Math.min(vale(S,p,l.i)*.92,j.din-40),v=l.v+(l.v<100?1:2)*ECON.lance;return v<=mx?{a:'licitar',v}:{a:'passar'}}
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
// Lê uma partida guardada. Devolve-a pronta a jogar, ou null se os dados não fizerem sentido.
function valido(g){try{
 if(!g||typeof g!=='object')return null;const S=JSON.parse(JSON.stringify(g)),n=Array.isArray(S.js)?S.js.length:0,lista=(a,t,f)=>Array.isArray(a)&&a.length===t&&a.every(f),cartas=(a,t)=>Array.isArray(a)&&a.every(x=>inteiro(x,0,t-1));
 if(n<2||n>10||!S.op||typeof S.op!=='object')return null;
 if(!S.js.every(j=>j&&typeof j.nome==='string'&&inteiro(j.peca,0,PECAS.length-1)&&inteiro(j.din,0,1e7)&&inteiro(j.pos,0,39)&&inteiro(j.preso,0,3)))return null;
 if(!lista(S.dono,40,(d,i)=>inteiro(d,-1,n-1)&&(d<0||!!CASAS[i].g))||!lista(S.casas,40,h=>inteiro(h,0,5))||!lista(S.hip,40,h=>h===0||h===1))return null;
 if(S.casas.some((h,i)=>h&&(S.dono[i]<0||S.hip[i]||!GRUPOS[CASAS[i].g].casa)))return null;
 if(!inteiro(S.vez,0,n-1)||S.js[S.vez].fora||!inteiro(S.mes,0,11)||!inteiro(S.volta,1,1e5)||!inteiro(S.v,0,1e9)||!inteiro(S.n,0,1e9))return null;
 if(S.js.filter(j=>!j.fora).length<2||S.js.some((j,p)=>j.fora&&S.dono.includes(p)))return null;
 if(!cartas(S.mare,MARE.length)||!cartas(S.trad,TRAD.length)||!lista(S.dados,2,x=>inteiro(x,1,6)))return null;
 const o=S.op,num=(v,d)=>Number.isFinite(v)&&v>=0?v:d;S.op={voltas:num(o.voltas,12),min:num(o.min,0),din:num(o.din,1500),cal:o.cal!==false,ter:!!o.ter,lim:num(o.lim,0),hist:num(o.hist,400)||400};
 if(!S.par||!Object.keys(COND).every(k=>Number.isInteger(S.par[k])))return null;if(!lista(S.obras,OBRAS.length,x=>inteiro(x,0,1e6)))return null;
 const q=S.pend,f=S.fase;
 if(!['lancar','fimvez','comprar','divida','carta','pergunta','leilao','troca'].includes(f))return null;
 if(f==='comprar'&&(!CASAS[S.js[S.vez].pos].g||S.dono[S.js[S.vez].pos]>=0))return null;
 if(f==='divida'&&!(q&&inteiro(q.v,1,1e7)&&(q.a==='todos'||inteiro(q.a,-1,n-1))))return null;
 if(f==='carta'&&!(q&&['mare','trad'].includes(q.k)&&inteiro(q.q,0,(q.k==='mare'?MARE:TRAD).length-1)))return null;
 if(f==='pergunta'&&!(q&&inteiro(q.q,0,PERG.length-1)&&lista(q.ord,3,x=>inteiro(x,0,2))&&[-1,0,1,2,9].includes(q.r)))return null;
 if(f==='leilao'){const l=S.lei;if(!(l&&inteiro(l.i,0,39)&&CASAS[l.i].g&&S.dono[l.i]<0&&inteiro(l.v,0,1e7)&&inteiro(l.lider,-1,n-1)&&Array.isArray(l.em)&&l.em.every(x=>inteiro(x,0,n-1))&&l.em.includes(l.vez)))return null}
 if(f==='troca'&&!(S.tr&&inteiro(S.tr.de,0,n-1)&&inteiro(S.tr.para,0,n-1)&&['lancar','fimvez'].includes(S.tr.volta)&&trocaOk(S,S.tr)))return null;
 const nm=nomes(S.js.map(j=>j.nome));S.js.forEach((j,i)=>{j.nome=nm[i];j.cor=CORES[j.peca];j.bot=!!j.bot;j.fora=!!j.fora;j.mer=num(j.mer,0);j.cert=num(j.cert,0);j.cartas=(Array.isArray(j.cartas)?j.cartas:[]).filter(c=>Array.isArray(c)&&['mare','trad'].includes(c[0]))});
 if(!cartas(S.quest,PERG.length))S.quest=baralha(PERG.length);if(!Number.isFinite(S.t0))S.t0=Date.now();S.pote=num(S.pote,0);S.dup=num(S.dup,0);S.propos=num(S.propos,0);S.jg=num(S.jg,1)||1;
 S.ev=[];S.log=(Array.isArray(S.log)?S.log:[]).map(l=>typeof l==='string'?{v:0,j:0,p:-1,t:l}:l).filter(l=>l&&typeof l.t==='string');return S}catch(e){return null}}
return{valido,nomes,contas,novo,act,ator,renda,valor,robo,eur,podeCasa,podeVender,podeHip,podeLev,custoLev,trocavel,trocaOk,todo,liquidavel,alvoObra,feita,cond,custoCasa,podeParecer,fregs}})();
if(typeof module!=='undefined')module.exports=Motor;
