/* ---------- CONFIGURAÇÃO (editar aqui) ---------- */
const EJS={service:'SERVICE_ID',toOwner:'TEMPLATE_ID_PARA_GEOGEST',autoReply:'TEMPLATE_ID_RESPOSTA_AUTOMATICA',key:'PUBLIC_KEY'};
const FORM_ENDPOINT='';       // ex.: 'https://formspree.io/f/abcdwxyz' (Formspree, grátis). Tem prioridade sobre o EmailJS.
const EMAIL='';               // email da GeoGest: ativa o botão "Enviar pelo meu email"
const WHATSAPP='';
const SITE='https://geogest.pt';   // domínio final, sem barra no fim
const AVISOS_DATA='2026-11-23';        // ISO. Atualize SEMPRE que rever os avisos (ver REVER_AVISOS.md)
const NEWSLETTER_ENDPOINT='';          // ação do formulário do fornecedor (Buttondown, Brevo, MailerLite...). Vazio usa o formulário de contacto
const CANAL_WHATSAPP='';               // ligação do canal de difusão do WhatsApp (opcional)
const ANALISES_FEITAS=0;               // só preencha com o número REAL de análises concluídas
const ANALISES_DESDE='';               // ex.: '2026'            // ex.: '351912345678' (só dígitos, com indicativo). Vazio esconde o botão.
const EMPRESA={nif:'',morada:'',atividade:''};   // atividade: ex. 'CAE 71120 · Serviços técnicos de engenharia e atividades relacionadas' (confirme o seu)   // aparecem no rodapé quando preenchidos
const EQUIPA=[{nome:'António Pedro Rodrigues Silva',funcao:'Geógrafo · Fundador e mentor da GeoGest',formacao:['Pós-graduação em Sistemas de Informação Geográfica e Ordenamento do Território, Universidade do Porto','Pós-graduação em Direito do Urbanismo e da Habitação, Faculdade de Direito da Universidade de Lisboa','Licenciatura em Geografia, Universidade do Porto'],linkedin:'https://www.linkedin.com/in/apedrodrigues/'}];
const TESTEMUNHOS=[];         // [{texto:'',autor:'',autorizado:true}] — só aparecem com autorizado:true (autorização escrita do cliente). Vazio esconde o bloco
const LINKS={li:'https://www.linkedin.com/company/geogest-pt',ig:'https://www.instagram.com/geogest.pt',fb:'https://www.facebook.com/profile.php?id=61593683992014',tt:'https://www.tiktok.com/@geogest.pt'};
/* ------------------------------------------------ */
const PHOTO='imagens/raiox.svg';
const PHOTO2='imagens/sobre.svg';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const I={book:'<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>',msg:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',doc:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h8"/>',bulb:'<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.7.6 1 1.4 1 2.3h6c0-.9.3-1.7 1-2.3A7 7 0 0 0 12 2z"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 21a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M22 21a7 7 0 0 0-4-6.3"/>',layers:'<path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',chart:'<path d="M3 3v18h18M8 17v-5M13 17V7M18 17v-8"/>',tree:'<path d="M12 3 5 14h14zM12 14v7"/>',map:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',cap:'<path d="m2 9 10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"/>',pin:'<path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',bld:'<path d="M4 21V4h10v17M14 9h6v12M8 8h2M8 12h2M8 16h2"/>',wa:'<path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a3.5 3.5 0 0 1-1.8-1.8l.8-1-1-2z"/>',li:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 11v5M8 8v.01M12 16v-5M12 13a2.5 2.5 0 0 1 5 0v3"/>',ig:'<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5v.01"/>',tt:'<path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/>',fb:'<path d="M14 8h2V4h-3a4 4 0 0 0-4 4v3H7v4h2v6h4v-6h3l1-4h-4V8.5a.5.5 0 0 1 .5-.5z"/>',bolt:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',drop:'<path d="M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z"/>',flame:'<path d="M12 22c4 0 7-3 7-7 0-3-2-5-3-7-1 2-2 3-3 3 0-3-1-6-4-8 0 4-4 6-4 12 0 4 3 7 7 7z"/>',landmark:'<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M2 10l10-7 10 7z"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>'};
const ic=(n,c='i')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');

/* Curvas de nível desenhadas por código */
function ring(cx,cy,r,i,amp){const pts=[];for(let k=0;k<=80;k++){const a=k/80*Math.PI*2,d=i*.09;const m=1+amp*(Math.sin(2*a+1.3+d)*.5+Math.sin(3*a+.4-d)*.35+Math.sin(5*a+2.1+d*2)*.15);pts.push((cx+Math.cos(a)*r*m*1.3).toFixed(1)+' '+(cy+Math.sin(a)*r*m).toFixed(1))}return 'M'+pts.join('L')+'Z'}
function contours(cx,cy,n,r0,dr,amp,pl){let s='';for(let i=0;i<n;i++)s+=`<path ${pl?'pathLength="1" ':''}d="${ring(cx,cy,r0+i*dr,i,amp)}"${pl?` style="animation-delay:${(i*.09).toFixed(2)}s"`:''}/>`;return s}
$('#mini').innerHTML='<rect width="400" height="170" fill="#E6DCC7"/><g fill="none" stroke="#243D32" stroke-opacity=".5" stroke-width="1.2">'+contours(200,90,8,10,13,.14,false)+'</g><path d="M205 80l36-7 6 24-38 7z" fill="#E56B45" fill-opacity=".85" stroke="#243D32" stroke-width="1.4" stroke-dasharray="5 3"/>';
const ctSvg=(n=9)=>`<svg class="ct" viewBox="0 0 220 220" aria-hidden="true">${contours(110,110,n,8,11,.15,false).replace(/(\d+\.\d)/g,x=>x)}</svg>`;

/* Fotografia */
$('#ph').setAttribute('href',PHOTO);$('#ph2').src=PHOTO2;

/* Faixa de perguntas */
const QS=['Posso construir aqui?','O muro é meu?','Posso vender sem BUPi?','O que diz o PDM?','Este terreno é RAN?','Quem é o vizinho?','Compro ou não compro?'];
const g=QS.map(q=>`<span>${q}</span>`).join('');
$('#mq').innerHTML=`<div class="g">${g}</div><div class="g g2">${g}</div>`;

/* Ícones estáticos */
['n1','n2'].forEach(id=>$('#'+id).innerHTML=I.info);
$('#pi1').innerHTML=ic('book');$('#pi2').innerHTML=ic('bulb');$('#pi3').innerHTML=ic('users');

/* Avisos (faixa do topo): editar esta lista. [destaque, texto, ligação opcional à fonte] */
const AVISOS=[
['Despacho n.º 13198/2026, de 29 de outubro',', declara a utilidade pública, com caráter de urgência, das expropriações dos bens imóveis e direitos a eles inerentes necessários à execução do «Troço Porto (Campanhã)-Aveiro (Oiã), Subtroço 3, da Linha Ferroviária de Alta Velocidade».'],
['BUPi',', a gratuitidade da identificação e do registo de prédios rústicos ou mistos terminou a 30 de setembro de 2026. Desde 1 de outubro de 2026, por cada RGG realizada por técnicos habilitados, trabalhadores dos municípios e das entidades intermunicipais ou que lhes prestem serviços e estejam inscritos no BUPi para apoio ao cidadão, é devido: 15 € por RGG até à 9.ª; 10 € por RGG a partir da 10.ª.'],
['BUPi, consulta pública «Beira Atlântico»',': decorre desde 21 de outubro de 2026 e as reclamações podem ser apresentadas durante 60 dias úteis, até 18 de janeiro de 2027. Abrange RGG validadas e sem sobreposições nos concelhos de Ílhavo, Mira, Santa Maria da Feira e Vagos.','https://bupi.gov.pt/en/frequently-asked-questions'],
['RJUE',': o Decreto-Lei n.º 108/2026, de 29 de maio, que revê o regime do licenciamento de operações urbanísticas, entrou em vigor a 1 de outubro de 2026, após prorrogação pelo Decreto-Lei n.º 155-B/2026, de 31 de julho. Os novos modelos de requerimento constam da Portaria n.º 320/2026/1.','https://diariodarepublica.pt/dr/detalhe/decreto-lei/155-b-2026-1153967387'],
['BUPi',': o Decreto-Lei n.º 87/2026, de 15 de abril, procedeu à revisão do regime jurídico do sistema de informação cadastral simplificado e do Balcão Único do Prédio.','https://diariodarepublica.pt/dr/detalhe/decreto-lei/87-2026-1085738183']];
const dFmt=d=>d.toLocaleDateString('pt-PT',{day:'numeric',month:'long',year:'numeric'});
function montarAvisos(lista,iso){const AV=lista.slice(),dA=new Date(iso+'T12:00:00'),dias=Math.floor((Date.now()-dA)/864e5),tk=document.querySelector('.tk');
 if(tk)tk.hidden=dias>90;if(dias>90)console.warn('Avisos com mais de 90 dias: reveja-os e atualize avisos.json');
 else if(dias>45)AV.unshift(['Avisos por rever',': a última verificação foi a '+dFmt(dA)+'. Confirme sempre na fonte oficial.']);
 AV.push(['Atualizado a '+dFmt(dA),'. Os avisos têm carácter informativo; consulte sempre a fonte oficial.']);
 $('#upd').textContent='Avisos atualizados a '+dFmt(dA)+'. Ver todos os avisos.';$('#upd').innerHTML='Avisos atualizados a '+dFmt(dA)+'. <a href="avisos.html" style="text-decoration:underline;text-underline-offset:3px">Ver todos os avisos e edições anteriores</a>.';
 const g=(h)=>`<div class="g"${h?' aria-hidden="true"':''}>${AV.map(([a,t,u])=>`<span><strong>${esc(a)}</strong>${esc(t)}${u?`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer"${h?' tabindex="-1"':''}>Fonte ↗</a>`:''}</span>`).join('')}</div>`;
 const tr=$('#tkt');tr.innerHTML=g(false)+g(true);const n=AV.reduce((a,x)=>a+x[0].length+x[1].length,0);tr.style.animationDuration=Math.max(80,Math.round(n*.075))+'s'}
montarAvisos(AVISOS,AVISOS_DATA);
/* Em produção, os avisos vêm de avisos.json (atualizado automaticamente); a lista acima serve de reserva */
fetch('avisos.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&Array.isArray(j.avisos)&&j.avisos.length&&j.atualizado)montarAvisos(j.avisos.map(a=>[a.titulo,a.texto,a.url||'']),j.atualizado)}).catch(()=>{});
/* Avisos */
$('#tkb').onclick=()=>$('.tk').classList.toggle('p');
/* Menu */
$('#mb').onclick=()=>{const o=$('#nav').classList.toggle('open');$('#mb').setAttribute('aria-expanded',o)};
$$('#nav a').forEach(a=>a.addEventListener('click',()=>{$('#nav').classList.remove('open');$('#mb').setAttribute('aria-expanded','false')}));

/* Contadores */
if(!RM&&'IntersectionObserver'in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const t=+e.target.dataset.n,s=e.target.dataset.s,t0=performance.now();(function f(n){const p=Math.min(1,(n-t0)/1100);e.target.textContent=Math.round(t*(1-Math.pow(1-p,3)))+s;if(p<1)requestAnimationFrame(f)})(t0)}),{threshold:.6});$$('[data-n]').forEach(e=>io.observe(e))}

/* Paralaxe do diorama */
const dio=$('#dio');if(dio&&!RM){addEventListener('pointermove',e=>{const r=dio.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;dio.style.setProperty('--mx',((e.clientX/innerWidth-.5)*2).toFixed(2));dio.style.setProperty('--my',((e.clientY/innerHeight-.5)*2).toFixed(2))},{passive:true})}

/* Raio-X */
const L={c:true,p:true,r:true};
const TXT={c:'Há um lote com limites próprios. Convém confirmar se coincidem com o <mark>BUPi</mark> e com o registo predial.',p:'O <mark>PDM</mark> classifica a zona como espaço agrícola e não como espaço urbano.',r:'Parte do lote está em <mark>RAN</mark>, e a envolvente da laguna tem <mark>REN</mark>.'};
function rx(){const on=Object.keys(L).filter(k=>L[k]);$$('#map .ly').forEach(e=>e.classList.toggle('off',!L[e.dataset.l]));$$('.lb').forEach(b=>b.setAttribute('aria-pressed',L[b.dataset.l]));
 let t;if(on.length===0)t='Vista aérea. Parece um terreno livre, com espaço para uma casa.';else if(on.length===3)t='Cruzadas, as três camadas mostram o que a vista aérea esconde. Neste exemplo, construir habitação é <mark>inviável nas condições atuais</mark>.';else t=['c','p','r'].filter(k=>L[k]).map(k=>TXT[k]).join(' ');
 $('#read').innerHTML=t+'<small>'+(on.length===3?'Camadas ativas: todas':'Camadas ativas: '+on.length+' de 3')+'</small>'}
$$('.lb').forEach(b=>b.onclick=()=>{L[b.dataset.l]=!L[b.dataset.l];rx()});
let pt=[];$('#play').onclick=()=>{pt.forEach(clearTimeout);pt=[];L.c=L.p=L.r=false;rx();['c','p','r'].forEach((k,i)=>pt.push(setTimeout(()=>{L[k]=true;rx()},700+i*1300)))};
rx();

/* Assistente */
const QZ=[
 {q:'O que quer fazer com o terreno ou imóvel?',k:'obj',o:['Construir uma casa','Instalar uma atividade','Comprar ou investir','Vender ou partilhar','Só quero perceber']},
 {q:'Como está classificado na caderneta predial?',k:'cls',o:['Rústico','Urbano','Misto','Não sei']},
 {q:'Já sabe se há RAN, REN ou outras servidões?',k:'res',o:['Sim, e não afetam','Sim, e afetam','Não sei']},
 {q:'O prédio está identificado no BUPi?',k:'bupi',o:['Sim','Não','Não sei']}];
let qi=0,qa={};
function qrender(){const z=$('#qz');if(qi>=QZ.length)return qres(z);const s=QZ[qi];
 z.innerHTML=`<div class="qh"><span>Pergunta ${qi+1} de ${QZ.length}</span><div class="qbar"><i style="width:${(qi+1)/QZ.length*100}%"></i></div></div><h3>${s.q}</h3><div class="qo">${s.o.map((o,i)=>`<button type="button" data-i="${i}">${o}</button>`).join('')}</div>`;
 z.querySelectorAll('.qo button').forEach(b=>b.onclick=()=>{qa[s.k]=s.o[+b.dataset.i];qi++;qrender()})}
function qres(z){const p=[],o=qa.obj,c=qa.cls;
 if(c==='Rústico'&&o==='Construir uma casa')p.push('Num prédio rústico, construir habitação é, por regra, muito condicionado. Confirme a classificação no PDM, e não só na caderneta.');
 else if(c==='Urbano'&&o==='Instalar uma atividade')p.push('“Urbano” na caderneta não garante que a atividade é compatível. O PDM define categorias de uso, alturas e implantação.');
 else if(c==='Misto')p.push('Num prédio misto, a área de cada parte, rústica e urbana, muda o que é possível fazer.');
 else if(c==='Não sei')p.push('A caderneta (Finanças) e o PDM (Câmara) podem divergir. Comece por confirmar a classificação nos dois.');
 else p.push('Confirme no PDM o que a Câmara permite nesta zona. A classificação da caderneta serve para efeitos fiscais.');
 if(qa.res!=='Sim, e não afetam')p.push('RAN, REN e servidões restringem usos, e muitas não aparecem na caderneta nem nas plantas do PDM.');
 if(qa.bupi!=='Sim')p.push('Sem representação gráfica georreferenciada podem surgir limites desatualizados, com impacto em vendas e heranças. O registo no BUPi deixou de ser gratuito a 1 de outubro de 2026.');
 if(o==='Comprar ou investir')p.push('Antes de assinar, analise o PDM, as condicionantes e os limites do prédio. Corrigir depois custa mais.');
 if(o==='Vender ou partilhar')p.push('Divergências de área e de limites entre cadastro e registo predial atrasam vendas e partilhas.');
 if(o==='Instalar uma atividade')p.push('Verifique a categoria de espaço no PDM e os parâmetros de implantação e altura antes de avançar.');
 const n=p.length;
 z.innerHTML=`<div class="res"><p class="eb">O seu resultado</p><h3>${n} ${n===1?'ponto':'pontos'} a confirmar antes de decidir</h3><ul>${p.map(x=>`<li>${x}</li>`).join('')}</ul><div class="cta" style="margin-top:0"><button class="btn" type="button" id="qgo">Levar isto para o formulário</button><button class="btn ghost" type="button" id="qre">Refazer</button></div><p class="fine">Resultado indicativo, baseado nas suas respostas. Não substitui análise técnica nem parecer jurídico.</p></div>`;
 $('#qre').onclick=()=>{qi=0;qa={};qrender()};
 $('#qgo').onclick=()=>{$('#t').value=qa.bupi!=='Sim'&&o!=='Construir uma casa'?'BUPi e cadastro predial':(qa.res!=='Sim, e não afetam'?'REN e RAN':'PDM e uso do solo');
  $('#m').value=`Olá! Usei o assistente do site.\nObjetivo: ${o}.\nClassificação na caderneta: ${c}.\nRAN, REN e servidões: ${qa.res}.\nIdentificado no BUPi: ${qa.bupi}.\n\nGostaria de esclarecer estes pontos.`;
  $('#contacto').scrollIntoView({behavior:RM?'auto':'smooth'});setTimeout(()=>$('#n').focus({preventScroll:true}),600)}}
qrender();

/* Serviços */
const SV=[['Análise e estudos',[['layers','Estudos SIG','Análise espacial, cartografia temática e geoprocessamento com Sistemas de Informação Geográfica.'],['doc','Estudos urbanísticos','Conformidade com o PDM, uso do solo, classificação e qualificação urbanística do território.'],['chart','Relatórios de viabilidade','O que é permitido num terreno ou imóvel, o que está restringido e porquê.'],['tree','Estudos ambientais','Condicionantes ambientais: REN, RAN, áreas protegidas e restrições de uso do solo.']]],
['Ordenamento e cadastro',[['doc','Planeamento e ordenamento','Apoio na compreensão de instrumentos de gestão territorial: PDM, PMOT, planos de pormenor e de urbanização.'],['map','BUPi e cadastro predial','Situação cadastral e matricial, divergências e apoio na regularização.'],['pin','Cartografia','Produção e atualização de cartografia técnica, temática e de base para projetos e decisões.'],['doc','Pareceres técnicos','Pareceres sobre uso do solo, servidões, condicionantes e regulamentação aplicável.']]],
['Formação e literacia',[['cap','Formação técnica','Formação em SIG, ordenamento, BUPi e cadastro, para técnicos, autarquias e estudantes.'],['book','Sessões de esclarecimento','Para cidadãos, associações e empresas: perceber o PDM, a REN, a RAN e o que pode fazer no seu terreno.'],['users','Apoio a arquitetos e técnicos','Análise prévia, identificação de condicionantes, SIG e cartografia de suporte ao projeto.'],['chart','Apoio à decisão','Análise territorial para investidores, promotores e cidadãos que querem saber o que o território permite.']]]];
let sg=-1;function srender(){$('#stabs').innerHTML=['Todos',...SV.map(s=>s[0])].map((t,i)=>`<button type="button" data-g="${i-1}" aria-pressed="${sg===i-1}">${t}</button>`).join('');
 $('#svc').innerHTML=SV.flatMap(([gn,a],gi)=>sg<0||sg===gi?a.map(([i,h,p])=>`<div class="card rv"><span class="ic">${ic(i)}</span><h3>${h}</h3><p>${p}</p><span class="gr">${gn}</span></div>`):[]).join('');
 $$('#stabs button').forEach(b=>b.onclick=()=>{sg=+b.dataset.g;srender()})}
srender();

/* Cenários */
const SC=[['pin','Terreno rústico','Posso <mark>construir</mark> uma casa neste terreno agrícola?','Um particular ia comprar um terreno para construir habitação. A caderneta não indicava nenhuma condicionante. A análise ao PDM e à cartografia da RAN mostrou que mais de 70% da área estava em Reserva Agrícola Nacional, tornando a construção inviável.','Compra cancelada antes da escritura, evitando um investimento sem retorno.'],
['bld','Imóvel urbano','Este imóvel serve para o meu <mark>armazém</mark>?','Uma empresa escolheu um imóvel urbano para um armazém logístico. A caderneta dizia “urbano”, mas o PDM classificava a zona como espaço de atividades económicas, com restrições de implantação e altura que inviabilizavam o programa.','O estudo preliminar evitou um licenciamento falhado e orientou a procura para um local compatível.'],
['tree','Herança e cadastro','O <mark>muro</mark> está no terreno do vizinho?','Uma família herdou vários prédios rústicos com áreas e limites desatualizados no BUPi. A análise cadastral encontrou sobreposições com prédios de terceiros e divergências de área em relação ao registo predial.','Divergências identificadas a tempo de regularizar antes de qualquer venda ou partilha.'],
['bolt','Servidão elétrica','Posso construir <mark>debaixo</mark> da linha elétrica?','Um casal escolheu um lote com boa vista e quis implantar a moradia no centro. A planta do PDM não mostrava nada, mas o terreno era atravessado por uma linha de alta tensão, cuja faixa de proteção limita edifícios e certas plantações. Cruzar as servidões com a cartografia mostrou onde a casa podia ficar.','Implantação ajustada antes do projeto, sem refazer desenhos já pagos.'],
['drop','Linha de água','Posso <mark>ampliar</mark> a casa junto à ribeira?','Um proprietário queria ampliar uma moradia a poucos metros de uma ribeira. O PDM permitia a ampliação, mas a margem integra o Domínio Público Hídrico e a zona podia estar também em REN, o que condiciona a obra e exige autorização da APA.','O pedido à APA ficou identificado como primeiro passo, antes de gastar em projeto.'],
['flame','Fogos rurais','Quem tem de <mark>limpar</mark> a faixa à volta da casa?','Uma família comprou uma casa isolada rodeada de mato e pinhal e recebeu um aviso da câmara. A análise mostrou que a casa estava em espaço florestal, abrangida por faixas de gestão de combustível, e quais terrenos à volta tinham de ser limpos e por quem.','Percebeu o que lhe cabia limpar, e onde, antes de qualquer coima.'],
['landmark','Património','Posso <mark>alterar</mark> a fachada e as janelas?','Um proprietário num centro histórico quis mudar a fachada. O imóvel ficava na zona de proteção de um monumento, onde as obras exigem parecer favorável da DGPC ou de entidade regional equivalente, algo que a caderneta não mostra.','O parecer entrou no calendário do projeto, sem recusa surpresa no fim.'],
['map','Área e limites','A <mark>área</mark> da escritura é a que existe no terreno?','Num prédio rústico à venda, a caderneta indicava uma área, o registo outra, e no terreno parecia haver mais. A análise cadastral comparou as três fontes e o BUPi e mostrou onde estava a diferença e o que seria preciso regularizar antes da venda.','Comprador e vendedor chegaram à escritura com a mesma área, sem litígio de estrema.']];
$('#sc').innerHTML=SC.map(([i,k,q,p,r])=>`<article class="sc">${ctSvg()}<span class="k">${ic(i)}${k}</span><div class="qq">${q}</div><p>${p}</p><div class="res2">${r}</div></article>`).join('');
const car=$('#sc');$('#cd').innerHTML=SC.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('');
const step=()=>car.querySelector('.sc').offsetWidth+20;
$('#cp').onclick=()=>car.scrollBy({left:-step(),behavior:RM?'auto':'smooth'});$('#cn').onclick=()=>car.scrollBy({left:step(),behavior:RM?'auto':'smooth'});
car.addEventListener('scroll',()=>{const i=Math.round(car.scrollLeft/step());$$('#cd i').forEach((d,k)=>d.classList.toggle('on',k===i))},{passive:true});

/* Equipa */
const PRIN=[['layers','Análise integrada','Cruzamos cartografia, PDM, condicionantes e cadastro sobre a mesma questão, em vez de os tratar em separado.'],['bulb','Linguagem clara','Cada parecer é escrito para quem decide, sem jargão desnecessário e com os próximos passos explicados.'],['book','Independência','Não gerimos processos oficiais nem substituímos arquitetos, engenheiros ou solicitadores. Damos o conhecimento para decidir bem.']];
$('#eq').innerHTML=EQUIPA.map(p=>`<div class="card fnd"><span class="ic">${ic('users')}</span><h3>${esc(p.nome||p.funcao||'')}</h3><p>${p.nome?esc(p.funcao||''):''}</p>${[].concat(p.formacao||[]).length?`<ul class="fl3">${[].concat(p.formacao).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${p.inscricao?`<span class="gr">${esc(p.inscricao)}</span>`:''}${p.linkedin?`<a href="${esc(p.linkedin)}" target="_blank" rel="noopener noreferrer">Ver perfil no LinkedIn ↗</a>`:''}</div>`).join('')+PRIN.map(([i,h,p])=>`<div class="card rv"><span class="ic">${ic(i)}</span><h3>${h}</h3><p>${p}</p></div>`).join('');
const TM=TESTEMUNHOS.filter(t=>t.autorizado===true&&t.texto&&t.autor);
$('#tm').innerHTML=TM.length?`<div class="eq">${TM.map(t=>`<div class="card"><p>“${esc(t.texto)}”</p><span class="gr">${esc(t.autor)}</span></div>`).join('')}</div>`:'';

/* FAQ */
const FQ=[['O que é a literacia territorial?','É a capacidade de compreender o território onde vivemos: saber ler um PDM, perceber o que a REN ou a RAN implicam, interpretar cartografia e compreender a situação cadastral de um imóvel. A GeoGest existe para tornar este conhecimento acessível a qualquer pessoa.',['PDM','REN','RAN']],
['O que é o PDM e como me afeta?','O Plano Diretor Municipal é o principal instrumento de ordenamento do território de cada município. Define o que se pode construir em cada área (habitação, indústria, espaço agrícola, espaço natural) e as regras aplicáveis. Antes de comprar um terreno ou avançar com um projeto, convém perceber o que o PDM diz sobre ele.',['PDM']],
['O que são a REN e a RAN? O que implicam no meu terreno?','A Reserva Ecológica Nacional e a Reserva Agrícola Nacional são restrições de utilidade pública que condicionam fortemente os usos em certas áreas. Se o seu terreno estiver abrangido, total ou parcialmente, há usos que ficam excluídos. Perceber o que se aplica ao seu caso é o primeiro passo para decidir.',['REN','RAN']],
['Como saber se um terreno é urbano ou rústico?','A classificação consta da caderneta predial (Finanças) e do PDM do município. Os dois documentos nem sempre coincidem: a caderneta serve efeitos fiscais, o PDM efeitos urbanísticos. Identificar a classificação real e as suas implicações é essencial antes de decidir.',['PDM']],
['Posso construir neste terreno?','Depende das condicionantes que incidem sobre ele: classificação no PDM, REN, RAN, servidões e restrições de utilidade pública. Um relatório de viabilidade responde a esta questão antes de qualquer investimento ou compromisso.',['PDM','REN','RAN','Servidão']],
['O que é o BUPi e porque convém regularizá-lo?','O Balcão Único do Prédio é a plataforma nacional de identificação geográfica dos prédios. Regularizá-lo é garantir que o imóvel está corretamente identificado e delimitado, o que é cada vez mais exigido em atos notariais, transações e heranças.',['BUPi']],
['O registo no BUPi ainda é gratuito?','Não. A gratuitidade da identificação e do registo de prédios rústicos ou mistos terminou a 30 de setembro de 2026. Desde 1 de outubro de 2026 é devido 15 € por RGG até à 9.ª e 10 € por RGG a partir da 10.ª, quando realizadas por técnicos habilitados e por trabalhadores dos municípios e entidades intermunicipais inscritos no BUPi para apoio ao cidadão.',['BUPi']],
['Qual a diferença entre cadastro e registo predial?','São dois sistemas distintos. O cadastro identifica o imóvel geograficamente: localização, limites, área real. O registo predial (Conservatória) identifica juridicamente o proprietário e os encargos. Devem estar atualizados e coerentes entre si.',['Cadastro']],
['Porque é que o PDM diz uma coisa e a caderneta outra?','Porque são documentos de entidades diferentes, para fins diferentes: a Câmara Municipal para ordenamento, a Autoridade Tributária para fins fiscais. Divergências de área, classificação ou limites são frequentes. Perceber o que cada um diz, e o que prevalece, faz parte da literacia territorial.',['PDM']]];
$('#fqa').innerHTML=FQ.map(([q,a,c],i)=>`<details${i===0?' open':''}><summary>${q}</summary><p>${a}</p><div class="chp">${c.map(x=>`<a href="#glossario" data-t="${x}" role="button" tabindex="0">${x} ↗</a>`).join('')}</div></details>`).join('');

/* Preçário (simplificado) */
const PR=[["Sessão de Esclarecimento","Diagnóstico inicial e resposta a dúvidas sobre o território, o imóvel ou o projeto.",[["Primeira sessão (30 min)","Gratuita"],["Sessão técnica (1 hora)","20 €"]]],["Análise e Estudos Territoriais","",[["Condicionantes, viabilidade, estudos SIG e urbanísticos","a partir de 50 €"]]],["Cadastro Predial e BUPi","",[["Situação cadastral, divergências e apoio ao BUPi","a partir de 30 €"]]],["Pareceres e Cartografia","",[["Pareceres técnicos e cartografia","a partir de 40 €"]]],["Formação e Literacia Territorial","Para técnicos, cidadãos, autarquias e associações.",[["Sessões de grupo e módulos de formação","sob consulta"]]]];
$('#pr').innerHTML=PR.map(([t,sb,r])=>`<div class="pc rv"><div><h3>${t}</h3>${sb?`<small>${sb}</small>`:''}</div>${r.map(([a,b],k)=>`<div class="rw${t==='Sessão de Esclarecimento'&&!k?' f':''}"><span>${a}</span><i></i><b>${b}</b></div>`).join('')}</div>`).join('');

/* Glossário */
const GL=[["Planeamento e uso do solo",[["PDM","Plano Diretor Municipal","Define onde e como se pode construir em cada concelho. Estabelece as regras de uso do solo e classifica os terrenos como urbanos, urbanizáveis ou rústicos. Antes de qualquer decisão sobre um imóvel, a consulta ao PDM é indispensável."],["Viabilidade Urbanística","","Análise técnica preliminar que verifica se uma intenção de construção ou uso do solo respeita as normas em vigor: PDM, servidões, restrições ambientais. Permite antecipar problemas antes de qualquer investimento."],["SIG","Sistemas de Informação Geográfica","Ferramentas que sobrepõem camadas de informação (mapas, ortofotos, condicionantes) para fazer análises espaciais rigorosas e apoiar a decisão territorial."]]],
["Restrições ambientais",[["REN","Reserva Ecológica Nacional","Restrição de utilidade pública que protege áreas com valor ecológico ou risco natural, como zonas de cheia ou declives acentuados. Nelas, a construção é, por regra, proibida ou muito condicionada. Muitas vezes não se vê na caderneta predial."],["RAN","Reserva Agrícola Nacional","Conjunto de terras que, pelas suas características, devem ser preservadas para a agricultura. Usá-las para outros fins, como habitação, é excecional e exige pareceres específicos."],["DPH","Domínio Público Hídrico","Faixas de proteção junto a linhas de água, zonas costeiras e albufeiras. Qualquer intervenção exige autorização da APA e está sujeita a fortes restrições construtivas."],["Faixas de Gestão de Combustível","","Zonas de proteção contra incêndios rurais onde é obrigatória a limpeza de vegetação. Afetam terrenos na envolvente de edifícios em espaços florestais, com distâncias mínimas entre copas e regras de ocupação."]]],
["Cadastro e registo",[["BUPi","Balcão Único do Prédio","Plataforma pública onde os proprietários identificam a localização e os limites dos terrenos (Representação Gráfica Georreferenciada) para proteger os seus direitos. A regularização é cada vez mais exigida em atos notariais e transações."],["Cadastro Predial","","Registo técnico e geométrico que define os limites físicos de um imóvel. É a certidão de nascimento geográfica do terreno e evita sobreposições e litígios de estrema. Distinto do registo predial (Conservatória), que identifica o proprietário e os encargos."]]],
["Servidões e restrições",[["RUP","Restrição de Utilidade Pública","Limitações ao direito de propriedade impostas por lei para proteger interesses coletivos, ambientais, patrimoniais, de segurança ou de infraestruturas. A REN e a RAN são as mais comuns, mas há muitas outras que não constam das plantas do PDM."],["Servidão Administrativa","","Encargo imposto sobre um imóvel em benefício do interesse público. Na prática, limita o que pode fazer no terreno para permitir a passagem ou proteção de infraestruturas públicas. Muitas exigem consulta a bases de dados como o SNIT."],["Servidão Rodoviária / Ferroviária","","Faixas junto a estradas, autoestradas ou linhas de comboio onde a construção é proibida ou limitada por razões de segurança, visibilidade e futuras ampliações."],["Servidão de Infraestruturas Elétricas","","Faixas de proteção sob linhas de alta ou muito alta tensão. Limitam a construção de edifícios e a plantação de certas espécies, garantindo distâncias de segurança e acesso para manutenção."],["Servidão de Aquedutos e Saneamento","","Faixas de proteção sobre condutas de água ou coletores de esgoto. Impedem estruturas permanentes que possam danificar as tubagens ou bloquear o acesso em caso de rotura."],["Servidões Militares e Aeronáuticas","","Áreas próximas de infraestruturas de defesa ou aeroportos. Podem limitar a altura das edificações, os materiais ou a emissão de luzes e sinais rádio."],["Património Classificado","Zonas de Proteção","Áreas em redor de monumentos ou edifícios de interesse público. Qualquer obra exige parecer favorável da DGPC ou das entidades regionais equivalentes."]]]];
let gcat=-1;
$('#gl').innerHTML=GL.flatMap(([c],ci)=>GL[ci][1].map(([a,b,d])=>`<article class="gi" data-c="${ci}" data-q="${esc(norm(a+' '+b+' '+d))}"><div class="cat">${c}</div><h3>${a}</h3>${b?`<h4>${b}</h4>`:''}<p>${d}</p></article>`)).join('')+'<div class="none" id="gnone" hidden>Nenhum termo encontrado. Tente outra palavra ou veja todas as categorias.</div>';
$('#glossary-categories').innerHTML=['Todos',...GL.map(x=>x[0])].map((t,i)=>`<button type="button" data-c="${i-1}" aria-pressed="${i===0}">${t}</button>`).join('');
function gf(){const q=norm($('#glossary-search').value.trim());let n=0;$$('.gi').forEach(e=>{const ok=(gcat<0||+e.dataset.c===gcat)&&(!q||e.dataset.q.includes(q));e.hidden=!ok;if(ok)n++});$('#gnone').hidden=n>0;$$('#glossary-categories button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.c===gcat))}
$$('#glossary-categories button').forEach(b=>b.onclick=()=>{gcat=+b.dataset.c;gf()});$('#glossary-search').oninput=gf;
$$('.chp a').forEach(a=>{const go=()=>{gcat=-1;$('#glossary-search').value=a.dataset.t;gf()};a.addEventListener('click',go);a.addEventListener('keydown',e=>{if(e.key==='Enter'){go();$('#glossario').scrollIntoView()}})});

/* Instagram */
const IG=[['d','Posso <mark>construir</mark> no meu terreno?','a vista aérea não diz tudo'],['g','O <mark style="color:var(--verde)">muro</mark> é meu ou do vizinho?','limites e BUPi'],['d','Comprar terreno sem ver o <mark>PDM</mark>?','antes de assinar']];
$('#ig').innerHTML=IG.map(([k,h,s])=>`<a class="tile ${k}" href="${LINKS.ig}" target="_blank" rel="noopener noreferrer" aria-label="${h.replace(/<[^>]+>/g,'')} (abrir Instagram)">${ctSvg(10)}<span class="lt" aria-hidden="true"></span><span class="s">RAIO-X DO TERRITÓRIO</span><span class="h">${h}</span><span class="f"><span>${s}</span><svg class="lg" aria-hidden="true"><use href="#sm"/></svg></span></a>`).join('');

/* Canais e rodapé */
const CH=[];if(WHATSAPP)CH.push(['wa','WhatsApp','https://wa.me/'+WHATSAPP]);CH.push(['ig','Mensagem no Instagram',LINKS.ig],['li','LinkedIn',LINKS.li],['fb','Facebook',LINKS.fb],['tt','TikTok',LINKS.tt]);
$('#chn').innerHTML=CH.map(([i,t,u])=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${ic(i,'')} ${t}</a>`).join('');
$('#soc').innerHTML=[['li','LinkedIn',LINKS.li],['ig','Instagram',LINKS.ig],['fb','Facebook',LINKS.fb],['tt','TikTok',LINKS.tt]].map(([i,t,u])=>`<a href="${u}" target="_blank" rel="noopener noreferrer" aria-label="${t} da GeoGest">${ic(i)}</a>`).join('');
$('#emp').textContent=[EMPRESA.nif&&'NIF '+EMPRESA.nif,EMPRESA.morada].filter(Boolean).join(' · ');


/* v6: guias, empresa, prova social, parecer-modelo, newsletter, analítica */
const GUIAS=[['map','Posso construir em terreno RAN?','Em regra não, mas a lei prevê exceções limitadas e exige parecer da entidade regional da RAN.','guias/construir-em-terreno-ran.html'],
['doc','Vender um terreno sem georreferenciação','Desde 2026, a RGG passou a ser exigida nos documentos que titulam a venda de prédios rústicos e mistos.','guias/vender-terreno-sem-georreferenciacao.html'],
['pin','O que é o BUPi e quanto custa?','Para que serve, o que mudou em 2026 e os valores que estão a ser divulgados desde 1 de outubro.','guias/bupi-o-que-e-quanto-custa.html'],
['search','Onde consultar a informação oficial','As ligações certas: BUPi, SNIT, Balcão do Território, Diário da República e mais.','onde-consultar.html']];
$('#gd').innerHTML=GUIAS.map(([i,t,d,u])=>`<a class="gc" href="${u}"><span class="ic">${ic(i)}</span><h3>${t}</h3><p>${d}</p><span class="mo">Ler o guia →</span></a>`).join('');
$('#ativ').textContent=EMPRESA.atividade||'';
const ev=n=>{try{window.ggEvento&&window.ggEvento(n)}catch(_){}};
const pdfForm=$('#fm'),pdfDirect=$('#fmd');
if(FORM_ENDPOINT){pdfForm.hidden=false;pdfDirect.hidden=true}
const postQuiet=async(p)=>{if(!FORM_ENDPOINT)return false;try{const r=await fetch(FORM_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(p)});return r.ok}catch(_){return false}};
if(ANALISES_FEITAS>=1){const ps=$('#provas');ps.hidden=false;ps.innerHTML=`<div><b data-n="${ANALISES_FEITAS}">${ANALISES_FEITAS}</b><span>análises concluídas${ANALISES_DESDE?' desde '+esc(ANALISES_DESDE):''}</span></div>`;
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches){const b=ps.querySelector('b');let t0=null;const io=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;io.disconnect();const f=ts=>{t0=t0||ts;const k=Math.min(1,(ts-t0)/1200);b.textContent=Math.round(ANALISES_FEITAS*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)});io.observe(b)}}
$('#fm').addEventListener('submit',async e=>{e.preventDefault();const em=$('#fme'),o=$('#fmo');
 if(!em.checkValidity()||!$('#fmc').checked){o.textContent='Indique um email válido e aceite o consentimento.';return}
 o.textContent='A registar o pedido…';const accepted=await postQuiet({name:'(parecer-modelo)',contact:em.value.trim(),topic:'Parecer-modelo',message:'Pedido do parecer-modelo em PDF'});
 if(accepted){ev('parecer-modelo');o.innerHTML='Obrigado. O seu pedido foi enviado. <a href="downloads/parecer-modelo-geogest.pdf" target="_blank" rel="noopener noreferrer" download>Abrir o parecer-modelo (PDF)</a>'}
 else{o.innerHTML='Não foi possível registar o seu email. Pode <a href="downloads/parecer-modelo-geogest.pdf" target="_blank" rel="noopener noreferrer" download>descarregar o parecer-modelo diretamente</a>.'}});
const nla=$('#nla');if(CANAL_WHATSAPP)nla.innerHTML=`<a href="${esc(CANAL_WHATSAPP)}" target="_blank" rel="noopener noreferrer">Seguir no canal do WhatsApp</a>`;
$('#nlf').addEventListener('submit',async e=>{e.preventDefault();const em=$('#nle'),o=$('#nlo');
 if(!em.checkValidity()||!$('#nlc').checked){o.textContent='Indique um email válido e aceite o consentimento.';return}
 const mail=em.value.trim();
 if(NEWSLETTER_ENDPOINT){try{const fd=new FormData();fd.append('email',mail);const r=await fetch(NEWSLETTER_ENDPOINT,{method:'POST',body:fd});if(!r.ok)throw new Error('A inscrição foi rejeitada pelo serviço.');ev('newsletter');o.textContent='Pedido enviado. Confirme a subscrição no email que lhe vamos enviar.';return}catch(_){o.textContent='Não foi possível confirmar a inscrição. Tente novamente mais tarde.';return}}
 $('#c').value=mail;const t=$('#t');t.value='Outro';$('#m').value='Quero receber os avisos mensais da GeoGest.';$('#rg').checked=true;ev('newsletter-contacto');
 o.textContent='A lista de email ainda não está configurada. Preenchi o seu pedido no formulário de contacto abaixo; ainda tem de o enviar.';document.getElementById('contacto').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
/* eventos por secção vista (só se houver analítica) */
if(window.IntersectionObserver){const vis=new Set(),io2=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting&&!vis.has(x.target.id)){vis.add(x.target.id);ev('ver-'+x.target.id)}}),{threshold:.4});['raiox','assistente','servicos','guias','precario','contacto'].forEach(i=>{const el=document.getElementById(i);el&&io2.observe(el)})}

/* Formulário: 1) endpoint (Formspree)  2) EmailJS  3) alternativa por email ou WhatsApp */
function fallback(p){const ok=$('#ok'),txt=`Olá! Nome: ${p.name}\nContacto: ${p.contact}\nTema: ${p.topic}${p.location?'\nLocalização: '+p.location:''}\n\n${p.message}`;
 const b=[];if(EMAIL)b.push(`<a class="btn ghost" href="mailto:${EMAIL}?subject=${encodeURIComponent('Pedido de esclarecimento: '+p.topic)}&body=${encodeURIComponent(txt)}">Enviar pelo meu email</a>`);
 if(WHATSAPP)b.push(`<a class="btn ghost" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener noreferrer">Enviar por WhatsApp</a>`);
 b.push('<button class="btn ghost" type="button" id="cpy">Copiar mensagem</button>');
 ok.className='err';ok.innerHTML='A mensagem não foi recebida. Use uma destas alternativas, já com os dados preenchidos:<span style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">'+b.join('')+'</span>';
 $('#cpy').onclick=async e=>{try{await navigator.clipboard.writeText(txt);e.target.textContent='Copiada'}catch(_){e.target.textContent='Selecione e copie manualmente'}}}
$('#f').addEventListener('submit',async e=>{e.preventDefault();const ok=$('#ok'),sb=$('#sb'),f=e.target;
 if(!f.checkValidity()){f.reportValidity();return}
 ok.className='';ok.style.display='block';ok.textContent='A enviar…';sb.disabled=true;
 const p={name:$('#n').value.trim(),contact:$('#c').value.trim(),topic:$('#t').value,location:$('#l').value.trim(),message:$('#m').value.trim()};
 try{
  if(FORM_ENDPOINT){const r=await fetch(FORM_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({...p,_replyto:p.contact.includes('@')?p.contact:undefined,_subject:'Pedido de esclarecimento: '+p.topic})});if(!r.ok)throw 0}
  else{if(typeof emailjs==='undefined'||EJS.key==='PUBLIC_KEY')throw 0;emailjs.init({publicKey:EJS.key});
   await emailjs.send(EJS.service,EJS.toOwner,p);
   if(p.contact.includes('@'))await emailjs.send(EJS.service,EJS.autoReply,{...p,reply_to:p.contact})}
  ok.textContent='Mensagem enviada. Responderemos no prazo de 48 horas.';f.reset();}
 catch(_){fallback(p)}
 sb.disabled=false});

