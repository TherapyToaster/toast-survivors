#!/usr/bin/env python3
"""v3 weapons check (8 new weapons: cord, halo, alarm, skull, cannon, rctruck, sauce, jam).
  1. solo damage bench at tier I (0) and IV (3): every new weapon must deal damage (and the 8 originals are benched alongside with --ref for balance)
  2. FPS on HIGH and LOW quality with a crowd on screen
  3. gameplay screenshots of each weapon in action + shop cards -> outdir, plus a contact sheet
  4. all-new-weapons arsenal run, console errors everywhere (any console error / pageerror fails)
Usage: python3 tools/smoke_v3.py [url] [outdir] [--ref] [--shots]
Prints JSON; exit code 1 when a check fails."""
import sys,os,time,json
from playwright.sync_api import sync_playwright
args=[a for a in sys.argv[1:] if not a.startswith('--')]
FLAGS={a for a in sys.argv[1:] if a.startswith('--')}
url=args[0] if args else 'http://127.0.0.1:8765/index.html'
out=args[1] if len(args)>1 else '/workspace/toaster-brotato-shots/v3'
os.makedirs(out,exist_ok=True)
NEW=['cord','halo','alarm','skull','cannon','rctruck','sauce','jam']
OLD=['knife','fork','mitts','chomp','launcher','blaster','coil','lightbar']
errs=[];res={};fails=[]
def watch(page,label):
    page.on('console',lambda m: errs.append(f'[{label}] console.{m.type}: {m.text}') if m.type=='error' else None)
    page.on('pageerror',lambda e: errs.append(f'[{label}] pageerror: {e}'))
CROWD="for(let i=0;i<26;i++){const a=i/26*6.283,R=__ts.R;spawnEnemy(['punk','burnt','butter','bomber','antenna','rage'][i%6],clamp(R.p.x+Math.cos(a)*rr(120,300),40,WORLD_W-40),clamp(R.p.y+Math.sin(a)*rr(100,240),40,WORLD_H-40))}"
def setup(pg,wid,tier,speed=1,char='fatcoty',wave=8,t=25,auto=True):
    pg.evaluate(f"__ts.start('{char}',0,20);__ts.god(true);__ts.auto({'true' if auto else 'false'});__ts.R.wave={wave};__ts.R.t={t};__ts.arm([['{wid}',{tier}]]);__ts.speed({speed})")
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--autoplay-policy=no-user-gesture-required','--no-sandbox','--enable-gpu-rasterization','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':1280,'height':720});watch(pg,'desktop')
    pg.goto(url);pg.wait_for_function("window.__ts&&__ts.state()=='title'",timeout=15000);time.sleep(.4)
    # data sanity
    chk=pg.evaluate("""()=>{const bad=[];for(const id of %s){const d=WEAPONS[id];if(!d){bad.push(id+': missing');continue}
      for(const f of ['dmg','cd'])if(!d[f]||d[f].length!=4)bad.push(id+': '+f);for(const c of d.cls)if(!CLASSES[c])bad.push(id+': class '+c);
      if(!SPR.w[id])bad.push(id+': icon');if(!d.sfx||!d.name||!d.desc||!d.price)bad.push(id+': fields')}return bad}"""%json.dumps(NEW))
    res['data_problems']=chk
    if chk:fails.append('data')
    # 1. solo bench
    bench={};dmg={}
    ids=NEW+(OLD if '--ref' in FLAGS else [])
    SKIP='--shots' in FLAGS   # screenshots + shop only (quick visual pass)
    for wid in ([] if SKIP else ids):
        for tier in ([0,3]):
            setup(pg,wid,tier,speed=10)
            for _ in range(80):
                if pg.evaluate("__ts.state()")!='play':break
                time.sleep(.25)
            bench[f'{wid}:{tier}']=pg.evaluate("__ts.R.kills");dmg[f'{wid}:{tier}']=pg.evaluate("__ts.R.dmgDealt|0")
            if wid in NEW and dmg[f'{wid}:{tier}']<=0:fails.append(f'no damage {wid}:{tier}')
    res['solo_kills_wave8_25s']=bench;res['solo_damage_wave8_25s']=dmg
    # 2. fps high/low
    fps={}
    for wid in ([] if SKIP else NEW):
        for q in ('high','low'):
            pg.evaluate(f"__ts.setQ('{q}')");setup(pg,wid,3,speed=3)
            pg.evaluate(CROWD);time.sleep(2.5);pg.evaluate("__ts.speed(1);__ts.fpsReset()");time.sleep(3.5)
            f=pg.evaluate("__ts.fps()")
            if f['median']<55 or f['p5']<40:   # shared box: re-measure once before calling it a failure
                pg.evaluate("__ts.fpsReset()");time.sleep(3.5);f2=pg.evaluate("__ts.fps()");f2['retry']=True
                if f2['median']>=f['median']:f=f2
            fps[f'{wid}:{q}']=f
            if f['median']<55 or f['p5']<40:fails.append(f'fps {wid}:{q} {f}')
    res['fps']=fps;pg.evaluate("__ts.setQ('auto')")
    # 3. screenshots of each weapon in action (slow-mo, banner/transition hidden, cropped around the player at 2x)
    COND={'cord':"(__ts.R.weapons[0].tethers||[]).length>0",'halo':"true",'alarm':"__ts.R.weapons[0].atk&&__ts.R.weapons[0].atk.kind=='pulse'&&__ts.R.weapons[0].atk.t>.18",
          'skull':"(__ts.R.weapons[0].fam||[]).some(f=>f.st=='dash'&&f.dist>60)",'cannon':"R.pb.some(b=>b.k=='glitch'&&b.tr.length>2)",'rctruck':"R.pb.some(b=>b.k=='rc'&&b.hits.size>1)",
          'sauce':"R.zones.some(z=>z.k=='sauce'&&z.t>2.4)",'jam':"(__ts.R.weapons[0].mines||[]).length>=1"}
    ctx2=b.new_context(viewport={'width':1280,'height':720},device_scale_factor=2);sp=ctx2.new_page();watch(sp,'shots')
    sp.goto(url);sp.wait_for_function("window.__ts&&__ts.state()=='title'",timeout=15000)
    shots=[]
    def snap(pg2,path):
        px,py=pg2.evaluate("[__ts.R.p.x-camX,__ts.R.p.y-camY]");x=max(0,min(640,px-320));y=max(0,min(360,py-190))
        pg2.screenshot(path=path,clip={'x':x,'y':y,'width':640,'height':360})
    for wid in NEW:
        for tier in (1,3):
            sp.evaluate("__ts.setQ('high')");setup(sp,wid,tier,speed=1,auto=False)
            sp.evaluate("BAN.t=0;G.trans=0");sp.evaluate(CROWD);sp.evaluate("__ts.speed(.5)");got=False
            for _ in range(400):
                sp.evaluate("BAN.t=0;G.trans=0")
                if wid=='halo' and _>40:got=True;break
                if wid!='halo' and sp.evaluate(COND[wid]):got=True;break
                time.sleep(.05)
            if wid in('jam','sauce'):time.sleep(.6)
            path=f'{out}/{NEW.index(wid)+1:02d}-{wid}-t{tier+1}.png';snap(sp,path);shots.append(path)
            if not got:fails.append(f'never saw {wid} t{tier} effect')
            sp.evaluate("__ts.speed(1)")
    res['screenshots']=shots
    ctx2.close()   # its game loop would otherwise keep running and steal CPU from the fps checks below
    # shop cards for the new weapons
    pg.evaluate("__ts.start('fatcoty',0,20);__ts.god(true)");pg.evaluate("__ts.R.wave=5;__ts.R.crumbs=400;__ts.R.offers=[{w:true,id:'cord',tier:1},{w:true,id:'skull',tier:3},{w:true,id:'rctruck',tier:2},{w:true,id:'jam',tier:0}];__ts.UI.shop()");time.sleep(.7)
    pg.evaluate('BAN.t=0');pg.screenshot(path=f'{out}/09-shop-a.png')
    pg.evaluate("__ts.R.offers=[{w:true,id:'halo',tier:2},{w:true,id:'cannon',tier:1},{w:true,id:'alarm',tier:3},{w:true,id:'sauce',tier:0}];__ts.UI.shop()");time.sleep(.5)
    pg.screenshot(path=f'{out}/10-shop-b.png')
    pg.evaluate("__ts.R.offers.forEach((o,i)=>__ts.buy(i))");time.sleep(.3)
    res['shop_bought']=pg.evaluate("__ts.R.weapons.map(w=>w.id+':'+w.tier)")
    # 4. all new weapons together on a Burn 5 boss wave (both bosses), real-time, fps sampled while the fight runs
    for q in (() if SKIP else ('high','low')):
        pg.evaluate(f"__ts.setQ('{q}');__ts.start('acid',5,10);__ts.god(true);__ts.auto(true);__ts.speed(1)")
        pg.evaluate("__ts.R.wave=9;__ts.R.t=40;__ts.arm(%s)"%json.dumps([[w,2] for w in NEW[:6]]));time.sleep(4);pg.evaluate("startWave(10);__ts.arm(%s);__ts.fpsReset()"%json.dumps([[w,3] for w in NEW[2:]]))
        best=None
        for _ in range(40):
            time.sleep(1);st=pg.evaluate("__ts.state()");f=pg.evaluate("__ts.fps()")
            if f['n']>60:best=f
            if st!='play':break
            if _==5 and q=='high':pg.screenshot(path=f'{out}/12-arsenal-full-t4.png')
        res[f'arsenal_{q}']={'fps':best,'state':pg.evaluate("__ts.state()"),'kills':pg.evaluate("__ts.R.kills"),'dmg':pg.evaluate("__ts.R.dmgDealt|0")}
        if not best or best['median']<55:fails.append(f'arsenal fps {q} {best}')   # median frame rate; p5/ema dips on the shared box are reported, not failed
    pg.evaluate("__ts.setQ('auto')")
    # phone landscape touch with a new weapon (render path on a small DPR screen)
    ctx=b.new_context(viewport={'width':915,'height':412},is_mobile=True,has_touch=True,device_scale_factor=2)
    ph=ctx.new_page();watch(ph,'phone');ph.goto(url);ph.wait_for_function("window.__ts&&__ts.state()=='title'",timeout=15000)
    ph.evaluate("__ts.start('fatcoty',1,10);__ts.god(true);__ts.R.wave=4;__ts.arm([['halo',2],['skull',2],['sauce',1],['cord',2]]);__ts.auto(true);__ts.speed(3)");time.sleep(5);ph.evaluate("__ts.speed(1);__ts.fpsReset()");time.sleep(3)
    res['phone']=ph.evaluate("__ts.fps()");ph.screenshot(path=f'{out}/11-phone-landscape.png');ctx.close()
    b.close()
res['errors']=errs
if errs:fails.append('console errors')
res['fails']=fails;res['ok']=not fails
print(json.dumps(res,indent=1))
sys.exit(0 if not fails else 1)
