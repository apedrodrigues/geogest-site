exec(open('mapas.py').read().split('# ---- ordenamento')[0])
from shapely.ops import polygonize
lm_=fc(B+'layers/landmarks.geojson'); lm_['o']=lm_.osm_value.fillna('')
SRV=['convenience-stores','cafes','banks','gas-stations','fast-food','street-food','bars-clubs','public-services','gyms','barbers','pawn-shops','liquor-stores','electronics','casual-street','footwear','sportswear','formal','jewelry-stores','car-washes','mod-shops','garages']
srv=pd.concat([g[g.category.isin(SRV)].geometry, lm_[lm_.o.isin(['convenience','restaurant','community_centre','government'])].geometry])
tc=pd.concat([train,bus]).geometry
def tree(s): a=np.array(list(s)); return shapely.STRtree(a)
tS,tT,tB=tree(srv),tree(tc),tree(blds.geometry.representative_point())
def count(t,geom): return len(t.query(geom,predicate='intersects'))
bu=unary_union(blds.geometry.buffer(50,4)).buffer(-25,4).intersection(land)
nuc=[p for p in shapely.get_parts(bu) if p.area>0]
main_roads=unary_union(roads.geometry)
rows=[]
for p in nuc:
    n=count(tB,p); ha=p.area/1e4
    if n<4: continue
    q=p.buffer(400,4)
    c={'n':n,'ha':ha,'dens':n/ha,'dim':n>=30 and ha>=5,'via':p.distance(main_roads)<=50,'tc':count(tT,q)>=1,'srv':count(tS,q)>=3,
       'urbz':p.intersection(urbS).area/p.area,'geom':p}
    c['ok']=c['dim'] and c['via'] and c['tc'] and c['srv']
    c['classe']='urbano' if c['ok'] else ('aglomerado' if n>=10 and c['via'] else 'dispersa')
    rows.append(c)
near=cKDTree(np.c_[g.x,g.y])
for c in rows:
    pt=c['geom'].representative_point(); _,i=near.query([pt.x,pt.y],40)
    a=g.iloc[i].area.dropna() if False else g['area'].iloc[i].dropna()
    c['lugar']=str(a.mode().iloc[0]) if len(a) else '?'
    cc=cty[cty.intersects(pt)]; c['concelho']=cc.county.iloc[0] if len(cc) else '?'
R=pd.DataFrame(rows).sort_values('ha',ascending=False).reset_index(drop=True)
print(R.classe.value_counts().to_string()); print(R.groupby('classe')[['ha','n']].sum())
for k in ['dim','via','tc','srv']: print(k,int(R[k].sum()))
u=R[R.classe=='urbano']; print(u[['lugar','concelho','n','ha','dens']].round(1).to_string()); print('dens>=4:',int((u.dens>=4).sum()),u[u.dens>=4].ha.sum())
# perimetros
perim=unary_union(list(u.geom)).buffer(60,4).buffer(-60,4).intersection(land)
print('urbano km2',perim.area/1e6,len(shapely.get_parts(perim)))
