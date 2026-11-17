"""Collect interaction evidence from the real GAVIX player; never auto-approve games."""
import argparse
import asyncio
import json
import re
from datetime import datetime, timezone
from pathlib import Path
from playwright.async_api import async_playwright

START = re.compile(r'^(play( now| game)?|start( game| playing| adventure)?|new game|single player|begin( journey| adventure)?|开始游戏|开始|进入游戏|はじめる)$', re.I)


async def snapshot(frame):
    return {
        'url': frame.url,
        'text': (await frame.locator('body').inner_text(timeout=10000))[:16000],
        'canvases': await frame.locator('canvas').count(),
        'controls': await frame.locator('button,[role=button],a,input[type=button]').evaluate_all("""nodes=>nodes.filter(n=>{
          const r=n.getBoundingClientRect();return r.width>0&&r.height>0
        }).slice(0,65).map(n=>({tag:n.tagName,text:(n.innerText||n.value||'').trim().slice(0,150),
          id:n.id,href:n.tagName==='A'?n.href:null,disabled:!!n.disabled}))""")
    }


async def game_frames(page):
    result = []
    for frame in page.frames:
        if frame == page.main_frame or not frame.url.startswith('https://'):
            continue
        if re.search(r'googleads|doubleclick|recaptcha|challenges.cloudflare|cookie-preferences|analytics', frame.url):
            continue
        try:
            result.append((frame, await snapshot(frame)))
        except Exception as error:
            result.append((frame,{'url':frame.url,'text':'','canvases':0,'controls':[],
                                 'inspectionError':str(error)[:300]}))
    return result


async def run_game(browser, game, device, args, actions):
    output = args.output / device
    output.mkdir(parents=True, exist_ok=True)
    file = output / (game['id'] + '.json')
    if file.exists() and not args.force:
        return
    mobile = device == 'mobile'
    context = await browser.new_context(viewport={'width':390 if mobile else 1440,'height':844 if mobile else 900},
                                       is_mobile=mobile, has_touch=mobile, accept_downloads=False,
                                       **({'user_agent':args.mobile_ua} if mobile else {}))
    page = await context.new_page()
    result = {'id':game['id'],'title':game['title'],'url':game.get('embed_url') or game['play_url'],
              'device':device,'checkedAt':datetime.now(timezone.utc).isoformat(),
              'browser':browser.version,'channel':args.channel,'actions':[],'errors':[],'console':[],'failedRequests':[]}
    page.on('pageerror', lambda error: result['errors'].append((error.stack or str(error))[:1200]) if len(result['errors'])<15 else None)
    page.on('console', lambda msg: result['console'].append(msg.text[:800]) if msg.type=='error' and len(result['console'])<20 else None)
    page.on('requestfailed', lambda req: result['failedRequests'].append({'url':req.url[:300],'error':req.failure}) if len(result['failedRequests'])<20 else None)
    try:
        response = await page.goto(args.base+'/vi/ai-games/'+game['id'],wait_until='domcontentloaded',timeout=30000)
        result['pageStatus'] = response.status
        await page.locator('.ai-player').wait_for(timeout=15000)
        result['layoutOverflow'] = await page.evaluate('document.documentElement.scrollWidth>innerWidth')
        await page.get_by_role('button',name='Chơi game',exact=True).click(timeout=10000)
        await page.locator('.ai-player-stage > iframe').wait_for(timeout=10000)
        if args.fullscreen:
            await page.get_by_role('button',name='Toàn màn hình',exact=True).click(timeout=10000)
        result['sandbox'] = await page.locator('.ai-player-stage > iframe').get_attribute('sandbox')
        if mobile:
            await page.set_viewport_size({'width':844,'height':390})
        await page.wait_for_timeout(args.settle * 1000)
        frames = await game_frames(page)
        result['before'] = [data for _,data in frames]
        # Prefer the nested game over an embedding wrapper/landing page.
        chosen = max(frames,key=lambda item:(item[1]['canvases']>0,len(item[1]['controls'])),default=None)
        if chosen:
            frame, before = chosen
            steps = actions.get(game['id'], {}).get(device, actions.get(game['id'], {}).get('both', []))
            if not steps:
                control = next((c for c in before['controls'] if c['tag']!='A' and not c['disabled'] and START.fullmatch(c['text'])),None)
                if control:
                    steps = [{'text':control['text']}]
            for step in steps:
                if 'frame' in step:
                    frame = next(f for f in page.frames if step['frame'] in f.url)
                    continue
                if 'wait' in step:
                    await page.wait_for_timeout(min(step['wait'],45)*1000)
                elif 'fill' in step:
                    await frame.locator(step['selector']).fill(step['fill'])
                elif 'key' in step:
                    await (await frame.frame_element()).focus()
                    await page.keyboard.press(step['key'])
                elif 'hold' in step:
                    await (await frame.frame_element()).focus()
                    await page.keyboard.down(step['hold'])
                    await page.wait_for_timeout(min(step.get('ms',1200),4000))
                    await page.keyboard.up(step['hold'])
                elif 'point' in step:
                    bounds = await frame.frame_element()
                    await bounds.scroll_into_view_if_needed()
                    box = await bounds.bounding_box()
                    x,y = box['x']+box['width']*step['point'][0],box['y']+box['height']*step['point'][1]
                    if mobile: await page.touchscreen.tap(x,y)
                    else: await page.mouse.click(x,y)
                elif 'drag' in step:
                    bounds = await frame.frame_element()
                    await bounds.scroll_into_view_if_needed()
                    box = await bounds.bounding_box()
                    start,end=step['drag']
                    await page.mouse.move(box['x']+box['width']*start[0],box['y']+box['height']*start[1])
                    await page.mouse.down()
                    await page.mouse.move(box['x']+box['width']*end[0],box['y']+box['height']*end[1],steps=15)
                    await page.mouse.up()
                else:
                    # innerText includes CSS text-transform; accessible text may not.
                    locator = frame.locator(step['selector']) if 'selector' in step else frame.get_by_text(re.compile(r'^\s*'+re.escape(step['text'])+r'\s*$',re.I))
                    control = locator.filter(visible=True).first
                    if mobile: await control.tap(timeout=10000,force=step.get('force',False))
                    else: await control.click(timeout=10000,force=step.get('force',False))
                result['actions'].append(step)
                await page.wait_for_timeout(1500)
                if args.actions:
                    result.setdefault('steps',[]).append(await snapshot(frame))
            await page.wait_for_timeout(4000)
            result['after'] = [data for _,data in await game_frames(page)]
            # Before/after DOM and the final screenshot are reviewed by the operator.
            result['observed'] = 'INTERACTED_REQUIRES_REVIEW' if result['actions'] else 'LOADED_REQUIRES_ACTION'
        else:
            result['observed'] = 'NO_ACCESSIBLE_GAME_FRAME'
        await page.locator('.ai-player').screenshot(path=str(output/(game['id']+'.png')),timeout=30000)
        await page.evaluate("document.exitPointerLock?.(); document.fullscreenElement && document.exitFullscreen()")
        await page.keyboard.press('Escape')
        await page.wait_for_timeout(500)
        await page.get_by_role('button',name='Dừng game',exact=True).click(timeout=8000)
        await page.locator('.ai-player-stage > iframe').wait_for(state='detached',timeout=15000)
        result['stopRemovedFrame'] = await page.locator('.ai-player-stage > iframe').count()==0
        result['stayedInGavix'] = page.url.startswith(args.base+'/vi/ai-games/') and len(context.pages)==1
    except Exception as error:
        result['observed'] = 'CHECK_ERROR'
        result['error'] = str(error)[:900]
        try:
            result['after'] = [data for _,data in await game_frames(page)]
            await page.screenshot(path=str(output/(game['id']+'.png')),timeout=10000)
        except Exception:
            pass
    finally:
        await context.close()
    file.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({k:result.get(k) for k in ['title','device','observed','actions','error']},ensure_ascii=True),flush=True)


async def run(args):
    games = json.loads(args.catalog.read_text(encoding='utf-8'))
    actions = json.loads(args.actions.read_text(encoding='utf-8')) if args.actions else {}
    limit = asyncio.Semaphore(args.workers)
    async with async_playwright() as p:
        args.mobile_ua = p.devices['Pixel 7']['user_agent']
        browser = await p.chromium.launch(channel=args.channel,headless=True)
        async def one(game):
            async with limit:
                for device in (['desktop','mobile'] if args.device=='both' else [args.device]):
                    await run_game(browser,game,device,args,actions)
        await asyncio.gather(*(one(game) for game in games))
        await browser.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--base',default='http://127.0.0.1:3000')
    parser.add_argument('--catalog',type=Path,required=True)
    parser.add_argument('--output',type=Path,required=True)
    parser.add_argument('--actions',type=Path)
    parser.add_argument('--workers',type=int,choices=range(1,5),default=3)
    parser.add_argument('--settle',type=int,default=22)
    parser.add_argument('--device',choices=['desktop','mobile','both'],default='both')
    parser.add_argument('--force',action='store_true')
    parser.add_argument('--fullscreen',action='store_true')
    parser.add_argument('--channel',choices=['chrome','msedge'],default='chrome')
    asyncio.run(run(parser.parse_args()))
