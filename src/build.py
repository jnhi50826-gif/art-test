"""src/ 의 원본을 합쳐 저장소 맨 위의 index.html 과 hifive-art-test.js 를 만든다.  실행: python3 src/build.py  (pip install fonttools)"""
import json,re,base64,io,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from fontTools import subset
from fontTools.ttLib import TTFont,TTCollection
l=json.load(open('logo.json')); items=open('items.js').read(); story=open('story.js').read(); main=open('main.js').read().replace('__API__',open('api.txt').read().strip() if os.path.exists('api.txt') else '')
sh=f'transform="translate({l["shift"]})"'
lg=f'<g fill="#1E1614" fill-rule="evenodd">'+''.join(f'<path fill-rule="nonzero" d="{d}"/>' for d in l['jr'])+f'<path fill-rule="nonzero" {sh} d="{l["black"]}"/></g><path fill="#1D1DC4" fill-rule="evenodd" {sh} d="{l["blue"]}"/>'
chars=''.join(sorted(set(re.findall('[가-힣]',re.sub(r'//.*','',items+main)))|set(map(chr,range(32,127)))))
F={}
I={p[:-4]:'data:image/jpeg;base64,'+base64.b64encode(open('img/'+p,'rb').read()).decode() for p in sorted(os.listdir('img'))}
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
    c=json.load(open('fonts.json')); F=c['fonts']; miss=sorted(set(chars)-set(c['chars']))
    if miss: print('주의: 글꼴에 없는 글자(기기 글꼴로 보임):',''.join(miss))
js=f'''/* 중랑 하이파이브 미술학원 미술적성테스트
   사용: 이 파일을 script로 불러온 뒤 <hifive-art-test> 태그를 원하는 자리에 넣습니다.
   Shadow DOM 안에서만 그려지므로 홈페이지의 CSS·JS와 섞이지 않습니다. */
(() => {{
  'use strict';
  const LOGO = {{ w: {l['w']}, h: {l['h']}, g: {json.dumps(lg,ensure_ascii=False)} }};
  const FONT = {json.dumps(F)};
  const IMG = {json.dumps(I)};
  const FONTCSS = Object.entries(FONT).map(([w, b]) => `@font-face{{font-family:H5T;font-weight:${{w}};src:url(data:font/woff;base64,${{b}}) format('woff')}}`).join('');
{items}
{story}
{main}
}})();
'''
open('../hifive-art-test.js','w').write(js)
open('../index.html','w').write(f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>중랑 하이파이브 미술적성테스트</title>
<meta name="claude:search" content="이름, 학교, 전화번호를 적고 시작하는 미술적성테스트. 12개의 이미지 문항을 고르면 시각디자인, 산업디자인, 공간디자인, 패션디자인, 공예디자인 점수가 오각 그래프와 학생 성향 분석으로 나오고 A4 한 장 결과지를 PDF로 저장한다. 스톤 베이지 바탕에 디자인 이미지가 아래로 흐르는 메인.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{{margin:0;background:#E6E4DF}}hifive-art-test{{--h5-min:100svh}}</style>
</head>
<body>
<hifive-art-test></hifive-art-test>
<script>
{js}</script>
</body>
</html>
''')
print(len(js),len(chars),{k:len(v) for k,v in F.items()})
