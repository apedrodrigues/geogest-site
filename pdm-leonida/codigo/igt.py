import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Rectangle
from matplotlib import font_manager as fm
BB=fm.FontProperties(fname='font/bebas.ttf'); plt.rcParams.update({'font.family':'Liberation Sans','pdf.fonttype':42})
W,H=16.5,11.7
fig=plt.figure(figsize=(W,H),facecolor='#140a24'); ax=fig.add_axes([0,0,1,1]); ax.set_xlim(0,W); ax.set_ylim(0,H); ax.axis('off')
ax.text(.45,H-.75,'SISTEMA DE GESTÃO TERRITORIAL DE LEONIDA',fontproperties=BB,fontsize=38,color='#ff2e88',va='center')
ax.text(.45,H-1.3,'Peça 07 · programas e planos com incidência no território (inventados, por analogia com o RJIGT, DL 80/2015)',fontsize=11.5,color='#b7a6d4')
for i,c in enumerate(['#ffd166','#ff8a5c','#ff2e88','#b967ff']): ax.add_patch(Rectangle((.45+i*(W-.9)/4,H-1.55),(W-.9)/4,.07,fc=c,ec='none'))
def box(x,y,w,h,t,sub,col):
    ax.add_patch(FancyBboxPatch((x,y),w,h,boxstyle='round,pad=0,rounding_size=.1',fc='#22123d',ec=col,lw=1.6))
    ax.text(x+w/2,y+h-.3,t,ha='center',va='center',fontsize=10.6,color='#fff1e0',weight='bold',linespacing=1.15)
    ax.text(x+w/2,y+(h-.52)/2,sub,ha='center',va='center',fontsize=9,color='#b7a6d4',linespacing=1.35)
rows=[('NACIONAL','#ffd166',8.05,[('PNPOT de Leonida','Programa nacional: modelo\nterritorial e prioridades'),('Programas setoriais','Rede rodoviária e ferroviária\nRiscos de inundação (PGRI)\nRegião hidrográfica (PGRH)\nEnergia e zonas de aceleração'),('Programas especiais','Orla costeira (Keys)\nÁreas protegidas (Grassrivers)\nAlbufeiras de águas públicas')]),
 ('REGIONAL','#ff8a5c',5.95,[('PROT de Leonida','Programa regional: rede urbana,\ncorredores ecológicos, riscos'),('Programa sub-regional\nde fogos rurais','Áreas prioritárias e ações\n(SGIFR, DL 82/2021)')]),
 ('INTERMUNICIPAL','#ff2e88',3.85,[('Programa intermunicipal','Articulação entre os cinco\nconcelhos (facultativo)'),('PDIM, PUI e PPI','Planos intermunicipais\n(facultativos)')]),
 ('MUNICIPAL','#b967ff',1.75,[('PDM','Estratégia, modelo territorial,\nclassificação e qualificação do solo'),('Planos de urbanização','UOPG 1: Vice City Central\nUOPG 3: Keys'),('Planos de pormenor','UOPG 2: Port Gellhorn')])]
for nm,col,y,bx in rows:
    ax.text(.75,y+.85,nm,rotation=90,fontproperties=BB,fontsize=17,color=col,ha='center',va='center')
    w=(12.0-(len(bx)-1)*.25)/len(bx)
    for i,(t,s) in enumerate(bx): box(1.2+i*(w+.25),y,w,1.75,t,s,col)
for y in (7.9,5.8,3.7): ax.annotate('',xy=(7.2,y-.1),xytext=(7.2,y+.12),arrowprops=dict(arrowstyle='-|>',color='#2de2c5',lw=2))
def side(y,h,t,s):
    ax.add_patch(FancyBboxPatch((13.5,y),2.55,h,boxstyle='round,pad=0,rounding_size=.1',fc='#1b0f3b',ec='#2de2c5',lw=1.4,ls='--'))
    ax.text(14.775,y+h-.35,t,ha='center',fontsize=10.5,color='#2de2c5',weight='bold'); ax.text(14.775,y+(h-.5)/2,s,ha='center',va='center',fontsize=9,color='#fff1e0',linespacing=1.5)
side(5.95,3.85,'Programas','Definem o quadro\nestratégico.\n\nVinculam as\nentidades públicas.')
side(1.75,3.85,'Planos','Fixam o regime de\nuso do solo.\n\nVinculam entidades\npúblicas e, direta e\nimediatamente,\nos particulares.')
ax.text(.45,.95,'Dinâmica: alteração, revisão, suspensão, correção material e adaptação. Participação pública e avaliação ambiental acompanham a elaboração.',fontsize=10,color='#fff1e0')
lg=plt.imread('gg/horizontal_branco.png'); lh=.5; lw=lh*lg.shape[1]/lg.shape[0]
a=fig.add_axes([.45/W,.2/H,lw/W,lh/H]); a.imshow(lg); a.axis('off')
ax.text(W-.45,.4,'PDM de Leonida · exercício de fã, sem valor legal · geogest.netlify.app',ha='right',fontsize=9,color='#ffd166')
fig.savefig('out2/P07_sistema_gestao_territorial.png',dpi=170); fig.savefig('out2/P07_sistema_gestao_territorial.pdf')
