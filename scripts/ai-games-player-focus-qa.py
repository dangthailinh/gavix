"""Verify GAVIX focus/stop/retry/fullscreen in real Chrome without changing a game."""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect


def run(args):
    catalog=json.loads(args.catalog.read_text(encoding='utf-8'))
    game=next(g for g in catalog if g['title']=='Roadster Rush')
    args.output.mkdir(parents=True,exist_ok=True)
    results=[]
    with sync_playwright() as p:
        browser=p.chromium.launch(channel='chrome',headless=True)
        for mobile in (False,True):
            device='mobile' if mobile else 'desktop'
            context=browser.new_context(viewport={'width':390 if mobile else 1440,'height':844 if mobile else 900},
                is_mobile=mobile,has_touch=mobile,**({'user_agent':p.devices['Pixel 7']['user_agent']} if mobile else {}))
            page=context.new_page()
            page.goto(args.base+'/vi/ai-games/'+game['id'],wait_until='domcontentloaded',timeout=45000)
            expect(page.locator('.ai-player')).to_be_visible(timeout=30000)
            assert page.locator('.ai-player-stage iframe').count()==0
            external=page.locator('.ai-player-footer a')
            expect(external).to_have_attribute('href',game['play_url'])
            expect(external).to_have_attribute('target','_blank')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.get_by_role('button',name='Chơi game',exact=True).click()
            frame=page.locator('.ai-player-stage iframe')
            expect(frame).to_be_focused(timeout=45000)
            expect(frame).to_have_attribute('sandbox','allow-scripts allow-same-origin allow-pointer-lock')
            page.wait_for_timeout(15000)
            # Real top-level keyboard input; do not force-focus the child in this check.
            if not mobile:page.keyboard.press('Space')
            page.screenshot(path=str(args.output/(device+'-active.png')),full_page=True)
            page.keyboard.press('Escape')
            page.wait_for_timeout(500)
            page.get_by_role('button',name='Toàn màn hình',exact=True).click()
            page.wait_for_timeout(300)
            fullscreen=page.evaluate('!!document.fullscreenElement')
            if fullscreen:
                page.evaluate('document.exitFullscreen()')
                assert not page.evaluate('Boolean(document.fullscreenElement)')
            page.keyboard.press('Escape')
            page.get_by_role('button',name='Dừng game',exact=True).click()
            expect(frame).to_have_count(0,timeout=15000)
            expect(page.get_by_role('button',name='Chơi game',exact=True)).to_be_focused()
            page.get_by_role('button',name='Chơi game',exact=True).click()
            expect(frame).to_be_attached()
            page.get_by_role('button',name='Thử lại',exact=True).click()
            expect(frame).to_be_attached()
            page.get_by_role('button',name='Dừng game',exact=True).click()
            expect(frame).to_have_count(0)
            assert len(context.pages)==1
            page.screenshot(path=str(args.output/(device+'-stopped.png')),full_page=True)
            results.append({'device':device,'focus':True,'stop':True,'retry':True,'fullscreen':fullscreen,'originalWebsiteLink':True,'overflow':False})
            context.close()
        browser.close()
    (args.output/'report.json').write_text(json.dumps(results,indent=2),encoding='utf-8')
    print(json.dumps(results))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base',default='http://127.0.0.1:3106')
    parser.add_argument('--catalog',type=Path,required=True)
    parser.add_argument('--output',type=Path,required=True)
    run(parser.parse_args())
