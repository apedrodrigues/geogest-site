exec(open('zon.py').read().split("print(R.classe")[0])
from matplotlib.patches import Polygon as MP, PathPatch
from matplotlib.path import Path as MPath
km=lambda a:round(a.area/1e6,2)
u=R[R.classe=='urbano']
def polys(x): 
    return unary_union([p for p in shapely.get_parts(shapely.make_valid(x)) if p.geom_type in('Polygon','MultiPolygon')]) if not x.is_empty else Polygon()
perim=polys(unary_union(list(u.geom)).buffer(60,4).buffer(-60,4).intersection(land))
aglo=polys(unary_union(list(R[R.classe=='aglomerado'].geom)).intersection(land).difference(perim))
disp=polys(unary_union(list(R[R.classe=='dispersa'].geom)).intersection(land).difference(unary_union([perim,aglo])))
perim=polys(unary_union([shapely.geometry.Polygon(p.exterior,[i for i in p.interiors if shapely.geometry.Polygon(i).area>1e5]) for p in shapely.get_parts(perim)]).intersection(land))
aglo=polys(aglo.difference(perim)); disp=polys(disp.difference(perim))
# ---- categorias urbanas por quarteirao
faces=list(polygonize(unary_union(roads.geometry.values)))
ft=shapely.STRtree(np.array(faces))
pieces=[]; covered=[]
for i in ft.query(perim,predicate='intersects'):
    q=polys(faces[i].intersection(perim))
    if q.area>0: pieces+=list(shapely.get_parts(q)); covered.append(faces[i])
pieces+=list(shapely.get_parts(polys(perim.difference(unary_union(covered)))))
pts=lambda s:tree(s)
o=lm_.o
tI=pts(lm_[o.isin(['industrial','company','utility'])].geometry)
tEq=pts(pd.concat([cat('public-services').geometry,lm_[o.isin(['government','community_centre','events_venue'])].geometry]))
tTur=pts(lm_[o=='hotel'].geometry)
tInf=pts(pd.concat([cat('airports').geometry,cat('marinas').geometry,cat('ferry-terminals').geometry]))
K=['EC','EH','BD','AE','UET','UEE','UEI']; cats={k:[] for k in K}
# quarteiroes muito grandes (rede viaria esparsa) sao subdivididos numa malha de 250 m
_g=[]
for q in pieces:
    if q.area<=1e5: _g.append(q); continue
    x0_,y0_,x1_,y1_=q.bounds
    for x_ in np.arange(np.floor(x0_/250)*250,x1_,250):
        for y_ in np.arange(np.floor(y0_/250)*250,y1_,250):
            _g+=[p for p in shapely.get_parts(polys(q.intersection(box(x_,y_,x_+250,y_+250)))) if p.area>0]
pieces=_g
for q in pieces:
    ha=q.area/1e4; n=count(tB,q); s=count(tS,q); qb=q.buffer(20,2)
    ind,eq,tu,inf=count(tI,qb),count(tEq,q),count(tTur,q),count(tInf,qb)
    if inf and ha<8: k='UEI'
    elif ind and ind>=s: k='AE'
    elif eq and n<=eq*4 and ha<8: k='UEE'
    elif tu>=2 and tu>=s and tu>=0.1*n and ha<12: k='UET'
    elif s>=4 and s/max(ha,1)>=0.4: k='EC'
    elif ha>=1 and n/ha<1.5: k='BD'
    else: k='EH'
    cats[k].append(q)
cats={k:polys(unary_union(v)) if v else Polygon() for k,v in cats.items()}
pb=perim.buffer(150)
V=polys(unary_union([p for p in shapely.get_parts(park.intersection(land)) if p.intersection(pb).area>.6*p.area]+[park.intersection(perim.buffer(120).buffer(-120))]).difference(unary_union([aglo])))
perim=polys(perim.union(V)); aglo=polys(aglo.difference(perim)); disp=polys(disp.difference(perim))
for k in K: cats[k]=polys(cats[k].difference(V))
# ---- solo rustico
urbz=polys(urbS.intersection(land).difference(unary_union([perim,aglo,disp])))
infra_pts=pd.concat([cat('airports'),cat('marinas'),cat('ferry-terminals')]).geometry
eqi=[p for p in shapely.get_parts(urbz) if p.area>2e4]
EI=polys(unary_union(eqi)) if eqi else Polygon()
margem_mar=land.boundary.buffer(50,4).intersection(land)
margem_lago=polys(lakes.boundary.buffer(30,4).intersection(land)) if not lakes.is_empty else Polygon()
margem=polys(margem_mar.union(margem_lago))
used=unary_union([perim,aglo,disp,EI])
natg=unary_union([margem,sand,low,steep,park,lakes])
NP=polys(natg.intersection(land).difference(used))
IND=polys(land.difference(unary_union([used,NP])))
order=[('EC','Espaços centrais',cats['EC'],(255,46,136),'U'),('EH','Espaços habitacionais',cats['EH'],(255,138,92),'U'),
('BD','Espaços urbanos de baixa densidade',cats['BD'],(255,209,102),'U'),('AE','Espaços de atividades económicas',cats['AE'],(232,93,74),'U'),
('UET','Uso especial: turístico',cats['UET'],(255,179,209),'U'),('UEE','Uso especial: equipamento',cats['UEE'],(185,103,255),'U'),('UEI','Uso especial: infraestrutura estruturante',cats['UEI'],(123,79,191),'U'),
('V','Espaços verdes',V,(62,190,120),'U'),
('AR','Aglomerados rurais',aglo,(91,42,134),'R'),('AED','Áreas de edificação dispersa',disp,(157,111,209),'R'),
('EI','Equipamentos, infraestruturas e solo pavimentado',EI,(208,196,224),'R'),('NP','Espaços naturais e paisagísticos',NP,(150,224,210),'R'),
('AF','Agrícola ou florestal: uso a confirmar',IND,(255,241,224),'R')]
# particao: sem sobreposicoes
done=Polygon(); o2=[]
for code,nm,geom,rgb,s in order:
    g_=polys(geom.difference(done)); done=unary_union([done,g_]); o2.append((code,nm,g_,rgb,s))
order=o2
area={c:round(g_.area/1e6,2) for c,_,g_,_,_ in order}
urb_km=round(sum(g_.area for *_,g_,_,s in [(a,b,c,d,e) for a,b,c,d,e in order] if s=='U')/1e6,2) if False else round(sum(x[2].area for x in order if x[4]=='U')/1e6,2)
print(area,'urbano',urb_km,'soma',round(sum(area.values()),2),'terra',km(land))
# ---- condicionantes
hw=roads[roads.kind=='highway']; mn=roads[roads.kind=='main']
# faixa: autoestradas em todo o lado; vias principais só nas ligações fora de perímetros urbanos e aglomerados rurais
loc=unary_union([perim,aglo])
rod_mn=unary_union(mn.geometry).difference(loc).buffer(20,4).difference(loc)
rod=polys(unary_union([unary_union(hw.geometry).buffer(50,4),rod_mn]).intersection(land))
fer=polys(unary_union(rail.geometry).buffer(14,3).intersection(land))
ren=polys(unary_union([steep,low]))
air=polys(cat('airports').buffer(500).union_all().intersection(land))
prison=polys(g[g.name.isin(['Leonida State Prison','Main Gate'])].buffer(300).union_all().intersection(land))
cond={'Leito e margem das águas (Lei 54/2005)':margem,'REN simulada: declives > 30 % e cota < 2 m':ren,'Servidão rodoviária non aedificandi':rod,'Servidão ferroviária non aedificandi':fer,'Servidão aeronáutica (simulada, 500 m)':air,'Estabelecimento prisional (simulada, 300 m)':prison}
# ---- RAN simulada: AF em relevo suave (< 8 %) e cota >= 2 m, manchas > 20 ha
grandes=lambda g_,m: polys(unary_union([p for p in shapely.get_parts(g_) if p.area>m])) if not g_.is_empty else Polygon()
suave=vect(lm&valid&(slope<8)&(Z>=2),2)
ran=grandes(polys(IND.intersection(suave).difference(margem)),2e5)
# ---- perigosidade de incendio rural (simulada a partir de classe de solo e relevo)
comb=polys(unary_union([IND,NP]).difference(unary_union([sand,lakes,low,margem,perim,aglo,disp,EI])).intersection(land))
loc50=unary_union([perim,aglo]).buffer(50,3)
alta_t=grandes(polys(comb.difference(loc50)),2e5)
media=polys(grandes(polys(comb.difference(loc50)),5e4).difference(alta_t))
malta=polys(alta_t.intersection(unary_union([vect(lm&valid&(slope>15),2),park])))
alta=polys(alta_t.difference(malta))
apps=polys(unary_union([alta,malta]))
fgc=polys(unary_union([aglo,disp]).buffer(50,3).difference(unary_union([aglo,disp,perim])).intersection(land))
cond['Reserva Agrícola Nacional simulada: solos planos fora dos perímetros']=ran
cond['APPS: perigosidade de incêndio rural alta e muito alta (simulada)']=apps
# ---- estrutura ecologica municipal
eem_f=polys(unary_union([margem,lakes.intersection(land),ren,NP]).difference(perim).intersection(land))
eem_c=polys(unary_union([V,park,lakes.buffer(100,3)]).intersection(land).difference(eem_f))
print({k:km(v) for k,v in cond.items()})
# ---- UOPG como perimetros
one=lambda nm:train[train.name==nm].geometry.iloc[0]
port,cen=one('Port Gellhorn'),one('Vice City Central')
U1=polys(perim.intersection(cen.buffer(1200)))
U2=polys(unary_union([p for p in shapely.get_parts(unary_union([perim,aglo,disp])) if p.distance(port)<1300]).buffer(80).buffer(-30).intersection(land))
kx=box(-20000,-20000,20000,20000)
Km=cty[cty.county=='Mariana'].geometry.union_all()
U3=polys(unary_union([p for p in shapely.get_parts(unary_union([perim,aglo])) if p.intersects(Km) and p.centroid.y<16384-32*640]).buffer(80).buffer(-30).intersection(land))
hull=lambda g_:polys(g_.convex_hull.intersection(land))
U1,U2=hull(U1),hull(U2)
U3=polys(unary_union([shapely.geometry.Polygon(p.exterior) for p in shapely.get_parts(U3.buffer(250).buffer(-150)) if p.area>2e5]))
uopg=[('UOPG 1','Interface de Vice City Central',U1),('UOPG 2','Reabilitação de Port Gellhorn',U2),('UOPG 3','Resiliência das Keys',U3)]
for a,b,c in uopg: print(a,km(c))
# perimetros table
tab=R[R.classe=='urbano'][['lugar','concelho','n','ha','dens','urbz']].copy()
tab.to_csv('out2/perimetros.csv',index=False)
dens4=round(tab[tab.dens>=4].ha.sum()/100,2)
ind_=json.load(open('out/indicadores.json'))
ind_.update({'urbano_km2':urb_km,'ordenamento':[{'sigla':c,'classe':n,'solo':'urbano' if s=='U' else 'rústico','km2':area[c]} for c,n,_,_,s in order],
 'condicionantes':[{'tipo':k,'km2':km(v)} for k,v in cond.items()],'perigosidade':[{'classe':a,'km2':km(b)} for a,b in (('média',media),('alta',alta),('muito alta',malta))],'eem':[{'nivel':'fundamental','km2':km(eem_f)},{'nivel':'complementar','km2':km(eem_c)}],'uopg':[{'uopg':a,'nome':b,'km2':km(c)} for a,b,c in uopg],
 'perimetros_n':len(shapely.get_parts(perim)),'nucleos':{k:int(v) for k,v in R.classe.value_counts().items()},'urbano_se_4edif_ha_km2':dens4})
for r in ind_['concelhos']: r['urbano_km2']=km(perim.intersection(cty[cty.county==r['concelho']].geometry.iloc[0]))
json.dump(ind_,open('out2/indicadores.json','w'),ensure_ascii=False,indent=1)
# =================== cartografia
from matplotlib import font_manager as fm
BB=fm.FontProperties(fname='font/bebas.ttf')
plt.rcParams.update({'font.family':'Liberation Sans','hatch.linewidth':0.6,'pdf.fonttype':42})
C3=lambda t,a=1:(t[0]/255,t[1]/255,t[2]/255,a)
SEA='#16234f'; OUT=C3((58,26,82))
def patch(ax,geom,**kw):
    V_=[];Cd=[]
    for p in shapely.get_parts(geom):
        if p.geom_type!='Polygon' or p.is_empty: continue
        p=shapely.geometry.polygon.orient(p,1.0)
        for r in [p.exterior,*p.interiors]:
            c=np.asarray(r.coords); V_+=list(c); Cd+=[MPath.MOVETO]+[MPath.LINETO]*(len(c)-2)+[MPath.CLOSEPOLY]
    if V_: ax.add_patch(PathPatch(MPath(V_,Cd),**kw))
def lines(ax,df,**kw):
    from matplotlib.collections import LineCollection
    ax.add_collection(LineCollection([np.asarray(l.coords) for l in df.geometry],**kw))
halo=[pe.withStroke(linewidth=3,foreground='white')]
FULL=(-10900,4300,-8900,9900)
def sheet(num,title,sub,ext,scale,nm,draw,handles,note=None,grid=2000,pdf=True):
    w,h=ext[1]-ext[0],ext[3]-ext[2]
    mw,mh=w/scale/0.0254,h/scale/0.0254
    side=max(6.2,mw*0.34); m=0.35; W_=mw+side+3*m; H_=max(mh+2*m,13 if mw<15 else mh+2*m)
    k=max(1.0,min(1.6,H_/16))
    fig=plt.figure(figsize=(W_,H_))
    ax=fig.add_axes([m/W_,(H_-mh-m)/H_,mw/W_,mh/H_]); ax.set_xlim(ext[0],ext[1]); ax.set_ylim(ext[2],ext[3]); ax.set_facecolor(SEA)
    patch(ax,land,fc='white',ec='none',zorder=0)
    draw(ax,k)
    patch(ax,land,fc='none',ec='#2de2c5',lw=.7,zorder=6)
    ax.set_xticks(np.arange(np.ceil(ext[0]/grid)*grid,ext[1],grid)); ax.set_yticks(np.arange(np.ceil(ext[2]/grid)*grid,ext[3],grid))
    ax.grid(color='#7d8fd0',lw=.25,alpha=.45,zorder=7); ax.tick_params(labelsize=7*k,direction='in',top=True,right=True,labeltop=False,pad=-14*k); ax.tick_params(axis='y',labelrotation=90)
    for t in ax.get_yticklabels(): t.set_va('center'); t.set_ha('left')
    L_=2000 if w>9000 else 500
    bx,by=ext[0]+.05*w,ext[2]+.045*h
    for i,c in enumerate(['black','white','black','white']): ax.add_patch(Rectangle((bx+i*L_/4,by),L_/4,.006*h,fc=c,ec='black',lw=.7,zorder=20))
    for i,t in ((0,'0'),(2,f'{L_//2}'),(4,f'{L_} m')): ax.text(bx+i*L_/4,by+.012*h,t,fontsize=8*k,ha='center',path_effects=halo,zorder=20)
    ax.annotate('N',xy=(.955,.975),xytext=(.955,.925),xycoords='axes fraction',ha='center',fontsize=12*k,weight='bold',zorder=20,arrowprops=dict(arrowstyle='-|>',color='black'))
    x0_=(mw+2*m)/W_; sw=side/W_
    T_=lambda yi,t,s,**kw:fig.text(x0_,1-yi/H_,t,fontsize=s*k,va='top',**kw)
    fig.patches.append(Rectangle((x0_,1-(m+.62*k)/H_),sw,.62*k/H_,fc='#1b0f3b',transform=fig.transFigure))
    for i,c in enumerate(['#ffd166','#ff8a5c','#ff2e88','#b967ff']): fig.patches.append(Rectangle((x0_+i*sw/4,1-(m+.70*k)/H_),sw/4,.08*k/H_,fc=c,ec='none',transform=fig.transFigure))
    fig.text(x0_+sw/2,1-(m+.31*k)/H_,'PDM DE LEONIDA · exercício de fã, sem valor legal',color='#ff5fa2',fontproperties=BB,fontsize=17*k,ha='center',va='center')
    fig.text(x0_,1-(m+.82*k)/H_,title,fontproperties=BB,fontsize=(28 if len(title)<30 else 23)*k,color='#2a1248',va='top'); T_(m+1.3*k,sub,10.5,color='#333')
    T_(m+1.75*k,'LEGENDA',11,weight='bold')
    fig.legend(handles=handles,loc='upper left',bbox_to_anchor=(x0_-.004,1-(m+2.0*k)/H_),frameon=False,fontsize=10*k,labelspacing=.55,handlelength=2.2,handleheight=1.35,alignment='left')
    info=[('Peça desenhada',num),('Plano','Plano Diretor Municipal de Leonida (proposta)'),('Escala',f'1:{scale:,}'.replace(',',' ')+' (impressão a 100 %)'),('Data','16/12/2026'),
     ('Elaboração','António Silva · GeoGest, com apoio de IA'),('Cartografia base','Open GTA 6 Map (CC BY 4.0); leonida_gis'),('Edifícios extra','© OpenGTAMap (ODbL), filtrados pelo mapa «Visit Leonida» (Rockstar Games)'),('Locais','GTA6Help, GTAVIMap, GTA VI Landmarks Data'),('Coordenadas','metros do jogo, sem datum real'),('Limites','concelhos indicativos (sem CAOP)')]
    y=m+.1
    fig.patches.append(Rectangle((x0_,y/H_),sw,(len(info)*.27*k+.2)/H_,fc='none',ec='black',lw=1,transform=fig.transFigure))
    for i,(a,b) in enumerate(info[::-1]):
        yy=(y+.14+i*.27*k)/H_; fig.text(x0_+.08/W_,yy,a,fontsize=8*k,color='#666'); fig.text(x0_+1.3*k/W_,yy,b,fontsize=8*k)
    by_=y+len(info)*.27*k+.32; bh=.92*k
    fig.patches.append(Rectangle((x0_,by_/H_),sw,bh/H_,fc='#1b0f3b',ec='#ff2e88',lw=1.4,transform=fig.transFigure))
    lg=plt.imread('gg/horizontal_branco.png'); lh=.46*k; lw_=lh*lg.shape[1]/lg.shape[0]
    la=fig.add_axes([x0_+.14/W_,(by_+bh-lh-.08*k)/H_,lw_/W_,lh/H_]); la.set_zorder(5); la.imshow(lg,interpolation='antialiased'); la.axis('off')
    fig.text(x0_+sw-.12/W_,(by_+bh-lh/2-.08*k)/H_,'LITERACIA TERRITORIAL',fontproperties=BB,fontsize=13*k,color='#2de2c5',ha='right',va='center')
    fig.text(x0_+sw/2,(by_+.19*k)/H_,'@geogest.pt  ·  geogest.netlify.app',fontsize=7.6*k,color='#ffd166',ha='center',va='center')
    if note: fig.text(x0_,(by_+bh+.14)/H_,note,fontsize=8.5*k,color='#333',va='bottom',linespacing=1.35)
    fig.savefig(f'out2/{nm}.png',dpi=min(170,3400/max(W_,H_)))
    if pdf: fig.savefig(f'out2/{nm}.pdf')
    plt.close(fig); print(nm,round(W_*2.54),'x',round(H_*2.54),'cm')
def lab(ax,x,y,t,s,**kw):
    if ax.get_xlim()[0]<x<ax.get_xlim()[1] and ax.get_ylim()[0]<y<ax.get_ylim()[1]: ax.text(x,y,t,fontsize=s,ha='center',va='center',path_effects=halo,zorder=15,clip_on=True,**kw)
def places(ax,k):
    for l in J(A+'labels.json'): lab(ax,32*l['x']-16384,16384-32*l['y'],l['name'],9.5*k,weight='bold')
def cl(ax,k): lines(ax,gpd.GeoDataFrame(geometry=list(shapely.get_parts(cty.boundary.union_all()))),colors='#222',linewidths=.8*k,linestyles=(0,(8,3,2,3)),zorder=6.5)
def net(ax,k,detail):
    if detail: lines(ax,roads[roads.kind.isin(['minor','street'])],colors='#9a8aac',linewidths=.6*k,zorder=4)
    lines(ax,mn,colors='#5a4a72',linewidths=.8*k,zorder=4.2); lines(ax,hw,colors='#2a1248',linewidths=1.3*k,zorder=4.3)
    lines(ax,rail,colors='black',linewidths=1.5*k,zorder=5); lines(ax,rail,colors='white',linewidths=.7*k,linestyles=(0,(4,4)),zorder=5.1)
    ax.scatter(train.x,train.y,s=28*k*k,c='white',ec='black',lw=1.3,zorder=8)
ln=lambda c,l,w=1.6,ls='-':Line2D([],[],color=c,lw=w,ls=ls,label=l)
head=lambda t:Patch(fc='none',ec='none',label=t)
NETH=lambda detail:[ln('#2a1248','Autoestrada',2.2),ln('#5a4a72','Via principal')]+([ln('#9a8aac','Via local',1)] if detail else [])+[ln('black','Ferrovia e metro',2.4),Line2D([],[],marker='o',ls='',mfc='white',mec='black',ms=7,label='Estação'),ln('#222','Limite de concelho (indicativo)',1,(0,(8,3,2,3)))]
def po(detail):
    def d(ax,k):
        for code,nm,g_,rgb,s in order: patch(ax,g_,fc=C3(rgb),ec=OUT if code not in('AF','NP') else 'none',lw=.3*k,zorder=1)
        patch(ax,[g_ for c,_,g_,_,_ in order if c=='EI'][0],fc='none',ec='#777',lw=0,hatch='..',zorder=1.1)
        patch(ax,lakes,fc=SEA,ec='#2de2c5',lw=.4,zorder=2)
        patch(ax,perim,fc='none',ec='black',lw=(1.1 if detail else .9)*k,zorder=3)
        net(ax,k,detail)
        for code,nm,g_ in uopg:
            patch(ax,g_.buffer(90),fc='none',ec=C3((118,118,118)),lw=2.2*k,ls=(0,(6,3)),zorder=9)
            if not g_.is_empty:
                b=max(shapely.get_parts(g_),key=lambda a:a.area).bounds; lab(ax,(b[0]+b[2])/2,b[3]+(150 if detail else 350),code,10*k,weight='bold')
        if detail:
            for code,nm,g_,rgb,s in order:
                if code in('AF',): continue
                for p in shapely.get_parts(g_):
                    if p.geom_type=='Polygon' and p.area>(3e4 if code not in('NP','EI') else 2e5):
                        pt=p.representative_point(); lab(ax,pt.x,pt.y,code,7.5*k,weight='bold')
        else: places(ax,k)
    return d
def poh(detail,ext):
    vis=lambda g_:g_.intersects(box(ext[0],ext[2],ext[1],ext[3]))
    h=[]
    for s,t in (('U','SOLO URBANO'),('R','SOLO RÚSTICO')):
        h.append(head(t))
        h+=[Patch(fc=C3(rgb),ec='#6f6f6f' if c=='EI' else OUT,hatch='..' if c=='EI' else None,lw=.5,label=f'{c}  {n}') for c,n,g_,rgb,so in order if so==s and g_.area>5000 and vis(g_)]
    h+=[head('OUTROS'),Patch(fc='none',ec='black',lw=1.2,label='Perímetro urbano'),Patch(fc='none',ec=C3((118,118,118)),lw=2,ls='--',label='UOPG')]+NETH(detail)
    return h
NOTE_PO='Critérios: DR 15/2015 (arts. 6.º, 7.º e 25.º). Cores adaptadas\nà identidade do jogo (o catálogo da DGT é indicativo).\nA classe «AF» é deste exercício: falta carta de ocupação do solo para separar\nespaços agrícolas e florestais.'
sheet('04','Planta de ordenamento','Classificação e qualificação do solo',FULL,25000,'P04_ordenamento',po(False),poh(False,FULL),NOTE_PO)
VC=(-3100,2900,-2700,3000); PG=(-10000,-6200,1500,6300); CP=(-6200,-2400,-5700,-1900)
def win(p,half=1800): return (p.x-half,p.x+half,p.y-half,p.y+half)
capri=u[u.lugar=='Capri'].geom.iloc[0].representative_point(); lento=u[u.lugar=='Key Lento'].geom.iloc[0].representative_point()
for nm,num,t,ext,sc in (('P04A_vice_city','04-A','Vice City',(-3000,2800,-2900,3000),10000),('P04B_port_gellhorn','04-B','Port Gellhorn',win(port,1600),10000),('P04C_keys','04-C','Key Lento',win(lento,1600),10000)):
    sheet(num,'Ordenamento: '+t,'Desagregação à escala 1:10 000',ext,sc,nm,po(True),poh(True,ext),NOTE_PO,grid=1000)
big=lambda g_,m=1e4:polys(unary_union([p for p in shapely.get_parts(g_) if p.area>m]))
def base_pc(ax,k):
    patch(ax,perim,fc='#cfcfcf',ec='none',zorder=1)
    patch(ax,semdem,fc='none',ec='#aaa',hatch='//',lw=0,zorder=1.6)
    lines(ax,mn,colors='#777',linewidths=.6*k,zorder=4); lines(ax,hw,colors='#444',linewidths=1*k,zorder=4.1)
    cl(ax,k); places(ax,k)
lk10=unary_union([p for p in shapely.get_parts(lakes) if p.area>5e4])
marg_vis=polys(margem_mar.union(lk10.boundary.buffer(30,4)).intersection(land))
def pca(ax,k):
    patch(ax,ran,fc='#f3d98b',ec='none',zorder=1.8)
    patch(ax,big(ren),fc='#7be0b0',ec='none',zorder=2)
    patch(ax,marg_vis,fc='#0095b6',ec='none',zorder=2.4)
    base_pc(ax,k)
def pcc(ax,k):
    patch(ax,media,fc='#ffe08a',ec='none',zorder=2); patch(ax,alta,fc='#ff8a3c',ec='none',zorder=2.1); patch(ax,malta,fc='#d0104c',ec='none',zorder=2.2)
    patch(ax,fgc,fc='none',ec='#5b2a86',hatch='////',lw=0,zorder=2.6); patch(ax,aglo,fc='#5b2a86',ec='none',zorder=2.7)
    patch(ax,lakes,fc=SEA,ec='none',zorder=2.8); base_pc(ax,k)
def amb(ax,k):
    patch(ax,eem_c,fc='#c5ec9f',ec='none',zorder=1.6); patch(ax,eem_f,fc='#2f9e6e',ec='none',zorder=1.8)
    patch(ax,big(ren),fc='none',ec='#0b4f36',hatch='....',lw=0,zorder=2.2); patch(ax,marg_vis,fc='#0095b6',ec='none',zorder=2.4); patch(ax,lakes,fc=SEA,ec='none',zorder=2.8)
    patch(ax,low.intersection(perim),fc='none',ec='#ff2e88',hatch='\\\\\\',lw=0,zorder=3); base_pc(ax,k)
def pcb(ax,k):
    patch(ax,rod,fc='#ff8ab8',ec='none',zorder=2)
    patch(ax,fer,fc='#3b1d6e',ec='#3b1d6e',lw=1.2*k,zorder=4.6)
    patch(ax,air,fc=(1,.82,.4,.55),ec='#2a1248',lw=1.2*k,ls=(0,(6,3)),zorder=4.5)
    patch(ax,prison,fc='none',ec='#b967ff',lw=1.6*k,hatch='xxxx',zorder=4.4)
    base_pc(ax,k); lines(ax,rail,colors='black',linewidths=1.1*k,zorder=5)
common=[head('BASE'),Patch(fc='#cfcfcf',label='Solo urbano'),Patch(fc='white',ec='#aaa',hatch='//',label='Sem dados altimétricos'),ln('#444','Autoestrada'),ln('#777','Via principal',1),ln('#222','Limite de concelho',1,(0,(8,3,2,3)))]
note='Nenhuma servidão está constituída: são analogias com a lei\nportuguesa aplicadas a um território de jogo.\nDesdobramento em duas folhas por legibilidade.'
sheet('05-A','Condicionantes: recursos naturais','Recursos hídricos e ecológicos (simulação)',FULL,25000,'P05A_condicionantes_naturais',pca,
 [head('RECURSOS HÍDRICOS'),Patch(fc='#0095b6',label='Margem (50 m mar; 30 m lagos)'),head('RECURSOS ECOLÓGICOS'),Patch(fc='#7be0b0',label='REN simulada: declive > 30 % ou cota < 2 m'),head('RECURSOS AGRÍCOLAS'),Patch(fc='#f3d98b',label='RAN simulada: AF com declive < 8 %')]+common,note+'\nRAN simulada: não há carta de capacidade de uso do solo.\nLagos com menos de 5 ha e manchas REN < 1 ha só no GeoPackage.')
sheet('05-B','Condicionantes: infraestruturas','Servidões de infraestruturas e equipamentos (simulação)',FULL,25000,'P05B_condicionantes_infraestruturas',pcb,
 [head('INFRAESTRUTURAS'),Patch(fc='#ff8ab8',label='Non aedificandi: autoestrada 50 m; ligações 20 m'),Patch(fc='#3b1d6e',label='Non aedificandi ferroviária'),ln('black','Ferrovia e metro'),
 Patch(fc=(1,.82,.4,.55),ec='#2a1248',ls='--',label='Servidão aeronáutica (simulada)'),head('EQUIPAMENTOS'),Patch(fc='none',ec='#b967ff',hatch='xxxx',label='Estabelecimento prisional (simulada)')]+common,note)
sheet('05-C','Condicionantes: incêndio rural','Perigosidade e áreas prioritárias (simulação)',FULL,25000,'P05C_condicionantes_incendio',pcc,
 [head('PERIGOSIDADE (SIMULADA)'),Patch(fc='#d0104c',label='Muito alta (APPS)'),Patch(fc='#ff8a3c',label='Alta (APPS)'),Patch(fc='#ffe08a',label='Média'),head('INTERFACE'),Patch(fc='#5b2a86',label='Aglomerados rurais'),Patch(fc='white',ec='#5b2a86',hatch='////',label='Faixa de 50 m: gestão de combustível')]+common,
 'DL 82/2021, arts. 60.º e 61.º. Perigosidade inventada para o\njogo a partir de classe de solo, relevo e dimensão das\nmanchas: não há carta de combustíveis nem histórico de fogos.\nA norte falta altimetria e a classe não passa de «alta».')
sheet('06','Sistema ambiental','Estrutura ecológica municipal, água e riscos',FULL,25000,'P06_sistema_ambiental',amb,
 [head('ESTRUTURA ECOLÓGICA'),Patch(fc='#2f9e6e',label='Fundamental'),Patch(fc='#c5ec9f',label='Complementar e corredores'),Patch(fc='white',ec='#0b4f36',hatch='....',label='REN simulada'),head('ÁGUA E RISCOS'),Patch(fc='#0095b6',label='Margens'),Patch(fc=SEA,label='Mar e lagos'),Patch(fc='white',ec='#ff2e88',hatch='\\\\\\',label='Solo urbano abaixo de 2 m')]+common,
 'Peça de acompanhamento e de suporte ao Regulamento.\nCorredores: faixa de 100 m em redor dos lagos.')
# ---- pecas complementares
import cv2
zs=cv2.resize(Zs,None,fx=.6,fy=.6)
NB='Peça complementar, sem valor legal.'
def d01(ax,k):
    for n,c in zip(cty.county,['#ffd9a8','#c9efe2','#e3d0fb','#ffcadd','#fff0b8']): patch(ax,cty[cty.county==n].geometry.iloc[0].intersection(land),fc=c,ec='none',zorder=1)
    hs=LightSource(315,45).hillshade(Zs,vert_exag=6,dx=dx,dy=dx); rgba=np.zeros((*Z.shape,4)); rgba[...,3]=np.where(lm&valid,np.clip((.75-hs)*.9,0,.4),0)
    ax.imshow(rgba,extent=dem_ext,zorder=2,interpolation='bilinear'); patch(ax,lakes,fc=SEA,ec='none',zorder=2.5)
    net(ax,k,False); cl(ax,k); places(ax,k)
    for r in cty.itertuples():
        p=max(shapely.get_parts(r.geometry),key=lambda a:a.area).representative_point(); lab(ax,p.x,p.y-800,r.county.upper(),12*k,color='#333')
sheet('01','Enquadramento territorial','Relevo, concelhos, localidades e rede estruturante',FULL,25000,'P01_enquadramento',d01,NETH(False),NB,pdf=False)
def d02(ax,k):
    patch(ax,urbS.intersection(land),fc='#d9cfc3',ec='none',zorder=1); patch(ax,park,fc='#a9d18e',ec='none',zorder=1.2); patch(ax,sand,fc='#f2dfa0',ec='none',zorder=1.3); patch(ax,lakes,fc=SEA,ec='none',zorder=2)
    patch(ax,unary_union(blds.geometry),fc='#3b2f2a',ec='#3b2f2a',lw=.6,zorder=3); net(ax,k,True)
    for c,m,col in (('public-services','P','#c00000'),('airports','^','#1f4e79'),('marinas','v','#117a65')):
        p=cat(c); ax.scatter(p.x,p.y,marker=m,c=col,s=60*k,ec='white',lw=.7,zorder=9)
    places(ax,k)
mk=lambda c,m,l:Line2D([],[],marker=m,ls='',color=c,ms=9,label=l)
sheet('02','Situação existente','Ocupação do solo, rede viária e equipamentos',FULL,25000,'P02_situacao_existente',d02,
 [Patch(fc='#d9cfc3',label='Solo pavimentado'),Patch(fc='#3b2f2a',label='Edifícios'),Patch(fc='#a9d18e',label='Parques'),Patch(fc='#f2dfa0',label='Areal'),mk('#c00000','P','Saúde, polícia e prisões'),mk('#1f4e79','^','Aeródromos'),mk('#117a65','v','Marinas')]+NETH(True),NB,pdf=False)
def mob(ax,k):
    patch(ax,a8,fc='#ffb3d1',ec='none',zorder=1); patch(ax,a4,fc='#ff2e88',ec='none',zorder=1.2); patch(ax,lakes,fc=SEA,ec='none',zorder=2)
    patch(ax,unary_union(blds.geometry),fc='#222',ec='#222',lw=.4,zorder=3); net(ax,k,False)
    ax.scatter(bus.x,bus.y,s=14*k,c='#3b1d6e',zorder=8); ax.scatter(train.x,train.y,s=60*k,c='#ffd166',ec='#2a1248',zorder=9); places(ax,k)
mh=[Patch(fc='#ff2e88',label='Até 400 m a pé'),Patch(fc='#ffb3d1',label='De 400 a 800 m'),Patch(fc='#222',label='Edifícios'),mk('#ffd166','o','Estação'),mk('#3b1d6e','o','Paragem de autocarro')]+NETH(False)[:3]
txt=(f"Edifícios servidos pela rede:\ntransporte coletivo a 400 m: {ind_['tc_400_rede']} %\ntransporte coletivo a 800 m: {ind_['tc_800_rede']} %\nferrovia a 800 m: {ind_['ferro_800_rede']} %").replace('.',',')
sheet('03','Mobilidade e acessibilidade','Isócronas pedonais pela rede viária',FULL,25000,'P03_mobilidade',mob,mh,txt,pdf=False)
sheet('03-A','Mobilidade: Vice City','Isócronas pedonais, ampliação',(-3000,2800,-2900,3000),10000,'P03A_mobilidade_vice_city',mob,mh,txt,grid=1000,pdf=False)
# geopackage
gp='out2/PDM_Leonida.gpkg'
import os
if os.path.exists(gp): os.remove(gp)
def layer(nm,df): df.set_crs(4087,allow_override=True).to_file(gp,layer=nm,driver='GPKG')
G1=lambda rows:gpd.GeoDataFrame(rows,geometry='geometry')
layer('terra',G1([{'nome':'Leonida','geometry':land}])); layer('concelhos',cty); layer('vias',roads); layer('ferrovia',rail)
layer('PO_classificacao_qualificacao',G1([{'sigla':c,'categoria':n,'solo':'urbano' if s=='U' else 'rústico','rgb':'%d;%d;%d'%rgb,'km2':round(g_.area/1e6,3),'geometry':g_} for c,n,g_,rgb,s in order if not g_.is_empty]))
layer('PO_perimetros_urbanos',G1([{**{k:r[k] for k in ['lugar','concelho','n','ha','dens']},'geometry':r['geom']} for r in rows if r['classe']=='urbano']))
layer('nucleos_criterios',G1([{**{k:r[k] for k in ['classe','n','ha','dens','dim','via','tc','srv']},'geometry':r['geom']} for r in rows]))
layer('PO_UOPG',G1([{'uopg':a,'nome':b,'geometry':c} for a,b,c in uopg if not c.is_empty]))
layer('PC_condicionantes',G1([{'tipo':k,'geometry':v} for k,v in cond.items() if not v.is_empty]))
layer('PC_perigosidade_incendio',G1([{'classe':a,'geometry':b} for a,b in (('média',media),('alta',alta),('muito alta',malta),('faixa de gestão de combustível',fgc)) if not b.is_empty]))
layer('PO_estrutura_ecologica',G1([{'nivel':a,'geometry':b} for a,b in (('fundamental',eem_f),('complementar',eem_c))]))
layer('estacoes_paragens',pd.concat([train,bus])[['name','category','verification','geometry']])
# dashboard geo
def rings(a,t): return [[[[round(x),round(y)] for x,y in r.coords] for r in [p.exterior,*p.interiors]] for p in shapely.get_parts(a.simplify(t)) if p.geom_type=='Polygon' and p.area>6000]
gj=json.load(open('out/geo.json'))
hexc=lambda t:'#%02x%02x%02x'%t
gj['ord']=[{'n':f'{c}: {n}','c':hexc(rgb),'g':rings(g_,30)} for c,n,g_,rgb,s in order if c!='AF' and not g_.is_empty]
cc=['#0095b6','#7be0b0','#ff8ab8','#3b1d6e','#ffd166','#b967ff','#c9a227','#e0115f']
gj['cond']=[{'n':k,'c':c,'g':rings(v,40)} for (k,v),c in zip(cond.items(),cc)]
json.dump(gj,open('out2/geo.json','w'),separators=(',',':'))
