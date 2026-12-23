"""전체 흐름 점검.  실행: python3 src/test.py  (pip install playwright, 크롬 필요. CHROME 으로 경로 지정 가능)
가짜 학생 정보로 풀어 보므로, src/api.txt 가 있을 때는 구글 시트 요청을 가로채 실제 명단에 기록이 남지 않게 한다."""
import os
from playwright.sync_api import sync_playwright
P='file://'+os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','index.html'))
RIGHT='13202131312000'                                   # 1~12번은 모두 정답
WANT='V80 I80 S90 F90 C80 P80'
X=os.environ.get('CHROME'); K=dict(executable_path=X) if X else dict(channel='chrome')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'],**K)
    for w,h in((1280,720),(1920,950),(390,844),(360,640)):
        g=b.new_page(viewport=dict(width=w,height=h)); err=[]; g.on('pageerror',lambda e:err.append(str(e)))
        g.route('**://script.google.com/**',lambda r:r.fulfill(status=200,content_type='application/json',body='{"ok":true,"list":[]}'))
        g.goto(P); t=g.locator('hifive-art-test'); g.wait_for_timeout(2500)
        gold=t.evaluate("e=>{const q=s=>e.shadowRoot.querySelector(s).getBoundingClientRect(),a=q('.wall'),s=q('.start');return innerWidth>760?a.left/s.width:1-a.height/s.height}")
        assert t.locator('.go').is_disabled()
        t.locator('#name').fill('예시'); t.locator('#school').fill('예시고'); t.locator('#tel').fill('010-0000-0000'); assert t.locator('.go').is_disabled()
        t.locator('.ck label').click(); t.locator('.go').click()
        for i,c in enumerate(RIGHT):
            t.locator('.no',has_text=f'{i+1} / 14').wait_for(); g.wait_for_timeout(1500 if i==0 else 700); t.locator('.o').nth(int(c)).click()
        t.locator('.paper').wait_for(); s=t.evaluate("e=>e.res.list.map(o=>o.k+o.score).join(' ')")
        assert s==WANT,s; assert abs(gold-.618)<.01,gold; assert not err,err
        print(w,h,'황금비율',round(gold,3),'점수',s,'통과')
    b.close()
