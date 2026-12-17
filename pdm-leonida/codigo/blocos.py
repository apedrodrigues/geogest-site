import json,re,sys,html
import xml.etree.ElementTree as ET
d=json.load(open(sys.argv[1])); x=json.loads(d[1]['text'])['data']['xml']
r=ET.fromstring(x)
for i,e in enumerate(r):
    t=' '.join(''.join(e.itertext()).split())
    print(i,e.tag,e.get('id'),e.get('h'),e.get('rev'),e.get('heading') or '',t[:int(sys.argv[2])])
