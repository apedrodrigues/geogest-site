// Cena 3D: mesa, tabuleiro, maquete do concelho, peões, casas e dados.
const Cena=(()=>{
const T=window.THREE,V=(x,y,z)=>new T.Vector3(x,y,z);
let leve=false,arvores=[],obrasM=null,chuva,tempest=0,ren,cam,cena,cenaD,camD,sol,agua,espuma,comboio,rota,barcos=[],peoes=[],casasG,donosG,tela,aoTocar=()=>{},ativo=0,destaque,gaivotas=[];
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const vista={modo:'segue',az:0,pol:.8,dist:13,alvo:V(0,0,0),az2:0,pol2:.8,dist2:13,alvo2:V(0,0,0),casa:0,livre:false};
const mat=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:.6,...o});
const tex=(k,srgb=true)=>{const t=new T.CanvasTexture(k);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const tela2=(w,h,f)=>{const k=document.createElement('canvas');k.width=w;k.height=h;f(k.getContext('2d'),w,h);return k};
const M=(g,m,x=0,y=0,z=0,sombra=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sombra;o.receiveShadow=true;return o};
// ruído
const hs=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const ru=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return(hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v};
const fbm=(x,y)=>ru(x,y)*.55+ru(x*2.1,y*2.1)*.28+ru(x*4.3,y*4.3)*.17;
const pas=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// geografia esquemática (lon/lat -> maquete de 9x9)
const geo=(lo,la)=>[(lo+8.72)/.19*9-4.5,4.5-(la-40.805)/.18*9];
const COSTA=[[40.985,-8.650],[40.96,-8.655],[40.94,-8.659],[40.92,-8.665],[40.877,-8.679],[40.85,-8.686],[40.805,-8.695]].map(([a,o])=>geo(o,a));
const costaX=z=>{for(let i=1;i<COSTA.length;i++)if(z<=COSTA[i][1]||i===COSTA.length-1){const[a,b]=[COSTA[i-1],COSTA[i]],t=(z-a[1])/(b[1]-a[1]);return a[0]+(b[0]-a[0])*t}};
const RIA=[[[-8.657,40.80,.42],[-8.654,40.828,.32],[-8.652,40.845,.17],[-8.651,40.860,.08]],[[-8.652,40.840,.1],[-8.645,40.848,.06],[-8.636,40.852,.05]],[[-8.655,40.826,.12],[-8.640,40.829,.08],[-8.622,40.828,.05]],[[-8.655,40.812,.12],[-8.636,40.812,.09]],[[-8.6545,40.972,.03],[-8.648,40.969,.12],[-8.642,40.968,.17],[-8.637,40.965,.1]]].map(l=>l.map(([o,a,w])=>[...geo(o,a),w]));
const dRia=(x,z)=>{let m=9;for(const l of RIA)for(let i=1;i<l.length;i++){const[a,b]=[l[i-1],l[i]],dx=b[0]-a[0],dz=b[1]-a[1];let t=((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz);t=Math.max(0,Math.min(1,t));const d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)-(a[2]+(b[2]-a[2])*t);if(d<m)m=d}return m};
const VILAS=[['Esmoriz',-8.628,40.957,.62,70],['Cortegaça',-8.624,40.942,.42,40],['Maceda',-8.612,40.927,.42,36],['Arada',-8.585,40.902,.4,28],['São João',-8.600,40.866,.42,38],['Ovar',-8.624,40.860,.72,120],['S. Vicente de Pereira',-8.553,40.873,.38,24],['Válega',-8.584,40.835,.46,42],['Furadouro',-8.674,40.877,.36,44]].map(([n,o,a,r,q])=>{const[x,z]=geo(o,a);return{n,x,z,r,q}});
const dVila=(x,z)=>{let m=9;for(const v of VILAS){const d=Math.hypot(x-v.x,(z-v.z)*(v.n==='Furadouro'?.6:1))/v.r;if(d<m)m=d}return m};
const LINHA=[[-8.578,40.803],[-8.590,40.833],[-8.606,40.848],[-8.617,40.862],[-8.612,40.895],[-8.615,40.925],[-8.625,40.943],[-8.631,40.958],[-8.633,40.987]].map(([o,a])=>geo(o,a));
const aresta=(x,z)=>pas(4.5,4.15,Math.max(Math.abs(x),Math.abs(z)));
function alt(x,z){const d=x-costaX(z),r=dRia(x,z);let h=d<0?Math.max(-.16,d*.28):Math.min(.05,d*.16)+Math.exp(-(((d-.3)/.09)**2))*.045*(.6+ru(z*5,x*3));
 if(d>.2)h+=pas(1.2,6,d)*(.1+.62*fbm(x*.7+3,z*.7)**1.4)*pas(2.8,6.2,d+.2)+.015*fbm(x*3,z*3);
 const v=pas(1.15,.7,dVila(x,z));if(d>.2)h=h*(1-v*.35);
 if(r<.14&&d>.1)h=Math.min(h,-.05+pas(0,.14,r)*(h+.05));
 return d<0?h:h*(.25+.75*aresta(x,z))}
function init(k,falha){tela=k;
 try{ren=new T.WebGLRenderer({canvas:k,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){falha&&falha();return false}
 ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;
 cena=new T.Scene();cena.background=new T.Color('#24150d');cena.fog=new T.Fog('#24150d',48,95);cam=new T.PerspectiveCamera(38,1,.1,120);
 // ambiente para reflexos
 const amb=new T.Scene();amb.add(new T.Mesh(new T.SphereGeometry(20,24,16),new T.MeshBasicMaterial({side:T.BackSide,map:tex(tela2(64,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff6e6');g.addColorStop(.45,'#c9b69c');g.addColorStop(.55,'#6b4d36');g.addColorStop(1,'#2a1a10');c.fillStyle=g;c.fillRect(0,0,w,h)}))})));
 for(const[x,z]of[[-9,-6],[9,-4],[0,10]]){const l=new T.Mesh(new T.PlaneGeometry(6,5),new T.MeshBasicMaterial({color:new T.Color(5,4.8,4.4),side:T.DoubleSide}));l.position.set(x,9,z);l.lookAt(0,0,0);amb.add(l)}
 const pm=new T.PMREMGenerator(ren);cena.environment=pm.fromScene(amb,.03).texture;
 cena.add(new T.HemisphereLight('#fff3dc','#5a3c26',.55));sol=new T.DirectionalLight('#fff0d2',2.5);sol.position.set(-7,12,-5);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);Object.assign(sol.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:32});sol.shadow.bias=-.0006;sol.shadow.normalBias=.02;cena.add(sol);
 mesa();tabuleiro();maquete();
 casasG=new T.Group();donosG=new T.Group();cena.add(casasG,donosG);
 destaque=new T.Mesh(new T.RingGeometry(.62,.72,4,1,Math.PI/4),new T.MeshBasicMaterial({color:'#ffd23f',transparent:true,depthWrite:false}));destaque.rotation.x=-Math.PI/2;destaque.visible=false;cena.add(destaque);
 dadosInit();gestos();addEventListener('resize',tam);new ResizeObserver(tam).observe(k.parentElement);tam();ciclo(0);return true}
function mesa(){const k=tela2(1024,1024,(c,w,h)=>{for(let t=0;t<6;t++){const x=t*w/6;c.fillStyle=['#5a3520','#643d25','#54301c','#6a4329','#5d3822','#583320'][t];c.fillRect(x,0,w/6,h);for(let i=0;i<150;i++){c.strokeStyle=`rgba(${i%3?28:150},${i%3?14:96},${i%3?6:58},${.05+hs(i,t)*.13})`;c.lineWidth=.6+hs(t,i)*2;c.beginPath();const a=x+hs(i,t+3)*w/6;c.moveTo(a,0);for(let y=0;y<=h;y+=64)c.lineTo(Math.min(x+w/6-1,Math.max(x+1,a+Math.sin(y*.0123*Math.floor(1+hs(t,i)*3)/2)*5)),y);c.stroke()}c.fillStyle='#1c0e07aa';c.fillRect(x,0,2.5,h)}});
 const t=tex(k);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(5,5);const m=M(new T.CircleGeometry(40,48),new T.MeshStandardMaterial({map:t,roughness:.42}),0,-.34,0,false);m.rotation.x=-Math.PI/2;cena.add(m)}
function tabuleiro(){const madeira=mat('#3b2013',{roughness:.35});
 const aro=(e,h,m,y)=>{const s=new T.Shape(),q=4.5,f=new T.Path();s.moveTo(-e,-e);s.lineTo(e,-e);s.lineTo(e,e);s.lineTo(-e,e);f.moveTo(-q,-q);f.lineTo(-q,q);f.lineTo(q,q);f.lineTo(q,-q);s.holes.push(f);const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);cena.add(M(g,m,0,y,0))};
 aro(6.375,.26,madeira,-.33);aro(6.22,.12,mat('#244B43',{roughness:.5}),-.125);
 const U=Math.min(innerWidth<700?300:380,Math.floor(ren.capabilities.maxTextureSize/10.65));
 for(let l=0;l<4;l++){const g=new T.PlaneGeometry(10.65,1.65);g.rotateX(-Math.PI/2);g.translate(.825,.004,5.325);const m=new T.Mesh(g,new T.MeshStandardMaterial({map:tex(Arte.faixa(l,U)),roughness:.78,envMapIntensity:.55}));m.receiveShadow=true;m.rotation.y=-l*Math.PI/2;cena.add(m)}
 // faixas de cor esmaltadas, em relevo
 const fx={};CASAS.forEach((c,i)=>{if(c.g&&GRUPOS[c.g].casa)(fx[c.g]=fx[c.g]||[]).push(i)});const fs=new T.Shape(),fw=.475,fh=.145,fr=.02;fs.moveTo(-fw+fr,-fh);fs.lineTo(fw-fr,-fh);fs.quadraticCurveTo(fw,-fh,fw,-fh+fr);fs.lineTo(fw,fh-fr);fs.quadraticCurveTo(fw,fh,fw-fr,fh);fs.lineTo(-fw+fr,fh);fs.quadraticCurveTo(-fw,fh,-fw,fh-fr);fs.lineTo(-fw,-fh+fr);fs.quadraticCurveTo(-fw,-fh,-fw+fr,-fh);const fg=new T.ExtrudeGeometry(fs,{depth:.016,bevelEnabled:true,bevelSize:.007,bevelThickness:.007,bevelSegments:3});fg.rotateX(-Math.PI/2);
 for(const g in fx){const o=new T.InstancedMesh(fg,Modelos.M(GRUPOS[g].c,{roughness:.5,envMapIntensity:.35}),fx[g].length),d=new T.Object3D();fx[g].forEach((i,k)=>{const q=lugar(i),c=Math.cos(q.a),n=Math.sin(q.a),x=5-q.n,z=4.675;d.position.set(x*c+z*n,.006,-x*n+z*c);d.rotation.set(0,q.a,0);d.updateMatrix();o.setMatrixAt(k,d.matrix)});o.receiveShadow=true;o.castShadow=true;o.frustumCulled=false;cena.add(o)}
 const lat=mat('#d9b25c',{metalness:.9,roughness:.28});for(let l=0;l<4;l++){const a=M(new T.BoxGeometry(9.06,.09,.06),lat,0,.03,4.5),b=M(new T.BoxGeometry(12.5,.05,.09),lat,0,-.02,6.21);const g=new T.Group();g.add(a,b);g.rotation.y=l*Math.PI/2;cena.add(g)}}
function inst(g,m,arr,cor){const o=new T.InstancedMesh(g,m,arr.length),d=new T.Object3D(),c=new T.Color();arr.forEach((a,i)=>{d.position.set(a.x,a.y,a.z);d.rotation.set(0,a.r||0,0);d.scale.set(a.sx||a.s||1,a.sy||a.s||1,a.sz||a.s||1);d.updateMatrix();o.setMatrixAt(i,d.matrix);if(cor)o.setColorAt(i,c.set(a.c))});o.castShadow=o.receiveShadow=true;o.frustumCulled=false;cena.add(o);return o}
function telhado(w,h,d){const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(0,h);s.lineTo(w/2,0);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g}
function maquete(){const N=200,g=new T.PlaneGeometry(9,9,N,N);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,alt(p.getX(i),p.getZ(i)));g.computeVertexNormals();
 const Q=innerWidth<700?512:768;const k=tela2(Q,Q,(c)=>{const im=c.createImageData(Q,Q),D=im.data;for(let j=0;j<Q;j++)for(let i=0;i<Q;i++){const x=(i+.5)/Q*9-4.5,z=(j+.5)/Q*9-4.5,d=x-costaX(z),r=dRia(x,z),n=ru(x*22,z*22),b=fbm(x*3,z*3);let q;
  if(d<.24+.05*b){q=[226,203,152];if(d<.03)q=[196,170,120]}
  else if(r<.05)q=[128,118,78];else if(r<.17&&z>1.2)q=[126,142,72];
  else{const f=dVila(x,z),pinh=d<1.25+.5*b&&z<2.4;
   if(pinh)q=[62,88,48];else{const a=.5,cx=Math.floor((x+z*.35+b*.12)*4.4),cz=Math.floor((z-x*.3+b*.1)*(5+hs(cx,9)*4)),h=hs(cx,cz);q=h<.3?[134,160,78]:h<.5?[166,172,92]:h<.65?[196,176,104]:h<.85?[104,140,66]:[84,116,58];if(x>2.6+b)q=h<.6?[72,104,56]:[112,136,70]}
   if(f<1){const w=pas(1,.5,f)*.75;q=q.map((v,s)=>v*(1-w)+[196,186,166][s]*w)}}
  const e=(.86+n*.24);const o=(j*Q+i)*4;D[o]=q[0]*e;D[o+1]=q[1]*e;D[o+2]=q[2]*e;D[o+3]=255}c.putImageData(im,0,0);
  const px=v=>(v+4.5)/9*Q;c.lineCap='round';c.lineJoin='round';const via=(l,cor,w)=>{c.strokeStyle=cor;c.lineWidth=w*Q/768;c.beginPath();l.forEach((a,i)=>c[i?'lineTo':'moveTo'](px(a[0]),px(a[1])));c.stroke()};
  const v=n=>{const a=VILAS.find(q=>q.n===n);return[a.x,a.z]};for(const l of[[v('Furadouro'),v('Ovar'),v('São João'),v('S. Vicente de Pereira')],[geo(-8.60,40.80),v('Válega'),v('Ovar'),v('Maceda'),v('Cortegaça'),v('Esmoriz'),geo(-8.632,40.987)],[v('São João'),v('Arada'),v('Maceda')]]){via(l,'#8d8472',7);via(l,'#d6cdb8',4)}
  via(LINHA,'#6d5c4a',8);via(LINHA,'#c9ccd0',3);via(LINHA,'#5a4a3a',1.4)});
 const ter=new T.Mesh(g,new T.MeshStandardMaterial({map:tex(k),roughness:.95}));ter.receiveShadow=true;ter.castShadow=true;cena.add(ter);
 // água
 const nk=tela2(256,256,(c)=>{const im=c.createImageData(256,256),h=(x,y)=>{let s=0;for(const[a,b,w]of[[3,1,1],[-2,4,.8],[5,-3,.6],[7,6,.4],[-9,5,.3],[11,-2,.25]])s+=Math.sin((x*a+y*b)/256*6.2832)*w;return s};for(let y=0;y<256;y++)for(let x=0;x<256;x++){const o=(y*256+x)*4;im.data[o]=128+(h(x-1,y)-h(x+1,y))*90;im.data[o+1]=128+(h(x,y-1)-h(x,y+1))*90;im.data[o+2]=255;im.data[o+3]=255}c.putImageData(im,0,0)});
 const nt=tex(nk,false);nt.wrapS=nt.wrapT=T.RepeatWrapping;nt.repeat.set(5,5);agua=new T.Mesh(new T.PlaneGeometry(8.98,8.98),new T.MeshStandardMaterial({color:'#2a9cc2',roughness:.2,metalness:0,envMapIntensity:.45,normalMap:nt,normalScale:new T.Vector2(.5,.5),transparent:true,opacity:.74}));agua.rotation.x=-Math.PI/2;agua.position.y=-.012;agua.receiveShadow=true;cena.add(agua);
 cena.add(M(new T.BoxGeometry(9,.02,9),mat('#1d7fa3',{envMapIntensity:.5}),0,-.165+.13-.14,0,false));
 // espuma ao longo da costa
 const fg=new T.BufferGeometry(),ps=[],uv=[],ix=[];for(let i=0;i<=90;i++){const z=-4.48+i/90*8.96,x=costaX(z)+Math.sin(z*5)*.02;ps.push(x-.5,-.004,z,x+.05,.006,z);uv.push(0,i/9,1,i/9);if(i<90){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}}
 fg.setAttribute('position',new T.Float32BufferAttribute(ps,3));fg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));fg.setIndex(ix);
 const ft=tex(tela2(128,128,(c)=>{for(let l=0;l<3;l++)for(let y=0;y<128;y+=1){const x=20+l*42+Math.sin(y/128*6.283*2+l)*5+Math.sin(y/128*6.283*5)*2;c.fillStyle=`rgba(255,255,255,${.35+l*.22})`;c.fillRect(x,y,3+l*2+hs(y,l)*4,1.2);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(x-14,y,16,1.2)}}));ft.wrapS=ft.wrapT=T.RepeatWrapping;
 espuma=new T.Mesh(fg,new T.MeshBasicMaterial({map:ft,transparent:true,depthWrite:false,side:T.DoubleSide}));cena.add(espuma);
 // povoações
 const corpo=[],tel=[],cores=['#f7f0e2','#fbf7ee','#efe0c4','#f3d9c4','#cfdcec','#dfe9f4','#f6e7ae'];let s=1;const al=()=>hs(s++,7.3);
 for(const v of VILAS){let q=0,t=0;while(q<v.q&&t++<900){const a=al()*6.283,r=Math.sqrt(al())*v.r;const x=v.x+Math.cos(a)*r*(v.n==='Furadouro'?.7:1),z=v.z+Math.sin(a)*r*(v.n==='Furadouro'?1.5:1);if(Math.max(Math.abs(x),Math.abs(z))>4.3||x-costaX(z)<.27||dRia(x,z)<.06)continue;if(corpo.some(c=>Math.hypot(c.x-x,c.z-z)<.085))continue;
   const h=.05+al()*.045+(v.n==='Ovar'||v.n==='Furadouro'||v.n==='Esmoriz'?al()*.05:0),w=.06+al()*.03,d=.06+al()*.05,rr=Math.round(al()*3)*Math.PI/2+al()*.3,y=alt(x,z)-.01;corpo.push({x,y:y+h/2,z,r:rr,sx:w,sy:h,sz:d,c:cores[al()*7|0]});tel.push({x,y:y+h,z,r:rr,sx:w*1.18,sy:.035,sz:d*1.15,c:['#c2573a','#b54d33','#cf6a45'][al()*3|0]});q++}}
 const cj=tex(tela2(128,128,(c)=>{c.fillStyle='#fff';c.fillRect(0,0,128,128);c.fillStyle='#0000001c';c.fillRect(0,116,128,12);for(const x of[22,78])for(const y of[18,66]){c.fillStyle='#e8dfca';c.fillRect(x-4,y-4,36,42);c.fillStyle='#3b556e';c.fillRect(x,y,28,34);c.fillStyle='#8fb4cf';c.fillRect(x,y,12,15)}c.fillStyle='#7a3a28';c.fillRect(78,64,28,64)}));inst(new T.BoxGeometry(1,1,1),mat('#fff',{roughness:.8,map:cj}),corpo,true);inst(telhado(1,1,1),mat('#fff',{roughness:.8}),tel,true);
 // árvores
 const tr=[],co=[];let q=0,t=0;const alvo=innerWidth<700?1000:1500;while(q<alvo&&t++<16000){const z=al()*8.7-4.35,norte=al()<.8,x=norte?costaX(z)+.36+al()*1.15:al()*8.6-4.3,d=x-costaX(z);if(Math.max(Math.abs(x),Math.abs(z))>4.36||d<.33||dRia(x,z)<.13||dVila(x,z)<1.02||(norte&&z>2.2)||(!norte&&fbm(x*1.5,z*1.5)<.52))continue;const e=.75+al()*.6,y=alt(x,z);tr.push({x,y:y+.045*e,z,s:e});co.push({x,y:y+.105*e,z,r:al()*6,sx:e,sy:e*(norte?.8:1),sz:e,c:norte?['#2c5a35','#356a3c','#264f30'][al()*3|0]:['#4b7a38','#5b8a41','#3f6b34'][al()*3|0]});q++}
 arvores.push(inst(new T.CylinderGeometry(.006,.009,.09,5),mat('#5d4230'),tr));const cg=new T.IcosahedronGeometry(.05,1),cp=cg.attributes.position;for(let i=0;i<cp.count;i++){const f=.85+hs(cp.getX(i)*90,cp.getY(i)*90+cp.getZ(i)*40)*.3;cp.setXYZ(i,cp.getX(i)*f,cp.getY(i)*f*.9,cp.getZ(i)*f)}cg.computeVertexNormals();arvores.push(inst(cg,mat('#fff',{roughness:.95,flatShading:true}),co,true));
 // igrejas e marcos
 const ig=(n,art,dx,dz,e,torres,face)=>{const v=VILAS.find(q=>q.n===n),x=v.x+dx,z=v.z+dz,G=new T.Group();const az=n==='Válega'?tex(tela2(128,128,(c)=>{Arte.desenha(c,'igval',-40,-10,260,190)})):null;const cor=n==='Válega'?'#d98a45':'#f4f4f0';
  const fach=tela2(256,256,(c)=>{const a=n==='Válega';c.drawImage(Arte.azulejo(a?'#c8642d':'#2a5cb5',a?'#f0c66a':'#f6f8fc',64),0,0);const p=c.createPattern(Arte.azulejo(a?'#2f7fb4':'#2a5cb5',a?'#f0c66a':'#f6f8fc',32),'repeat');c.fillStyle=p;c.fillRect(0,0,256,256);c.fillStyle='#5b2a1e';c.beginPath();c.arc(128,176,26,Math.PI,0);c.lineTo(154,256);c.lineTo(102,256);c.fill();c.fillStyle='#2b3d52';for(const q of[52,178])c.fillRect(q,96,26,44);c.beginPath();c.arc(128,82,20,0,7);c.fill()});
  const mf=new T.MeshStandardMaterial({map:tex(fach),roughness:.35}),mb=mat('#f5efe0');G.add(M(new T.BoxGeometry(.2,.17,.36),[mb,mb,mb,mb,mf,mb],0,.085,0));const tt=M(telhado(.23,.09,.37),mat('#b94f34'),0,.17,0);G.add(tt);
  const fr=M(telhado(.2,.12,.02),mf,0,.17,.18);G.add(fr);(torres===2?[-.13,.13]:[-.14]).forEach(q=>{G.add(M(new T.BoxGeometry(.075,.3,.075),mf,q,.15,.15));const br=mat('#f6f4ee',{roughness:.5});if(n==='Cortegaça'){G.add(M(new T.ConeGeometry(.052,.17,4),br,q,.385,.15));G.children.at(-1).rotation.y=Math.PI/4}else{const e2=n==='Válega'?.8:1;const d=M(new T.SphereGeometry(.04*e2,14,10),br,q,.31,.15);d.scale.y=1.35;G.add(d,M(new T.ConeGeometry(.012,.05,8),br,q,.31+.07*e2,.15))}});G.add(M(new T.BoxGeometry(.006,.06,.006),mat('#333'),0,.32,.18));
  G.position.set(x,alt(x,z)-.01,z);G.rotation.y=face;G.scale.setScalar(e);cena.add(G)};
 ig('Válega','',.08,.06,1.25,1,-Math.PI/2);ig('Ovar','',.32,.02,1.15,2,-Math.PI/2);ig('Cortegaça','',0,-.05,1.15,2,-Math.PI/2);
 // obras coletivas: cada uma cresce com o dinheiro investido
 const seg=(pts,passo)=>{const o=[];for(let i=1;i<pts.length;i++){const[a,b]=[pts[i-1],pts[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/passo));for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n,Math.atan2(b[0]-a[0],b[1]-a[1])])}return o};
 const pass=seg([geo(-8.6525,40.962),geo(-8.6495,40.9655),geo(-8.6455,40.9625),geo(-8.639,40.961),geo(-8.6365,40.968),geo(-8.640,40.9735),geo(-8.6465,40.9745),geo(-8.651,40.9715)],.035);
 const tabuas=inst(new T.BoxGeometry(.075,.012,.026),mat('#d9a566'),pass.map(([x,z,r])=>({x,z,y:Math.max(.03,alt(x,z)+.03),r})));const guardas=inst(new T.BoxGeometry(.006,.045,.006),mat('#8a5f34'),pass.filter((_,i)=>i%3===0).flatMap(([x,z,r])=>[-1,1].map(q=>({x:x+Math.cos(r)*.036*q,z:z-Math.sin(r)*.036*q,y:Math.max(.03,alt(x,z)+.03)+.02,r}))));
 const du=[];for(let i=0;i<=170;i++){const z=-4.1+i/170*7.2;du.push([costaX(z)+.24+(i%2)*.035,z])}
 const estacas=inst(new T.BoxGeometry(.008,.07,.012),mat('#c89a5e'),du.map(([x,z])=>({x,z,y:alt(x,z)+.03})));const ervas=inst(new T.ConeGeometry(.022,.075,5),mat('#7fa04a',{flatShading:true}),du.map(([x,z],i)=>({x:x+.07+hs(i,3)*.07,z:z+hs(i,5)*.03,y:alt(x+.09,z)+.035,s:.8+hs(i,8)*.7})));
 const cic=seg([[VILAS[5].x-.5,VILAS[5].z-.05],geo(-8.650,40.8665),geo(-8.662,40.8725),[VILAS[8].x+.22,VILAS[8].z+.08]],.03).concat(seg([geo(-8.6555,40.868),geo(-8.6535,40.8615)],.03));
 const pista=inst(new T.BoxGeometry(.05,.012,.034),mat('#d8453a'),cic.map(([x,z,r])=>({x,z,y:Math.max(.02,alt(x,z))+.012,r})));obrasM=[[tabuas,guardas],[estacas,ervas],[pista]];obrasM.flat().forEach(m=>{m.userData.n=m.count;m.count=0});
 const cp0=[];for(let i=0;i<500;i++){const x=hs(i,1)*16-8,z=hs(i,2)*16-8,y=hs(i,3)*8;cp0.push(x,y,z,x+.06,y-.35,z+.02)}const cgm=new T.BufferGeometry();cgm.setAttribute('position',new T.Float32BufferAttribute(cp0,3));chuva=new T.LineSegments(cgm,new T.LineBasicMaterial({color:'#dbe8f2',transparent:true,opacity:.55}));chuva.visible=false;cena.add(chuva);
 // nomes
 for(const v of VILAS){const k2=tela2(512,96,(c)=>{c.font='700 46px Montserrat,system-ui,sans-serif';const w=c.measureText(v.n).width+44;c.fillStyle='#F5EBDDf0';c.beginPath();c.roundRect(256-w/2,10,w,72,36);c.fill();c.fillStyle='#244B43';c.textAlign='center';c.fillText(v.n,256,64)});const sp=new T.Sprite(new T.SpriteMaterial({map:tex(k2),depthWrite:false,transparent:true}));sp.scale.set(1.25,.234,1);sp.position.set(v.x+(v.n==='Furadouro'?.1:0),.62+Math.max(0,alt(v.x,v.z)),v.z);cena.add(sp);v.sp=sp}
 // comboio
 rota=new T.CatmullRomCurve3(LINHA.map(([x,z])=>V(x,Math.max(.02,alt(x,z))+.045,z)));for(const p2 of rota.points)p2.clampScalar(-4.42,4.42);comboio=[];for(let i=0;i<4;i++){const o=new T.Group();o.add(M(new T.BoxGeometry(.06,.06,.2),mat('#f2f4f6',{roughness:.3}),0,.03,0),M(new T.BoxGeometry(.062,.014,.2),mat('#1f9a5a'),0,.018,0),M(new T.BoxGeometry(.062,.016,.17),mat('#1d2b3a',{roughness:.1}),0,.042,0));if(!i)o.add(M(new T.BoxGeometry(.06,.05,.03),mat('#f7c61b'),0,.026,.11));cena.add(o);comboio.push(o)}
 for(const[lo,la,e,r]of[[-8.652,40.835,.3,.4],[-8.657,40.818,.34,-.3],[-8.644,40.849,.22,1.2]]){const[x,z]=geo(lo,la),b=barcoMesh('#d3202f',true);b.scale.setScalar(e);b.position.set(x,.0,z);b.rotation.y=r;b.userData={x,z,r};cena.add(b);barcos.push(b)}
 const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.09,.02,-.02,.09,.02,.02,0,0,0,-.09,.02,.02,-.09,.02,-.02],3));for(let i=0;i<5;i++){const b=new T.Mesh(gg,new T.MeshBasicMaterial({color:'#fff',side:T.DoubleSide}));cena.add(b);gaivotas.push(b)}}
const barcoMesh=Modelos.barco,peao=Modelos.peao;
// ---- posições
function lugar(i){const l=Math.floor(i/10),n=i%10,x=n?5-n:5.325,z=5.325,a=-l*Math.PI/2;return{l,n,a,p:V(x*Math.cos(a)+z*Math.sin(a),0,-x*Math.sin(a)+z*Math.cos(a))}}
const desl=(k,t)=>{if(t<2)return[0,.12];const c=t<=4?2:t<=6?3:4,li=Math.ceil(t/c),w=t<=4?.42:t<=6?.3:.24;return[(k%c-(c-1)/2)*w,.12+((k/c|0)-(li-1)/2)*(li>2?.34:.42)]};
function pos(i,k,t){const q=lugar(i),[dx,dz]=desl(k,t),c=Math.cos(q.a),s=Math.sin(q.a);return q.p.clone().add(V(dx*c+dz*s,.005,-dx*s+dz*c))}
let onde=[];
function arruma(ime){const g={};onde.forEach((i,p)=>{if(i>=0)(g[i]=g[i]||[]).push(p)});for(const i in g)g[i].forEach((p,k)=>{const d=pos(+i,k,g[i].length);const P=peoes[p];P.rotation.y=lugar(+i).a;const e=1.32*(g[i].length>6?.72:g[i].length>2?.85:1);P.scale.setScalar(e);if(ime)P.position.copy(d);else anim(260,t=>P.position.lerpVectors(P.userData.de,d,t),()=>P.userData.de=P.position.clone());P.userData.de=ime?d:P.position.clone()})}
function jogadores(js,posi){peoes.forEach(p=>cena.remove(p));peoes=js.map(j=>{const p=peao(j.peca,j.cor);cena.add(p);return p});onde=posi.slice();js.forEach((j,i)=>{if(j.fora){onde[i]=-1;peoes[i].visible=false}});arruma(true)}
const anims=[];const anim=(ms,f,fim)=>{if(calmo)ms=Math.min(ms,30);else if(rapido)ms*=.35;anims.push({t0:performance.now(),ms,f,fim})};let rapido=false;
const espera=(ms,f)=>new Promise(r=>anim(ms,f,r));const suave=t=>t<.5?2*t*t:1-((-2*t+2)**2)/2;
async function anda(p,de,q,som){const P=peoes[p],d=Math.sign(q),n=Math.abs(q);foca(p,de);for(let k=1;k<=n;k++){const i=(de+d*k+40)%40,a=P.position.clone(),b=pos(i,0,1),r0=P.rotation.y;let r1=lugar(i).a;while(r1-r0>Math.PI)r1-=6.28319;while(r1-r0<-Math.PI)r1+=6.28319;onde[p]=i;vista.casa=i;if(!vista.livre)alvo();const v=n>14?70:n>8?120:165;await espera(v,t=>{P.position.lerpVectors(a,b,t);P.position.y+=Math.sin(t*Math.PI)*.42;P.rotation.y=r0+(r1-r0)*t});som&&som()}arruma()}
async function salta(p,i){const P=peoes[p],a=P.position.clone(),b=pos(i,0,1);onde[p]=i;vista.casa=i;if(!vista.livre)alvo();await espera(800,t=>{const s=suave(t);P.position.lerpVectors(a,b,s);P.position.y+=Math.sin(s*Math.PI)*2.4;P.rotation.y+=.12});arruma()}
function tira(p){const P=peoes[p];onde[p]=-1;anim(700,t=>{P.scale.setScalar(1.32*(1-t)+.001);P.rotation.y+=.2},()=>P.visible=false)}
// ---- casas e donos
const TIPO=i=>{const g=CASAS[i].g;return g==='praia'||i===39?['pv','pa','pd','pa']:g==='natureza'?['pd','pv','pd','pd']:g==='terra'?['cal','amarela','cal','verde']:g==='ria'?['pa','cal','azul','pv']:['azul','amarela','verde','cal']};
const FAIXA_Y=.03;let casasI=null;const donoB={};
function estado(S){if(casasI){casasG.remove(casasI);casasI.children.forEach(o=>o.dispose())}const l=[];S.casas.forEach((h,i)=>{if(!h)return;const q=lugar(i),c=Math.cos(q.a),n=Math.sin(q.a),poe=(m,x,z,r=0,e=1)=>l.push({n:m,x:x*c+z*n,y:FAIXA_Y,z:-x*n+z*c,r:q.a+r,s:e}),x0=5-q.n,t=TIPO(i);if(h===5)poe('hotel',x0,4.655);else for(let k=0;k<h;k++)poe(t[k%4],x0+(k-(h-1)/2)*.238,4.665,(k%2?-.05:.04),1.04)});
 casasI=Modelos.constroi(l);casasG.add(casasI);
 S.dono.forEach((d,i)=>{const k=d<0?'':S.js[d].cor+(S.hip[i]?'h':'');if(donoB[i]&&donoB[i].k===k)return;if(donoB[i]){donosG.remove(donoB[i].o);delete donoB[i]}if(d<0)return;const q=lugar(i),G=new T.Group(),f=Modelos.bandeira(S.js[d].cor,S.hip[i]);f.position.set(5-q.n-.38,.0,6.06);const b=M(new T.BoxGeometry(.9,.03,.055),Modelos.M(S.js[d].cor,{roughness:.5,envMapIntensity:.35,transparent:!!S.hip[i],opacity:S.hip[i]?.4:1}),5-q.n,.012,6.125);G.add(f,b);G.rotation.y=q.a;donosG.add(G);donoB[i]={k,o:G}});sol.shadow.needsUpdate=true}
// ---- dados
let dd=[],aoPerder=()=>{};function dadosInit(){tela.addEventListener('webglcontextlost',e=>{e.preventDefault();aoPerder()});cenaD=new T.Scene();cenaD.environment=cena.environment;cenaD.add(new T.HemisphereLight('#fff','#a08060',.9));const l=new T.DirectionalLight('#fff',2.2);l.position.set(-3,6,5);cenaD.add(l);camD=new T.PerspectiveCamera(30,1,.1,50);camD.position.set(0,0,12);
 const face=n=>tex(tela2(256,256,(c)=>{c.fillStyle='#fdfaf1';c.fillRect(0,0,256,256);const P={1:[[1,1]],2:[[0,0],[2,2]],3:[[0,0],[1,1],[2,2]],4:[[0,0],[2,0],[0,2],[2,2]],5:[[0,0],[2,0],[1,1],[0,2],[2,2]],6:[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]]}[n];for(const[a,b]of P){const x=66+a*62,y=66+b*62,r=n===1?34:23,g=c.createRadialGradient(x-5,y-5,2,x,y,r);g.addColorStop(0,n===1?'#8f1d2c':'#0b2350');g.addColorStop(1,n===1?'#d3202f':'#1f4fa3');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()}}));
 const ms=[3,4,1,6,2,5].map(n=>new T.MeshStandardMaterial({map:face(n),roughness:.22}));const g=new T.BoxGeometry(1,1,1,10,10,10),p=g.attributes.position,v=V(),nn=g.attributes.normal;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const c=v.clone().clampScalar(-.36,.36),d=v.clone().sub(c);if(d.lengthSq()>0){d.normalize();const at=c.clone().addScaledVector(d,.14);p.setXYZ(i,at.x,at.y,at.z);nn.setXYZ(i,d.x,d.y,d.z)}}
 for(let i=0;i<2;i++){const m=new T.Mesh(g,ms);cenaD.add(m);dd.push(m)}}
const FACE={2:[0,0,0],5:[0,Math.PI,0],3:[0,-Math.PI/2,0],4:[0,Math.PI/2,0],1:[Math.PI/2,0,0],6:[-Math.PI/2,0,0]};let verD=0;
async function dados(a,b){verD=1;const qs=[a,b].map((n,i)=>{const q=new T.Quaternion().setFromEuler(new T.Euler(...FACE[n]));return new T.Quaternion().setFromEuler(new T.Euler(.42,i?-.38:.3,i?.1:-.12)).multiply(q)});const ax=[V(1,.6,.3).normalize(),V(-.7,1,.4).normalize()];
 await espera(1050,t=>{const e=1-(1-t)**3;dd.forEach((m,i)=>{const s=i?1:-1;m.position.set(s*.78+s*(1-e)*2.4,-.2+Math.abs(Math.cos(e*8))*(1-e)*2.2,(1-e)*2);m.quaternion.setFromAxisAngle(ax[i],(1-e)*17).multiply(qs[i]);m.scale.setScalar(1)})});await espera(650,()=>{});
 anim(260,t=>dd.forEach(m=>m.scale.setScalar(1-t+.001)),()=>verD=0)}
// ---- câmara
function alvo(){const v=vista,r=v.w/v.h;if(v.modo==='cima'){v.az2=perto2(0);v.pol2=.02;v.dist2=Math.max(15.4/r,24);v.alvo2.set(0,0,0);return}
 if(v.modo==='costa'){v.az2=perto2(-.75);v.pol2=1.0;v.dist2=r<1?10.5:11;v.alvo2.set(-2.2,0,-.6);return}
 if(v.modo==='roda'){v.pol2=1.02;v.dist2=Math.max(14/r,18);v.alvo2.set(0,0,0);return}
 const q=lugar(v.casa),p=q.p.clone().multiplyScalar(r<1?.56:.55);let a=q.a;if(r<1){const lx=(q.n?5-q.n:5.325)*.84,lz=3,c=Math.cos(a),s=Math.sin(a);p.set(lx*c+lz*s,0,-lx*s+lz*c)}if(q.n>7)a-=(q.n-7)*.12;v.az2=perto2(a);v.pol2=r<1?.74:.86;v.dist2=r<1?10.4+(1-r)*2.6:11;v.alvo2.copy(p);v.alvo2.y=0}
const perto2=a=>{while(a-vista.az>Math.PI)a-=2*Math.PI;while(a-vista.az<-Math.PI)a+=2*Math.PI;return a};
function foca(p,i){vista.casa=i??onde[p];vista.livre=false;alvo()}
function modo(m){vista.modo=m;vista.livre=false;alvo()}
function gestos(){const pt=new Map();let mov=0,d0=0;tela.style.touchAction='none';tela.addEventListener('pointerdown',e=>{tela.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1)mov=0;if(pt.size===2){const[a,b]=[...pt.values()];d0=Math.hypot(a[0]-b[0],a[1]-b[1])}});
 tela.addEventListener('pointermove',e=>{const a=pt.get(e.pointerId);if(!a||vista.modo==='roda')return;const dx=e.clientX-a[0],dy=e.clientY-a[1];mov+=Math.abs(dx)+Math.abs(dy);pt.set(e.pointerId,[e.clientX,e.clientY]);if(mov<9)return;vista.livre=true;
  if(pt.size===1){vista.az2=vista.az-=dx*.006;vista.pol2=vista.pol=Math.max(.02,Math.min(1.32,vista.pol-dy*.005))}else if(pt.size===2){const[p,q]=[...pt.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d0)zoom(d0/d);d0=d;const c=Math.cos(vista.az),s=Math.sin(vista.az),k=vista.dist*.0007;vista.alvo2.x=Math.max(-6,Math.min(6,vista.alvo2.x-(dx*c+dy*s)*k));vista.alvo2.z=Math.max(-6,Math.min(6,vista.alvo2.z-(-dx*s+dy*c)*k))}});
 const fim=e=>{if(pt.has(e.pointerId)&&pt.size===1&&mov<9&&e.type==='pointerup')toca(e);pt.delete(e.pointerId);d0=0};tela.addEventListener('pointerup',fim);tela.addEventListener('pointercancel',fim);
 tela.addEventListener('wheel',e=>{e.preventDefault();if(vista.modo!=='roda'){vista.livre=true;zoom(1+Math.sign(e.deltaY)*.08)}},{passive:false})}
const zoom=f=>vista.dist2=Math.max(4,Math.min(42,vista.dist2*f));
function toca(e){const b=tela.getBoundingClientRect(),r=new T.Raycaster();r.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const p=V();if(!r.ray.intersectPlane(new T.Plane(V(0,1,0),0),p))return;const m=Math.max(Math.abs(p.x),Math.abs(p.z));if(m<4.5||m>6.3)return;let best=0,bd=9;for(let i=0;i<40;i++){const d=lugar(i).p.distanceTo(p);if(d<bd){bd=d;best=i}}aoTocar(best)}
function marca(i){if(i==null){destaque.visible=false;return}const q=lugar(i);destaque.visible=true;destaque.position.copy(q.p).setY(.02);destaque.rotation.set(-Math.PI/2,0,q.a);const c=!q.n;destaque.scale.set(c?1.75:1.08,1.75,1)}
let margemB=0;function margem(px){margemB=px;tam()}
function tam(){const p=tela.parentElement,w=p.clientWidth,h=p.clientHeight;if(!w||!h)return;vista.w=w;vista.h=h;ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?46:38;cam.setViewOffset(w,h,0,margemB/2,w,h);cam.updateProjectionMatrix();camD.aspect=w/h;camD.fov=w<h?48:30;camD.updateProjectionMatrix();if(!vista.livre)alvo()}
function obras(fr){fr.forEach((f,k)=>obrasM[k].forEach(m=>m.count=Math.round(m.userData.n*Math.min(1,f))))}
async function temporal(l,ok){const c=sol.color.clone(),i0=sol.intensity,m0=vista.modo,k0=vista.casa;vista.modo='costa';vista.livre=false;alvo();chuva.visible=true;await espera(900,t=>{tempest=t;sol.intensity=i0*(1-.6*t)});await espera(2300,()=>{});await espera(700,t=>{tempest=1-t;sol.intensity=i0*(.4+.6*t)});tempest=0;chuva.visible=false;sol.color.copy(c);sol.intensity=i0;vista.modo=m0==='costa'?'segue':m0;vista.casa=k0;alvo()}
function qualidade(l){leve=l;ren.setPixelRatio(l?1:Math.min(devicePixelRatio||1,2));sol.castShadow=!l;arvores.forEach(a=>{a.userData.n=a.userData.n||a.count;a.count=l?Math.round(a.userData.n*.45):a.userData.n});tam()}
function mede(){return new Promise(r=>{let n=0,t0=0,u=0;const f=t=>{if(document.hidden)return r(0);if(!n)t0=t;n++;u=t;if(t-t0<1800)requestAnimationFrame(f);else r((u-t0)/(n-1))};medir=true;requestAnimationFrame(f)}).finally(()=>medir=false)}let medir=false;
function foto(w,h){const v={...vista,alvo:vista.alvo.clone()},pr=ren.getPixelRatio(),d=destaque.visible;destaque.visible=false;ren.setPixelRatio(1);ren.setSize(w,h,false);cam.clearViewOffset();cam.aspect=w/h;cam.fov=38;cam.updateProjectionMatrix();cam.up.set(0,1,0);const q=w/h>1.4?18.5:20;cam.position.set(-q*.2,q*.76,q*.62);cam.lookAt(0,0,w/h>1.4?.3:.1);ren.autoClear=true;ren.render(cena,cam);const k=tela2(w,h,c=>c.drawImage(tela,0,0,w,h));destaque.visible=d;ren.setPixelRatio(pr);tam();return k}
function mes(m){const f=[['#dfe9ff',1.9],['#f3ecff',2.1],['#fff3df',2.3],['#fff3da',2.5],['#fff1d2',2.6],['#ffedc4',2.8],['#ffe9b8',2.95],['#ffe6ae',3],['#ffdfae',2.7],['#ffd3a0',2.4],['#d3dcea',1.7],['#e6e6ff',1.8]][m];sol.color.set(f[0]);sol.intensity=f[1];agua.material.normalScale.setScalar(m===10?1.3:m<2||m===11?.8:.45);agua.material.color.set(m===10||m<2?'#4f8fa3':'#2a9cc2')}
let ult=0;function ciclo(t){requestAnimationFrame(ciclo);if(document.hidden)return;const ag=performance.now(),dt=Math.min(.1,(ag-ult)/1000);const mexe=anims.length||verD;if(!medir&&!mexe&&ag-ult<(leve?48:30))return;ult=ag;quadro(ag,dt)}
function quadro(ag,dt){for(let i=anims.length-1;i>=0;i--){const a=anims[i],k=Math.min(1,(ag-a.t0)/a.ms);a.f(k);if(k>=1){anims.splice(i,1);a.fim&&a.fim()}}
 const v=vista,s=ag/1000;if(v.modo==='roda'&&!calmo)v.az2+=dt*.09;const k=calmo?1:1-Math.exp(-dt*4.2);v.az+=(v.az2-v.az)*k;v.pol+=(v.pol2-v.pol)*k;v.dist+=(v.dist2-v.dist)*k;v.alvo.lerp(v.alvo2,k);
 cam.position.set(v.alvo.x+Math.sin(v.az)*Math.sin(v.pol)*v.dist,Math.cos(v.pol)*v.dist,v.alvo.z+Math.cos(v.az)*Math.sin(v.pol)*v.dist);cam.up.set(0,1,0);if(v.pol<.05)cam.up.set(-Math.sin(v.az),0,-Math.cos(v.az));cam.lookAt(v.alvo);
 if(!calmo){const n=agua.material.normalMap;n.offset.set(s*.018,s*.011);espuma.material.map.offset.x=-(s*(.09+tempest*.0))%1;const on=tempest*(.045+.03*Math.sin(s*3.1));agua.position.y=-.012+on;espuma.position.y=on;espuma.position.x=tempest*.16*(.5+.5*Math.sin(s*2.3));if(chuva.visible){chuva.position.y=-((s*9)%4)}espuma.material.opacity=.75+.2*Math.sin(s*1.1);
  const c=(s*.028)%1.12;comboio.forEach((o,i)=>{const u=c-i*.0235;o.visible=u>0&&u<.995;if(o.visible){rota.getPointAt(u,o.position);const a=rota.getTangentAt(u);o.rotation.y=Math.atan2(a.x,a.z)}});
  barcos.forEach((b,i)=>{b.position.x=b.userData.x+Math.sin(s*.16+i)*.07;b.position.z=b.userData.z+Math.cos(s*.13+i*2)*.12;b.rotation.z=Math.sin(s*1.3+i)*.05});gaivotas.forEach((b,i)=>{const a=s*.35+i*1.3;b.position.set(-3+Math.cos(a)*(.9+i*.12),1+Math.sin(s*.7+i)*.12,-.3+i*.5+Math.sin(a)*1.1);b.rotation.y=-a;b.scale.y=1+Math.sin(s*7+i)*2.5})}
 destaque.material.opacity=.6+.35*Math.sin(s*4);const nv=v.dist<13&&v.modo!=='cima'?1:v.modo==='roda'||v.modo==='cima'?1:.9;VILAS.forEach(q=>{const e=Math.min(1.5,v.dist/12);q.sp.scale.set(1.15*e,.215*e,1);q.sp.material.opacity=nv});
 ren.autoClear=true;ren.render(cena,cam);if(verD){ren.autoClear=false;ren.clearDepth();ren.render(cenaD,camD)}}
function minis(){const c2=new T.Scene();c2.environment=cena.environment;c2.add(new T.HemisphereLight('#fff','#997',.8));const l=new T.DirectionalLight('#fff',2);l.position.set(-2,4,3);c2.add(l);const cm=new T.PerspectiveCamera(28,1,.1,20);cm.position.set(.5,1.15,2.1);cm.lookAt(0,.35,0);const pr=ren.getPixelRatio(),bg=[];ren.setPixelRatio(1);ren.setSize(144,144,false);ren.setClearColor(0,0);const out=PECAS.map(([t],i)=>{const p=peao(t,CORES[i]);p.rotation.y=.45;c2.add(p);ren.render(c2,cm);const u=tela.toDataURL('image/png');c2.remove(p);return u});ren.setPixelRatio(pr);tam();return out}
// corta o que estiver a meio (dados, passos, temporal) quando a partida acaba
function para(){anims.length=0;verD=0;if(tempest||chuva.visible){tempest=0;chuva.visible=false;if(vista.modo==='costa')modo('segue')}}
return{init,minis,para,obras,temporal,qualidade,mede,foto,get leve(){return leve},jogadores,anda,salta,tira,estado,dados,foca,modo,marca,margem,mes,espera:ms=>espera(ms,()=>{}),set aoTocar(f){aoTocar=f},set aoPerder(f){aoPerder=f},set rapido(v){rapido=v},get modoAtual(){return vista.modo},_v:vista,_q:quadro}})();
