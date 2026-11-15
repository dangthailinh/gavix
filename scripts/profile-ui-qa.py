"""Explicit local QA against ProfileBrowserHarness; uses disposable accounts, never saved browser cookies.

Run the opt-in Java harness first, then run this script from the repository root.
Requires installed Python Playwright, Pillow and Google Chrome. Artifacts stay under .local/.
"""
from playwright.sync_api import sync_playwright, expect
from pathlib import Path
from urllib.parse import urlsplit
import json, uuid, os
from http.client import HTTPConnection
from PIL import Image, ImageDraw

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'.local/profile-ui-real'
R=json.loads((OUT/'runtime.json').read_text())
BASE=os.environ.get('GAVIX_QA_ORIGIN','http://127.0.0.1:3000')
API='http://127.0.0.1:'+str(R['port'])
IDS=R['accounts']
evidence=[];failures=[];errors=[];mutations=[]
def api(context,method,path,body=None,headers=None):
    h={'Origin':BASE,**(headers or {})}
    if method not in ('GET','HEAD'):
        csrf=context.request.get(API+'/api/v1/auth/csrf').json()
        h[csrf['headerName']]=csrf['token']
    return context.request.fetch(API+'/api/v1'+path,method=method,headers=h,data=body)
def login(context,handle):
    result=api(context,'POST','/auth/sessions',{'email':handle+'@example.test','password':R['password']},{'X-Turnstile-Token':str(uuid.uuid4())})
    assert result.status==200,(result.status,result.text())
def configure(context):
    def route_api(route):
        target=API+urlsplit(route.request.url).path
        query=urlsplit(route.request.url).query
        if query:target+='?'+query
        if route.request.method not in ('GET','HEAD'):mutations.append({'method':route.request.method,'path':urlsplit(route.request.url).path})
        # A separate transport per intercepted request avoids sharing Playwright's
        # APIRequestContext pool with concurrent fixture setup/session requests.
        parsed=urlsplit(target)
        connection=HTTPConnection(parsed.hostname,parsed.port,timeout=15)
        headers={k:v for k,v in route.request.all_headers().items() if k.lower() not in ('host','content-length','accept-encoding','connection')}
        try:
            connection.request(route.request.method,parsed.path+('?' + parsed.query if parsed.query else ''),body=route.request.post_data_buffer,headers=headers)
            response=connection.getresponse()
            body=response.read()
            response_headers={k:v for k,v in response.getheaders() if k.lower() not in ('transfer-encoding','connection','content-length')}
            route.fulfill(status=response.status,headers=response_headers,body=body)
        finally:
            connection.close()
    context.route('**/api/v1/**',route_api)
def page_in(browser,mobile=False,handle=None):
    context=browser.new_context(viewport={'width':390 if mobile else 1440,'height':844 if mobile else 1000},is_mobile=mobile,has_touch=mobile)
    configure(context)
    if handle:login(context,handle)
    page=context.new_page()
    page.on('pageerror',lambda error:errors.append(str(error)))
    return context,page
def shot(page,name):
    page.screenshot(path=str(OUT/(name+'.png')),full_page=True)
    metric=page.evaluate('({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,scrollY, height:innerHeight})')
    assert metric['scrollWidth']<=metric['width'],(name,metric)
    evidence.append({'case':name,'measurements':metric,'screenshot':str(OUT/(name+'.png'))})
def settings(context,body):
    current=api(context,'GET','/me/profile-settings')
    result=api(context,'PATCH','/me/profile-settings',body,{'If-Match':current.headers['etag']})
    assert result.status==200,(result.status,result.text())
def run_case(name,fn):
    try:fn();print('PASS',name,flush=True)
    except Exception as error:
        failures.append({'case':name,'error':str(error)})
        print('FAIL',name,str(error),flush=True)

with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True)
    owner,op=page_in(browser,handle='minh_an')
    guest,gp=page_in(browser)
    viewer,vp=page_in(browser,handle='bao_tran')
    mobile,mp=page_in(browser,True,handle='minh_an')
    moderator,mod=page_in(browser,handle='qa_moderator')
    owner_url=BASE+'/vi/profiles/'+IDS['owner']
    incoming=api(owner,'GET','/me/friend-requests?direction=incoming').json()['items']
    for request in incoming:
        response=api(owner,'POST','/me/friend-requests/'+request['id']+'/accept')
        assert response.status in (200,204),response.text()
    def setting_section(page,section):
        page.locator('.profile-settings-nav nav a[href="#profile-'+section+'"]').click()
        expect(page.locator('#profile-'+section)).to_be_visible()

    def public_profile():
        gp.goto(owner_url,wait_until='networkidle')
        expect(gp.get_by_role('heading',name='Minh An',exact=True)).to_be_visible()
        assert gp.locator('.profile-game').count()==3
        assert gp.locator('.profile-bio').inner_text().find('@example.test')<0
        main=gp.locator('.profile-main').bounding_box()
        side=gp.locator('.profile-sidebar').bounding_box()
        assert main['x']+main['width']<=side['x']
        expect(gp.locator('.profile-friend-preview')).to_contain_text('Lan Anh')
        gp.locator('.profile-tabs button').filter(has_text='Bình luận').click()
        expect(gp.locator('.profile-comment')).to_have_count(20)
        gp.get_by_role('button',name='Xem thêm',exact=True).click()
        expect(gp.locator('.profile-comment')).to_have_count(23)
        gp.locator('.profile-tabs button').filter(has_text='Tổng quan').click()
        gp.evaluate('window.scrollTo(0,0)')
        shot(gp,'desktop-public-profile')
    run_case('public profile and cursor comments',public_profile)
    def privacy_profile():
        settings(owner,{'profileVisibility':'PRIVATE'})
        gp.reload(wait_until='networkidle')
        expect(gp.get_by_text('Hồ sơ này chỉ chia sẻ thông tin nhận diện.',exact=True)).to_be_visible()
        assert gp.locator('.profile-tabs .profile-nav-count').count()==0
        gp.locator('.profile-tabs button').filter(has_text='Thư viện').click()
        expect(gp.locator('.profile-main').get_by_text('Nội dung này đang được giữ riêng tư.',exact=True)).to_be_visible()
        shot(gp,'desktop-private-profile')
        settings(owner,{'profileVisibility':'PUBLIC'})
    run_case('guest privacy and hidden counts',privacy_profile)
    def editor():
        op.goto(BASE+'/vi/profile/settings',wait_until='networkidle')
        expect(op.get_by_label('Tên hiển thị',exact=True)).to_have_value('Minh An')
        op.get_by_label('Tên hiển thị',exact=True).fill('Bản nháp được giữ lại')
        setting_section(op,'images')
        setting_section(op,'info')
        expect(op.get_by_label('Tên hiển thị',exact=True)).to_have_value('Bản nháp được giữ lại')
        current=api(owner,'GET','/me')
        existing=current.json()
        r=api(owner,'PATCH','/me',{**{k:existing[k] for k in ['handle','bio','locale']},'displayName':'Minh An • server'}, {'If-Match':current.headers['etag']})
        assert r.status==200,r.text()
        op.locator('#profile-info').get_by_role('button',name='Lưu thay đổi',exact=True).click()
        expect(op.get_by_role('button',name='Tải dữ liệu mới',exact=True)).to_be_visible()
        expect(op.get_by_label('Tên hiển thị',exact=True)).to_have_value('Bản nháp được giữ lại')
        op.get_by_role('button',name='Tải dữ liệu mới',exact=True).click()
        expect(op.get_by_role('dialog')).to_be_visible()
        op.get_by_role('dialog').get_by_role('button',name='Hủy',exact=True).click()
        expect(op.get_by_label('Tên hiển thị',exact=True)).to_have_value('Bản nháp được giữ lại')
        op.get_by_role('button',name='Tải dữ liệu mới',exact=True).click()
        op.get_by_role('dialog').get_by_role('button',name='Tải dữ liệu mới',exact=True).click()
        expect(op.get_by_label('Tên hiển thị',exact=True)).to_have_value('Minh An • server')
        op.get_by_label('Tên hiển thị',exact=True).fill('Minh An')
        op.locator('#profile-info').get_by_role('button',name='Lưu thay đổi',exact=True).click()
        expect(op.locator('#profile-info').get_by_role('status')).to_contain_text('Đã lưu')
        setting_section(op,'privacy')
        op.get_by_label('Danh sách bạn bè',exact=True).select_option('FRIENDS_ONLY')
        op.locator('#profile-privacy').get_by_role('button',name='Lưu thay đổi',exact=True).click()
        expect(op.locator('#profile-privacy').get_by_role('status')).to_contain_text('Đã lưu')
        assert api(owner,'GET','/me/profile-settings').json()['friendsVisibility']=='FRIENDS_ONLY'
        shot(op,'desktop-profile-privacy')
        setting_section(op,'info')
        op.evaluate('window.scrollTo(0,0)')
        shot(op,'desktop-profile-settings')
    run_case('editor stale version retains draft and shared versions',editor)
    def media():
        setting_section(op,'images')
        image=Image.new('RGB',(240,240),'#315b44')
        draw=ImageDraw.Draw(image);draw.ellipse((50,50,190,190),fill='#d6ebdc');draw.rectangle((102,90,138,165),fill='#315b44')
        file=OUT/'avatar-fixture.png';image.save(file)
        op.get_by_label('Ảnh đại diện',exact=True).set_input_files(str(file))
        expect(op.get_by_text('avatar-fixture.png · Ảnh đã chọn, chưa lưu')).to_be_visible()
        assert len([m for m in mutations if m['path'].endswith('/profile-media/avatar')])==0
        op.locator('#profile-images').get_by_role('button',name='Lưu thay đổi',exact=True).click()
        expect(op.locator('#profile-images').get_by_role('status')).to_contain_text('Đã cập nhật ảnh')
        stored=api(owner,'GET','/me/profile-settings').json()
        assert stored['avatarUrl']
        old=stored['avatarUrl']
        op.get_by_label('Ảnh đại diện',exact=True).set_input_files({'name':'unsafe.svg','mimeType':'image/svg+xml','buffer':b'<svg/>'})
        expect(op.locator('#profile-images').get_by_role('alert')).to_contain_text('Ảnh không hợp lệ')
        assert api(owner,'GET','/me/profile-settings').json()['avatarUrl']==old
    run_case('media preview validation and real upload',media)
    def featured():
        setting_section(op,'featured')
        op.locator('#profile-featured').get_by_role('button',name='Tìm game để trưng bày',exact=True).click()
        expect(op.locator('.profile-game-picker input')).to_have_count(7)
        checks=op.locator('.profile-game-picker input')
        for i in range(checks.count()):
            if not checks.nth(i).is_checked() and checks.nth(i).is_enabled():checks.nth(i).check()
        assert sum(checks.nth(i).is_checked() for i in range(checks.count()))==6
        assert sum(checks.nth(i).is_disabled() for i in range(checks.count()))==1
        op.locator('#profile-featured').get_by_role('button',name='Lưu thay đổi',exact=True).click()
        expect(op.locator('#profile-featured').get_by_role('status')).to_contain_text('Đã lưu')
        assert len(api(owner,'GET','/me/profile-settings').json()['featuredGameIds'])==6
    run_case('featured picker enforces six published games',featured)
    def friends():
        vp.goto(owner_url,wait_until='networkidle')
        vp.get_by_role('button',name='Theo dõi nhà phát triển',exact=True).click()
        expect(vp.get_by_role('button',name='Bỏ theo dõi',exact=True)).to_be_visible()
        vp.get_by_role('button',name='Kết bạn',exact=True).click()
        expect(vp.get_by_role('button',name='Hủy lời mời',exact=True)).to_be_visible()
        op.goto(BASE+'/vi/friends?tab=incoming',wait_until='networkidle')
        row=op.locator('.profile-list-row').filter(has_text='Bảo Trần')
        expect(row).to_be_visible()
        row.get_by_role('button',name='Chấp nhận',exact=True).click()
        expect(row).to_have_count(0)
        vp.reload(wait_until='networkidle')
        expect(vp.locator('.profile-chip').filter(has_text='Bạn bè')).to_be_visible()
        vp.locator('.profile-options summary').click()
        vp.get_by_role('button',name='Chặn người dùng',exact=True).click()
        expect(vp.get_by_role('dialog')).to_be_visible()
        vp.keyboard.press('Escape')
        expect(vp.get_by_role('dialog')).not_to_be_visible()
        vp.get_by_role('button',name='Chặn người dùng',exact=True).click()
        vp.get_by_role('dialog').get_by_role('button',name='Xác nhận',exact=True).click()
        expect(vp.get_by_role('button',name='Bỏ chặn',exact=True)).to_be_visible()
        vp.get_by_role('button',name='Bỏ chặn',exact=True).click()
        expect(vp.get_by_role('button',name='Kết bạn',exact=True)).to_be_visible()
        expect(vp.get_by_role('button',name='Theo dõi nhà phát triển',exact=True)).to_be_visible()
    run_case('friend request acceptance block and unblock',friends)
    def comments_and_notifications():
        vp.goto(owner_url+'?section=comments',wait_until='networkidle')
        vp.get_by_label('Viết bình luận',exact=True).fill('Bình luận gửi từ trình duyệt qua API thật.')
        vp.get_by_role('button',name='Đăng bình luận',exact=True).click()
        expect(vp.get_by_text('Bình luận gửi từ trình duyệt qua API thật.',exact=True)).to_be_visible()
        assert vp.locator('.profile-tabs button[aria-pressed=true]').inner_text().startswith('Bình luận')
        op.goto(BASE+'/vi/notifications',wait_until='networkidle')
        expect(op.locator('.profile-notifications')).to_contain_text('Bảo Trần')
        op.get_by_role('button',name='Đánh dấu đã đọc',exact=True).click()
        expect(op.locator('.profile-notifications .is-unread')).to_have_count(0)
        assert api(owner,'GET','/me/profile-notifications').json()['unreadCount']==0
        shot(op,'desktop-notifications')
    run_case('comments keep selected tab and notifications mark read',comments_and_notifications)
    def moderation():
        vp.goto(owner_url,wait_until='networkidle')
        vp.locator('.profile-options summary').click()
        vp.locator('.profile-options').get_by_role('button',name='Báo cáo',exact=True).click()
        vp.get_by_role('dialog').get_by_label('Lý do báo cáo',exact=True).fill('Kiểm thử hàng đợi profile độc lập')
        vp.get_by_role('button',name='Gửi báo cáo',exact=True).click()
        expect(vp.get_by_text('Đã gửi báo cáo để kiểm duyệt.',exact=True)).to_be_visible()
        mod.goto(BASE+'/vi/moderation',wait_until='networkidle')
        queue=mod.locator('section').filter(has=mod.get_by_role('heading',name='Báo cáo hồ sơ',exact=True)).last
        expect(queue).to_contain_text('Kiểm thử hàng đợi profile độc lập')
        queue.get_by_role('button',name='Ẩn nội dung',exact=True).click()
        mod.get_by_label('Lý do xử lý',exact=True).fill('Ẩn để kiểm thử quyền đọc')
        mod.get_by_role('dialog').get_by_role('button',name='Xác nhận',exact=True).click()
        gp.goto(owner_url,wait_until='networkidle')
        expect(gp.get_by_role('heading',name='Hồ sơ không khả dụng',exact=True)).to_be_visible()
        queue.get_by_role('button',name='Khôi phục hồ sơ',exact=True).click()
        mod.get_by_label('UUID hồ sơ',exact=True).fill(IDS['owner'])
        mod.get_by_label('Lý do',exact=True).fill('Kết thúc kiểm thử')
        mod.get_by_role('dialog').get_by_role('button',name='Khôi phục hồ sơ',exact=True).click()
        gp.reload(wait_until='networkidle')
        expect(gp.get_by_role('heading',name='Minh An',exact=True)).to_be_visible()
    run_case('reports moderation hiding and audited restoration',moderation)
    def mobile_views():
        mp.goto(owner_url,wait_until='networkidle')
        expect(mp.get_by_role('heading',name='Minh An',exact=True)).to_be_visible()
        mp.locator('.profile-tabs').evaluate('(el)=>el.scrollLeft=el.scrollWidth')
        assert mp.locator('.profile-tabs').evaluate('(el)=>el.scrollLeft')>0
        mp.locator('.profile-tabs button').filter(has_text='Bình luận').tap()
        expect(mp.get_by_label('Viết bình luận',exact=True)).to_be_visible()
        mp.evaluate('window.scrollTo(0,400)')
        assert mp.evaluate('scrollY')>0
        shot(mp,'mobile-profile-comments')
        mp.goto(BASE+'/vi/profile/settings',wait_until='networkidle')
        expect(mp.get_by_label('Tên hiển thị',exact=True)).to_have_value('Minh An')
        shot(mp,'mobile-profile-settings')
        mp.locator('.profile-settings-nav nav').evaluate('(el)=>el.scrollLeft=el.scrollWidth')
        assert mp.locator('.profile-settings-nav nav').evaluate('(el)=>el.scrollLeft')>0
        mp.locator('.profile-settings-nav nav a[href="#profile-privacy"]').tap()
        expect(mp.locator('#profile-privacy')).to_be_visible()
        expect(mp.locator('#profile-info')).not_to_be_visible()
        shot(mp,'mobile-profile-privacy')
        mp.goto(BASE+'/vi/friends?tab=incoming',wait_until='networkidle')
        shot(mp,'mobile-friend-requests')
        mp.goto(BASE+'/en/profiles/'+IDS['owner'],wait_until='networkidle')
        expect(mp.get_by_role('link',name='Edit profile',exact=True)).to_be_visible()
        shot(mp,'mobile-profile-en')
    run_case('mobile touch scroll responsive and English locale',mobile_views)
    def private_guest_routes():
        gp.goto(BASE+'/vi/profile/settings',wait_until='networkidle')
        expect(gp.get_by_role('link',name='Đăng nhập',exact=True).last).to_be_visible()
        assert gp.locator('#profile-info').count()==0
        gp.goto(BASE+'/vi/profiles/11111111-1111-1111-1111-111111111111',wait_until='networkidle')
        expect(gp.get_by_role('heading',name='Hồ sơ không khả dụng',exact=True)).to_be_visible()
    run_case('guest settings gate and unavailable profile',private_guest_routes)
    for context in [owner,guest,viewer,mobile,moderator]:context.close()
    browser.close()
report={'engine':'Direct Python Playwright / installed Chrome','backend':'Real Spring Boot + disposable PostgreSQL 18.6; real password/session/CSRF; test-only Turnstile replacement','evidence':evidence,'failures':failures,'pageErrors':errors,'mutations':mutations}
(OUT/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'cases':10,'passed':10-len(failures),'failures':failures,'pageErrors':errors,'screenshots':len(evidence)},ensure_ascii=False))
assert not failures and not errors,'Browser QA failed; see report.json'
