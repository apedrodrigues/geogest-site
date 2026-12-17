import json,re,docx
from docx.shared import Inches,Pt,RGBColor
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
src=open('reg/pdf.py').read()
ns={}
exec(src[:src.index('def art(n,t,ps):')].replace("im=Image.open('out2/P04_ordenamento.png').convert('RGB'); W,H=im.size\nim.crop","(lambda *a:None) #").split("# mapa da capa")[0],ns)
exec(src[src.index('# anexo'):src.index('def art(n,t,ps):')],ns)
REG,ANX,PAR=ns['REG'],ns['ANX'],ns['PAR']
SRUP=eval(src[src.index('SRUP=[')+5:src.index('def art(n,t,ps):')])
d=docx.Document()
def link(p,text,url):
    rid=p.part.relate_to(url,'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink',is_external=True)
    h=OxmlElement('w:hyperlink'); h.set(qn('r:id'),rid); r=OxmlElement('w:r'); t=OxmlElement('w:t'); t.text=text; r.append(t); h.append(r); p._p.append(h)
def pic(f): d.add_picture(f,width=Inches(6.3))
d.add_heading('Regulamento do Plano Diretor Municipal de Leonida',0)
d.add_paragraph('16 de dezembro de 2026 · António Silva')
pic('gg/b0.png')
p=d.add_paragraph(); p.add_run('GeoGest · Literacia territorial').bold=True; p.add_run(' · '); link(p,'geogest.netlify.app','https://geogest.netlify.app')
for n,u in [('Instagram @geogest.pt','https://www.instagram.com/geogest.pt'),('TikTok','https://www.tiktok.com/@geogest.pt'),('LinkedIn','https://www.linkedin.com/company/geogest-pt'),('Facebook','https://www.facebook.com/profile.php?id=61593683992014')]:
    p.add_run(' · '); link(p,n,u)
p.add_run('. Exercício de fã, não oficial, sem ligação à Rockstar Games.')
d.add_paragraph().add_run('Regulamento de um exercício lúdico sobre o mapa do GTA VI, sem valor legal. Os parâmetros urbanísticos são propostas deste exercício, não resultam de estudos de caracterização.').italic=True
p=d.add_paragraph('Mapa e jogo: '); link(p,'dashboard de Leonida','https://geogest.netlify.app/pdm-leonida/'); p.add_run('. Plantas e relatório: '); link(p,'PDM de Leonida','https://geogest.netlify.app/pdm-leonida/ficheiros/Memoria_PDM_Leonida.pdf'); p.add_run('.')
clean=lambda s:re.sub(r'<[^>]+>','',s)
k=0
for c in REG:
    pic(f'gg/v2/t{k:02d}.png'); k+=1
    d.add_heading(c[0],1)
    for a in c[1]:
        n,t,ps=a[0],a[1],a[2]
        d.add_heading(f'Artigo {n}.º',2)
        d.add_paragraph().add_run(t).bold=True
        if len(ps)>1:
            first=None
            num=d.part.numbering_part.element
            sid=d.styles['List Number'].element.pPr.numPr.numId.val
            aid=[x for x in num.findall(qn('w:num')) if x.get(qn('w:numId'))==str(sid)][0].find(qn('w:abstractNumId')).get(qn('w:val'))
            nn=num.add_num(int(aid)); nn.add_lvlOverride(ilvl=0).add_startOverride(1)
            for x in ps:
                q=d.add_paragraph(clean(x),style='List Number'); np_=q._p.get_or_add_pPr().get_or_add_numPr(); np_.get_or_add_ilvl().val=0; np_.get_or_add_numId().val=nn.numId
        else: d.add_paragraph(clean(ps[0]))
def table(rows):
    t=d.add_table(rows=len(rows),cols=len(rows[0])); t.style='Table Grid'
    for i,r in enumerate(rows):
        for j,x in enumerate(r):
            t.cell(i,j).text=x
            if i==0: t.cell(i,j).paragraphs[0].runs[0].bold=True
    tr=t.rows[0]._tr.get_or_add_trPr(); h=OxmlElement('w:tblHeader'); tr.append(h)
pic(f'gg/v2/t{k:02d}.png'); d.add_heading('Anexo I. Quadro de parâmetros',1)
table([('Categoria','Índice de utilização','Ocupação','Impermeabilização','Pisos ou altura')]+PAR)
pic(f'gg/v2/t{k+1:02d}.png'); d.add_heading('Anexo II. Do regulamento à planta e ao jogo',1)
d.add_paragraph('No mapa interativo, tocar num local mostra os artigos aplicáveis; em cada artigo com expressão territorial há o botão «Ver no mapa».')
table([('Artigo','Matéria','Peça desenhada','Missão no jogo')]+ANX)
pic('gg/v2/t13.png'); d.add_heading('Anexo III. Servidões, restrições e entidades',1)
d.add_paragraph('Quadro indicativo, por analogia com o território português. A entidade competente confirma-se em cada caso.')
table([('Servidão ou restrição','Regime','Entidade a consultar')]+SRUP)
d.add_heading('Anexo IV. Programa de execução',1)
d.add_paragraph('Valores fictícios, em milhões de euros. Curto: 0 a 4 anos; médio: 4 a 8; longo: mais de 8.')
import sys; sys.path.insert(0,'.'); import execucao as X_
_n=lambda v:f'{v:.1f}'.replace('.',',')
table([('Ação','Descrição','Prazo','Entidade','M€','Meta')]+[(a['id'],a['acao'],a['prazo'].split(' (')[0],a['entidade'],_n(a['custo']),a['meta']) for a in X_.E['acoes']])
d.add_heading('Anexo V. Plano de financiamento',1)
table([('Fonte','M€','Peso')]+[(k,_n(v),f'{round(100*v/X_.E["total"])} %') for k,v in X_.E['por_fonte'].items()]+[('Total',_n(X_.E['total']),'100 %')])
d.save('out2/Regulamento_PDM_Leonida.docx')
print(sum(len(c[1]) for c in REG))
