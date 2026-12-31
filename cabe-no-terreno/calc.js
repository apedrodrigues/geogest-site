/* Cabe no terreno? · GeoGest. Contas puras, sem DOM. Áreas em m², comprimentos em m. */
(function(g){
const E=1e-9;
// Campos de áreas e preços: "1.250" = mil duzentos e cinquenta. Índices e coordenadas: dec().
function num(v){if(typeof v==='number')return isFinite(v)?v:null;let s=String(v??'').trim().replace(/[\s€m²%]/g,'');if(!s)return null;
 if(/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s))s=s.replace(/\./g,'');return dec(s)}
function dec(v){let s=String(v??'').trim().replace(/[\s%]/g,'');if(!s)return null;if(s.includes(',')&&s.includes('.'))s=s.replace(/\./g,'');s=s.replace(',','.');return /^-?\d*\.?\d+$|^-?\d+\.$/.test(s)?+s:null}
const area2=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2;
const area=p=>Math.abs(area2(p));
const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
function clean(p){let o=[];for(const q of p)if(!o.length||len(o[o.length-1],q)>.01)o.push(q);if(o.length>1&&len(o[0],o[o.length-1])<.01)o.pop();
 if(o.length<3)return null;if(area2(o)<0)o.reverse();return area(o)<1?null:o}
const cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const convex=p=>p.every((a,i)=>cr(a,p[(i+1)%p.length],p[(i+2)%p.length])>=-1e-6);
function crosses(p){const n=p.length;for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;const a=p[i],b=p[i+1],c=p[j],d=p[(j+1)%n];
 if(cr(a,b,c)*cr(a,b,d)<0&&cr(c,d,a)*cr(c,d,b)<0)return true}return false}
const dl=(a,b,q)=>cr(a,b,q)/len(a,b);
function ds(a,b,q){const L=len(a,b)**2,t=Math.max(0,Math.min(1,((q[0]-a[0])*(b[0]-a[0])+(q[1]-a[1])*(b[1]-a[1]))/L));return len(q,[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])}
function clip(p,f){const o=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length],u=f(a),v=f(b);if(u>=-E)o.push(a);if((u>E&&v<-E)||(u<-E&&v>E)){const t=u/(u-v);o.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])}});return o}
function inside(p,q){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>q[1])!==(p[j][1]>q[1])&&q[0]<(p[j][0]-p[i][0])*(q[1]-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
/* Área edificável depois de recuo, afastamentos e profundidade. Convexo: corte exato. Côncavo: malha. */
function buildable(p,t,d,prof){const n=p.length,D=t.map(k=>d[k]||0);let f=-1;t.forEach((k,i)=>{if(k==='frente'&&(f<0||len(p[i],p[(i+1)%n])>len(p[f],p[(f+1)%n])))f=i});
 const lim=prof!=null&&f>=0?D[f]+prof:null;
 if(convex(p)){let o=p;for(let i=0;i<n&&o.length;i++){const a=p[i],b=p[(i+1)%n];o=clip(o,q=>dl(a,b,q)-D[i])}
  if(lim!=null&&o.length)o=clip(o,q=>lim-dl(p[f],p[(f+1)%n],q));return{poly:o.length>2?o:[],area:o.length>2?area(o):0,exact:true}}
 const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),N=260,s=Math.max(x1-x0,y1-y0)/N,runs=[];let c=0;
 for(let y=y0+s/2;y<y1;y+=s){let st=null;for(let x=x0+s/2;x<x1+s;x+=s){const q=[x,y];let ok=x<x1&&inside(p,q);for(let i=0;ok&&i<n;i++)if(D[i]>0&&ds(p[i],p[(i+1)%n],q)<D[i])ok=false;
   if(ok&&lim!=null&&dl(p[f],p[(f+1)%n],q)>lim)ok=false;if(ok){c++;if(st==null)st=x-s/2}else if(st!=null){runs.push([st,x-s/2,y-s/2,y+s/2]);st=null}}}
 return{runs,area:c*s*s,exact:false}}
function autoTypes(p){const n=p.length,m=[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2];let k=1,b=-1;for(let i=1;i<n;i++){const q=[(p[i][0]+p[(i+1)%n][0])/2,(p[i][1]+p[(i+1)%n][1])/2];if(len(m,q)>b){b=len(m,q);k=i}}return p.map((_,i)=>i===0?'frente':i===k?'tardoz':'lateral')}
function parseVert(s){const o=[];for(const l of String(s).split(/\n+/)){if(!l.trim())continue;let t=l.trim().split(/[;\t ]+/).filter(Boolean);if(t.length===1)t=t[0].split(',');if(t.length>2)t=t.slice(-2);const x=dec(t[0]),y=dec(t[1]);if(x==null||y==null)return{erro:'Não percebi a linha «'+l.trim().slice(0,40)+'». Use X e Y separados por espaço ou ponto e vírgula.'};o.push([x,y])}return{pts:o}}
function toMetres(c){if(c.every(q=>Math.abs(q[0])<=180&&Math.abs(q[1])<=90)){const la=c.reduce((s,q)=>s+q[1],0)/c.length*Math.PI/180,a=6378137,e=.00669438,w=1-e*Math.sin(la)**2,N=a/Math.sqrt(w),M=a*(1-e)/w**1.5,r=Math.PI/180;return c.map(q=>[(q[0]-c[0][0])*r*N*Math.cos(la),(q[1]-c[0][1])*r*M])}return c.map(q=>[q[0]-c[0][0],q[1]-c[0][1]])}
function geom(S){let p=null,erro='';if(S.modo==='ret'){const f=num(S.fr),h=num(S.pr);if(f>0&&h>0)p=[[0,0],[f,0],[f,h],[0,h]]}
 else if(S.modo==='vert'){const v=parseVert(S.vert);if(v.erro)erro=v.erro;else if(v.pts.length){const w=v.pts.map(q=>[q[0]-v.pts[0][0],q[1]-v.pts[0][1]]);p=clean(w);if(!p)erro=v.pts.length>2&&w.every(q=>Math.abs(q[0])<1&&Math.abs(q[1])<1)?'Estas coordenadas parecem graus (latitude e longitude). Use metros (PT-TM06) ou abra um ficheiro KML.':'São precisos pelo menos três vértices diferentes.';else if(crosses(p)){erro='As linhas do terreno cruzam-se. Confirme a ordem dos vértices.';p=null}}}
 const t=p?(S.lados&&S.lados.length===p.length?S.lados:autoTypes(p)):[];return{p,t,erro}}
function calc(S){const r=S.r,nf=S.nf||{},o={av:[]},G=geom(S);o.G=G;const n=k=>num(r[k]);
 const A={cad:num(S.aCad),reg:num(S.aReg),med:num(S.aMed),des:G.p?area(G.p):null};o.areas=A;const known=Object.entries(A).filter(e=>e[1]>0);
 let uso=S.usa&&S.usa!=='min'&&A[S.usa]>0?S.usa:null;if(!uso&&known.length)uso=known.reduce((a,b)=>b[1]<a[1]?b:a)[0];o.uso=uso;o.A=uso?A[uso]:null;
 if(known.length>1){const v=known.map(e=>e[1]),d=(Math.max(...v)-Math.min(...v))/Math.min(...v);o.div=d;if(d>.02)o.av.push('As áreas não coincidem: diferença de '+Math.round(d*100)+' % entre a menor e a maior. Esclareça antes de assinar.')}
 const Z=S.zonas.map((z,i)=>({...z,A:S.zonas.length===1&&num(z.a)==null?o.A:num(z.a),af:num(z.af)||0}));o.Z=Z;const soma=Z.reduce((s,z)=>s+(z.A||0),0);
 if(o.A&&Z.length>1&&Math.abs(soma-o.A)>o.A*.01)o.av.push('As categorias de solo somam '+Math.round(soma)+' m², mas o terreno tem '+Math.round(o.A)+' m².');
 for(const z of Z)if(z.A!=null&&z.af>z.A)o.av.push('A área condicionada é maior do que a área da categoria «'+(z.n||'sem nome')+'».');
 const base=(z,d)=>Math.max(0,(z.A||0)-(d?Math.min(z.af,z.A||0):0));
 const sum=(k,q,d)=>{let s=0,any=false;for(const z of Z){const v=dec(z[k]);if(v==null){if(z.nf&&z.nf[k]){s=Infinity;continue}return null}any=true;s+=v*q*base(z,d)}return any&&isFinite(s)?s:null};
 const desc=S.desc!=='nao',mk=d=>{
  const ex=num(S.exI)||0,ec=num(S.exC)||0,ext=(num(S.ext)||0)+.5*(num(S.semi)||0),I=[];
  const io=sum('io',.01,d),ii=sum('ii',.01,d),iu=sum('iu',1,d);
  if(io!=null)I.push({k:'io',n:'Índice de ocupação',v:io});
  if(G.p&&(n('frente')!=null||n('lateral')!=null||n('tardoz')!=null||n('prof')!=null)){const b=o.B=buildable(G.p,G.t,{frente:n('frente'),lateral:n('lateral'),tardoz:n('tardoz')},n('prof'));I.push({k:'af',n:n('prof')!=null?'Afastamentos e profundidade':'Afastamentos',v:b.area})}
  const af=Z.reduce((s,z)=>s+Math.min(z.af,z.A||0),0);if(af>0)I.push({k:'li',n:'Área fora das condicionantes',v:Math.max(0,soma-af)});
  if(ii!=null)I.push({k:'ii',n:'Índice de impermeabilização',v:Math.max(0,ii-ext)});
  const pe=n('pe')||3,h=[n('alt'),n('dist')].filter(v=>v!=null),ps=[];if(n('pisos')!=null)ps.push(n('pisos'));if(h.length)ps.push(Math.floor(Math.min(...h)/pe+E));
  const P=ps.length?Math.min(...ps):null,Im=I.length?Math.min(...I.map(x=>x.v)):null,cave=S.caveC==='nao'?0:(num(S.cave)||0),C=[];
  if(iu!=null)C.push({k:'iu',n:'Índice de utilização',v:Math.max(0,iu-cave)});if(n('acmax')!=null)C.push({k:'ac',n:'Área máxima fixada',v:Math.max(0,n('acmax')-cave)});
  if(P!=null)for(const x of I)C.push({...x,v:x.v*P,i:x.v});
  C.sort((a,b)=>a.v-b.v);const T=C.length?C[0].v:null;
  return{I,C,P,Im,T,novaC:T==null?null:Math.max(0,T-ec),novaI:Im==null?null:Math.max(0,Im-ex),manda:C[0]||null,full:P!=null&&Im!=null&&(iu!=null||n('acmax')!=null),pe}};
 Object.assign(o,mk(desc));o.alt=mk(!desc);
 if(o.B&&!o.B.exact)o.av.push('Terreno com reentrâncias: a área entre afastamentos é aproximada (malha), com margem de cerca de 1 %.');
 if(o.areas.des&&o.A&&Math.abs(o.areas.des-o.A)/o.A>.05)o.av.push('O desenho tem '+Math.round(o.areas.des)+' m² e as contas usam '+Math.round(o.A)+' m². Confirme as medidas.');
 for(const z of Z){if(dec(z.iu)>10)o.av.push('Índice de utilização acima de 10: confirme se não é uma percentagem.');for(const k of['io','ii']){const v=dec(z[k]);if(v>100)o.av.push('Uma percentagem não pode passar de 100.');else if(v>0&&v<1)o.av.push('Ocupação e impermeabilização são em percentagem: 0,4 escreve-se 40.')}}
 const fr=G.p?G.t.reduce((s,k,i)=>k==='frente'?s+len(G.p[i],G.p[(i+1)%G.p.length]):s,0):null;o.frente=fr;
 o.minA=n('minA')!=null&&o.A?o.A>=n('minA')-E:null;o.minF=n('minF')!=null&&fr!=null?fr>=n('minF')-E:null;
 const an=num(S.anunc);o.anunc=an;o.dif=an&&o.novaC!=null?an-o.novaC:null;
 const c=num(S.qC),i=num(S.qI),p=num(S.qP),t=[];const lim=(l,v,m,u)=>{if(v!=null)t.push({l,v,m,u,ok:m==null?null:v<=m+.5*(u==='m²')+E})};lim('Área de construção acima do solo',c,o.novaC,'m²');lim('Implantação',i,o.novaI,'m²');lim('Pisos acima do solo',p,o.P,'');if(c!=null&&i!=null&&p!=null&&c>i*p+E)t.push({l:'Coerência do programa',txt:'A construção pedida não cabe na implantação e nos pisos que indicou.',ok:false});o.prog=t;
 const e=S.eco||{},vv=num(e.venda),cc=num(e.custo),ou=dec(e.outros)||0,ma=dec(e.margem)||0,ap=(dec(e.vend)??100)/100;
 if(vv>0&&cc>0&&o.novaC>0){const f=(v,c)=>o.novaC*ap*v*(1-ou/100-ma/100)-o.novaC*c;o.teto=[['Vendas 10 % abaixo',f(vv*.9,cc)],['Com os seus valores',f(vv,cc)],['Obra 10 % mais cara',f(vv,cc*1.1)]]}
 return o}
/* o que falta e o que impede */
const PAR=[['frente','Recuo à frente'],['lateral','Afastamento lateral'],['tardoz','Afastamento a tardoz'],['prof','Profundidade máxima do edifício'],['pisos','Número máximo de pisos'],['alt','Altura máxima da fachada'],['minA','Área mínima da parcela ou lote'],['minF','Frente mínima']];
function verdict(S,o,COND){const imp=[],par=[],pend=[];for(const c of COND){const s=(S.cond[c.id]||{}).s||'n';if(s==='n')pend.push(c.n);else if(s==='tudo')(c.b?imp:par).push(c.n);else if(s==='parte')par.push(c.n+' (parte)')}
 if(!S.solo)pend.push('Classe do solo no PDM');if(S.solo==='rus')par.push('Solo rústico: só os usos que o plano e a lei admitirem');
 if(o.minA===false)imp.push('O terreno não tem a área mínima exigida');if(o.minF===false)imp.push('O terreno não tem a frente mínima exigida');
 if(!o.A)pend.push('Área do terreno');if(!o.G.p)pend.push('Forma do terreno, para testar os afastamentos');
 const pt=S.zonas.some((z,i)=>o.Z[i].af>0);if(!pt&&par.some(x=>x.endsWith('(parte)')))pend.push('Medir a área condicionada e escrevê-la nas regras do plano');
 S.zonas.forEach((z,i)=>{for(const[k,l]of[['iu','Índice de utilização'],['io','Índice de ocupação'],['ii','Índice de impermeabilização']])if(dec(z[k])==null&&!(z.nf&&z.nf[k])&&!(k==='iu'&&num(S.r.acmax)!=null))pend.push(l+(S.zonas.length>1?' · '+(z.n||'categoria '+(i+1)):''))});
 for(const[k,l]of PAR)if(num(S.r[k])==null&&!(S.nf&&S.nf[k]))pend.push(l);
 const tot=COND.length+3+S.zonas.length*3+PAR.length,cor=imp.length?'r':pend.length?'a':par.length?'p':'v';const inc=o.novaC!=null&&(!o.full||pend.some(p=>/ndice|ecuo|fastamento|rofundidade|pisos|Altura|Medir/.test(p)));return{inc,imp,par,pend,cor,tot,feito:Math.max(0,tot-pend.length)}}
g.CT={num,dec,area,len,convex,buildable,autoTypes,parseVert,toMetres,geom,calc,verdict,clean,PAR};
})(typeof window==='undefined'?globalThis:window);
