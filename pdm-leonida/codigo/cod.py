import geopandas as gpd
p='out2/PDM_Leonida.gpkg'
for l,c in {'PO_classificacao_qualificacao':{'EC':2,'EH':3,'BD':4,'AE':5,'UET':6,'V':7,'UEE':152,'UEI':151,'NP':11,'AR':13,'AED':14,'EI':17},'PC_REN_tipologias':148,'PC_REN_exclusoes':82}.items():
    d=gpd.read_file(p,layer=l); d['cod_objeto_dgt']=d.sigla.map(c) if isinstance(c,dict) else c; d.to_file(p,layer=l,driver='GPKG')
