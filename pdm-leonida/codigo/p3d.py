# relevo.json: terreno em grelha de ~36 m e edificios com a planta real; alturas ESTIMADAS por tipologia (nao ha cerceas nos dados)
exec(open('mapas.py').read().split('# ---- ordenamento')[0])
exec(open('zon.py').read().split('tS,tT,tB')[0].split("\n",1)[1])
import json,base64,hashlib,shapely,geopandas as gpd,numpy as np,cv2,rasterio.features,rasterio.transform
S=3; H,W=Z.shape
ord_=gpd.read_file('out2/PDM_Leonida.gpkg',layer='PO_classificacao_qualificacao')
land=shapely.union_all(ord_.geometry.values)
T=rasterio.transform.from_origin(float(x0),float(y0),float(dx),float(abs(dy)))
m=rasterio.features.rasterize([(land,1)],out_shape=(H,W),transform=T).astype(bool)
# terra sem altimetria: preenchida a partir das margens validas (continuidade), e nao por um patamar fixo
nd=(m&~valid)
q4=cv2.resize(np.where(valid,Z,0).astype('float32'),(W//4,H//4),interpolation=cv2.INTER_AREA)
w4=cv2.resize(valid.astype('float32'),(W//4,H//4),interpolation=cv2.INTER_AREA)
miss=(w4<.5).astype('uint8')
q4=np.where(miss,0,q4/np.maximum(w4,1e-3)).astype('float32')
q4=cv2.inpaint(q4,miss,6,cv2.INPAINT_NS)
fill=cv2.resize(q4,(W,H),interpolation=cv2.INTER_LINEAR)
Zc=np.where(valid,Z,np.clip(fill,0.6,None)).astype('float32')
Zc=np.where(m,np.maximum(Zc,0.3),-3.0).astype('float32')
# artefactos do modelo (volumes construidos gravados na altimetria): nas areas urbanas, saliencias > 6 m sobre a abertura morfologica de ~300 m sao removidas
urb=rasterio.features.rasterize([(g_,1) for g_ in ord_[ord_.sigla.isin(['EC','EH','BD','UET','UEE','UEI','EI','V','AE'])].geometry.values],out_shape=(H,W),transform=T).astype('uint8')
urb=cv2.dilate(urb,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))).astype(bool)
op=cv2.morphologyEx(Zc,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))
art=urb&((Zc-op)>6)
art=cv2.dilate(art.astype('uint8'),np.ones((3,3),'uint8')).astype(bool)&urb
Zc=np.where(art,op,Zc).astype('float32'); art_ha=float(art.sum()*dx*abs(dy)/1e4)
Zc=cv2.GaussianBlur(Zc,(0,0),1.0)
z=Zc[::S,::S]; v=(valid|~m)[::S,::S].astype('uint8'); h,w=z.shape
q=np.clip(np.round(z*10),-6000,9000).astype('<i2')
# ---- edificios
ALT=3.2
cen=blds.geometry.representative_point()
tree_=shapely.STRtree(ord_.geometry.values); idx=tree_.query(cen.values,predicate='intersects')
sig=['AF']*len(blds)
for i,j in zip(*idx): sig[i]=ord_.sigla.iloc[j]
lmp=lm_[lm_.geometry.notna()].copy()
nome=lmp['name'].fillna('').astype(str).values if 'name' in lmp else ['']*len(lmp)
tl=shapely.STRtree(lmp.geometry.values); ib,il=tl.query(blds.geometry.values,predicate='dwithin',distance=8)
tags={}
for i,j in zip(ib,il): tags.setdefault(i,[]).append((str(nome[j]),lmp.o.values[j]))
import re
def rnd(p,a,b):  # variacao deterministica por local
    k=int(hashlib.md5(f'{int(p.x//20)},{int(p.y//20)}'.encode()).hexdigest()[:6],16)/0xffffff
    return a+k*(b-a)
DT=(-700,100)
def altura(i,p,A):
    s=sig[i]; t=tags.get(i,[]); txt=' '.join(n+' '+o for n,o in t).lower(); d=((p.x-DT[0])**2+(p.y-DT[1])**2)**.5
    if 'water tower' in txt and A<600: return 30,'marco'
    if re.search('stadium|loandepot|arena',txt) and A>8000: return 35,'marco'
    if re.search(r'chimney|smoke ?stack|power plant',txt) and A<400: return 30,'marco'
    if re.search(r'tower|condominium',txt) and 250<A<5000 and 'water' not in txt and 'prison' not in txt and 'control' not in txt: return round(rnd(p,22,34))*ALT,'torre'
    if A<30: return 3,'anexo'
    if s in('AE','EI') or 'industrial' in txt: return (round(rnd(p,7,11)) if A>500 else 5),'armazem'
    if A>6000: return round(rnd(p,9,13)),'grande'
    if s=='EC':
        if d<750 and 500<A<3500: return round(rnd(p,6,30))*ALT,'centro'
        if A<150: return round(rnd(p,1,2))*ALT,'corrente'
        return round(rnd(p,3,6) if d<1800 else rnd(p,2,4))*ALT,'corrente'
    if 'hotel' in txt and s in('EH','UET') and A>300: return 4*ALT,'corrente'
    if s=='EH': return (2 if A<250 else round(rnd(p,2,3)) if A<900 else round(rnd(p,3,4)))*ALT,'corrente'
    if s=='UET': return round(rnd(p,2,4))*ALT,'corrente'
    if s in('BD','AR','AF','NP','AED','V'): return (1 if A<150 else 2)*ALT+0.6,'baixo'
    return 2*ALT,'corrente'
B_=[];H_=[];tipos={};socalcos=0
def cg(x,y):
    i=np.clip(np.round((x-float(x0))/float(dx*S)).astype(int),0,w-1); j=np.clip(np.round((y-float(y0))/float(dy*S)).astype(int),0,h-1); return q[j,i]/10
def pecas(part):
    global socalcos
    c=np.array(part.exterior.segmentize(12).coords); zz=cg(c[:,0],c[:,1])
    if np.ptp(zz)<=4 or part.area<900: return [part]
    socalcos+=1; a,b,c_,d=part.bounds
    cel=[shapely.box(x,y,x+36,y+36) for x in np.arange(a,c_,36) for y in np.arange(b,d,36)]
    return [r for k in cel for r in getattr(part.intersection(k),'geoms',[part.intersection(k)]) if r.geom_type=='Polygon' and r.area>15]
for i,g in enumerate(blds.geometry.values):
    gs=shapely.simplify(g,1.0)
    for part in getattr(gs,'geoms',[gs]):
        if part.geom_type!='Polygon' or part.area<4: continue
        hh,tp=altura(i,cen.values[i],g.area); hh=round(float(hh),1); H_.append(hh); tipos[tp]=tipos.get(tp,0)+1
        for p_ in [u for pc in pecas(part) for u in getattr(shapely.set_precision(pc,0.5),'geoms',[shapely.set_precision(pc,0.5)])]:
            if p_.is_empty or p_.geom_type!='Polygon': continue
            rings=[np.array(r.coords)[:-1] for r in [p_.exterior,*p_.interiors]]
            V=np.vstack(rings); key={(round(a,1),round(b,1)):k for k,(a,b) in enumerate(V)}
            tri=[]
            for t_ in shapely.constrained_delaunay_triangles(p_).geoms:
                tri+=[key[(round(a,1),round(b,1))] for a,b in np.array(t_.exterior.coords)[:3]]
            B_.append([hh,[len(r) for r in rings],[round(float(c),1) for c in V.ravel()],tri])
out={'nx':w,'ny':h,'x0':float(x0),'y0':float(y0),'dx':float(dx*S),'dy':float(dy*S),
     'z':base64.b64encode(q.tobytes()).decode(),'v':base64.b64encode(np.packbits(v).tobytes()).decode(),'b':B_}
json.dump(out,open('dash/relevo.json','w'),separators=(',',':'))
json.dump({'n':len(H_),'volumes':len(B_),'em_socalcos':socalcos,'tipos':tipos,'alt_pct':[float(x) for x in np.percentile(H_,[10,50,90,99,100])],'terra_sem_altimetria_pct':float(100*nd.sum()/m.sum()),'cota_max':float(Zc.max()),'artefactos_removidos_ha':art_ha},open('out2/relevo_stats.json','w'),indent=1)
print(w,h,x0,y0,dx*S,dy*S,open('out2/relevo_stats.json').read())
