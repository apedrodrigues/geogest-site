# ---- riscos, protecao civil e adaptacao (simulacao) ----
import numpy as np, shapely, json, cv2
from skimage.morphology import reconstruction
rt=dict(ren_tipos)
def U(gs):
    gs=[g_ for g_ in gs if g_ is not None and not g_.is_empty]; return shapely.make_valid(shapely.union_all(gs)) if gs else shapely.Polygon()
def pol(g_): return U([p for p in shapely.get_parts(g_) if p.geom_type in('Polygon','MultiPolygon')])
costa=rt.get('Zonas ameaçadas pelo mar (cota < 2 m)',shapely.Polygon()); cheias=rt.get('Zonas ameaçadas pelas cheias (cota < 2 m, interior)',shapely.Polygon())
vert=rt.get('Instabilidade de vertentes (declive > 30 %)',shapely.Polygon())
agua=rt  # margens e lagos ja constam da REN
# cenario exploratorio: +1 m (cota < 3 m ligada ao mar)
low3=((Z<3)|~valid&False)&valid
n_,lab_=cv2.connectedComponents(low3.astype('uint8'),connectivity=8)
m_land=vect(valid&(Z>-600)&(Z<=0.2))
import rasterio.features, rasterio.transform
TF=rasterio.transform.from_origin(float(x0),float(y0),float(dx),float(abs(dy)))
def ras(g_): return rasterio.features.rasterize([(g_,1)],out_shape=Z.shape,transform=TF,dtype='uint8').astype(bool)
mland=ras(land)
mar=(~mland).astype('uint8'); toca=cv2.dilate(mar,np.ones((5,5),np.uint8)).astype(bool)
ids=np.unique(lab_[toca&low3]); ids=ids[ids>0]
c1=pol(vect(np.isin(lab_,ids)&mland).intersection(land)).difference(U([costa,cheias,lakes]))
# inundacao urbana (pluvial): depressoes fechadas do modelo de elevacao dentro dos perimetros
Zs=cv2.GaussianBlur(np.where(valid,Z,0).astype('float32'),(0,0),1.0)
Zs=np.where(mland,Zs,-5).astype('float64'); seed=np.full(Zs.shape,Zs.max()); seed[~mland]=-5
seed[0,:]=Zs[0,:]; seed[-1,:]=Zs[-1,:]; seed[:,0]=Zs[:,0]; seed[:,-1]=Zs[:,-1]
fill=reconstruction(seed,Zs,method='erosion'); dep=((fill-Zs)>0.5)&valid&mland&ras(perim)
dep=cv2.morphologyEx(dep.astype('uint8'),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
pluv=U([p for p in shapely.get_parts(pol(vect(dep.astype(bool))).intersection(perim)) if p.geom_type=='Polygon' and p.area>3000]).difference(lakes)
NUC=(-1491,-3732)
fogo=U([alta,malta])
urbU=U([g_ for c,n,g_,rgb,s in order if s=='U'])
# edificios e equipamentos sensiveis
cen=np.array(blds.geometry.representative_point().values)
tc=shapely.STRtree(cen)
def nb(g_): return int(len(np.unique(tc.query(shapely.get_parts(g_),predicate='intersects')[1]))) if not g_.is_empty else 0
import re
lmp=lm_[lm_.geometry.notna()]
nm=lmp['name'].fillna('').astype(str).values if 'name' in lmp else ['']*len(lmp)
sens=[]
for n2,o2,g_ in zip(nm,lmp.o.values,lmp.geometry.values):
    s=f'{n2} {o2}'.lower()
    k=('saúde' if re.search(r'hospital|clinic',s) and 'veter' not in s else 'ensino' if re.search(r'\bschool|college|university|kindergarten',s) else 'proteção civil e segurança' if re.search(r'fire station|fire_station|fire chief|police',s) else None)
    if k: p=g_.representative_point(); sens.append((k,n2,p))
# agrupar pontos repetidos (< 120 m)
S2_=[]
for k,n2,p in sens:
    if not any(k==a and p.distance(c)<120 for a,b,c in S2_): S2_.append((k,n2,p))
sens=S2_
HAZ=[('costa','Galgamentos e inundação costeira (cota < 2 m)',costa),('cheias','Cheias em zonas baixas interiores (cota < 2 m)',cheias),('pluvial','Inundação urbana por águas pluviais (depressões)',pluv),
     ('cen1','Cenário exploratório: mar + 1 m (acréscimo)',c1),('fogo','Incêndio rural: perigosidade alta e muito alta',fogo),('vertentes','Instabilidade de vertentes (declive > 30 %)',vert),
     ('sev1','Acidentes graves (SEVESO): 1.ª zona de perigosidade',sev1),('sev2','Acidentes graves (SEVESO): 2.ª zona de perigosidade',sev2)]
EC=U([g_ for c,n,g_,rgb,s in order if c=='EC'])
stats=[{'id':i,'risco':n,'km2':round(g_.area/1e6,2),'urbano_km2':round(g_.intersection(urbU).area/1e6,2),'ec_km2':round(g_.intersection(EC).area/1e6,2),'edificios':nb(g_),
        'equipamentos':int(sum(g_.contains(p) for _,_,p in sens))} for i,n,g_ in HAZ]
atual=U([costa,cheias,pluv,sev2]); fut=U([atual,c1])
# pontos de encontro candidatos por perimetro urbano
perigo=U([fut,fogo,vert,lakes]).buffer(30)
enc=[]
ab=U([g_ for c,n,g_,rgb,s in order if c in('V','UEE','EH','EC','BD','AR','UET')])
for r in [r for r in rows if r['classe']=='urbano']:
    safe=r['geom'].intersection(ab).difference(perigo)
    pc=[p for p in shapely.get_parts(safe) if p.geom_type=='Polygon' and p.area>2500]
    if pc:
        V_=U([g_ for c,n,g_,rgb,s in order if c in('V','UEE')]); pref=[p for p in pc if p.intersection(V_).area>2000] or pc
        c_=r['geom'].representative_point(); p=min(pref,key=lambda a:a.distance(c_)).representative_point()
        enc.append({'lugar':r['lugar'],'x':round(p.x),'y':round(p.y)})
    else: enc.append({'lugar':r['lugar'],'x':None,'y':None})
urb_low=U([costa,c1]).intersection(urbU)
RIS={'haz':stats,'edificios_total':int(len(blds)),'edificios_expostos_hoje':nb(atual),'edificios_expostos_mar1':nb(fut),'sens_total':len(sens),'sens_expostos':int(sum(atual.contains(p) for _,_,p in sens)),
     'sens_expostos_lista':[{'tipo':k,'x':round(p.x),'y':round(p.y)} for k,_,p in sens if atual.contains(p)],'encontro':enc,'sem_encontro':[e['lugar'] for e in enc if e['x'] is None],
     'seveso':[{'id':a,'nome':b,'nivel':c,'x':d[0],'y':d[1],'r1':e,'r2':f} for a,b,c,d,e,f in SEV]}
json.dump(RIS,open('out2/riscos.json','w'),ensure_ascii=False,indent=1)
# adaptacao
ec_eh=U([g_ for c,n,g_,rgb,s in order if c in('EC','EI','UEI','AE','UET','UEE')])
prot=pol(U([costa,c1]).intersection(ec_eh))
acom=pol(U([costa,c1,pluv]).intersection(urbU)).difference(prot)
disp=U([g_ for c,n,g_,rgb,s in order if c in('AR','AED')])
recuo=pol(costa.intersection(disp))
natur=pol(U([costa,c1,cheias]).intersection(U([g_ for c,n,g_,rgb,s in order if c in('NP','V')])))
ADAPT=[('proteger','Proteger: frentes urbanas centrais e infraestruturas',prot),('acomodar','Acomodar: cotas de soleira, pisos térreos e drenagem',acom),('recuar','Recuar: não consolidar edificação dispersa',recuo),('natureza','Soluções baseadas na natureza',natur)]
# ---- plantas 08 e 09
def ribeira(ax,k): patch(ax,lakes,fc=SEA,ec='none',zorder=2.9)
def pt(ax,x,y,t,k,fc,tc='white',s=8): ax.text(x,y,t,fontsize=s*k,color=tc,ha='center',va='center',weight='bold',zorder=14,clip_on=True,bbox=dict(boxstyle='round,pad=.22',fc=fc,ec='white',lw=.8))
def pris(ax,k):
    patch(ax,urbU,fc='#d9d9d9',ec='none',zorder=1.2)
    patch(ax,fogo,fc='#ffb26b',ec='none',zorder=1.5); patch(ax,vert,fc='#a0703c',ec='none',zorder=1.7)
    patch(ax,c1,fc='#bfe6f2',ec='#0095b6',hatch='////',lw=0,zorder=2.0); patch(ax,costa,fc='#0095b6',ec='none',zorder=2.2); patch(ax,cheias,fc='#2f55d4',ec='none',zorder=2.3)
    patch(ax,pluv,fc='#7b2cbf',ec='none',zorder=2.5)
    patch(ax,sev2,fc=(0.88,0.07,0.37,.25),ec='#c00040',lw=1*k,zorder=3); patch(ax,sev1,fc=(0.88,0.07,0.37,.55),ec='#c00040',lw=1*k,zorder=3.1)
    ribeira(ax,k); base_pc(ax,k)
    for d in RIS['seveso']: pt(ax,d['x'],d['y']+d['r2']+120,d['id'],k,'#c00040')
    pt(ax,*NUC,'N',k,'#111111')
    for k_,_,p in sens:
        ax.plot(p.x,p.y,'s',ms=6*k,mfc='#e0001a' if atual.contains(p) else 'white',mec='#111',mew=1,zorder=12)
    for e in enc:
        if e['x'] is not None: ax.plot(e['x'],e['y'],'P',ms=9*k,mfc='#12a454',mec='white',mew=1,zorder=13)
sheet('08','Riscos e proteção civil','Suscetibilidade, acidentes graves e resposta (simulação)',FULL,25000,'P08_riscos_protecao_civil',pris,
 [head('INUNDAÇÕES E MAR'),Patch(fc='#0095b6',label='Galgamentos e inundação costeira (< 2 m)'),Patch(fc='#bfe6f2',ec='#0095b6',hatch='////',label='Cenário exploratório: mar + 1 m'),Patch(fc='#2f55d4',label='Cheias em zonas baixas interiores'),Patch(fc='#7b2cbf',label='Inundação urbana (depressões)'),
  head('OUTROS PERIGOS'),Patch(fc='#ffb26b',label='Incêndio rural: alta e muito alta'),Patch(fc='#a0703c',label='Instabilidade de vertentes'),Patch(fc=(0.88,0.07,0.37,.55),label='SEVESO: 1.ª zona (S1 a S3)'),Patch(fc=(0.88,0.07,0.37,.25),label='SEVESO: 2.ª zona'),
  head('PROTEÇÃO CIVIL'),Line2D([],[],marker='P',ls='',ms=10,mfc='#12a454',mec='white',label='Ponto de encontro (candidato)'),Line2D([],[],marker='s',ls='',ms=8,mfc='#e0001a',mec='#111',label='Equipamento sensível exposto'),Line2D([],[],marker='s',ls='',ms=8,mfc='white',mec='#111',label='Equipamento sensível'),Patch(fc='#111111',label='N: instalação nuclear (regime próprio)')],
 'Leitura do modelo de elevação: não é um estudo hidráulico.\nEstabelecimentos e raios SEVESO são fictícios; na realidade\nresultam da portaria prevista no DL 150/2015 (art. 7.º).')
AP={'A06':(-7250,5600),'A08':(-1599,-82),'A09':(700,-900),'A10':(-3200,-4300),'A11':(-797,250),'A12':(-6516,3403),'A13':(-6987,-6668),'A15':(1100,500)}
def pexe(ax,k):
    patch(ax,urbU,fc='#d9d9d9',ec='none',zorder=1.2)
    patch(ax,natur,fc='#3fbf7f',ec='none',zorder=2.0); patch(ax,recuo,fc='#ff8a3c',ec='none',zorder=2.2); patch(ax,acom,fc='#ffd166',ec='none',zorder=2.3); patch(ax,prot,fc='#2f55d4',ec='none',zorder=2.4)
    ribeira(ax,k); base_pc(ax,k)
    for a_,b_,g_ in uopg:
        patch(ax,g_,fc='none',ec='#2a1248',lw=1.3*k,zorder=8)
    for c_,(x_,y_) in AP.items(): pt(ax,x_,y_,c_,k,'#1b0f3b','#ffd166')
import execucao
sheet('09','Adaptação climática e execução','Estratégia de adaptação e ações localizadas do programa',FULL,25000,'P09_adaptacao_execucao',pexe,
 [head('ADAPTAÇÃO'),Patch(fc='#2f55d4',label='Proteger'),Patch(fc='#ffd166',label='Acomodar'),Patch(fc='#ff8a3c',label='Recuar: não consolidar'),Patch(fc='#3fbf7f',label='Soluções baseadas na natureza'),
  head('PROGRAMA DE EXECUÇÃO'),Patch(fc='none',ec='#2a1248',label='UOPG'),Patch(fc='#1b0f3b',label='A06 acidentes graves'),Patch(fc='#1b0f3b',label='A08 drenagem urbana'),Patch(fc='#1b0f3b',label='A09 proteção costeira'),Patch(fc='#1b0f3b',label='A10 zonas húmidas'),Patch(fc='#1b0f3b',label='A11 interface de Vice City'),Patch(fc='#1b0f3b',label='A12 Port Gellhorn'),Patch(fc='#1b0f3b',label='A13 Keys'),Patch(fc='#1b0f3b',label='A15 equipamentos expostos')],
 'As restantes ações são de âmbito municipal.\nCustos, prazos e metas: ver o programa de execução.')
layer('PR_riscos',G1([{'id':i,'risco':n_,'geometry':g_} for i,n_,g_ in HAZ if not g_.is_empty]))
layer('PR_equipamentos_sensiveis',G1([{'tipo':k_,'exposto':bool(atual.contains(p)),'geometry':p} for k_,_,p in sens]))
layer('PR_pontos_encontro',G1([{'lugar':e['lugar'],'geometry':shapely.Point(e['x'],e['y'])} for e in enc if e['x'] is not None]))
layer('PR_adaptacao',G1([{'resposta':a_,'descricao':b_,'geometry':g_} for a_,b_,g_ in ADAPT if not g_.is_empty]))
