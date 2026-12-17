import sys; sys.path.insert(0,'.')
import json,base64,os
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright
Image.MAX_IMAGE_PIXELS=None
h=open('dash/index.html').read(); i=h.index('const REG='); j=h.index(']]]];',i)+4
REG=json.loads(h[i+10:j])
b64=lambda p,m='png':f'data:image/{m};base64,'+base64.b64encode(open(p,'rb').read()).decode()
# mapa da capa: recorte da planta 04
im=Image.open('out2/P04_ordenamento.png').convert('RGB'); W,H=im.size
im.crop((int(W*.012),int(H*.012),int(W*.732),int(H*.988))).resize((1300,int(1300*H*.976/(W*.72))),Image.LANCZOS).save('gg/capa_mapa.jpg',quality=86)
BAR='linear-gradient(90deg,#ffd166 0 25%,#ff8a5c 0 50%,#ff2e88 0 75%,#b967ff 0)'
LOGO=b64('gg/horizontal_branco.png')
# anexo
NUM={a[1]:a[0] for c in REG for a in c[1]}
def N_(*ts): return ' · '.join(f'{NUM[t]}.º' for t in ts)
ANX=[(N_('Estrutura ecológica municipal'),'Sistema ambiental','06','Refúgio natural'),(N_('Perigosidade de incêndio rural','Edificação nas áreas prioritárias de prevenção e segurança'),'Incêndio rural','05-C','Fogo à porta'),(N_('Domínio hídrico: leito e margem das águas'),'Margem das águas','05-A','Pés na água'),(N_('Reserva Ecológica Nacional simulada'),'REN simulada','05-A','Refúgio natural'),(N_('Reserva Agrícola Nacional simulada'),'RAN simulada','05-A','Terra boa'),(N_('Faixas de proteção rodoviária','Faixa de proteção ferroviária'),'Faixas rodoviária e ferroviária','05-B','—'),(N_('Servidão aeronáutica simulada'),'Servidão aeronáutica','05-B','Barulho de pista'),(N_('Âmbitos, programas e planos'),'Sistema de gestão territorial','07','Exame do gabinete'),(N_('Espaços centrais (EC)'),'Categorias de solo','04 a 04-C','Abre o teu negócio'),(N_('Aglomerados rurais (AR)'),'Aglomerados rurais','04 a 04-C','Há casas, mas não é cidade'),(N_('Formas de controlo prévio','Licença e prazos de decisão','Pedido de informação prévia'),'Gestão urbanística','—','Balcão de Urbanismo'),(N_('Mobilidade e acessibilidade'),'Mobilidade','03 e 03-A','Casa sem carro')]
ANX+=[(N_('Riscos naturais, tecnológicos e mistos','Cheias, galgamentos e inundação costeira','Inundação urbana por águas pluviais','Proteção civil e emergência'),'Riscos e proteção civil','08','—'),(N_('Acidentes graves com substâncias perigosas'),'Acidentes graves (SEVESO)','05-B e 08','—'),(N_('Adaptação às alterações climáticas','Programa de execução','Plano de financiamento e sustentabilidade'),'Adaptação e execução','09','—')]
ANX.sort(key=lambda r:int(r[0].split('.')[0]))
COLS={'EC':'#ff2e88','EH':'#ff8a5c','BD':'#ffd166','UET':'#ffb3d1','UEE':'#b967ff','V':'#3bbf77','AR':'#5b2a86','AED':'#9b6dd0','EI':'#d5c8e0','NP':'#95e0d0','AF':'#fdf1de'}
import re
COR={}
for c in REG:
    if c[0].startswith('Cap'):
        for a in c[1]:
            m=re.search(r'\((\w+)\)$',a[1])
            if m and m.group(1) in COLS: COR[a[0]]=COLS[m.group(1)]
PAR=[('EC','1,50','60 %','80 %','—'),('EH','0,80','50 %','65 %','4'),('BD','0,30','30 %','45 %','2'),('AE','0,70','60 %','80 %','12 m'),('UET','0,60','40 %','65 %','4'),('UEE','programa','programa','—','—'),('AR','0,40','—','—','2'),('AF (habitação do agricultor)','300 m² · parcela ≥ 4 ha','—','—','2')]
SRUP=[('Acidentes graves (SEVESO)','DL n.º 150/2015, alterado pelo DL n.º 121/2026','Agência Portuguesa do Ambiente; proteção civil'),('Leito e margem das águas','Lei n.º 54/2005','Autoridade da água (APA)'),('Reserva Ecológica Nacional','DL n.º 166/2008','CCDR, com a APA nas matérias da água'),('Reserva Agrícola Nacional','DL n.º 73/2009','Entidade regional da RAN'),('Incêndio rural (APPS)','DL n.º 82/2021','Comissão municipal de gestão integrada de fogos rurais'),('Faixas rodoviárias','Lei n.º 34/2015','Administração rodoviária ou concessionária'),('Faixa ferroviária','DL n.º 276/2003','Gestor da infraestrutura ferroviária'),('Servidão aeronáutica','Diploma próprio de cada aeródromo','Autoridade Nacional da Aviação Civil'),('Estabelecimento prisional','Diploma próprio da zona de proteção','Serviços prisionais'),('Património cultural','Lei n.º 107/2001','Património Cultural, I. P.'),('Energia, gás e comunicações','Regimes setoriais','Entidades gestoras das redes')]
def art(n,t,ps):
    body=''.join(f'<li>{p}</li>' for p in ps)
    body=f'<ol>{body}</ol>' if len(ps)>1 else f'<p>{ps[0]}</p>'
    sw=f'<i style="background:{COR[n]}"></i>' if n in COR else ''
    return f'<article><div class="num">Artigo {n}.º</div><h3>{sw}{t}</h3>{body}</article>'
out=''
for t,arts in REG:
    head=f'<h2 class="{"cap" if t.startswith("Cap") else ""}">{t}</h2><div class="bar"></div>'
    a=[art(x[0],x[1],x[2]) for x in arts]
    out+=f'<div class="keep">{head}{a[0]}</div>'+''.join(a[1:]) if a else head
rows=''.join('<tr>'+''.join(f'<td>{c}</td>' for c in r)+'</tr>' for r in ANX)
import execucao as X_
def _n(v): return f'{v:.1f}'.replace('.',',')
_t=lambda h,rs:'<table class="a"><tr>'+''.join(f'<th>{c}</th>' for c in h)+'</tr>'+''.join('<tr>'+''.join(f'<td>{c}</td>' for c in r)+'</tr>' for r in rs)+'</table>'
ACOES=[(a['id'],a['acao'],a['prazo'].split(' (')[0],a['entidade'],_n(a['custo']),a['meta']) for a in X_.E['acoes']]
FIN=[(k,_n(v),f'{round(100*v/X_.E["total"])} %') for k,v in X_.E['por_fonte'].items()]+[('Total',_n(X_.E['total']),'100 %')]
ANEXO4=('<div style="break-before:page"><h2>Anexo IV. Programa de execução</h2><div class="bar"></div><p>Valores fictícios, em milhões de euros. Curto: 0 a 4 anos; médio: 4 a 8; longo: mais de 8.</p>'
 +_t(['Ação','Descrição','Prazo','Entidade','M€','Meta'],ACOES)+'</div><div class="keep" style="margin-top:8mm"><h2>Anexo V. Plano de financiamento</h2><div class="bar"></div>'+_t(['Fonte','M€','Peso'],FIN)+'</div>')
html=f'''<!doctype html><html lang="pt-PT"><meta charset="utf-8"><title>Regulamento do PDM de Leonida</title><style>
@font-face{{font-family:B;src:url({'data:font/ttf;base64,'+base64.b64encode(open('font/bebas.ttf','rb').read()).decode()})}}
@page{{size:A4;margin:0}} *{{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
html,body{{margin:0;background:#140a24;color:#fff1e0;font:10.5pt/1.5 "Liberation Sans",Arial,sans-serif}}
.bg{{position:fixed;left:0;top:0;width:210mm;height:297mm;background:#140a24;z-index:-2}}
.foot{{position:fixed;left:16mm;right:16mm;bottom:7mm;display:flex;justify-content:space-between;align-items:center;font-size:7.5pt;color:#b7a6d4;border-top:1px solid #4b2a6e;padding-top:2mm}}
.foot img{{height:7mm}} .foot a{{color:#ffd166;text-decoration:none}}
.cover{{position:relative;z-index:3;width:210mm;height:296.5mm;background:#1b0f3b;padding:16mm;display:flex;flex-direction:column;break-after:page}}
.cover img.lg{{width:62mm}} .cover h1{{font:400 46pt/.98 B;color:#ff2e88;margin:9mm 0 3mm}} .cover .s{{font:400 17pt B;color:#2de2c5;letter-spacing:.04em}}
.cover .map{{flex:1;min-height:0;margin:7mm 0;border:1.5px solid #ff2e88;background:#16234f url({b64('gg/capa_mapa.jpg','jpeg')}) center/contain no-repeat}}
.cover .m{{font-size:9pt;color:#b7a6d4}} .cover a{{color:#ffd166}}
.bar{{height:2.2mm;border-radius:2mm;background:{BAR};margin:1.5mm 0 4mm}}
table.pg{{width:100%;border-collapse:collapse}} table.pg>thead td{{height:15mm}} table.pg>tfoot td{{height:21mm}} table.pg>tbody>tr>td{{padding:0 16mm}}
h2{{font:400 22pt B;color:#ffd166;margin:5mm 0 0;break-after:avoid;letter-spacing:.02em}} h2.cap{{font-size:17pt;color:#2de2c5}}
article,.keep{{break-inside:avoid}} article{{background:#22123d;border:1px solid #4b2a6e;border-radius:3mm;padding:3.5mm 5mm;margin-bottom:3.5mm}}
.num{{font:400 12pt B;color:#ff5fa2;letter-spacing:.06em}} h3{{margin:0 0 1.5mm;font-size:11pt}} h3 i{{display:inline-block;width:3.6mm;height:3.6mm;margin-right:2mm;border:1px solid #fff1e0;vertical-align:-.4mm}}
p{{margin:0}} ol{{margin:0;padding-left:5mm}} li{{margin-bottom:1mm}} li::marker{{color:#2de2c5}}
.intro{{color:#b7a6d4;font-style:italic;margin-bottom:2mm}}
table.a{{width:100%;border-collapse:collapse;font-size:9pt;background:#22123d}} .a th{{font:400 12pt B;color:#2de2c5;text-align:left}} .a td,.a th{{border:1px solid #4b2a6e;padding:1.8mm 2.5mm}} .a tr{{break-inside:avoid}}
a{{color:#ffd166}}
</style><body>
<div class="bg"></div>
<div class="foot"><img src="{LOGO}"><span>PDM de Leonida · exercício de fã, não oficial, sem valor legal</span><a href="https://geogest.netlify.app">geogest.netlify.app</a></div>
<div class="cover"><img class="lg" src="{LOGO}"><h1>Regulamento do<br>Plano Diretor Municipal<br>de Leonida</h1><div class="bar"></div><div class="s">LITERACIA TERRITORIAL · O PDM EXPLICADO DENTRO DO JOGO</div><div class="map"></div>
<div class="m">Elaboração: António Silva · GeoGest, com apoio de IA · dezembro de 2026<br><a href="https://geogest.netlify.app">geogest.netlify.app</a> · @geogest.pt<br>Exercício de fã sobre o mapa do GTA VI, sem ligação à Rockstar Games e sem valor legal.<br>Cartografia base: Open GTA 6 Map (CC BY 4.0); leonida_gis; edifícios adicionais © OpenGTAMap (ODbL), filtrados pelo mapa «Visit Leonida» (Rockstar Games).</div></div>
<table class="pg"><thead><tr><td></td></tr></thead><tfoot><tr><td></td></tr></tfoot><tbody><tr><td>
<p class="intro">Os parâmetros urbanísticos são propostas deste exercício, não resultam de estudos de caracterização. <a href="https://geogest.netlify.app/pdm-leonida/">Mapa interativo e missões</a>.</p>
{out}
<div class="keep" style="break-before:page"><h2>Anexo I. Quadro de parâmetros</h2><div class="bar"></div>
<table class="a"><tr><th>Categoria</th><th>Índice de utilização</th><th>Ocupação</th><th>Impermeabilização</th><th>Pisos ou altura</th></tr>{''.join('<tr>'+''.join(f'<td>{c}</td>' for c in r)+'</tr>' for r in PAR)}</table></div>
<div class="keep" style="margin-top:8mm"><h2>Anexo II. Do regulamento à planta e ao jogo</h2><div class="bar"></div>
<table class="a"><tr><th>Artigo</th><th>Matéria</th><th>Peça desenhada</th><th>Missão no jogo</th></tr>{rows}</table></div>
<div class="keep" style="margin-top:8mm"><h2>Anexo III. Servidões, restrições e entidades</h2><div class="bar"></div><p>Quadro indicativo, por analogia com o território português. A entidade competente confirma-se em cada caso.</p>
<table class="a"><tr><th>Servidão ou restrição</th><th>Regime</th><th>Entidade a consultar</th></tr>{''.join('<tr>'+''.join(f'<td>{c}</td>' for c in r)+'</tr>' for r in SRUP)}</table></div>
{ANEXO4}</td></tr></tbody></table></body></html>'''
open('reg/reg.html','w').write(html)
os.makedirs('out2',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();pg.goto('file://'+os.path.abspath('reg/reg.html'));pg.wait_for_timeout(800)
    pg.pdf(path='out2/Regulamento_PDM_Leonida.pdf',print_background=True,prefer_css_page_size=True);b.close()
