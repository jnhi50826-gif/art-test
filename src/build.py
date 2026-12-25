"""src/ 의 원본을 합쳐 디자인 웹(맨 위의 index.html, hifive-art-test.js)과 애니메이션 웹(animation/ 의 index.html, hifive-animation-test.js)을 만든다.  실행: python3 src/build.py  (pip install fonttools)"""
import json,re,base64,io,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from fontTools import subset
from fontTools.ttLib import TTFont,TTCollection
items=open('items.js').read()+open('draw-a.js').read()+open('items-a.js').read(); story=open('story.js').read()+open('story-a.js').read(); main=open('main.js').read().replace('__API__',open('api.txt').read().strip() if os.path.exists('api.txt') else '')
def LG(f):                                                              # 로고: 디자인 웹 logo.json, 애니메이션 웹 logo-a.json
    l=json.load(open(f,encoding='utf8')); sh=f'transform="translate({l["shift"]})"'
    return l,f'<g fill="#1E1614" fill-rule="evenodd">'+''.join(f'<path fill-rule="nonzero" d="{d}"/>' for d in l['jr'])+f'<path fill-rule="nonzero" {sh} d="{l["black"]}"/></g><path fill="#1D1DC4" fill-rule="evenodd" {sh} d="{l["blue"]}"/>'
chars=''.join(sorted(set(re.findall('[가-힣]',re.sub(r'//.*','',items+main)))|set('·')|set(map(chr,range(32,127)))))
F={}; MORE={'chars':'','fonts':{}}
IM=lambda ds:{os.path.splitext(p)[0]:f'data:image/{"webp" if p.endswith("webp") else "jpeg"};base64,'+base64.b64encode(open(d+p,'rb').read()).decode() for d in ds for p in sorted(os.listdir(d)) if '.' in p}
# 글꼴: Noto Sans CJK 원본이 있으면 쓰는 글자만 뽑고, 없으면 지난번에 뽑아 둔 fonts.json 을 쓴다
FD=os.environ.get('NOTO_DIR','/usr/share/fonts/opentype/noto')
if os.path.exists(f'{FD}/NotoSansCJK-Light.ttc'):
    for w,f in ((300,'Light'),(500,'Medium'),(700,'Bold')):
        p=f'{FD}/NotoSansCJK-{f}.ttc'
        col=TTCollection(p); i=next(i for i,t in enumerate(col.fonts) if t['name'].getDebugName(1).startswith('Noto Sans CJK KR'))
        t=TTFont(p,fontNumber=i); o=subset.Options(); o.layout_features=['kern']; o.hinting=False; o.desubroutinize=True
        s=subset.Subsetter(o); s.populate(text=chars); s.subset(t); t.flavor='woff'; b=io.BytesIO(); t.save(b); F[w]=base64.b64encode(b.getvalue()).decode()
    json.dump({'chars':chars,'fonts':F},open('fonts.json','w'),ensure_ascii=False)
else:
    # 나중에 더한 글자는 윈도우에 있는 Noto Sans KR 에서 뽑아 fonts.json 의 more 에 둔다
    c=json.load(open('fonts.json')); F=dict(c['fonts']); more=c.get('more',{'chars':'','fonts':{}}); need=''.join(sorted(set(chars)-set(c['chars']))); VF=os.environ.get('NOTO_VF','C:/Windows/Fonts/NotoSansKR-VF.ttf')
    if set(need)-set(more['chars']) and os.path.exists(VF):
        from fontTools.varLib import instancer
        more={'chars':need,'fonts':{}}
        for w in (300,500,700):
            t=TTFont(VF); o=subset.Options(); o.layout_features=[]; o.hinting=False; s=subset.Subsetter(o); s.populate(text=need); s.subset(t); t=instancer.instantiateVariableFont(t,{'wght':w}); t.flavor='woff'; b=io.BytesIO(); t.save(b); more['fonts'][str(w)]=base64.b64encode(b.getvalue()).decode()
        c['more']=more; json.dump(c,open('fonts.json','w'),ensure_ascii=False)
    MORE=more; miss=sorted(set(need)-set(more['chars']))
    if miss: print('주의: 글꼴에 없는 글자(기기 글꼴로 보임):',''.join(miss))
for site,name,tag,out,dirs in(('d','디자인','hifive-art-test','',('img/',)),('a','애니메이션','hifive-animation-test','animation/',('img/a/',))):
    os.makedirs('../'+(out or '.'),exist_ok=True); l,lg=LG({'d':'logo.json','a':'logo-a.json'}[site]); I=IM(dirs); I.setdefault('ink',IM(('img/',))['ink'])
    js=f'''/* 중랑 하이파이브 미술학원 미술적성테스트 ({name})
   사용: 이 파일을 script로 불러온 뒤 <{tag}> 태그를 원하는 자리에 넣습니다.
   Shadow DOM 안에서만 그려지므로 홈페이지의 CSS·JS와 섞이지 않습니다. */
(() => {{
  'use strict';
  const LOGO = {{ w: {l['w']}, h: {l['h']}, g: {json.dumps(lg,ensure_ascii=False)}, name: '{l['name']}' }};
  const FONT = {json.dumps(F)};
  const IMG = {json.dumps(I)};
  const MORE = {json.dumps(MORE['fonts'])}, RANGE = '{",".join("U+%X"%ord(x) for x in MORE['chars'])}';
  const FACES = [...Object.entries(FONT).map(x => [...x, '']), ...Object.entries(MORE).map(x => [...x, RANGE])];
  const FONTCSS = FACES.map(([w, b, r]) => `@font-face{{font-family:H5T;font-weight:${{w}};src:url(data:font/woff;base64,${{b}}) format('woff')${{r ? ';unicode-range:' + r : ''}}}}`).join('');
{items}
{story}
{main.replace('__SITE__',site).replace('__TAG__',tag)}
}})();
'''
    open(f'../{out}{tag}.js','w').write(js)
    open(f'../{out}index.html','w').write(f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>중랑 하이파이브 미술적성테스트 {name}</title>
<meta name="claude:search" content="이름, 학교, 전화번호를 적고 시작하는 미술적성테스트. {name} 쪽 12개의 이미지 문항을 풀면 점수가 오각 그래프와 학생 성향 분석으로 나오고 A4 두 장 결과지를 PDF로 저장한다. 스톤 베이지 바탕에 이미지가 아래로 흐르는 메인.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{{margin:0;background:#E6E4DF}}{tag}{{--h5-min:100svh}}</style>
</head>
<body>
<{tag}></{tag}>
<script>
{js}</script>
</body>
</html>
''')
    print(name,len(js),len(chars),{k:len(v) for k,v in F.items()})
