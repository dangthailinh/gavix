"""Collect real sandboxed iframe evidence for local operator review; never publish.

Every game gets an isolated, signed-out Chrome context on desktop and mobile.
Screenshots/text/errors are evidence for a human/operator decision, not automatic approval.
"""
import argparse
import asyncio
import html
import json
import re
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from playwright.async_api import async_playwright


async def review(browser, game, mobile, output, base, actions):
    label = 'mobile' if mobile else 'desktop'
    result = {'id': game['id'], 'title': game['title'], 'play_url': game['play_url'],
              'version': game['version'], 'viewport': label, 'errors': [], 'console': [], 'actions': []}
    context = await browser.new_context(viewport={'width':390 if mobile else 1440,'height':844 if mobile else 900},
                                        is_mobile=mobile,has_touch=mobile,accept_downloads=False)
    page = await context.new_page()
    page.on('pageerror', lambda e: result['errors'].append(str(e)[:300]) if len(result['errors'])<15 else None)
    page.on('console', lambda m: result['console'].append(m.text[:300]) if m.type=='error' and len(result['console'])<15 else None)
    try:
        response=await page.goto(f'{base}/{game["id"]}',wait_until='domcontentloaded',timeout=15000)
        if response.status!=200 or response.headers.get('x-gavix-review-id')!=game['id']:
            raise RuntimeError('Local review host mismatch; this is not a game failure')
        await page.wait_for_timeout(12000)
        frames = [f for f in page.frames if f.parent_frame == page.main_frame and f.url.startswith('https://')]
        result['frame_urls'] = [f.url for f in frames]
        frame = frames[-1] if frames else None
        if frame:
            result['before_text'] = (await frame.locator('body').inner_text(timeout=5000))[:5000]
            buttons = frame.locator('button, [role=button], input[type=button], input[type=submit]')
            result['buttons'] = (await buttons.all_text_contents())[:40]
            # Only explicit game-start controls; never login, consent, purchases or account forms.
            visible = await buttons.evaluate_all('(nodes)=>nodes.map((n,i)=>({i,text:(n.innerText||n.value||"").trim(),visible:n.getBoundingClientRect().width>0&&n.getBoundingClientRect().height>0})).filter(n=>n.visible).slice(0,40)')
            for item in visible:
                button = buttons.nth(item['i'])
                text = re.sub(r'\s+',' ',item['text']).strip(' \n\t→↗')
                compact=re.sub(r'\s+','',text)
                if (re.fullmatch(r'(play( game| now)?|start( game| playing)?|begin( cultivating)?|new game)',text,re.I) or compact in ('开始','开始游戏','开始修行','开始新游戏','进入游戏','开始冒险','はじめる')) and await button.is_visible() and await button.is_enabled():
                    # Check the real hit target: hidden setup controls may be under a splash.
                    # Coordinate input also handles continuously animated start buttons.
                    hit=await button.evaluate('(n)=>{const r=n.getBoundingClientRect();const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e===n||n.contains(e)}')
                    if not hit:continue
                    box=await button.bounding_box()
                    if not box:continue
                    x,y=box['x']+box['width']/2,box['y']+box['height']/2
                    if mobile: await page.touchscreen.tap(x,y)
                    else: await page.mouse.click(x,y)
                    result['actions'].append(text)
                    await page.wait_for_timeout(5000)
                    break
            for step in actions.get(game['id'], []):
                # Operator-selected game controls only; this file is not an approval decision.
                if 'text' in step:
                    control = frame.get_by_text(step['text'], exact=True).filter(visible=True).first
                    if mobile: await control.tap(timeout=5000)
                    else: await control.click(timeout=5000)
                elif 'selector' in step:
                    control = frame.locator(step['selector']).first
                    if mobile: await control.tap(timeout=5000)
                    else: await control.click(timeout=5000)
                elif 'key' in step:
                    await frame.locator('body').press(step['key'], timeout=5000)
                else: raise ValueError('Unknown operator control')
                result['actions'].append(step)
                await page.wait_for_timeout(3000)
            result['text'] = (await frame.locator('body').inner_text(timeout=5000))[:7000]
            result['canvas_count'] = await frame.locator('canvas').count()
            result['visible_controls'] = await buttons.evaluate_all('(nodes)=>nodes.filter(n=>n.getBoundingClientRect().width>0&&n.getBoundingClientRect().height>0).map(n=>({text:(n.textContent||n.value||"").trim().slice(0,80),id:n.id})).slice(0,30)')
            result['observed'] = 'FRAME_RENDERED_REQUIRES_REVIEW'
        else:
            result['observed'] = 'FRAME_NOT_ACCESSIBLE'
        image = output / (game['id']+'-'+label+'.png')
        await page.screenshot(path=str(image),timeout=15000)
        result['screenshot'] = str(image)
    except Exception as e:
        result['observed'] = 'REVIEW_ERROR'
        result['error'] = str(e)[:600]
        try:
            image = output / (game['id']+'-'+label+'.png')
            await page.screenshot(path=str(image),timeout=5000)
            result['screenshot'] = str(image)
        except Exception: pass
    finally:
        await context.close()
    (output/(game['id']+'-'+label+'.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({'id':game['id'],'viewport':label,'observed':result['observed'],'actions':result['actions']},ensure_ascii=False),flush=True)


async def run(games, output, workers, base, actions):
    semaphore = asyncio.Semaphore(workers)
    async with async_playwright() as p:
        browser = await p.chromium.launch(channel='chrome',headless=True)
        async def one(game):
            async with semaphore:
                for mobile in (False,True):
                    path=output/(game['id']+('-mobile' if mobile else '-desktop')+'.json')
                    if path.exists():
                        old=json.loads(path.read_text(encoding='utf-8'))
                        if old.get('play_url')==game['play_url']:continue
                    await review(browser,game,mobile,output,base,actions)
        await asyncio.gather(*(one(game) for game in games.values()))
        await browser.close()


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--catalog',type=Path,required=True)
    parser.add_argument('--output',type=Path,default=Path('.local/ai-games-review/browser'))
    parser.add_argument('--workers',type=int,default=3)
    parser.add_argument('--actions',type=Path,help='Explicit operator-selected game controls, indexed by game ID')
    args=parser.parse_args()
    games={}
    for game in json.loads(args.catalog.read_text(encoding='utf-8')):
        if game['embed_status'] not in ('CANDIDATE','VERIFIED') or game['access_status'] in ('LOGIN','PAID'):continue
        origins=game['embed_origins']
        if not origins or any(urlsplit(o).scheme!='https' or urlsplit(o).path or urlsplit(o).netloc!=urlsplit(o).hostname for o in origins):continue
        games[game['id']]=game
    games=dict(sorted(games.items(),key=lambda item:not any(s['source']=='AI8GAMES' for s in item[1]['sources'])))
    args.output.mkdir(parents=True,exist_ok=True)
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):pass
        def do_GET(self):
            game=games.get(self.path[1:])
            if not game:self.send_error(404);return
            body=('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
                  '<style>body{margin:0;background:#111;color:#fff;font:14px sans-serif}header{height:32px;padding:4px 12px;box-sizing:border-box}iframe{display:block;width:100%;height:calc(100dvh - 32px);border:0}</style>'
                  '<header>'+html.escape(game['title'])+'</header><iframe title="Game review" sandbox="allow-scripts allow-same-origin allow-pointer-lock" '
                  'allow="camera \'none\'; microphone \'none\'; geolocation \'none\'; payment \'none\'; clipboard-read \'none\'; clipboard-write \'none\'" referrerpolicy="no-referrer" src="'+html.escape(game['play_url'],quote=True)+'"></iframe>').encode()
            self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.send_header('X-GAVIX-Review-Id',game['id'])
            self.send_header('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; frame-src "+' '.join(game['embed_origins'])+"; frame-ancestors 'none'; base-uri 'none'")
            self.end_headers();self.wfile.write(body)
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    actions=json.loads(args.actions.read_text(encoding='utf-8')) if args.actions else {}
    try:asyncio.run(run(games,args.output,max(1,min(args.workers,4)),f'http://127.0.0.1:{server.server_port}',actions))
    finally:server.shutdown();server.server_close()


if __name__=='__main__':main()
