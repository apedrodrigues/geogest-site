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
Zs=cv2.GaussianBlur(Z,(0,0),1.5); gy,gx=np.gradient(Zs,dx); slope=np.hypot(gx,gy)*100
low=vect(lm&(Z<2),2); steep=vect(lm&(slope>30),2)
# ---- rede pedonal
walk=roads[roads.kind!='highway']
wl=np.asarray(walk.geometry.values); wl=wl[shapely.length(wl)>1.5]
noded=shapely.get_parts(shapely.union_all(wl,grid_size=0.5))
idx={}; I=[];Jx=[];Wt=[]
def nid(c):
    k=(round(c[0]),round(c[1])); return idx.setdefault(k,len(idx))
for ln in noded:
    c=shapely.get_coordinates(ln)
    for a,b in zip(c[:-1],c[1:]):
        i,j=nid(a),nid(b)
        if i!=j: I.append(i);Jx.append(j);Wt.append(float(np.hypot(*(b-a))))
XY=np.array(list(idx)); n=len(XY)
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
sz=np.bincount(lab); print('nodes',n,'comps',ncomp,'top',sorted(sz)[::-1][:8])
print('len walk',walk.length.sum()/1000,'noded',shapely.length(noded).sum()/1000,len(noded))
deg=np.bincount(np.r_[I,Jx],minlength=n); ends=np.where(deg==1)[0]; print('dead ends',len(ends))
for tol in (2,5,10,20,35):
    pr=np.array(list(kd.query_pairs(tol)))
    MM=csr_matrix((np.ones(len(I)+len(pr)),(np.r_[I,pr[:,0]],np.r_[Jx,pr[:,1]])),shape=(n,n))
    k,l=connected_components(MM,directed=False); s=np.bincount(l); print(tol,len(pr),k,round(s.max()/n*100,1))
# comprimentos e amostra
L=np.array(Wt); print(np.percentile(L,[1,50,99]))
print('--- dead-end repair')
own=sp=None
nb=[set() for _ in range(n)]
for a,b in zip(I,Jx): nb[a].add(b); nb[b].add(a)
def local(a,h=6):
    s={a};f={a}
    for _ in range(h):
        f={q for p in f for q in nb[p]}-s; s|=f
    return s
locs={e:local(e) for e in ends}
for tol in (8,15,25,40):
    add=[]
    for e in ends:
        for q in kd.query_ball_point(XY[e],tol):
            if q not in locs[e]: add.append((e,q))
    add=np.array(add)
    MM=csr_matrix((np.ones(len(I)+len(add)),(np.r_[I,add[:,0]],np.r_[Jx,add[:,1]])),shape=(n,n))
    k,l=connected_components(MM,directed=False); s=np.bincount(l); print(tol,len(add),k,round(s.max()/n*100,1),round(np.sort(s)[-5:].sum()/n*100,1))
fig,ax=plt.subplots(figsize=(8,8)); 
for ln in walk.geometry:
    c=shapely.get_coordinates(ln); ax.plot(c[:,0],c[:,1],'-',lw=.8); ax.plot(c[[0,-1],0],c[[0,-1],1],'k.',ms=2)
ax.set_xlim(-800,-400); ax.set_ylim(-700,-300); fig.savefig('net.png',dpi=110)
