import json,csv
# codigo, acao, ambito, prazo (C 0-4 anos, M 4-8, L > 8), entidade, custo M EUR (ficticio), fontes {OM,UE,FA,EST,PRIV} em %, indicador, meta
A=[
('A01','Carta de ocupação do solo e cartografia homologada','Município','C','Câmara Municipal (SIG)',0.4,{'OM':60,'UE':40},'Território com carta homologada','100 % até ao ano 2'),
('A02','Mapa de ruído e cartografia oficial de perigosidade de incêndio','Município','C','Câmara Municipal',0.2,{'OM':100},'Cartas aprovadas','2 até ao ano 2'),
('A03','Modelação de cheias, galgamentos e inundações urbanas','Município','C','Câmara Municipal e APA',0.6,{'OM':40,'FA':60},'Área inundável com modelação','100 % até ao ano 2'),
('A04','Plano Municipal de Ação Climática (PMAC)','Município','C','Câmara e Assembleia Municipal',0.2,{'OM':30,'FA':70},'PMAC aprovado','Ano 1'),
('A05','Plano de emergência de proteção civil: aviso, sinalização e pontos de encontro','Perímetros urbanos','C','Serviço Municipal de Proteção Civil',0.8,{'OM':60,'UE':40},'Perímetros com ponto de encontro sinalizado','15 em 15 até ao ano 4'),
('A06','Acidentes graves: plano de emergência externo e informação ao público','S1 a S3','C','Câmara Municipal e operadores',0.3,{'OM':30,'PRIV':70},'Estabelecimentos de nível superior com plano','2 em 2 até ao ano 2'),
('A07','Faixas de gestão de combustível nos aglomerados','Aglomerados rurais','C','Câmara Municipal e proprietários',1.6,{'OM':40,'FA':30,'PRIV':30},'Faixas executadas','100 % por ano'),
('A08','Drenagem urbana sustentável nas depressões','Perímetros urbanos','M','Câmara Municipal',14.0,{'OM':30,'UE':60,'FA':10},'Área urbana em depressão intervencionada','60 % até ao ano 8'),
('A09','Proteção costeira das frentes urbanas centrais','Vice City','L','APA e Câmara Municipal',48.0,{'OM':10,'UE':55,'FA':15,'EST':20},'Frente central protegida','50 % até ao ano 10'),
('A10','Restauro de zonas húmidas e corredores ecológicos','Estrutura ecológica','M','Câmara Municipal',6.0,{'OM':20,'UE':50,'FA':30},'Zonas húmidas restauradas','100 ha até ao ano 8'),
('A11','Interface de Vice City Central','UOPG 1','M','Câmara Municipal e operadores de transporte',32.0,{'OM':20,'UE':55,'PRIV':25},'Interface em funcionamento','Ano 8'),
('A12','Reabilitação de Port Gellhorn','UOPG 2','M','Câmara Municipal e proprietários',18.0,{'OM':20,'UE':35,'PRIV':45},'Edifícios reabilitados','30 % até ao ano 8'),
('A13','Resiliência das Keys: abrigos, acessos e redes','UOPG 3','M','Câmara Municipal e Estado',15.0,{'OM':20,'UE':50,'EST':30},'Abrigos acima da cota de cheia','2 até ao ano 6'),
('A14','Carta Municipal de Habitação e arrendamento acessível','Município','M','Câmara Municipal e IHRU',40.0,{'OM':15,'EST':60,'PRIV':25},'Fogos a preços acessíveis','300 até ao ano 8'),
('A15','Salvaguarda de equipamentos sensíveis expostos','Equipamentos','M','Câmara Municipal e Estado',9.0,{'OM':30,'UE':30,'EST':40},'Equipamentos expostos sem medidas','0 até ao ano 8'),
('A16','Transporte coletivo e modos ativos','Município','M','Câmara Municipal',12.0,{'OM':40,'UE':60},'Edificado a menos de 400 m de paragem','De 52 % para 65 %'),
('A17','Monitorização e relatório sobre o estado do ordenamento do território','Município','C','Câmara Municipal',0.5,{'OM':100},'Relatórios entregues','1 de 4 em 4 anos'),
]
FON={'OM':'Orçamento municipal','UE':'Fundos europeus (Portugal 2030 e sucessores)','FA':'Fundo Ambiental','EST':'Administração central (IHRU e outros)','PRIV':'Privados e unidades de execução'}
PZ={'C':'Curto (0 a 4 anos)','M':'Médio (4 a 8 anos)','L':'Longo (mais de 8 anos)'}
# repartição anual: curto anos 1-4, medio anos 3-8, longo anos 5-10
JAN={'C':range(1,5),'M':range(3,9),'L':range(5,11)}
tot=sum(a[5] for a in A)
assert all(sum(a[6].values())==100 for a in A)
por_fonte={FON[k]:round(sum(a[5]*a[6].get(k,0)/100 for a in A),2) for k in FON}
por_prazo={PZ[k]:round(sum(a[5] for a in A if a[3]==k),2) for k in PZ}
anual=[round(sum(a[5]/len(JAN[a[3]]) for a in A if y in JAN[a[3]]),2) for y in range(1,11)]
om_anual=[round(sum(a[5]*a[6].get('OM',0)/100/len(JAN[a[3]]) for a in A if y in JAN[a[3]]),2) for y in range(1,11)]
CAP=7.0
E={'acoes':[{'id':a[0],'acao':a[1],'ambito':a[2],'prazo':PZ[a[3]],'entidade':a[4],'custo':a[5],'fontes':', '.join(f'{FON[k].split(" (")[0]} {v} %' for k,v in a[6].items()),'indicador':a[7],'meta':a[8]} for a in A],
   'total':round(tot,1),'por_fonte':por_fonte,'por_prazo':por_prazo,'anual':anual,'om_anual':om_anual,'om_total':por_fonte[FON['OM']],'om_pico':max(om_anual),'capacidade_om':CAP}
json.dump(E,open('out2/programa.json','w'),ensure_ascii=False,indent=1)
w=csv.writer(open('out2/programa_execucao.csv','w',encoding='utf-8-sig'),delimiter=';')
w.writerow(['Código','Ação','Âmbito','Prazo','Entidade','Custo estimado (M€, fictício)','Fontes de financiamento','Indicador','Meta'])
for a in E['acoes']: w.writerow([a['id'],a['acao'],a['ambito'],a['prazo'],a['entidade'],str(a['custo']).replace('.',','),a['fontes'],a['indicador'],a['meta']])
if __name__=='__main__': print({k:E[k] for k in ['total','por_fonte','por_prazo','anual','om_anual']})
