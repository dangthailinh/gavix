"""Read-only layout QA with synthetic API responses, no real login or backend mutations.
This is visual coverage only; use profile-ui-qa.py for real API integration coverage.
Requires existing Python Playwright and Chrome; run with the local frontend on port 3000.
"""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright, expect
out=Path(__file__).resolve().parents[1]/'.local/profile-layout-visual';out.mkdir(exist_ok=True)
id='11111111-1111-4111-8111-111111111111';dt='2026-11-01T12:00:00Z'
account={'id':id,'handle':'minh_an','displayName':'Minh An','bio':'Làm game nhỏ, kể những câu chuyện lớn. Yêu những thế giới có thể khám phá và những ý tưởng được chia sẻ.','locale':'vi','email':'minh_an@example.test','emailVerified':True,'roles':['USER'],'status':'ACTIVE','version':1,'createdAt':dt,'avatarUrl':None}
games=[{'id':str(i),'title':title,'platform':'WINDOWS','coverUrl':None,'publishedAt':dt} for i,title in enumerate(['Mê cung ánh sáng','Quỹ đạo','Khu vườn bình yên'])]
sections={s:{'visible':True,'count':4 if s=='activity' else 3} for s in ['games','library','reviews','activity','friends','followers','following','comments']}
profile={**{k:account[k] for k in ['id','handle','displayName','avatarUrl','bio','createdAt']},'bannerUrl':None,'featuredGames':games,'sections':sections,'capabilities':{'progression':False},'progression':None,'viewer':{'owner':True,'canEdit':True,'canInteract':True,'canComment':True,'canFollow':False,'following':False,'blockedByMe':False,'interactionBlocked':False,'relationship':'NONE','friendRequestId':None}}
settings={k:'PUBLIC' for k in ['profileVisibility','libraryVisibility','reviewsVisibility','friendsVisibility','followersVisibility','followingVisibility','activityVisibility','commentsVisibility']}
settings.update({'commentPermission':'VERIFIED_USERS','featuredGameIds':['0','1','2'],'avatarUrl':None,'bannerUrl':None,'moderated':False,'version':1})
friends=[{'user':{'id':'friend-'+str(i),'handle':handle,'displayName':name,'avatarUrl':None},'createdAt':dt} for i,(name,handle) in enumerate([('Lan Anh','lan_anh'),('Bảo Trần','bao_tran'),('Hải Minh','hai_minh')])]
comments=[{'id':str(i),'author':friends[i]['user'],'createdAt':dt,'body':'Thế giới nhỏ của bạn rất đáng khám phá. Cùng chia sẻ thêm những ý tưởng mới nhé!'} for i in range(3)]
activity=[{'id':str(i),'kind':kind,'gameId':str(i%3),'gameTitle':games[i%3]['title'],'createdAt':dt} for i,kind in enumerate(['PUBLISHED_GAME','SAVED_GAME','REVIEW','SAVED_GAME'])]
errors=[];evidence=[]
def route(r):
    from urllib.parse import urlsplit
    path=urlsplit(r.request.url).path.removeprefix('/api/v1')
    if r.request.method!='GET':raise AssertionError('Read-only visual fixture')
    data={'items':[],'nextCursor':None,'unreadCount':0}
    if path=='/auth/session':data={'authenticated':True,'user':account}
    elif path=='/me':data=account
    elif path=='/me/profile-settings':data=settings
    elif path=='/profiles/'+id:data=profile
    elif path.endswith('/friends'):data={'items':friends,'nextCursor':None}
    elif path.endswith('/activity'):data={'items':activity,'nextCursor':None}
    elif path.endswith('/comments'):data={'items':comments,'nextCursor':None}
    elif path.endswith('/library') or path.endswith('/games'):data={'items':games,'nextCursor':None}
    r.fulfill(status=200,content_type='application/json',body=json.dumps(data))
def shot(page,name):
    metric=page.evaluate('({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})')
    assert metric['width']==metric['scrollWidth'],(name,metric)
    file=out/(name+'.png');page.screenshot(path=str(file),full_page=True)
    evidence.append({'name':name,**metric,'screenshot':str(file.resolve())})
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True)
    for width in (1440,820,390):
        ctx=browser.new_context(viewport={'width':width,'height':1000 if width>700 else 844},is_mobile=width==390,has_touch=width==390)
        ctx.route('**/api/v1/**',route);page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto('http://127.0.0.1:3000/vi/profiles/'+id,wait_until='networkidle')
        expect(page.locator('.profile-hero h1')).to_have_text('Minh An')
        shot(page,str(width)+'-profile')
        if width>760:
            main=page.locator('.profile-main').bounding_box();side=page.locator('.profile-sidebar').bounding_box()
            assert main['x']+main['width']<=side['x']
        else:
            page.locator('.profile-tabs').evaluate('(el)=>el.scrollLeft=el.scrollWidth')
            assert page.locator('.profile-tabs').evaluate('(el)=>el.scrollLeft')>0
            page.locator('.profile-tabs button').filter(has_text='Bình luận').tap()
            expect(page.locator('.profile-main h2')).to_have_text('Bình luận')
            page.evaluate('scrollTo(0,500)');page.wait_for_timeout(350)
            assert page.evaluate('scrollY')>0
        game=page.locator('.profile-game').first
        if game.count():
            game.hover()
            page.wait_for_timeout(200)
            assert game.evaluate('(el)=>getComputedStyle(el).borderTopColor')!='rgba(255, 255, 255, 0.043)'

        page.goto('http://127.0.0.1:3000/vi/profile/settings',wait_until='networkidle')
        expect(page.get_by_label('Tên hiển thị',exact=True)).to_be_visible()
        shot(page,str(width)+'-settings')
        page.get_by_label('Tên hiển thị',exact=True).fill('Draft stays across sections')
        if width==390:
            nav=page.locator('.profile-settings-nav nav')
            nav.evaluate('(el)=>el.scrollLeft=el.scrollWidth')
            assert nav.evaluate('(el)=>el.scrollLeft')>0
            page.locator('a[href="#profile-images"]').tap()
        else:
            page.locator('a[href="#profile-images"]').focus()
            page.keyboard.press('Enter')
        expect(page.get_by_label('Tên hiển thị',exact=True)).not_to_be_visible()
        expect(page.locator('#profile-images')).to_be_visible()
        shot(page,str(width)+'-images')
        page.locator('a[href="#profile-info"]').click()
        expect(page.get_by_label('Tên hiển thị',exact=True)).to_have_value('Draft stays across sections')
        page.locator('a[href="#profile-privacy"]').click()
        expect(page.get_by_label('Danh sách bạn bè',exact=True)).to_be_visible()
        shot(page,str(width)+'-privacy')
        page.goto('http://127.0.0.1:3000/en/profile/settings#profile-images',wait_until='networkidle')
        expect(page.locator('#profile-images')).to_be_visible()
        expect(page.locator('#profile-info')).not_to_be_visible()
        expect(page.get_by_role('heading',name='Edit profile',exact=True)).to_be_visible()
        ctx.close()
    browser.close()
(out/'report.json').write_text(json.dumps({'mode':'Read-only browser with synthetic API fixtures (not integration)','evidence':evidence,'errors':errors},indent=2),encoding='utf-8')
assert not errors,errors
print(json.dumps({'screenshots':len(evidence),'errors':errors}))
