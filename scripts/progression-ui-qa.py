"""Opt-in browser QA against the disposable ProfileBrowserHarness, never personal accounts.
Set GAVIX_PROFILE_BROWSER_QA=1 and GAVIX_QA_ORIGIN to the isolated frontend.
The HTML5 payload below is a test-only page at a separate origin, not an uploaded game.
"""
from pathlib import Path
from http.client import HTTPConnection
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
import json, os, uuid, urllib.request

if os.environ.get('GAVIX_PROFILE_BROWSER_QA') != '1':
    raise RuntimeError('Explicit disposable-fixture opt-in required')
ROOT=Path(__file__).resolve().parents[1]
R=json.loads((ROOT/'.local/profile-ui-real/runtime.json').read_text())
OUT=ROOT/'.local/progression-ui';OUT.mkdir(exist_ok=True)
BASE=os.environ.get('GAVIX_QA_ORIGIN','http://127.0.0.1:3100')
API='http://127.0.0.1:'+str(R['port'])
errors=[];failures=[];evidence=[]
def api(ctx,method,path,body=None,headers=None):
    h={'Origin':BASE,**(headers or {})}
    if method!='GET':
        csrf=ctx.request.get(API+'/api/v1/auth/csrf').json();h[csrf['headerName']]=csrf['token']
    return ctx.request.fetch(API+'/api/v1'+path,method=method,headers=h,data=body)
def configure(ctx):
    def proxy(route):
        request=route.request;parsed=urlsplit(request.url);connection=HTTPConnection('127.0.0.1',R['port'],timeout=15)
        headers={k:v for k,v in request.all_headers().items() if k.lower() not in ('host','content-length','accept-encoding','connection')}
        try:
            connection.request(request.method,parsed.path+('?' + parsed.query if parsed.query else ''),body=request.post_data_buffer,headers=headers)
            response=connection.getresponse();body=response.read()
            route.fulfill(status=response.status,headers={k:v for k,v in response.getheaders() if k.lower() not in ('transfer-encoding','connection','content-length')},body=body)
        finally:connection.close()
    ctx.route('**/api/v1/**',proxy)
def context(browser,handle=None,mobile=False):
    ctx=browser.new_context(viewport={'width':390 if mobile else 1440,'height':844 if mobile else 1000},is_mobile=mobile,has_touch=mobile)
    configure(ctx)
    if handle:
        result=api(ctx,'POST','/auth/sessions',{'email':handle+'@example.test','password':R['password']},{'X-Turnstile-Token':str(uuid.uuid4())})
        assert result.status==200,result.status
    page=ctx.new_page();page.on('pageerror',lambda error:errors.append(str(error)))
    return ctx,page
def shot(page,name):
    metrics=page.evaluate('({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,scrollY})')
    assert metrics['width']>=metrics['scrollWidth'],metrics
    file=OUT/(name+'.png');page.screenshot(path=str(file),full_page=True);assert file.exists()
    evidence.append({'name':name,**metrics,'screenshot':str(file)})
def case(name,action):
    try:action();print('PASS',name,flush=True)
    except Exception as error:failures.append({'case':name,'error':str(error)});print('FAIL',name,str(error),flush=True)
def server(key,path,body):
    request=urllib.request.Request(API+'/api/v1/game-services'+path,data=json.dumps(body).encode(),headers={'Authorization':'Bearer '+key,'Content-Type':'application/json'},method='POST')
    with urllib.request.urlopen(request,timeout=15) as result:
        assert result.headers['Cache-Control']=='no-store'
        return json.load(result) if result.status!=204 else None
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True)
    creator,cp=context(browser,'minh_an');player,pp=context(browser,'bao_tran');guest,gp=context(browser);mobile,mp=context(browser,'bao_tran',True)
    for ctx in [player,mobile]:
        ctx.route('https://games.test.example/**',lambda route:route.fulfill(status=200,headers={'Content-Type':'text/html'},body='<!doctype html><title>QA game</title><body>Isolated HTML5 fixture</body>'))
    game=R['games'][0];user=R['accounts']['viewer'];state={}
    def studio():
        cp.goto(BASE+'/vi/studio?game='+game,wait_until='networkidle')
        cp.locator('.studio-progression-toggle').click()
        expect(cp.locator('.studio-achievement-editor')).to_be_visible()
        for i in range(5):
            cp.get_by_role('button',name='Thêm thành tích',exact=True).click();row=cp.locator('.achievement-definition').nth(i)
            row.get_by_label('Mã thành tích',exact=True).fill('BROWSER_WIN_'+str(i));row.get_by_label('Tên thành tích',exact=True).fill('Nhà thám hiểm '+str(i+1))
            row.get_by_label('Mô tả điều kiện',exact=True).fill('Hoàn thành thử thách do game server xác nhận.')
            row.get_by_label('XP',exact=True).fill('200');row.get_by_label('Mục tiêu',exact=True).fill('1')
            if i==4:row.get_by_label('Ẩn trước khi mở khóa',exact=True).check()
        cp.locator('.studio-achievement-editor').get_by_role('button',name='Lưu thay đổi',exact=True).click()
        expect(cp.locator('.studio-achievement-editor').get_by_role('status')).to_have_text('Đã lưu.')
        cp.get_by_role('button',name='Công bố thành tích',exact=True).click()
        dialog=cp.get_by_role('dialog');dialog.get_by_role('button',name='Công bố thành tích',exact=True).click()
        expect(dialog).not_to_be_visible();expect(cp.locator('.achievement-definition').first.get_by_label('XP',exact=True)).to_be_disabled()
        cp.get_by_role('button',name='Tạo / thay khóa',exact=True).click();cp.get_by_role('dialog').get_by_role('button',name='Tạo / thay khóa',exact=True).click()
        expect(cp.locator('.server-secret input')).to_be_visible();state['key']=cp.locator('.server-secret input').input_value()
        cp.get_by_role('button',name='Đã lưu khóa, ẩn đi',exact=True).click();shot(cp,'desktop-studio-achievements')
    case('Studio creates and publishes immutable 1000 XP catalog and one-time server key',studio)
    def web_progress():
        pp.goto(BASE+'/vi/games/'+game,wait_until='networkidle');expect(pp.locator('.achievement-list li')).to_have_count(5)
        expect(pp.get_by_text('Thành tích bí mật',exact=True)).to_be_visible()
        pp.locator('.player-start button').click();expect(pp.locator('.play-tracking')).to_contain_text('Đang ghi nhận giờ chơi',timeout=15000)
        pp.locator('.game-link summary').click();pp.get_by_role('button',name='Tạo mã kết nối',exact=True).click()
        expect(pp.locator('.game-link-code code')).to_be_visible();code=pp.locator('.game-link-code code').inner_text()
        linked=server(state['key'],'/sessions',{'code':code,'clientRequestId':str(uuid.uuid4())});state['token']=linked['sessionToken']
        for i in range(5):server(state['key'],'/events',{'sessionToken':state['token'],'eventId':str(uuid.uuid4()),'achievementKey':'BROWSER_WIN_'+str(i),'value':1})
        server(state['key'],'/end',{'sessionToken':state['token']})
        pp.goto(BASE+'/vi/profiles/'+user,wait_until='networkidle');expect(pp.locator('.progression-level strong')).to_contain_text('1.250')
        expect(pp.locator('.level-ring')).to_have_text('2');pp.locator('.progress-game').get_by_role('button',name='Xem thành tích',exact=True).click()
        expect(pp.locator('.achievement-list .is-unlocked')).to_have_count(5);shot(pp,'desktop-profile-achievements')
    case('Web session and real server awards render XP level unlocks and game progress',web_progress)
    def badge():
        pp.goto(BASE+'/vi/profile/settings#profile-progression',wait_until='networkidle')
        expect(pp.locator('.earned-badge')).to_have_count(1);pp.get_by_role('button',name='Chọn huy hiệu',exact=True).click();expect(pp.get_by_role('status')).to_have_text('Đã lưu.')
        pp.locator('.profile-settings-nav a[href="#profile-privacy"]').click()
        pp.get_by_label('Thành tích, XP & huy hiệu',exact=True).select_option('PUBLIC');pp.get_by_label('Thời gian chơi',exact=True).select_option('PUBLIC')
        pp.locator('#profile-privacy').get_by_role('button',name='Lưu thay đổi',exact=True).click();expect(pp.locator('#profile-privacy').get_by_role('status')).to_contain_text('Đã lưu')
        gp.goto(BASE+'/vi/profiles/'+user,wait_until='networkidle');expect(gp.locator('.profile-featured-badge')).to_contain_text('Mê cung ánh sáng');shot(gp,'desktop-public-badge')
        pp.locator('.profile-settings-nav a[href="#profile-progression"]').click();shot(pp,'desktop-badge-settings')
    case('Earned badge showcase and shared ETag privacy editor',badge)
    def mobile_views():
        mp.goto(BASE+'/en/profiles/'+user,wait_until='networkidle');expect(mp.locator('.level-ring')).to_have_text('2')
        mp.locator('.profile-tabs button').filter(has_text='Achievements & playtime').tap();expect(mp.locator('.profile-main h2')).to_have_text('Achievements & playtime')
        mp.locator('.progress-game').get_by_role('button',name='View achievements',exact=True).tap()
        mp.locator('.achievement-toolbar select').select_option('locked');expect(mp.get_by_text('No matching achievements.',exact=True)).to_be_visible()
        mp.locator('.achievement-toolbar select').select_option('all');mp.evaluate('scrollTo(0,500)');assert mp.evaluate('scrollY')>0
        shot(mp,'mobile-achievements-en');mp.goto(BASE+'/en/profile/settings#profile-progression',wait_until='networkidle');expect(mp.locator('.earned-badge')).to_have_count(1);shot(mp,'mobile-badge-settings-en')
    case('Mobile touch scroll filters and English layout',mobile_views)
    def privacy():
        current=api(player,'GET','/me/profile-settings');result=api(player,'PATCH','/me/profile-settings',{'progressionVisibility':'PRIVATE','playtimeVisibility':'PRIVATE'},{'If-Match':current.headers['etag']});assert result.status==200
        gp.reload(wait_until='networkidle');assert gp.locator('.progression-level').count()==0;assert gp.locator('.profile-featured-badge').count()==0;assert gp.locator('.progress-game').count()==0
        shot(gp,'desktop-private-progression')
    case('Guest cannot read private XP badges playtime or game rows',privacy)
    def html5():
        html=R['games'][6]
        player.route('https://games.test.example/**',lambda route:route.fulfill(status=200,headers={'Content-Type':'text/html','Access-Control-Allow-Origin':BASE},body='<!doctype html><title>Isolated QA game</title><body style="background:#182521;color:white"><h1>Test-only game</h1></body>'))
        pp.goto(BASE+'/vi/games/'+html,wait_until='networkidle');pp.locator('.player-start button').click();expect(pp.locator('.game-player iframe')).to_be_visible()
        expect(pp.locator('.play-tracking')).to_contain_text('Đang ghi nhận giờ chơi',timeout=15000)
        pp.wait_for_timeout(31000)
        sessions=api(player,'GET','/me/play-sessions').json();assert len(sessions)==1;assert sessions[0]['playedSeconds']>=25
        assert pp.locator('.game-player iframe').get_attribute('sandbox')=='allow-scripts'
        shot(pp,'desktop-html5-tracking');pp.locator('.game-player .player-toolbar-actions button').first.click();expect(pp.locator('.game-player iframe')).to_have_count(0)
        pp.wait_for_timeout(1000);assert api(player,'GET','/me/play-sessions').json()==[]
    case('HTML5 real session heartbeat and stop with an isolated test-only iframe',html5)
    def pc_hidden():
        gp.goto(BASE+'/vi/games/'+R['games'][4],wait_until='networkidle');assert gp.locator('.game-progression').count()==0
        cp.goto(BASE+'/vi/studio?game='+R['games'][4],wait_until='networkidle');assert cp.locator('.studio-progression').count()==0
        shot(gp,'desktop-pc-no-tracking')
    case('PC game and Studio omit progression controls',pc_hidden)
    for ctx in [creator,player,guest,mobile]:ctx.close()
    browser.close()
report={'engine':'Direct Python Playwright / Chrome','backend':'Real disposable Spring Boot + PostgreSQL; password/session/CSRF; only Turnstile and isolated game payload are fixtures','evidence':evidence,'failures':failures,'pageErrors':errors}
(OUT/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'cases':7,'passed':7-len(failures),'pageErrors':errors,'screenshots':len(evidence)},ensure_ascii=False),flush=True)
assert not errors and not failures,'Progression UI QA failed'
