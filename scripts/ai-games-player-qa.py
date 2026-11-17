"""Read-only local Chrome checks for creator attribution and embedded players."""
import json
import re
from pathlib import Path
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect

BASE = 'http://127.0.0.1:3000'
OUT = Path('.local/ai-games-play-fix/player-qa')
OUT.mkdir(parents=True, exist_ok=True)
catalog = json.loads(Path('.local/ai-games-play-fix/catalog-final.json').read_text(encoding='utf-8'))
games = [g for g in catalog if g['title'] in ['Thoon Run', "Murim's Last Hope: David"]]
report = []
with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True)
    for game in games:
        for mobile in (False, True):
            label = 'mobile' if mobile else 'desktop'
            context = browser.new_context(viewport={'width':390 if mobile else 1440,'height':844 if mobile else 900}, is_mobile=mobile, has_touch=mobile, accept_downloads=False)
            page = context.new_page()
            result = {'title':game['title'],'viewport':label,'gameErrors':[]}
            page.on('pageerror', lambda e: result['gameErrors'].append(str(e)))
            url = BASE+'/vi/ai-games/'+game['id']
            response = page.goto(url, wait_until='networkidle')
            expect(page.locator('.ai-player')).to_be_visible()
            expect(page.locator('.ai-player-footer a')).to_have_text('Mở trang web')
            expect(page.locator('.ai-player-footer a')).to_have_attribute('href',game['play_url'])
            assert page.locator('.ai-page a[href*="ai8games.com"], .ai-page a[href*="tryaigame.com"]').count()==0
            assert page.locator('iframe').count()==0
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.screenshot(path=str(OUT/(game['id']+'-'+label+'-idle.png')),full_page=True)
            page.get_by_role('button', name='Chơi game', exact=True).click()
            expect(page.locator('.ai-player-stage > iframe')).to_have_attribute('src',game['embed_url'])
            assert page.url==url and len(context.pages)==1
            page.wait_for_timeout(18000)
            if mobile:
                page.set_viewport_size({'width':844,'height':390})
            frame = next((f for f in page.frames if 'html-classic.itch.zone/html/' in f.url),None) if '.itch.io/' in game['play_url'] else next((f for f in page.frames if f.url.startswith('https://idnn.tv/play/')),None)
            result['frames']=[f.url for f in page.frames]
            if frame:
                try:
                    control=frame.get_by_role('button',name=re.compile(r'^Start',re.I)).first
                    control.click(timeout=45000)
                    page.wait_for_timeout(5000)
                    result['startClicked']=True
                    result['afterText']=frame.locator('body').inner_text(timeout=5000)[:2500]
                    result['canvasCount']=frame.locator('canvas').count()
                except Exception as e:
                    result['startError']=str(e)[:600]
                    result['body']=frame.locator('body').inner_text(timeout=5000)[:2500]
            page.locator('.ai-player').screenshot(path=str(OUT/(game['id']+'-'+label+'-playing.png')))
            page.get_by_role('button',name='Toàn màn hình',exact=True).click()
            page.wait_for_timeout(300)
            result['fullscreen']=page.evaluate('!!document.fullscreenElement')
            page.evaluate('document.fullscreenElement && document.exitFullscreen()')
            page.get_by_role('button',name='Thử lại',exact=True).click()
            expect(page.locator('.ai-player-stage > iframe')).to_be_visible()
            page.get_by_role('button',name='Dừng game',exact=True).click()
            expect(page.locator('iframe')).to_have_count(0)
            result['uiChecks']='PASS'
            report.append(result)
            (OUT/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
            print(json.dumps({'title':game['title'],'viewport':label,'ui':'PASS','startClicked':result.get('startClicked',False)}),flush=True)
            context.close()
    browser.close()
