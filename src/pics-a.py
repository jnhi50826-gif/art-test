"""끌리는 그림 10장을 img/a 에 저장한다.  실행: python src/pics-a.py  (pip install playwright. CHROME 으로 경로 지정 가능)"""
import os,base64
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('img/a',exist_ok=True); X=os.environ.get('CHROME'); K=dict(executable_path=X) if X else dict(channel='chrome')
code=''.join(open(f,encoding='utf8').read()+'\n' for f in('items.js','draw-a.js','pics-a.js'))
with sync_playwright() as p:
    g=p.chromium.launch(**K).new_page(); g.goto('about:blank')
    r=g.evaluate("(async()=>{"+code+r"""
const o={};for(const k in PICS){const s=PICS[k].replace('<svg ','<svg width="600" height="800" '),m=new Image();m.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);await m.decode();const c=document.createElement('canvas');c.width=600;c.height=800;c.getContext('2d').drawImage(m,0,0,600,800);o[k]=c.toDataURL('image/jpeg',.9).split(',')[1]}return o})()""")
    for k,v in r.items(): open(f'img/a/{k}.jpg','wb').write(base64.b64decode(v)); print(k,len(v)*3//4)
