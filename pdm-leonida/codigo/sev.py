# estabelecimentos abrangidos pela prevencao de acidentes graves (simulados) e raios ficticios
import shapely
SEV=[('S1','Refinaria (Port Gellhorn)','superior',(-7516,5226),300,600),('S2','Terminal de combustíveis (Port Gellhorn)','superior',(-7929,4079),300,600),('S3','Armazenagem de substâncias perigosas (porto de Vice City)','inferior',(156,-362),150,300)]
sev1=shapely.union_all([shapely.Point(p).buffer(a,32) for *_,p,a,b in SEV]).intersection(land); sev2=shapely.union_all([shapely.Point(p).buffer(b,32) for *_,p,a,b in SEV]).intersection(land)
