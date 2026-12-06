#!/usr/bin/env python3
"""Headless smoke test: load, check console errors, play a few waves on autopilot, screenshot.
Usage: python3 tools/smoke_test.py [url] [outdir]"""
import sys,os,time,json
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8765/index.html'
out=sys.argv[2] if len(sys.argv)>2 else '/workspace/toaster-brotato-shots'
os.makedirs(out,exist_ok=True)
errs=[]
def run(page,label):
    page.on('console',lambda m: errs.append(f'[{label}] console.{m.type}: {m.text}') if m.type in('error',) else None)
    page.on('pageerror',lambda e: errs.append(f'[{label}] pageerror: {e}'))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required','--no-sandbox'])
    pg=b.new_page(viewport={'width':1280,'height':720});run(pg,'desktop')
    pg.goto(url);pg.wait_for_function("window.__ts&&__ts.state()=='title'",timeout=15000);time.sleep(.6)
    pg.screenshot(path=f'{out}/01-title.png')
    pg.click('[data-act=select]');time.sleep(.3);pg.click('[data-act=char][data-id=mrtoasty]');time.sleep(.2)
    pg.screenshot(path=f'{out}/02-character-select.png')
    pg.click('[data-act=go]');pg.evaluate("__ts.auto(true);__ts.speed(6)")
    shots=0;log=[]
    for step in range(400):
        st=pg.evaluate("__ts.state()")
        if st=='play':
            w=pg.evaluate("__ts.R.wave")
            if w==3 and shots==0:
                pg.evaluate("__ts.speed(1)");time.sleep(2.5);pg.screenshot(path=f'{out}/03-gameplay.png');shots=1;pg.evaluate("__ts.speed(6)")
        elif st=='levelup':
            pg.click('[data-act=up]')
        elif st=='shop':
            w=pg.evaluate("__ts.R.wave")
            if w==2:pg.screenshot(path=f'{out}/04-shop.png')
            # buy whatever is affordable (left to right)
            # weapons first, then items
            pg.evaluate("[0,1,2,3].filter(i=>__ts.R.offers[i].w).forEach(i=>__ts.buy(i));[0,1,2,3].forEach(i=>__ts.buy(i))")
            log.append(pg.evaluate("({wave:__ts.R.wave,crumbs:__ts.R.crumbs,lvl:__ts.R.level,hp:__ts.R.p.hp,weapons:__ts.R.weapons.map(w=>w.id+':'+w.tier),items:Object.keys(__ts.R.items),kills:__ts.R.kills})"))
            if w>=5:break
            pg.click('[data-act=next]')
        elif st=='over':
            log.append({'over':True,'wave':pg.evaluate("__ts.R.wave")});pg.screenshot(path=f'{out}/05-over.png');break
        time.sleep(.5)
    # boss check: fresh run straight to the wave-10 boss
    pg.evaluate("__ts.bossTest('fatcoty');__ts.god(true);__ts.auto(false);__ts.speed(1)");time.sleep(2.5)
    pg.screenshot(path=f'{out}/06-boss.png')
    boss=pg.evaluate("__ts.R.enemies.filter(e=>e.d.boss).map(e=>e.d.name+' '+Math.round(e.hp))")
    pg.evaluate("__ts.R.enemies.filter(e=>e.d.boss).forEach(e=>__ts.kill(e))");time.sleep(1)
    end=pg.evaluate("__ts.state()");pg.screenshot(path=f'{out}/07-feast.png');time.sleep(3.5);end2=pg.evaluate("__ts.state()")
    if end2=='over':pg.screenshot(path=f'{out}/07b-win.png')
    pg.evaluate("__ts.god(false)")
    # every character: one wave at high speed, no errors
    chars={}
    for c in ['fatcoty','mrtoasty','chrome','acid','truck']:
        pg.evaluate(f"__ts.start('{c}',2,20);__ts.auto(true);__ts.speed(8)")
        for _ in range(30):
            if pg.evaluate("__ts.state()")!='play':break
            time.sleep(.4)
        chars[c]=pg.evaluate("({state:__ts.state(),kills:__ts.R.kills,lvl:__ts.R.level,crumbs:__ts.R.crumbs})")
    log.append({'chars':chars})
    pg.evaluate("__ts.speed(1)")
    # phone viewports (touch)
    for (w,h,name) in [(915,412,'08-phone-landscape'),(412,915,'09-phone-portrait')]:
        ctx=b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2)
        ph=ctx.new_page();run(ph,name);ph.goto(url);ph.wait_for_function("window.__ts&&__ts.state()=='title'",timeout=15000)
        ph.evaluate("__ts.start('fatcoty',0,10);__ts.speed(4)");time.sleep(3);ph.evaluate("__ts.speed(1)")
        # simulate a virtual-stick drag
        box=ph.evaluate("(()=>{const r=document.getElementById('wrap').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
        x0,y0=box[0]+box[2]*.3,box[1]+box[3]*.6
        ph.dispatch_event('#wrap','pointerdown',{'pointerId':1,'clientX':x0,'clientY':y0,'pointerType':'touch','isPrimary':True,'bubbles':True})
        ph.dispatch_event('#wrap','pointermove',{'pointerId':1,'clientX':x0+40,'clientY':y0-20,'pointerType':'touch','isPrimary':True,'bubbles':True})
        time.sleep(.8);moved=ph.evaluate("[Math.round(__ts.R.p.x),Math.round(__ts.R.p.y)]")
        ph.screenshot(path=f'{out}/{name}.png')
        ph.dispatch_event('#wrap','pointerup',{'pointerId':1,'clientX':x0+40,'clientY':y0-20,'pointerType':'touch','bubbles':True})
        log.append({name:{'player_after_stick':moved}})
        ctx.close()
    # file:// load check
    fp=b.new_page();run(fp,'file');fp.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','index.html')));fp.wait_for_function("window.__ts&&__ts.state()=='title'",timeout=15000)
    fileok=fp.evaluate("IMG.atlas.width>0&&IMG.truck.width>0")
    b.close()
print(json.dumps({'errors':errs,'log':log,'boss':boss,'after_boss_kill':[end,end2],'file_ok':fileok},indent=1))
