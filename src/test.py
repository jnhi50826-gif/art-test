"""전체 흐름 점검.  실행: python3 src/test.py  (pip install playwright, 크롬 필요. CHROME 으로 경로 지정 가능)
가짜 학생 정보로 풀어 보므로, src/api.txt 가 있을 때는 구글 시트 요청을 가로채 실제 명단에 기록이 남지 않게 한다."""
import os,sys
W=[int(x) for x in sys.argv[1:] if x.isdigit()]; A=[x for x in sys.argv[1:] if not x.isdigit()]  # 숫자를 주면 그 너비만
#                                         # flow, list 중 하나만 돌릴 수 있다. 없으면 모두
from playwright.sync_api import sync_playwright
P='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','index.html'))
RIGHT='132023131200'                                   # 1~10번은 모두 정답
WANT='V80 I80 S90 F90 C80'
X=os.environ.get('CHROME'); K=dict(executable_path=X) if X else dict(channel='chrome')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'],**K)
    for w,h in((1280,720),(1920,950),(390,844),(360,640)) if A!=["list"] else():
        if W and w not in W: continue
        g=b.new_page(viewport=dict(width=w,height=h)); err=[]; g.on('pageerror',lambda e:err.append(str(e)))
        g.route('**://script.google.com/**',lambda r:r.fulfill(status=200,content_type='application/json',body='{"ok":true,"list":[]}'))
        g.goto(P); t=g.locator('hifive-art-test'); g.wait_for_timeout(2500)
        gold=t.evaluate("e=>{const q=s=>e.shadowRoot.querySelector(s).getBoundingClientRect(),a=q('.wall'),s=q('.start');return innerWidth>760?a.left/s.width:1-a.height/s.height}")
        assert t.locator('.go').is_disabled()
        t.locator('#name').fill('예시'); t.locator('#school').fill('예시고'); assert t.locator('.go').is_disabled(); t.locator('#tel').fill('010-0000-0000')
        assert t.locator('.ck').count()==0; t.locator('.go').click()
        for i,c in enumerate(RIGHT):
            t.locator('.no',has_text=f'{i+1} / 12').wait_for(); g.wait_for_timeout(1500 if i==0 else 700); t.locator('.o').nth(int(c)).click()
        t.locator('.paper').wait_for(); s=t.evaluate("e=>e.res.list.map(o=>o.k+o.score).join(' ')")
        said=t.evaluate("e=>[...e.shadowRoot.querySelectorAll('.paper .a4 .x-s text')].slice(1).map(x=>x.textContent).join(' ')"); assert 300<=len(said)<=400 and said.startswith('예시님은 '),said; assert '회화' not in t.locator('.paper').inner_text()
        if os.environ.get('SHOT'): g.wait_for_timeout(3500); g.screenshot(path=f"{os.environ['SHOT']}/res{w}.png",full_page=True)
        assert s==WANT,s; assert abs(gold-.618)<.01,gold; assert not err,err
        print(w,h,'황금비율',round(gold,3),'점수',s,'통과')
    # 명단: 결과지 보기, PDF 저장, 프린트 (구글 응답은 흉내 낸다)
    import json,re
    ANS=[[int(c),1000] for c in RIGHT]
    OLD=[[int(c),1000] for c in '13202131312003']               # 회화과가 있던 때의 14문항 기록도 열려야 한다
    L=json.dumps(dict(ok=True,list=[dict(id='id'+n,at='2026.01.01 10:00',name=n,school='예시고',tel='010-0000-0000',top=['',''],ans=a) for n,a in(('김예시',ANS),('박예시',OLD))]))
    for w,h in((1280,720),(390,844)) if A!=['flow'] else():
        if W and w not in W: continue
        g=b.new_page(viewport=dict(width=w,height=h),accept_downloads=True); g.route('**://script.google.com/**',lambda r:r.fulfill(status=200,content_type='application/json',body=L))
        g.goto(P); t=g.locator('hifive-art-test'); g.wait_for_function("()=>{const e=document.querySelector('hifive-art-test');return e&&e.app&&!e.busy}"); t.locator('.roll').click(); t.locator('.adm input').fill('aaaaaa'); t.locator('.adm form button').click()
        t.locator('.adm tr[data-i]').first.click(); t.locator('.adm .paper svg').first.wait_for(); g.wait_for_timeout(900)
        if os.environ.get('SHOT'): g.screenshot(path=f"{os.environ['SHOT']}/one{w}.png")
        with g.expect_download() as d: t.locator('.adm .pf').click()
        pdf=open(d.value.path(),'rb').read(); assert pdf[:4]==b'%PDF' and pdf.count(b'/Type/Page/')==2
        def pages(sel):
            t.locator(sel).click(); g.wait_for_timeout(1500); doc=g.evaluate("[...document.querySelectorAll('iframe')].pop().srcdoc")
            v=b.new_page(); v.set_content(doc); v.wait_for_timeout(800); n=len(re.findall(rb'/Type\s*/Page\b',v.pdf(prefer_css_page_size=True))); v.close(); return n
        one=pages('.adm .pr'); t.locator('.adm .x').click(); every=pages('.adm .all'); assert (one,every)==(2,4),(one,every)
        # 삭제: 비밀번호를 다시 넣고, 고르고, 한 번 더 눌러야 지워진다
        sent=[]; g.on('request',lambda r:sent.append(r.post_data) if 'script.google.com' in r.url else None)
        t.locator('.adm .del').click(); assert t.locator('.adm .rm').count()==0; t.locator('.adm input').fill('aaaaaa'); t.locator('.adm form button').click()
        t.locator('.adm .rm').wait_for(); assert t.locator('.adm .rm').is_disabled(); t.locator('.adm .tb label',has_text='김예시').click()
        if os.environ.get('SHOT'): g.screenshot(path=f"{os.environ['SHOT']}/del{w}.png")
        t.locator('.adm .rm').click(); assert not any('"del"' in x for x in sent); t.locator('.adm .rm').click(); t.locator('.adm .del').wait_for()
        assert json.loads(sent[-1])=={'a':'del','pin':'aaaaaa','ids':['id김예시']},sent; assert t.locator('.adm tbody tr').count()==1 and '박예시' in t.locator('.adm tbody').inner_text()
        print(w,h,'명단 결과지 보기, PDF 저장',d.value.suggested_filename,'프린트',one,'장, 모두',every,'장 통과')
    b.close()
