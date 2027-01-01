// Vista simples: o tabuleiro inteiro, plano, com as 40 casas à vista. Partilha os comandos da vista 3D.
const Plano=(()=>{let el,meio,cs=[],pe=[],onde=[],js=[],mini=[],S0=null,ativa=false,rapido=false,tem3d=true,casa=0,quem=0,reserva=150,tocar=()=>{},t0=0,rola=false;
const o3={},PT={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const dorme=ms=>new Promise(r=>setTimeout(r,rapido?ms*.4:ms));
// linha e coluna de cada casa: a Partida fica em baixo, à direita, e a volta segue para a esquerda
const lc=i=>i<=10?[10,10-i]:i<=20?[20-i,0]:i<=30?[0,i-20]:[i-30,10];
// Terras no mapa esquemático (percentagem da largura e da altura) e a freguesia que cada uma representa
const TERRAS=[['Esmoriz',47.9,11.5,2],['Cortegaça',50.5,21,1],['Maceda',56.8,31,3],['Arada',72,45,0],['São João',65,66.5,5],['Ovar',48,74,4],['S. Vicente',85.5,58.5,6],['Válega',73,85.5,7],['Furadouro',23,60,-1]];
const fregDe=i=>i===20?5:FR[i]??-1;
const CASINHA='<s></s>';
const CUBO=[['f',1],['t',6],['d',3],['e',4],['c',2],['b',5]],VIRA={1:[0,0],6:[0,180],3:[0,-90],4:[0,90],2:[-90,0],5:[90,0]};let gira=0;
function monta(){el=document.createElement('div');el.id='plano';el.hidden=true;el.setAttribute('role','group');el.setAttribute('aria-label','Tabuleiro');
 el.innerHTML='<div id="tb"><div id="pm"><div class="dd" aria-hidden="true">'+'<span><div class="cb">'+CUBO.map(([f,n])=>`<div class="fc ${f}">${[...Array(9)].map((_,k)=>`<u${PT[n].includes(k)?' class="on"':''}></u>`).join('')}</div>`).join('')+'</div></span></div></div></div>';const dd=el.querySelector('.dd');dd.append(dd.firstChild.cloneNode(true));
 el.querySelector('#pm').insertAdjacentHTML('afterbegin',TERRAS.map(([n,x,y,f])=>`<span class="tr${f<0?' mn':''}" data-fr="${f}" style="left:${x}%;top:${y}%">${n}</span>`).join(''));document.getElementById('palco').after(el);const tb=el.firstChild;meio=el.querySelector('#pm');
 cs=CASAS.map((c,i)=>{const b=document.createElement('button'),[l,k]=lc(i),lado=i<10?'b':i<20?'e':i<30?'t':'d';b.className='pq '+(i%10?lado:'canto');b.style.gridArea=`${l+1}/${k+1}`;if(c.g)b.style.setProperty('--g',GRUPOS[c.g].c);b.innerHTML='<canvas></canvas><i></i><b></b><em></em>';b.tabIndex=-1;b.addEventListener('click',()=>tocar(i));tb.append(b);return b});
 addEventListener('resize',()=>{reserva=150;mede()})}
// Tamanho: aproveita a largura toda do telemóvel e a altura que sobra entre os dois painéis
// Em ecrãs largos, o painel passa para a direita e o tabuleiro usa a altura toda
const lado=()=>innerWidth>=1000&&innerWidth>innerHeight*1.2;
function caixa(){const tp=document.getElementById('topo').getBoundingClientRect().bottom+6,pa=document.getElementById('painel').offsetHeight;if(lado()){const H=innerHeight-tp-14;return{tp,H,W:innerWidth-440,vao:H,cx:(innerWidth-420)/2}}reserva=Math.max(reserva,Math.min(pa,205));const H=innerHeight-tp-reserva-8,W=innerWidth-10;return{tp,H,W,vao:innerHeight-tp-pa-8,cx:innerWidth/2}}
function mede(){if(!el||!ativa)return;const{tp,H,W,vao,cx}=caixa(),w=Math.floor(Math.min(W,H*1.16,1000)),h=Math.floor(Math.min(H,W*1.24)),tb=el.firstChild;if(w<120||h<120)return;
 tb.style.width=w+'px';tb.style.height=h+'px';tb.style.left=cx-w/2+'px';document.documentElement.style.setProperty('--px',cx+'px');const cima=tp+Math.max(0,(vao-h)/2);tb.style.top=cima+'px';document.documentElement.style.setProperty('--pc',innerHeight-(cima+h*.84)+'px');
 const k=w+'x'+h;if(tb.dataset.k!==k){tb.dataset.k=k;const d=Math.min(devicePixelRatio||1,2.5);
  cs.forEach((b,i)=>{const c=b.firstChild,a=b.clientWidth,e=b.clientHeight;c.width=a*d;c.height=e*d;Arte.desenha(c.getContext('2d'),CASAS[i].art,0,0,c.width,c.height)});
  tb.classList.toggle('larga',cs[1].clientWidth>=52)}
 arruma();cartao()}
function arruma(){if(!ativa)return;const g={};onde.forEach((i,p)=>{if(i>=0)(g[i]=g[i]||[]).push(p)});const t=Math.min(80,Math.max(38,cs[1].clientWidth*1.22));
 onde.forEach((i,p)=>{const e=pe[p];if(!e)return;e.hidden=i<0;if(i<0)return;const b=cs[i],l=g[i],q=l.indexOf(p),n=l.length,x=b.offsetLeft+b.offsetWidth/2+(n>1?(q%2?.28:-.28)*t:0),y=b.offsetTop+b.offsetHeight/2+(n>2?(Math.floor(q/2)-(Math.ceil(n/2)-1)/2)*.42*t:0);e.style.width=e.style.height=t+'px';e.style.transform=`translate(${x-t/2}px,${y-t*.62}px)`;e.classList.toggle('vez',p===quem);e.style.zIndex=p===quem?6:5})}
function texto(i){const c=CASAS[i],d=S0.dono[i],h=S0.casas[i];if(!c.g)return c.tipo==='taxa'?`Paga ${Motor.eur(c.v)}`:c.tipo==='parque'?`Pote: ${Motor.eur(S0.pote)}`:c.tipo==='partida'?`Recebe ${Motor.eur(ECON.partida)}`:'Casa especial';return d<0?`Livre, ${Motor.eur(c.p)}`:S0.hip[i]?`Hipotecada, de ${S0.js[d].nome}`:`De ${S0.js[d].nome}${h===5?', com hotel':h?`, ${h} ${h>1?'casas':'casa'}`:''}`}
// Onde está o peão em jogo: no painel e, no mapa, a freguesia acesa
function cartao(){if(!ativa||!S0)return;const c=CASAS[casa],f=fregDe(casa);el.querySelectorAll('.tr').forEach(e=>e.classList.toggle('on',+e.dataset.fr===f));
 const q=document.querySelector('#painel .st');if(!q)return;q.dataset.i=casa;q.style.setProperty('--g',c.g?GRUPOS[c.g].c:'#75866A');const k=q.querySelector('canvas'),w=(k.clientWidth||90)*2;k.width=w;k.height=Math.round(w*.62);Arte.desenha(k.getContext('2d'),c.art,0,0,k.width,k.height);q.querySelector('b').textContent=c.curto||c.n;q.querySelector('small').textContent=texto(casa)+(f>=0?` · ${FREG[f]}`:'')}
function pinta2(v){meio.querySelectorAll('.cb').forEach((c,i)=>{const[x,y]=VIRA[v[i]];c.style.transform=`rotateX(${-22+x+360*gira*(i?1:-1)}deg) rotateY(${(i?-20:24)+y+360*gira}deg)`})}
const F2={
 jogadores(l,posi){js=l;onde=posi.slice();l.forEach((j,i)=>{if(j.fora)onde[i]=-1});pe.forEach(e=>e.remove());pe=l.map(j=>{const e=document.createElement('img');e.className='pn';e.alt='';e.src=mini[PECAS.findIndex(p=>p[0]===j.peca)];e.style.setProperty('--c',j.cor);el.firstChild.append(e);return e});mede()},
 estado(S){S0=S;if(S.dados&&!rola)pinta2(S.dados);cs.forEach((b,i)=>{const d=S.dono[i],c=CASAS[i],h=S.casas[i];b.classList.toggle('dn',d>=0);if(d>=0)b.style.setProperty('--d',S.js[d].cor);b.classList.toggle('hp',!!S.hip[i]);const nh=h===5?'H':String(h);if(b.dataset.h!==nh){b.dataset.h=nh;b.children[2].innerHTML=h===5?'<s class="ht"></s>':CASINHA.repeat(h)}b.children[3].textContent=c.g?c.p:'';b.setAttribute('aria-label',`${c.curto||c.n}${c.g?d>=0?', de '+S.js[d].nome:', livre, '+c.p+' euros':''}`)});mede()},
 tira(p){onde[p]=-1;arruma()},
 foca(p,i){quem=p;casa=i??onde[p];if(casa<0)casa=0;arruma();cartao()},
 marca(i){cs.forEach((b,k)=>b.classList.toggle('mk',k===i))},
 margem(){mede()}};
const A2={
 async anda(p,de,q,som){const d=Math.sign(q),n=Math.abs(q),g=++t0;quem=p;for(let k=1;k<=n;k++){onde[p]=casa=(de+d*k+40)%40;arruma();pe[p]&&pe[p].animate&&pe[p].animate([{translate:'0 0'},{translate:'0 -16px',scale:'1.08'},{translate:'0 0'}],{duration:150});await dorme(n>14?75:n>8?120:170);if(g!==t0)return;som&&som()}cartao()},
 async salta(p,i){quem=p;onde[p]=casa=i;arruma();await dorme(650);cartao()},
 async dados(a,b){rola=true;const d=meio.querySelector('.dd');gira+=2;d.classList.remove('rola');void d.offsetWidth;d.classList.add('rola');pinta2([a,b]);await dorme(1050);d.classList.remove('rola');rola=false;await dorme(260)},
 async temporal(){el.classList.add('temp');await dorme(2600);el.classList.remove('temp')}};
function mostra(v){ativa=!!v;el.hidden=!ativa;document.body.classList.toggle('plano',ativa);o3.oculta&&o3.oculta(ativa);if(ativa){el.firstChild.dataset.k='';mede()}}
// Há espaço para o tabuleiro inteiro?
const cabe=()=>{const{H,W}=caixa();return H>=215&&W>=300};
// Liga esta vista aos comandos que o jogo já dá à vista 3D
function liga(ok){tem3d=ok;monta();const nada=()=>{},C=Cena;['init','minis','para','obras','temporal','qualidade','mede','foto','jogadores','anda','salta','tira','estado','dados','foca','modo','marca','margem','mes','oculta'].forEach(n=>o3[n]=ok?C[n]:nada);if(!ok)o3.mede=()=>Promise.resolve(0);
 ['para','obras','qualidade','mede','modo','mes'].forEach(n=>C[n]=o3[n]);['jogadores','estado','tira','foca','marca','margem'].forEach(n=>C[n]=(...a)=>{o3[n](...a);F2[n](...a)});
 C.para=()=>{o3.para();t0++;rola=false;el.classList.remove('temp')};['anda','salta','dados','temporal'].forEach(n=>C[n]=(...a)=>ativa||!ok?A2[n](...a):o3[n](...a));if(!ok)C.foto=foto}
// Imagem para partilhar quando não há 3D
const MAPA=new Image();MAPA.src='img/mapa.webp';
function foto(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),T=Math.min(w,h)-40,u=T/11,X=(w-T)/2,Y=(h-T)/2;x.fillStyle='#3a2417';x.fillRect(0,0,w,h);x.fillStyle='#F7F1E7';x.fillRect(X,Y,T,T);const mp=MAPA.complete&&MAPA.naturalWidth?MAPA:null;if(mp)x.drawImage(mp,X+u,Y+u,T-2*u,T-2*u);else Arte.curvas(x,X,Y,T,T,'#75866A55');CASAS.forEach((q,i)=>{const[l,k]=lc(i),a=X+k*u,b=Y+l*u;Arte.desenha(x,q.art,a+1,b+1,u-2,u-2);if(q.g){x.fillStyle=GRUPOS[q.g].c;x.fillRect(a+1,b+1,u-2,u*.16)}if(S0&&S0.dono[i]>=0){x.strokeStyle=S0.js[S0.dono[i]].cor;x.lineWidth=5;x.strokeRect(a+3,b+3,u-6,u-6)}});return c}
return{liga,cartao,mostra,cabe,mede,get ativa(){return ativa},get tem3d(){return tem3d},set rapido(v){rapido=v},set minis(v){mini=v},set aoTocar(f){tocar=f}}})();
