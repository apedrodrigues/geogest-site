# ---- malha unica: todas as classes, REN e RAN saem das mesmas parcelas (limites coincidentes)
from shapely.geometry import Polygon as SP, LineString
G_=0.1; MMU=2500
sp=lambda g_: shapely.set_precision(shapely.make_valid(g_),G_)
L=polys(sp(land))
suaviza=lambda g_: polys(sp(g_).buffer(12,2).buffer(-24,2).buffer(12,2).simplify(6))
lk=polys(unary_union([p for p in shapely.get_parts(lakes) if p.area>1e4]).intersection(land))
m_mar=polys(land.boundary.buffer(50,4).intersection(land)); m_lago=polys(lk.buffer(30,4).difference(lk).intersection(land))
margem=polys(m_mar.union(m_lago)); f_lago=polys(lk.buffer(100,4).difference(lk.buffer(30,4)).intersection(land))
low_s,steep_s=suaviza(low),suaviza(steep)
suave=suaviza(vect(lm&valid&(slope<8)&(Z>=2),2))
park_s,sand_s=polys(sp(park)),polys(sp(sand))
urbz0=polys(urbS.intersection(land).difference(unary_union([perim,aglo,disp])))
bt=unary_union(blds.geometry)
built=polys(unary_union(blds.geometry.buffer(15,2)).buffer(-5,2))
bloc=list(polygonize(unary_union(roads.geometry.values)))
areas=[L,lakes,m_mar,lk.buffer(30,4),lk.buffer(100,4),perim,aglo,disp,park_s,sand_s,urbz0,low_s,steep_s,suave,bu,built]
linhas=list(roads.geometry)+list(rail.geometry)+[a.boundary for a in areas if not a.is_empty]
linhas=[p for l in linhas for p in shapely.get_parts(l)]
noded=shapely.union_all(np.array(linhas),grid_size=G_)
F=np.array(list(shapely.get_parts(shapely.polygonize(shapely.get_parts(noded)))))
RP=shapely.point_on_surface(F)
shapely.prepare(L); F_in=shapely.contains(L,RP); F=F[F_in]; RP=RP[F_in]; Ar=shapely.area(F); N=len(F)
def dentro(g_):
    g_=polys(g_)
    if g_.is_empty: return np.zeros(N,bool)
    t=shapely.STRtree(shapely.get_parts(g_)); m=np.zeros(N,bool); m[t.query(RP,predicate='intersects')[0]]=True; return m
# adjacencias (segmentos partilhados)
seg={}
for i,p in enumerate(F):
    for r in [p.exterior,*p.interiors]:
        c=np.round(np.asarray(r.coords),1)
        for a_,b_ in zip(c[:-1],c[1:]):
            k_=(tuple(a_),tuple(b_)) if tuple(a_)<tuple(b_) else (tuple(b_),tuple(a_))
            seg.setdefault(k_,[]).append(i)
adj=[dict() for _ in range(N)]
for (a_,b_),ids in seg.items():
    if len(ids)==2 and ids[0]!=ids[1]:
        d_=float(np.hypot(a_[0]-b_[0],a_[1]-b_[1])); i,j=ids
        adj[i][j]=adj[i].get(j,0)+d_; adj[j][i]=adj[j].get(i,0)+d_
def componentes(lab,mask=None):
    seen=np.zeros(N,bool)
    for s0 in range(N):
        if seen[s0] or (mask is not None and not mask[s0]): continue
        st=[s0]; seen[s0]=True; comp=[]
        while st:
            i=st.pop(); comp.append(i)
            for j in adj[i]:
                if not seen[j] and lab[j]==lab[s0]: seen[j]=True; st.append(j)
        yield comp
def generaliza(lab,minimo,passos=8):
    for _ in range(passos):
        mud=0
        for comp in list(componentes(lab)):
            if Ar[comp].sum()>=minimo: continue
            me=lab[comp[0]]; bord={}
            for i in comp:
                for j,d_ in adj[i].items():
                    if lab[j]!=me: bord[lab[j]]=bord.get(lab[j],0)+d_
            if bord: lab[comp]=max(bord,key=bord.get); mud+=1
        if not mud: break
    return lab
costa=np.zeros(N,bool)
for ids in seg.values():
    if len(ids)==1: costa[ids[0]]=True
# 1) perimetros urbanos, aglomerados e dispersa
classe=np.where(dentro(perim),'U',np.where(dentro(aglo),'AR',np.where(dentro(disp),'AED','R'))).astype('<U4')
classe=generaliza(classe,MMU)
# vazios interiores < 10 ha passam a solo urbano
for comp in list(componentes(np.where(classe=='U','U','x'))):
    if classe[comp[0]]!='U' and Ar[comp].sum()<1e5 and all(len(adj[i])>0 for i in comp): classe[comp]='U'
# 2) qualificacao do solo urbano por unidade (quarteirao viario; nos grandes, envolvente edificada)
inPark,inBu,inBuilt=dentro(park_s),dentro(bu),dentro(built)
inSteep,inLow,inSand,inLake=dentro(steep_s),dentro(low_s),dentro(sand_s),dentro(lakes)
inMmar,inMlago,inFlago,inLk=dentro(m_mar),dentro(m_lago),dentro(f_lago),dentro(lk)
coast=land.boundary.buffer(60)
praia=inSand&dentro(coast)
zam_g=polys(unary_union([p for p in shapely.get_parts(low_s) if p.intersects(coast)]))
zam=dentro(zam_g); zac=inLow&~zam
REN_b=inMmar|inMlago|inFlago|inLk|praia|zam|zac|inSteep
bt_=shapely.STRtree(np.array(bloc)); blk=np.full(N,-1)
q_=bt_.query(RP,predicate='intersects'); blk[q_[0]]=q_[1]
unid={}
for i in np.where(classe=='U')[0]:
    big_=blk[i]<0 or bloc[blk[i]].area>1e5
    unid.setdefault((blk[i],bool(inBu[i]) if big_ else None),[]).append(i)
def categoria(q):
    ha=q.area/1e4; n=count(tB,q); s=count(tS,q); qb=q.buffer(20,2)
    ind,eq,tu,inf=count(tI,qb),count(tEq,q),count(tTur,q),count(tInf,qb)
    if inf and ha<8: return 'UEI'
    if ind and ind>=s: return 'AE'
    if eq and n<=eq*4 and ha<8: return 'UEE'
    if tu>=2 and tu>=s and tu>=0.1*n and ha<12: return 'UET'
    if s>=4 and s/max(ha,1)>=0.4: return 'EC'
    if ha>=1 and n/ha<1.5: return 'BD'
    return 'EH'
grandes_u=[]
for (b_,env),ids in unid.items():
    sel=np.zeros(N,bool); sel[ids]=True
    for comp in componentes(sel.astype('<U5'),sel):
        if env is False: classe[comp]='BD'; continue
        if env is None or Ar[comp].sum()<=1.5e5: classe[comp]=categoria(shapely.union_all(F[comp]))
        else: grandes_u+=comp
# manchas grandes (> 15 ha): cada parcela classificada pela vizinhanca (janela de 120 m)
for i in grandes_u: classe[i]='UEE' if (Ar[i]<8e4 and count(tEq,F[i])) else categoria(F[i].buffer(120,4))
# generalizacao das categorias urbanas (unidade minima 1 ha), sem tocar no perimetro
rural=np.isin(classe,['AR','AED','R'])
for _ in range(8):
    mud=0
    for comp in list(componentes(classe,~rural)):
        if Ar[comp].sum()>=1e4: continue
        me=classe[comp[0]]; bord={}
        for i in comp:
            for j,d_ in adj[i].items():
                if not rural[j] and classe[j]!=me: bord[classe[j]]=bord.get(classe[j],0)+d_
        if bord: classe[comp]=max(bord,key=bord.get); mud+=1
    if not mud: break
urb=~np.isin(classe,['AR','AED','R'])
# REN por edificar: na orla do perimetro volta a solo rustico (contencao); encravada fica espaco verde
vazio=urb&REN_b&~inBuilt&~inBu&~inPark
for comp in list(componentes(vazio.astype('<U5'),vazio)):
    orla=any(costa[i] or any(not urb[j] for j in adj[i]) for i in comp)
    classe[comp]='R' if orla else 'V'
urb=~np.isin(classe,['AR','AED','R']); classe[urb&inPark]='V'
# 3) solo rustico
inUrbz=dentro(urbz0); r_=classe=='R'
agua=inMmar|inMlago|inLk|inLake|praia|inSand
classe[r_&inUrbz&~agua]='EI'
r_=classe=='R'; classe[r_&(agua|inLow|inSteep|inPark)]='NP'
for comp in list(componentes(classe,classe=='EI')):
    if Ar[comp].sum()<2e4: classe[comp]='R'
classe[classe=='R']='AF'
classe=generaliza(classe,MMU)
urb=~np.isin(classe,['AR','AED','NP','AF','EI'])
def U_(m): return polys(shapely.coverage_union_all(F[m])) if m.any() else SP()
# 4) REN: bruta, exclusoes (C: compromissos edificados) e final
excl=urb&inBuilt&REN_b&~(inMmar|inMlago|inLk|praia|zam|zac)   # sem exclusoes em zonas inundaveis
ren_fin=REN_b&~excl
tipos=[('Águas do mar: margem (50 m)',inMmar),('Praias',praia),('Lagos: leito',inLk),('Lagos: margem (30 m)',inMlago),('Lagos: faixa de proteção (100 m)',inFlago),
 ('Zonas ameaçadas pelo mar (cota < 2 m)',zam),('Zonas ameaçadas pelas cheias (cota < 2 m, interior)',zac),('Instabilidade de vertentes (declive > 30 %)',inSteep)]
ren_tipos=[(n_,U_(m)) for n_,m in tipos]
ren_bruta=U_(REN_b); ren=U_(ren_fin); ren_excl=U_(excl)
exc_rows=[]
for comp in componentes(excl.astype('<U5'),excl):
    g_=U_(np.isin(np.arange(N),comp))
    if g_.area<1000: continue
    tp=', '.join(n_ for n_,m in tipos if Ar[comp][m[comp]].sum()>.1*g_.area)
    pt=g_.representative_point(); exc_rows.append({'ha':g_.area/1e4,'tipologia':tp,'uso':'/'.join(sorted(set(classe[comp]))),'x':pt.x,'y':pt.y,'geometry':g_})
exc_rows.sort(key=lambda r:-r['ha'])
for k_,r in enumerate(exc_rows,1): r['ordem']=f'C{k_}'
# 5) RAN: agricola/florestal em relevo suave, fora do solo urbano (DL 73/2009, art. 10.º), manchas > 20 ha
ran_m=(classe=='AF')&dentro(suave)&~inMmar&~inMlago
for comp in list(componentes(ran_m.astype('<U5'),ran_m)):
    if Ar[comp].sum()<2e5: ran_m[comp]=False
ran=U_(ran_m)
# 6) geometrias finais
nomes=[('EC','Espaços centrais',(255,46,136),'U'),('EH','Espaços habitacionais',(255,138,92),'U'),('BD','Espaços urbanos de baixa densidade',(255,209,102),'U'),
('AE','Espaços de atividades económicas',(232,93,74),'U'),('UET','Uso especial: turístico',(255,179,209),'U'),('UEE','Uso especial: equipamento',(185,103,255),'U'),('UEI','Uso especial: infraestrutura estruturante',(123,79,191),'U'),
('V','Espaços verdes',(62,190,120),'U'),('AR','Aglomerados rurais',(91,42,134),'R'),('AED','Áreas de edificação dispersa',(157,111,209),'R'),
('EI','Equipamentos, infraestruturas e solo pavimentado',(208,196,224),'R'),('NP','Espaços naturais e paisagísticos',(150,224,210),'R'),('AF','Agrícola ou florestal: uso a confirmar',(255,241,224),'R')]
order=[(c,n_,U_(classe==c),rgb,s_) for c,n_,rgb,s_ in nomes]
G_ord={c:g_ for c,_,g_,_,_ in order}
cats={k:G_ord[k] for k in ['EC','EH','BD','AE','UET','UEE','UEI']}; V=G_ord['V']; EI=G_ord['EI']; NP=G_ord['NP']; IND=G_ord['AF']
perim=U_(urb); aglo=G_ord['AR']; disp=G_ord['AED']; margem_mar=m_mar
area={c:round(g_.area/1e6,2) for c,_,g_,_,_ in order}
urb_km=round(perim.area/1e6,2)
# 7) validacao topologica
cov=np.array([g_ for _,_,g_,_,_ in order])
tot=shapely.union_all(cov); soma=shapely.area(cov).sum()
val={'parcelas':int(N),'unidade_minima_m2':MMU,'cobertura_valida':bool(shapely.coverage_is_valid(cov)),
 'sobreposicao_m2':round(float(soma-tot.area),2),'vazios_m2':round(float(L.difference(tot).area),2),'fora_do_territorio_m2':round(float(tot.difference(L).area),2),
 'partes_menores_que_minimo':int(sum(1 for c in componentes(classe) if Ar[c].sum()<MMU and any(classe[j]!=classe[c[0]] for i in c for j in adj[i]))),
 'ran_em_solo_urbano_m2':round(float(ran.intersection(perim).area),2),'ren_final_em_exclusoes_m2':round(float(ren.intersection(ren_excl).area),2),
 'bruta_menos_final_menos_excl_m2':round(float(ren_bruta.area-ren.area-ren_excl.area),2),'partes_perimetro':len(shapely.get_parts(perim))}
matriz=[{'classe':c,'total_km2':area[c],**{k_:round(float(g_.intersection(x).area)/1e6,3) for k_,x in (('REN_km2',ren),('REN_excluida_km2',ren_excl),('RAN_km2',ran),('margem_km2',margem))}} for c,_,g_,_,_ in order]
val['matriz']=matriz
json.dump(val,open('out2/validacao.json','w'),ensure_ascii=False,indent=1)
pd.DataFrame(matriz).to_csv('out2/matriz_articulacao.csv',index=False,sep=';',decimal=',')
pd.DataFrame([{k_:r[k_] for k_ in ('ordem','ha','tipologia','uso')} for r in exc_rows]).to_csv('out2/REN_exclusoes.csv',index=False,sep=';',decimal=',')
print({k_:v for k_,v in val.items() if k_!='matriz'}); print(pd.DataFrame(matriz).to_string(index=False))
print(area,'urbano',urb_km,'soma',round(sum(area.values()),2),'terra',km(land))
print('REN',[(n_,km(g_)) for n_,g_ in ren_tipos],'bruta',km(ren_bruta),'final',km(ren),'excl',km(ren_excl),len(exc_rows),'RAN',km(ran))
