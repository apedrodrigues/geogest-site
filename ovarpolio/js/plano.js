// Vista simples: o tabuleiro inteiro, plano, com as 40 casas à vista. Partilha os comandos da vista 3D.
const Plano=(()=>{let el,meio,cs=[],pe=[],onde=[],js=[],mini=[],S0=null,ativa=false,rapido=false,tem3d=true,casa=0,quem=0,reserva=150,tocar=()=>{},t0=0;
const o3={};
const dorme=ms=>new Promise(r=>setTimeout(r,rapido?ms*.4:ms));
// linha e coluna de cada casa: a Partida fica em baixo, à direita, e a volta segue para a esquerda
const lc=i=>i<=10?[10,10-i]:i<=20?[20-i,0]:i<=30?[0,i-20]:[i-30,10];
function monta(){el=document.createElement('div');el.id='plano';el.hidden=true;el.setAttribute('role','group');el.setAttribute('aria-label','Tabuleiro');
 el.innerHTML='<div id="tb"><canvas id="pf"></canvas><div id="pm"></div></div>';document.getElementById('palco').after(el);const tb=el.firstChild;meio=el.querySelector('#pm');
 cs=CASAS.map((c,i)=>{const b=document.createElement('button'),[l,k]=lc(i),lado=i<10?'b':i<20?'e':i<30?'t':'d';b.className='pq '+(i%10?lado:'canto');b.style.gridArea=`${l+1}/${k+1}`;if(c.g)b.style.setProperty('--g',GRUPOS[c.g].c);b.innerHTML='<canvas></canvas><i></i><b></b><em></em>';b.tabIndex=-1;b.addEventListener('click',()=>tocar(i));tb.append(b);return b});
 addEventListener('resize',()=>{reserva=150;mede()})}
// Tamanho: aproveita a largura toda do telemóvel e a altura que sobra entre os dois painéis
// Em ecrãs largos, o painel passa para a direita e o tabuleiro usa a altura toda
const lado=()=>innerWidth>=1000&&innerWidth>innerHeight*1.2;
function caixa(){const tp=document.getElementById('topo').getBoundingClientRect().bottom+6,pa=document.getElementById('painel').offsetHeight;if(lado()){const H=innerHeight-tp-14;return{tp,H,W:innerWidth-440,vao:H,cx:(innerWidth-420)/2}}reserva=Math.max(reserva,Math.min(pa,205));const H=innerHeight-tp-reserva-8,W=innerWidth-10;return{tp,H,W,vao:innerHeight-tp-pa-8,cx:innerWidth/2}}
function mede(){if(!el||!ativa)return;const{tp,H,W,vao,cx}=caixa(),w=Math.floor(Math.min(W,H*1.3,980)),h=Math.floor(Math.min(H,W*1.3)),tb=el.firstChild;if(w<120||h<120)return;
 tb.style.width=w+'px';tb.style.height=h+'px';tb.style.left=cx-w/2+'px';document.documentElement.style.setProperty('--px',cx+'px');const cima=tp+Math.max(0,(vao-h)/2);tb.style.top=cima+'px';document.documentElement.style.setProperty('--pc',innerHeight-(cima+h*.84)+'px');
 const k=w+'x'+h;if(tb.dataset.k!==k){tb.dataset.k=k;const d=Math.min(devicePixelRatio||1,2.5);
  cs.forEach((b,i)=>{const c=b.firstChild,a=b.clientWidth,e=b.clientHeight;c.width=a*d;c.height=e*d;Arte.desenha(c.getContext('2d'),CASAS[i].art,0,0,c.width,c.height)});
  const f=el.querySelector('#pf');f.width=w*d;f.height=h*d;const x=f.getContext('2d');x.fillStyle='#F7F1E7';x.fillRect(0,0,f.width,f.height);Arte.curvas(x,0,0,f.width,f.height,'#75866A3d',Math.max(.5,w/900)*d);tb.classList.toggle('larga',cs[1].clientWidth>=52)}
 arruma();cartao()}
function arruma(){if(!ativa)return;const g={};onde.forEach((i,p)=>{if(i>=0)(g[i]=g[i]||[]).push(p)});const t=Math.min(74,Math.max(34,cs[1].clientWidth*1.12));
 onde.forEach((i,p)=>{const e=pe[p];if(!e)return;e.hidden=i<0;if(i<0)return;const b=cs[i],l=g[i],q=l.indexOf(p),n=l.length,x=b.offsetLeft+b.offsetWidth/2+(n>1?(q%2?.28:-.28)*t:0),y=b.offsetTop+b.offsetHeight/2+(n>2?(Math.floor(q/2)-(Math.ceil(n/2)-1)/2)*.42*t:0);e.style.width=e.style.height=t+'px';e.style.transform=`translate(${x-t/2}px,${y-t*.62}px)`;e.classList.toggle('vez',p===quem);e.style.zIndex=p===quem?6:5})}
function cartao(){if(!ativa||!S0)return;const c=CASAS[casa],d=S0.dono[casa],j=js[quem];let e;
 if(c.g){e=d<0?`Livre, ${Motor.eur(c.p)}`:S0.hip[casa]?`Hipotecada, de ${S0.js[d].nome}`:`De ${S0.js[d].nome}${S0.casas[casa]===5?', com hotel':S0.casas[casa]?`, ${S0.casas[casa]} ${S0.casas[casa]>1?'casas':'casa'}`:''}`}
 else e=c.tipo==='taxa'?`Paga ${Motor.eur(c.v)}`:c.tipo==='parque'?`Pote: ${Motor.eur(S0.pote)}`:c.tipo==='partida'?`Recebe ${Motor.eur(ECON.partida)}`:'Casa especial';
 const m=meio.querySelector('.pl');if(!m){meio.innerHTML='<div class="dd" aria-hidden="true"><span></span><span></span></div><button class="pl"><canvas></canvas><i></i><b></b><small></small></button>';meio.querySelector('.pl').addEventListener('click',()=>tocar(casa));pinta2(S0.dados||[1,1])}
 const q=meio.querySelector('.pl'),k=q.firstChild,w=k.clientWidth*2||400;k.width=w;k.height=w*.6;Arte.desenha(k.getContext('2d'),c.art,0,0,k.width,k.height);q.children[1].style.background=c.g?GRUPOS[c.g].c:'transparent';q.children[2].textContent=c.curto||c.n;q.children[3].textContent=(j?j.nome+' está aqui. ':'')+e}
const PT={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function pinta2(v){meio.querySelectorAll('.dd span').forEach((s,i)=>s.innerHTML=[...Array(9)].map((_,k)=>`<u${PT[v[i]].includes(k)?' class="on"':''}></u>`).join(''))}
const F2={
 jogadores(l,posi){js=l;onde=posi.slice();l.forEach((j,i)=>{if(j.fora)onde[i]=-1});pe.forEach(e=>e.remove());pe=l.map(j=>{const e=document.createElement('img');e.className='pn';e.alt='';e.src=mini[PECAS.findIndex(p=>p[0]===j.peca)];e.style.setProperty('--c',j.cor);el.firstChild.append(e);return e});mede()},
 estado(S){S0=S;if(S.dados&&meio.firstChild)pinta2(S.dados);cs.forEach((b,i)=>{const d=S.dono[i],c=CASAS[i],h=S.casas[i];b.classList.toggle('dn',d>=0);if(d>=0)b.style.setProperty('--d',S.js[d].cor);b.classList.toggle('hp',!!S.hip[i]);b.children[2].textContent=h===5?'H':h||'';b.children[3].textContent=c.g?c.p:'';b.setAttribute('aria-label',`${c.curto||c.n}${c.g?d>=0?', de '+S.js[d].nome:', livre, '+c.p+' Ovarins':''}`)});mede()},
 tira(p){onde[p]=-1;arruma()},
 foca(p,i){quem=p;casa=i??onde[p];if(casa<0)casa=0;arruma();cartao()},
 marca(i){cs.forEach((b,k)=>b.classList.toggle('mk',k===i))},
 margem(){mede()}};
const A2={
 async anda(p,de,q,som){const d=Math.sign(q),n=Math.abs(q),g=++t0;quem=p;for(let k=1;k<=n;k++){onde[p]=casa=(de+d*k+40)%40;arruma();pe[p]&&pe[p].animate&&pe[p].animate([{translate:'0 0'},{translate:'0 -12px'},{translate:'0 0'}],{duration:150});await dorme(n>14?75:n>8?120:170);if(g!==t0)return;som&&som()}cartao()},
 async salta(p,i){quem=p;onde[p]=casa=i;arruma();await dorme(650);cartao()},
 async dados(a,b){cartao();const d=meio.querySelector('.dd');d.classList.add('rola');for(let k=0;k<8;k++){pinta2([1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)]);await dorme(85)}pinta2([a,b]);d.classList.remove('rola');await dorme(420)},
 async temporal(){el.classList.add('temp');await dorme(2600);el.classList.remove('temp')}};
function mostra(v){ativa=!!v;el.hidden=!ativa;document.body.classList.toggle('plano',ativa);o3.oculta&&o3.oculta(ativa);if(ativa){el.firstChild.dataset.k='';mede()}}
// Há espaço para o tabuleiro inteiro?
const cabe=()=>{const{H,W}=caixa();return H>=290&&W>=300};
// Liga esta vista aos comandos que o jogo já dá à vista 3D
function liga(ok){tem3d=ok;monta();const nada=()=>{},C=Cena;['init','minis','para','obras','temporal','qualidade','mede','foto','jogadores','anda','salta','tira','estado','dados','foca','modo','marca','margem','mes','oculta'].forEach(n=>o3[n]=ok?C[n]:nada);if(!ok)o3.mede=()=>Promise.resolve(0);
 ['para','obras','qualidade','mede','modo','mes'].forEach(n=>C[n]=o3[n]);['jogadores','estado','tira','foca','marca','margem'].forEach(n=>C[n]=(...a)=>{o3[n](...a);F2[n](...a)});
 C.para=()=>{o3.para();t0++;el.classList.remove('temp')};['anda','salta','dados','temporal'].forEach(n=>C[n]=(...a)=>ativa||!ok?A2[n](...a):o3[n](...a));if(!ok)C.foto=foto}
// Imagem para partilhar quando não há 3D
function foto(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),T=Math.min(w,h)-40,u=T/11,X=(w-T)/2,Y=(h-T)/2;x.fillStyle='#3a2417';x.fillRect(0,0,w,h);x.fillStyle='#F7F1E7';x.fillRect(X,Y,T,T);Arte.curvas(x,X,Y,T,T,'#75866A55');CASAS.forEach((q,i)=>{const[l,k]=lc(i),a=X+k*u,b=Y+l*u;Arte.desenha(x,q.art,a+1,b+1,u-2,u-2);if(q.g){x.fillStyle=GRUPOS[q.g].c;x.fillRect(a+1,b+1,u-2,u*.16)}if(S0&&S0.dono[i]>=0){x.strokeStyle=S0.js[S0.dono[i]].cor;x.lineWidth=5;x.strokeRect(a+3,b+3,u-6,u-6)}});return c}
return{liga,mostra,cabe,mede,get ativa(){return ativa},get tem3d(){return tem3d},set rapido(v){rapido=v},set minis(v){mini=v},set aoTocar(f){tocar=f}}})();
