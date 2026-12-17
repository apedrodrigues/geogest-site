import json, numpy as np, pandas as pd, geopandas as gpd, matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt, matplotlib.patheffects as pe, shapely
from matplotlib.patches import Patch, Rectangle
from matplotlib.lines import Line2D
from matplotlib.colors import LightSource
from shapely.geometry import Point, Polygon, LineString, box, shape
from shapely.ops import unary_union
from scipy.spatial import cKDTree
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra, connected_components
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
A='/home/claude/src/gta6-main/gta6-main/public/data/'; B='/home/claude/src/73abc2a8-leonida_gis-master/leonida_gis-master/'
J=lambda p:json.load(open(p))
def T(g): return shapely.transform(g,lambda c:np.column_stack([32*c[:,0]-16384,16384-32*c[:,1]]))
def fc(f): 
    fs=J(f)['features']; return gpd.GeoDataFrame([x['properties'] for x in fs],geometry=[shape(x['geometry']) for x in fs])
land=unary_union([shapely.make_valid(T(Polygon(p[0],p[1:]))) for p in J(A+'land.json')])
roads=fc(A+'roads.json'); roads['geometry']=T(roads.geometry.values)
rail=fc(A+'rails.json'); rail['geometry']=T(rail.geometry.values)
surf=fc(A+'surface.json'); surf['geometry']=shapely.make_valid(T(surf.geometry.values))
S_=lambda l:unary_union(surf[surf.layer==l].geometry)
urbS,park,sand=S_('urban'),S_('park'),S_('sand'); blds=surf[surf.layer=='building']
# edificios OpenGTAMap (ODbL) filtrados pelas manchas cinzentas do mapa «Visit Leonida»
_x=fc('/home/claude/pdm/cmp/edif_ogm_filtrados.geojson'); blds=pd.concat([blds,_x],ignore_index=True)
sec=fc(B+'layers/sections.geojson'); sec['geometry']=shapely.make_valid(sec.geometry.values)
cty=sec.dissolve('county').reset_index()[['county','geometry']]
cty['county']=cty.county.str.replace(' County','')
water=fc(B+'layers/water.geojson'); lakes=unary_union(water[water.water=='lake'].geometry)
d=pd.read_csv('/home/claude/data/gta6-leonida-data/data/map/places.csv').dropna(subset=['x','y'])
g=gpd.GeoDataFrame(d,geometry=gpd.points_from_xy(d.x,d.y))
cat=lambda c:g[g.category==c]
train,bus=cat('train-stations'),cat('bus-stops')
# ---- DEM
pgw=[float(v) for v in open(B+'rasters/heightmap_16bit.pgw').read().split()]
dx,dy,x0,y0=pgw[0],pgw[3],pgw[4],pgw[5]
Z=(np.array(Image.open(B+'rasters/heightmap_16bit.png'),dtype=np.float32)-28150)/46.51
H,W=Z.shape; dem_ext=(x0-dx/2,x0+dx*(W-.5),y0+dy*(H-.5),y0-dy/2)
import rasterio.features, rasterio.transform
tr=rasterio.transform.from_origin(x0-dx/2,y0-dy/2,dx,-dy)
lm=rasterio.features.rasterize([land],out_shape=Z.shape,transform=tr).astype(bool)
def vect(mask,minha=1):
    ps=[shape(s) for s,v in rasterio.features.shapes(mask.astype(np.uint8),mask=mask,transform=tr)]
    return unary_union([p.simplify(8) for p in ps if p.area>=minha*1e4])
import cv2
import cv2
valid=cv2.erode((Z>-600).astype(np.uint8),np.ones((9,9),np.uint8)).astype(bool)
Z=np.where(valid,Z,0).astype(np.float32)
Zs=cv2.GaussianBlur(Z,(0,0),1.5); gy,gx=np.gradient(Zs,dx); slope=np.hypot(gx,gy)*100
low=vect(lm&valid&(Z<2),2); steep=vect(lm&valid&(slope>30),2)
semdem=land.difference(vect(valid,1))
# ---- rede pedonal
walk=roads
pts_=[]; lid=[]; endpt=[]; I=[];Jx=[];Wt=[]; off=0
for k,ln in enumerate(walk.geometry):
    c0=shapely.get_coordinates(ln)
    seg=np.hypot(*np.diff(c0,axis=0).T); cum=np.r_[0,np.cumsum(seg)]
    t=np.linspace(0,cum[-1],max(2,int(np.ceil(cum[-1]/3))+1))
    c=np.c_[np.interp(t,cum,c0[:,0]),np.interp(t,cum,c0[:,1])]
    m=len(c); pts_.append(c); lid+= [k]*m; endpt+=[off,off+m-1]
    I+=list(range(off,off+m-1)); Jx+=list(range(off+1,off+m)); Wt+=list(np.maximum(np.hypot(*np.diff(c,axis=0).T),.01)); off+=m
XY0=np.vstack(pts_); lid=np.array(lid); tr0=cKDTree(XY0)
# reparação topológica: extremos a <= 12 m de outra via; cruzamentos a <= 2,5 m
for e in endpt:
    near=tr0.query_ball_point(XY0[e],12); best={}
    for q in near:
        if lid[q]!=lid[e]:
            dd=float(np.hypot(*(XY0[q]-XY0[e])))
            if lid[q] not in best or dd<best[lid[q]][0]: best[lid[q]]=(dd,q)
    for dd,q in best.values(): I.append(e);Jx.append(q);Wt.append(max(dd,.01))
pr=tr0.query_pairs(2.5,output_type='ndarray'); pr=pr[lid[pr[:,0]]!=lid[pr[:,1]]]
I+=list(pr[:,0]);Jx+=list(pr[:,1]);Wt+=list(np.maximum(np.hypot(*(XY0[pr[:,0]]-XY0[pr[:,1]]).T),.01))
idx=dict.fromkeys(range(len(XY0)))
XY=XY0; n=len(XY)
e_=pd.DataFrame({"a":np.minimum(I,Jx),"b":np.maximum(I,Jx),"w":Wt}).query("a!=b").groupby(["a","b"],as_index=False).w.min()
I,Jx,Wt=e_.a.tolist(),e_.b.tolist(),e_.w.tolist()
M=csr_matrix((Wt,(I,Jx)),shape=(n,n)); ncomp,lab=connected_components(M,directed=False); main=np.bincount(lab).max()/n
kd=cKDTree(XY)
def netdist(pts):
    ds,ni=kd.query(np.c_[pts.x,pts.y]); 
    # nó virtual: distância de ligação à rede entra no custo
    src={}
    for a,b in zip(ni,ds): src[a]=min(b,src.get(a,1e9))
    m=M.tocoo(); r=np.r_[m.row,m.col,np.full(len(src),n)]; c=np.r_[m.col,m.row,list(src)]; w=np.r_[m.data,m.data,[max(v,.1) for v in src.values()]]
    G=csr_matrix((w,(r,c)),shape=(n+1,n+1))
    return dijkstra(G,directed=True,indices=n)[:n],ds
dt,st=netdist(train); da,sa=netdist(pd.concat([train,bus]))
bc=blds.geometry.representative_point(); bd,bi=kd.query(np.c_[bc.x,bc.y])
bt=dt[bi]+bd; ba=da[bi]+bd
sh=lambda v,t,m=None: round(float(100*np.mean((v if m is None else v[m])<=t)),1)
eu=lambda pts,t: round(float(100*bc.within(pts.buffer(t).union_all()).mean()),1)
def iso(dist,t):
    seg=[LineString([XY[i],XY[j]]) for i,j in zip(I,Jx) if max(dist[i],dist[j])<=t]
    return unary_union(shapely.buffer(seg,60,quad_segs=3)).intersection(land) if seg else Polygon()
a4,a8,r8=iso(da,400),iso(da,800),iso(dt,800)
# ---- ordenamento
urb=unary_union([urbS,unary_union(blds.geometry.buffer(40,3)).buffer(-15)]).intersection(land).difference(park)
urb=unary_union([p for p in shapely.get_parts(urb) if p.area>3e4])
C=lambda n:cty[cty.county==n].geometry.union_all()
one=lambda nm:train[train.name==nm].geometry.iloc[0]
port,amb=one('Port Gellhorn'),one('Ambrosia')
reab=urb.intersection(port.buffer(2000)); ind=urb.intersection(amb.buffer(1800)); keys=urb.intersection(C('Mariana'))
cent=urb.intersection(C('Vice-Dale')).intersection(r8).difference(unary_union([reab,ind,keys]))
other=urb.difference(unary_union([reab,ind,keys,cent]))
agr=amb.buffer(2500).intersection(land).difference(unary_union([urb,park,sand]))
verde=park.intersection(land).difference(urb)
nat=land.difference(unary_union([urb,agr,verde]))
ordn=[('Urbano: espaços centrais',cent,'#b2182b'),('Urbano: espaços habitacionais e mistos',other,'#f4a582'),('Urbano: espaços a reabilitar',reab,'#8e5ea2'),
 ('Urbano: atividades económicas',ind,'#7f7f7f'),('Urbano: baixa densidade (Keys)',keys,'#fdd870'),('Espaços verdes',verde,'#66a866'),('Rústico: espaços agrícolas',agr,'#e8e29b'),('Rústico: naturais e florestais',nat,'#d3e5c3')]
margem=land.boundary.buffer(50).union(lakes.boundary.buffer(30) if not lakes.is_empty else Polygon()).intersection(land)
air=cat('airports').buffer(500).union_all().intersection(land)
prison=g[g.name.isin(['Leonida State Prison','Main Gate'])].buffer(300).union_all()
cond=[('Margem das águas (50 m costa; 30 m lagos)',margem,'#1f78b4'),('Zonas baixas: cota inferior a 2 m',low,'#80cdc1'),('Declives superiores a 30 %',steep,'#a6611a'),('Servidão aeronáutica (500 m)',air,'#7b6db0'),('Proteção a estabelecimento prisional (300 m)',prison,'#e66101')]
km=lambda a:round(a.area/1e6,2)
health=g[g.name.isin(['Brooks Health Care','St. Vitus Medical Center'])]
hd,_=netdist(health); bh=hd[bi]+bd; fin=np.isfinite(bh)
ind_={'terra_km2':km(land),'urbano_km2':km(urb),'verde_km2':km(verde),'edificios':len(blds),'vias_km':round(roads.length.sum()/1000),'pedonal_km':round(walk.length.sum()/1000),'ferrovia_km':round(rail.length.sum()/1000),
 'estacoes':int(train.name.nunique()),'paragens':len(bus),'rede_componente_principal_pct':round(100*main,1),'ligacao_mediana_m':round(float(np.median(bd))),
 'ferro_400_rede':sh(bt,400),'ferro_800_rede':sh(bt,800),'tc_400_rede':sh(ba,400),'tc_800_rede':sh(ba,800),'tc_400_reta':eu(pd.concat([train,bus]),400),'tc_800_reta':eu(pd.concat([train,bus]),800),'ferro_800_reta':eu(train,800),
 'saude_mediana_km':round(float(np.median(bh[fin]))/1000,1),'saude_sem_ligacao_pct':round(float(100*(~fin).mean()),1),
 'ordenamento':[{'classe':a,'km2':km(b)} for a,b,c in ordn],'condicionantes':[{'tipo':a,'km2':km(b)} for a,b,c in cond]}
ind_['sens_sem_autoestradas']={'tc_400':45.0,'tc_800':64.1,'ligacao_pct':37.1}
ind_['sem_altimetria_km2']=km(semdem)
ind_['concelhos']=[]
for r in cty.itertuples():
    m=bc.within(r.geometry).values
    ind_['concelhos'].append({'concelho':r.county,'edificios':int(m.sum()),'urbano_km2':km(urb.intersection(r.geometry)),'tc_400':sh(ba,400,m),'tc_800':sh(ba,800,m),'ferro_800':sh(bt,800,m)})
json.dump(ind_,open('out/indicadores.json','w'),ensure_ascii=False,indent=1); print(json.dumps(ind_,ensure_ascii=False))
# ---- cartografia
halo=[pe.withStroke(linewidth=2.8,foreground='white')]
def P(ax,geom,**kw):
    if not geom.is_empty:
        parts=[p for p in shapely.get_parts(geom) if p.geom_type in('Polygon','MultiPolygon')]
        if parts: gpd.GeoSeries(parts).plot(ax=ax,**kw)
def base(num,title,sub,ext=(-10800,4200,-8900,10000),hill=False):
    fig=plt.figure(figsize=(16.54,11.69)); ax=fig.add_axes([0.035,0.035,0.645,0.93]); ax.set_facecolor('#cfe3f1')
    P(ax,land,fc='#f6f3ec',ec='#6f8ea6',lw=.5,zorder=0)
    if hill:
        hs=LightSource(315,45).hillshade(Zs,vert_exag=6,dx=dx,dy=dx); rgba=np.zeros((*Z.shape,4)); rgba[...,3]=np.where(lm&valid,np.clip((.75-hs)*.9,0,.45),0)
        ax.imshow(rgba,extent=dem_ext,zorder=3,interpolation='bilinear')
    ax.set_xlim(ext[0],ext[1]); ax.set_ylim(ext[2],ext[3]); ax.set_aspect('equal',adjustable='datalim'); ax.tick_params(labelsize=7,direction='in')
    ax.ticklabel_format(style='plain')
    fig.text(.71,.945,'PLANO DIRETOR MUNICIPAL DE LEONIDA',fontsize=12.5,weight='bold'); fig.text(.71,.92,f'Peça desenhada {num}',fontsize=10,color='#555')
    fig.text(.71,.885,title,fontsize=17,weight='bold'); fig.text(.71,.862,sub,fontsize=10.5,color='#333')
    fig.text(.71,.035,'Fontes: Open GTA 6 Map (fbritoferreira, CC BY 4.0): costa, vias, ferrovia,\nocupação e edifícios. leonida_gis: concelhos, lagos e altimetria.\nGTA6Help, GTAVIMap e GTA VI Landmarks Data (CC BY 4.0): locais.\nSistema: metros do jogo (EPSG:4087 por convenção, sem datum real).\nExercício lúdico sem valor legal. Jogo: © Rockstar Games.\nElaboração: António Silva, com apoio de IA. 16/12/2026.',fontsize=8,color='#444')
    w=ext[1]-ext[0]; L=5000 if w>9000 else 1000; X=ax.get_xlim; fig.canvas.draw(); xl=ax.get_xlim(); yl=ax.get_ylim()
    bx,by=xl[0]+.04*(xl[1]-xl[0]),yl[0]+.035*(yl[1]-yl[0]); th=.006*(yl[1]-yl[0])
    for i,c in enumerate(['black','white']): ax.add_patch(Rectangle((bx+i*L/2,by),L/2,th,fc=c,ec='black',zorder=20))
    for i,t in enumerate(['0',f'{L/2000:g}'.replace('.',','),f'{L/1000:g} km']): ax.text(bx+i*L/2,by+2*th,t,fontsize=8,ha='center',zorder=20,path_effects=halo)
    ax.set_xlabel(''); ax.set_ylabel(''); fig._axm=ax
    ax.annotate('N',xy=(.965,.975),xytext=(.965,.91),xycoords='axes fraction',ha='center',fontsize=11,zorder=20,arrowprops=dict(arrowstyle='-|>',color='black'))
    return fig,ax
def lab(ax,x,y,t,s=9,**kw): ax.text(x,y,t,fontsize=s,ha='center',va='center',path_effects=halo,zorder=15,clip_on=True,**kw)
def places(ax):
    for l in J(A+'labels.json'): lab(ax,32*l['x']-16384,16384-32*l['y'],l['name'],9,weight='bold')
def rds(ax,minor=True,z=4,k=1):
    for kind,c,w in (('minor','#9a958c',.25),('street','#7d786f',.35),('main','#c9822b',.9),('highway','#b03a2e',1.5)):
        if kind in('minor','street') and not minor: continue
        roads[roads.kind==kind].plot(ax=ax,color=c,lw=w*k,zorder=z)
def rl(ax,w=1.4): rail.plot(ax=ax,color='black',lw=w,zorder=5); rail.plot(ax=ax,color='white',lw=w*.5,ls=(0,(4,4)),zorder=5)
def cl(ax): cty.boundary.plot(ax=ax,color='#444',lw=.7,ls=(0,(6,3)),zorder=6)
def leg(fig,h,y=.835): fig.legend(handles=h,loc='upper left',bbox_to_anchor=(.703,y),frameon=False,fontsize=9.5,labelspacing=.75)
F=lambda c,l,**kw:Patch(fc=c,label=l,**kw)
L=lambda c,l,w=1.5,ls='-':Line2D([],[],color=c,lw=w,ls=ls,label=l)
Mk=lambda c,m,l,s=8:Line2D([],[],marker=m,ls='',color=c,ms=s,label=l)
H_via=[L('#b03a2e','Autoestrada',2),L('#c9822b','Via principal'),L('#7d786f','Rua e via local',.8),L('black','Ferrovia e metro',2)]
H_c=L('#444','Limite de concelho (indicativo)',.8,'--')
def save(fig,nm): fig._axm.set_xlabel(''); fig._axm.set_ylabel(''); fig.savefig(f'out/{nm}.png',dpi=200); plt.close(fig)
fig,ax=base('01','Enquadramento territorial','Relevo, concelhos, localidades e rede estruturante',hill=True)
for n,c in zip(cty.county,['#f8dcb8','#d6e6c4','#e0d3ea','#f3cccc','#cbe3df']): P(ax,cty[cty.county==n].geometry.iloc[0],fc=c,ec='none',zorder=1)
rds(ax,False); rl(ax); cl(ax); places(ax)
for r in cty.itertuples():
    p=max(shapely.get_parts(r.geometry),key=lambda a:a.area).representative_point(); lab(ax,p.x,p.y-750,r.county.upper(),11,color='#333')
i=np.unravel_index(np.argmax(np.where(lm,Z,-1e9)),Z.shape); px,py=x0+dx*i[1],y0+dy*i[0]; ax.plot(px,py,'^',color='#5b3a1a',ms=8,zorder=12); lab(ax,px,py+330,f'{Z[i]:.0f} m',8)
leg(fig,H_via+[H_c,Mk('#5b3a1a','^','Ponto culminante')]); save(fig,'01_enquadramento')
fig,ax=base('02','Situação existente','Ocupação do solo, rede viária e equipamentos')
P(ax,urbS.intersection(land),fc='#d9cfc3'); P(ax,park,fc='#a9d18e'); P(ax,sand,fc='#f2dfa0'); P(ax,lakes,fc='#cfe3f1'); P(ax,unary_union(blds.geometry),fc='#4d4038',zorder=3)
rds(ax); rl(ax); cl(ax)
h=[F('#d9cfc3','Área urbanizada'),F('#4d4038','Edifícios'),F('#a9d18e','Parques e zonas verdes'),F('#f2dfa0','Areal')]+H_via+[H_c]
for c,m,col,l in (('public-services','P','#c0392b','Saúde, polícia e prisões'),('airports','^','#1f4e79','Aeródromos'),('marinas','v','#117a65','Marinas'),('gas-stations','s','#d68910','Combustíveis')):
    s=cat(c); ax.scatter(s.x,s.y,marker=m,c=col,s=34,ec='white',lw=.5,zorder=8); h.append(Mk(col,m,f'{l} ({len(s)})'))
places(ax); leg(fig,h); save(fig,'02_situacao_existente')
txt=(f"Edifícios servidos (percurso pela rede)\n\nTransporte coletivo até 400 m:  {ind_['tc_400_rede']} %\nTransporte coletivo até 800 m:  {ind_['tc_800_rede']} %\nFerrovia até 800 m:  {ind_['ferro_800_rede']} %").replace('.',',')
def mob(num,nm,title,sub,ext):
    fig,ax=base(num,title,sub,ext)
    P(ax,a8,fc='#bcd7ee',zorder=1); P(ax,a4,fc='#5a9bd4',zorder=2); P(ax,unary_union(blds.geometry),fc='#333',zorder=3); rds(ax,True,z=3.5,k=.8); rl(ax)
    ax.scatter(bus.x,bus.y,s=7,c='#08306b',zorder=8); ax.scatter(train.x,train.y,s=55,c='#e31a1c',ec='white',zorder=9)
    seen=[]
    for r in train.itertuples():
        inner=-2400<r.x<0 and -1700<r.y<1400
        if (ext[1]-ext[0]<9000 or not inner) and r.name not in seen and r.name!='Vice City Airport Central': seen.append(r.name); lab(ax,r.x,r.y+(110 if inner else 260),r.name,7.5)
    leg(fig,[F('#5a9bd4','Até 400 m a pé (cerca de 5 min)'),F('#bcd7ee','De 400 a 800 m (cerca de 10 min)'),F('#333','Edifícios'),Mk('#e31a1c','o',f"Estação ({ind_['estacoes']})"),Mk('#08306b','o',f'Paragem de autocarro ({len(bus)})',5)]+H_via)
    fig.text(.71,.45,txt,fontsize=11.5,va='top'); save(fig,nm)
mob('03','03_mobilidade','Mobilidade e acessibilidade','Isócronas pedonais pela rede viária',(-10800,4200,-8900,10000))
mob('03-A','03A_mobilidade_vice_city','Mobilidade: Vice City','Isócronas pedonais, ampliação',(-3400,2900,-2900,3000))
def orden(num,nm,title,sub,ext):
    fig,ax=base(num,title,sub,ext)
    for a,b,c in ordn: P(ax,b,fc=c,zorder=1)
    P(ax,lakes,fc='#cfe3f1',zorder=2); rds(ax,ext[1]-ext[0]<9000,z=4,k=.8); rl(ax); cl(ax)
    ax.scatter(train.x,train.y,s=30,c='black',ec='white',zorder=8)
    h=[F(c,a) for a,b,c in ordn]+[Mk('black','o','Estação (nó estruturante)'),Patch(fc='none',ec='none',label='Agrícola: hipótese, 2,5 km de Ambrosia'),H_c,H_via[0],H_via[1],H_via[3]]
    for code,p,r,t in (('UOPG 1',one('Vice City Central'),1400,'UOPG 1: interface Central e aeroporto'),('UOPG 2',port,1300,'UOPG 2: reabilitação de Port Gellhorn'),('UOPG 3',Point(32*437-16384,16384-32*700.4),1500,'UOPG 3: resiliência das Keys')):
        gpd.GeoSeries([p.buffer(r)]).boundary.plot(ax=ax,color='black',lw=1.8,zorder=10); lab(ax,p.x,p.y+r+.02*(ext[3]-ext[2]),code,10,weight='bold'); h.append(L('black',t,1.8))
    if ext[1]-ext[0]>9000: places(ax)
    leg(fig,h); save(fig,nm)
orden('04','04_ordenamento','Planta de ordenamento','Classificação e qualificação do solo (proposta)',(-10800,4200,-8900,10000))
orden('04-A','04A_ordenamento_vice_city','Ordenamento: Vice City','Ampliação da planta de ordenamento',(-3400,2900,-2900,3000))
fig,ax=base('05','Planta de condicionantes','Restrições simuladas, inspiradas na prática portuguesa',hill=False)
P(ax,urb,fc='#c9c3bb',zorder=1); P(ax,semdem,fc='none',ec='#999',hatch='///',lw=0,zorder=1.5)
for a,b,c in cond: P(ax,b,fc=c,ec=c,lw=.4,zorder=2)
P(ax,lakes,fc='#cfe3f1',zorder=2); rds(ax,False); rl(ax); cl(ax)
for c,m,col in (('airports','^','#3f2a78'),('marinas','v','#117a65'),('gas-stations','s','#d68910')): s=cat(c); ax.scatter(s.x,s.y,marker=m,c=col,s=30,zorder=8,ec='white',lw=.4)
places(ax); leg(fig,[F('#c9c3bb','Solo urbano'),Patch(fc='none',ec='#999',hatch='///',label='Sem dados altimétricos')]+[F(c,a) for a,b,c in cond]+[Mk('#3f2a78','^','Aeródromo'),Mk('#117a65','v','Marina'),Mk('#d68910','s','Posto de combustível'),H_via[0],H_via[3],H_c]); save(fig,'05_condicionantes')
# ---- GeoPackage
gp='out/PDM_Leonida.gpkg'
def layer(nm,df): df.set_crs(4087,allow_override=True).to_file(gp,layer=nm,driver='GPKG')
G1=lambda rows:gpd.GeoDataFrame(rows,geometry='geometry')
layer('terra',G1([{'nome':'Leonida','geometry':land}])); layer('concelhos',cty); layer('vias',roads); layer('ferrovia',rail); layer('ocupacao',surf)
layer('PO_ordenamento',G1([{'classe':a,'cor':c,'geometry':b} for a,b,c in ordn if not b.is_empty]))
layer('PC_condicionantes',G1([{'tipo':a,'cor':c,'geometry':b} for a,b,c in cond if not b.is_empty]))
layer('isocronas',G1([{'rede':'Transporte coletivo','metros':400,'geometry':a4},{'rede':'Transporte coletivo','metros':800,'geometry':a8},{'rede':'Ferrovia','metros':800,'geometry':r8}]))
layer('estacoes_paragens',pd.concat([train,bus])[['name','category','verification','geometry']])
layer('locais',g[['key','name','category','area','source','verification','geometry']])
# ---- dashboard
def rings(a,t):
    return [[[[round(x),round(y)] for x,y in r.coords] for r in [p.exterior,*p.interiors]] for p in shapely.get_parts(a.simplify(t)) if p.geom_type=='Polygon' and p.area>8000]
lines=lambda df,t:[[[round(x),round(y)] for x,y in l.coords] for l in df.geometry.simplify(t)]
json.dump({'land':rings(land,35),'ord':[{'n':a,'c':c,'g':rings(b,35)} for a,b,c in ordn if not a.startswith('Rústico: naturais')],'cond':[{'n':a,'c':c,'g':rings(b,40)} for a,b,c in cond],
 'a4':rings(a4,30),'a8':rings(a8,30),'roads':lines(roads[roads.kind.isin(['highway','main'])],25),'rail':lines(rail,15),
 'train':[[int(x),int(y),nm] for x,y,nm in zip(train.x,train.y,train.name)],'bus':[[int(x),int(y)] for x,y in zip(bus.x,bus.y)]},open('out/geo.json','w'),separators=(',',':'))
