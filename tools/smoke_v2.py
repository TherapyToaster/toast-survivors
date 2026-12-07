#!/usr/bin/env python3
"""v2 graphics/weapons check: arsenal gameplay shots, FPS sampling (high + low quality),
per-weapon solo kill bench, shop/level-up/boss shots, phone landscape. Prints JSON.
Usage: python3 tools/smoke_v2.py [url] [outdir]"""
import sys,os,time,json
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8765/index.html'
out=sys.argv[2] if len(sys.argv)>2 else '/workspace/toaster-brotato-shots/v2'
os.makedirs(out,exist_ok=True)
errs=[];res={}
def watch(page,label):
    page.on('console',lambda m: errs.append(f'[{label}] console.{m.type}: {m.text}') if m.type=='error' else None)
    page.on('pageerror',lambda e: errs.append(f'[{label}] pageerror: {e}'))
ARSENAL="[['knife',3],['fork',2],['mitts',1],['chomp',0],['launcher',2],['blaster',1]]"
ARSENAL2="[['coil',3],['lightbar',2],['knife',1],['blaster',3],['launcher',3],['mitts',3]]"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required','--no-sandbox','--enable-gpu-rasterization','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1280,'height':720});watch(pg,'desktop')
    pg.goto(url);pg.wait_for_function("window.__ts&&__ts.state()=='title'",timeout=15000);time.sleep(.5)
    pg.click('[data-act=select]');time.sleep(.5);pg.screenshot(path=f'{out}/01-select.png')
    # arsenal 1 (acid has 4 slots, but arm() ignores slots for testing)
    for name,ars,ch in [('02-gameplay-arsenal-a',ARSENAL,'chrome'),('03-gameplay-arsenal-b',ARSENAL2,'acid')]:
        pg.evaluate(f"__ts.setQ('high');__ts.start('{ch}',3,20);__ts.god(true);__ts.auto(true);__ts.speed(3)")
        pg.evaluate(f"__ts.R.wave=6;__ts.R.t=60;__ts.arm({ARSENAL if ch=='chrome' else ARSENAL2})")
        time.sleep(6);pg.evaluate("__ts.speed(1);__ts.fpsReset()");time.sleep(3)
        pg.evaluate("for(let i=0;i<22;i++){const a=i/22*6.283,R=__ts.R;spawnEnemy(['punk','burnt','butter','bomber','antenna'][i%5],clamp(R.p.x+Math.cos(a)*rr(150,260),40,WORLD_W-40),clamp(R.p.y+Math.sin(a)*rr(120,220),40,WORLD_H-40))}");time.sleep(2)
        res[name+'-fps-high']=pg.evaluate("__ts.fps()");
        pg.screenshot(path=f'{out}/{name}.png');time.sleep(.35);pg.screenshot(path=f'{out}/{name}-2.png')
        res[name+'-counts']=pg.evaluate("({enemies:__ts.R.enemies.length,fx:__ts.R.fx.length,pb:__ts.R.pb.length,zones:__ts.R.zones.length,kills:__ts.R.kills})")
    pg.evaluate("__ts.setQ('low');__ts.fpsReset()");time.sleep(5);res['arsenal-b-fps-low']=pg.evaluate("__ts.fps()")
    pg.screenshot(path=f'{out}/04-gameplay-low-quality.png');pg.evaluate("__ts.setQ('auto')")
    # wave transition glitch
    pg.evaluate("startWave(__ts.R.wave+1)");time.sleep(.12);pg.screenshot(path=f'{out}/05-wave-glitch.png')
    pg.evaluate("__ts.god(false)")
    # per-weapon solo bench: one wave-4 timer (25s sim) with only that weapon, tier I and IV
    bench={};dmg={}
    for wid in ['knife','fork','mitts','chomp','launcher','blaster','coil','lightbar']:
        for tier in [0,3]:
            pg.evaluate(f"__ts.start('fatcoty',0,20);__ts.god(true);__ts.auto(true);__ts.R.wave=8;__ts.R.t=25;__ts.arm([['{wid}',{tier}]]);__ts.speed(10)")
            for _ in range(60):
                if pg.evaluate("__ts.state()")!='play':break
                time.sleep(.25)
            bench[f'{wid}:{tier}']=pg.evaluate("__ts.R.kills");dmg[f'{wid}:{tier}']=pg.evaluate("__ts.R.dmgDealt|0")
    res['solo_kills_wave8_25s']=bench;res['solo_damage_wave8_25s']=dmg
    pg.evaluate("__ts.god(false);__ts.speed(1)")
    # normal play to the shop + level-up
    pg.evaluate("__ts.start('mrtoasty',0,10);__ts.auto(true);__ts.speed(6)")
    got_shop=got_lv=False
    for _ in range(200):
        st=pg.evaluate("__ts.state()")
        if st=='levelup':
            if not got_lv:time.sleep(.5);pg.screenshot(path=f'{out}/06-levelup.png');got_lv=True
            pg.click('[data-act=up]')
        elif st=='shop':
            w=pg.evaluate("__ts.R.wave")
            if w>=3:
                pg.evaluate("__ts.R.crumbs+=200;__ts.R.offers=[{w:true,id:'lightbar',tier:3},{w:true,id:'coil',tier:2},{w:true,id:'knife',tier:1},{w:false,id:'goldtoast'}];__ts.UI.shop()");time.sleep(.6)
                pg.screenshot(path=f'{out}/07-shop.png');got_shop=True;break
            pg.evaluate("[0,1,2,3].forEach(i=>__ts.buy(i))");pg.click('[data-act=next]')
        elif st=='over':break
        time.sleep(.3)
    res['shop_shot']=got_shop;res['levelup_shot']=got_lv
    # pause menu settings
    pg.click("[data-act=next]");time.sleep(1.5);pg.evaluate("__ts.UI.pause(true)");time.sleep(.3);pg.screenshot(path=f'{out}/08-pause-settings.png');pg.evaluate("__ts.UI.pause(false)")
    # boss
    pg.evaluate("__ts.bossTest('mrtoasty');__ts.god(true);__ts.auto(false);__ts.speed(1);__ts.arm([['launcher',3],['coil',2],['lightbar',3],['blaster',2],['knife',3],['mitts',2]])");time.sleep(2.2)
    pg.screenshot(path=f'{out}/09-boss.png');res['boss']=pg.evaluate("__ts.R.enemies.filter(e=>e.d.boss).map(e=>e.d.name+' '+Math.round(e.hp)+'/'+e.maxhp)")
    pg.evaluate("__ts.R.enemies.filter(e=>e.d.boss).forEach(e=>__ts.kill(e))");time.sleep(.5);pg.screenshot(path=f'{out}/10-boss-death.png')
    time.sleep(4);res['after_boss']=pg.evaluate("__ts.state()")
    # phone landscape + portrait with touch stick
    for (w,h,name) in [(915,412,'11-phone-landscape'),(412,915,'12-phone-portrait')]:
        ctx=b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2)
        ph=ctx.new_page();watch(ph,name);ph.goto(url);ph.wait_for_function("window.__ts&&__ts.state()=='title'",timeout=15000)
        ph.evaluate("__ts.start('fatcoty',1,10);__ts.god(true);__ts.R.wave=4;__ts.arm([['chomp',2],['knife',1],['blaster',1],['coil',3]]);__ts.auto(true);__ts.speed(3)");time.sleep(5);ph.evaluate("__ts.speed(1);__ts.auto(false);__ts.fpsReset()")
        box=ph.evaluate("(()=>{const r=document.getElementById('wrap').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
        x0,y0=box[0]+box[2]*.3,box[1]+box[3]*.6;before=ph.evaluate("[Math.round(__ts.R.p.x),Math.round(__ts.R.p.y)]")
        ph.dispatch_event('#wrap','pointerdown',{'pointerId':1,'clientX':x0,'clientY':y0,'pointerType':'touch','isPrimary':True,'bubbles':True})
        ph.dispatch_event('#wrap','pointermove',{'pointerId':1,'clientX':x0+40,'clientY':y0-20,'pointerType':'touch','isPrimary':True,'bubbles':True})
        time.sleep(2);ph.screenshot(path=f'{out}/{name}.png')
        res[name]={'moved':[before,ph.evaluate("[Math.round(__ts.R.p.x),Math.round(__ts.R.p.y)]")],'fps':ph.evaluate("__ts.fps()")}
        ph.dispatch_event('#wrap','pointerup',{'pointerId':1,'clientX':x0+40,'clientY':y0-20,'pointerType':'touch','bubbles':True})
        ctx.close()
    fp=b.new_page();watch(fp,'file');fp.goto('file://'+os.path.abspath(os.path.join(os.path.dirname(__file__),'..','index.html')));fp.wait_for_function("window.__ts&&__ts.state()=='title'",timeout=15000)
    fp.evaluate("__ts.start('acid',0,10);__ts.speed(3)");time.sleep(2);res['file_ok']=fp.evaluate("__ts.state()=='play'&&IMG.atlas.width>0")
    b.close()
print(json.dumps({'errors':errs,**res},indent=1))
