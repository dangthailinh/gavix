"""Read-only QA of the real local unified catalog; no login or database mutations."""
import json
from pathlib import Path
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect

BASE='http://127.0.0.1:3000'
OUT=Path('.local/ai-games-discovery-qa');OUT.mkdir(parents=True,exist_ok=True)
report={'checks':[],'pageErrors':[],'screenshots':[]}
def check(name,condition=True):
    assert condition,name
    report['checks'].append(name)
def screenshot(page,name):
    path=OUT/(name+'.png');page.screenshot(path=str(path),full_page=True)
    check(name+' no overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    check(name+' screenshot exists',path.exists());report['screenshots'].append(str(path))
with urlopen(BASE+'/api/v1/discovery/games?type=ai') as r: data=json.load(r)
check('real reviewed catalog contains games',len(data['items'])>0)
all_games=list(data['items']);next_page=1;more=data['hasMore']
while more:
    with urlopen(BASE+'/api/v1/discovery/games?type=ai&page='+str(next_page)) as r: batch=json.load(r)
    all_games+=batch['items'];more=batch['hasMore'];next_page+=1
check('all 136 imported games are public',len(all_games)==136)
game=next(g for g in all_games if g['kind']=='AI' and g['playInPage'])
source_only=next(g for g in all_games if g['kind']=='AI' and not g['playInPage'])
with urlopen(BASE+'/api/v1/ai-games/'+game['gameId']+'/embed-policy') as r: policy=json.load(r)
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome',headless=True)
    for mobile in (False,True):
        label='mobile' if mobile else 'desktop'
        context=browser.new_context(viewport={'width':390 if mobile else 1440,'height':844 if mobile else 900},is_mobile=mobile,has_touch=mobile)
        page=context.new_page();page.on('pageerror',lambda e:report['pageErrors'].append(str(e)))
        response=page.goto(BASE+'/vi',wait_until='networkidle')
        expect(page.locator('.discovery-game').first).to_be_visible()
        check(label+' home has published AI games',page.locator('.discovery-game a[href*="/ai-games/"]').count()>0)
        if data['hasMore']:
            first=page.locator('.discovery-game h2').all_text_contents()
            page.get_by_role('button',name='Trang sau',exact=True).click()
            expect(page.locator('.discovery-game').first).to_be_visible()
            check(label+' pagination has distinct games',not set(first).intersection(page.locator('.discovery-game h2').all_text_contents()))
            page.get_by_role('button',name='Trang trước',exact=True).click()
            expect(page.locator('.discovery-game').first).to_be_visible()
        check(label+' home CSP has no external game origin','frame-src *' not in response.headers['content-security-policy'] and all(origin not in response.headers['content-security-policy'] for origin in policy['origins']))
        check(label+' no admin navigation',page.locator('header a[href*="/admin"]').count()==0)
        screenshot(page,label+'-home')
        if mobile:page.get_by_role('button',name='Bộ lọc',exact=False).click()
        page.locator('#catalog-q').fill(game['title'])
        page.get_by_role('button',name='Áp dụng bộ lọc',exact=True).click()
        expect(page.locator('.discovery-game')).to_have_count(1)
        expect(page.locator('.discovery-game h2')).to_have_text(game['title'])
        screenshot(page,label+'-search')
        page.goto(BASE+'/vi?type=browser&view=grid#catalog');expect(page.locator('.discovery-game').first).to_be_visible()
        check(label+' browser filter finds imported games',page.locator('.discovery-game a[href*="/ai-games/"]').count()>0)
        screenshot(page,label+'-browser-grid')
        page.goto(BASE+'/vi?type=ai&sort=title#catalog');expect(page.locator('.discovery-game').first).to_be_visible()
        check(label+' AI filter populated',page.locator('.discovery-game').count()>0)
        page.goto(BASE+'/vi?genre=puzzle#catalog');expect(page.locator('.discovery-game').first).to_be_visible()
        check(label+' genre filter populated',page.locator('.discovery-game').count()>0)
        page.goto(BASE+'/vi?q=no-match-gavix-867452#catalog');expect(page.locator('.catalog-empty')).to_be_visible()
        check(label+' empty search',page.locator('.discovery-game').count()==0)
        for path in ['/vi/admin','/vi/admin/ai-games','/vi/admin/ai-games/'+game['gameId']+'/preview']:
            response=page.goto(BASE+path)
            check(label+' removed '+path,response.status==404)
        page.goto(BASE+'/en?type=ai#catalog');expect(page.locator('.discovery-game').first).to_be_visible()
        check(label+' English catalog',page.locator('.discovery-game').count()>0)
        response=page.goto(BASE+'/vi/ai-games/'+game['gameId']);expect(page.locator('.ai-player')).to_be_visible()
        check(label+' detail CSP allows only approved game origins',all(origin in response.headers['content-security-policy'] for origin in policy['origins']) and 'frame-src *' not in response.headers['content-security-policy'])
        check(label+' iframe only after action',page.locator('iframe').count()==0)
        page.get_by_role('button',name='Chơi game',exact=True).click();expect(page.locator('.ai-player iframe')).to_be_visible()
        check(label+' sandbox preserved',page.locator('iframe').get_attribute('sandbox')=='allow-scripts allow-same-origin allow-pointer-lock')
        page.get_by_role('button',name='Dừng game',exact=True).click();check(label+' stop removes iframe',page.locator('iframe').count()==0)
        response=page.goto(BASE+'/vi/ai-games/'+source_only['gameId']);expect(page.locator('.ai-player')).to_be_visible()
        expect(page.locator('.ai-player-footer a')).to_have_attribute('target','_blank')
        expect(page.locator('.ai-player-footer a')).to_have_text('Mở trang web')
        check(label+' source-only game has no iframe or play button',page.locator('iframe').count()==0 and page.get_by_role('button',name='Chơi game',exact=True).count()==0)
        with urlopen(BASE+'/api/v1/ai-games/'+source_only['gameId']) as r: external=json.load(r)
        check(label+' website link goes to original game',page.locator('.ai-player-footer a').get_attribute('href')==external['playUrl'])
        check(label+' no aggregator attribution',page.locator('.ai-page a[href*="ai8games.com"],.ai-page a[href*="tryaigame.com"]').count()==0)
        check(label+' source-only page CSP does not grant game origin',all(origin not in response.headers['content-security-policy'] for origin in external['embedOrigins']))
        screenshot(page,label+'-source-only')
        context.close()
    browser.close()
check('no page errors',not report['pageErrors'])
report['result']='PASS';(OUT/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'result':'PASS','checks':len(report['checks'])}))
