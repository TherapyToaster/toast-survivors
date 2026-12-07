#!/usr/bin/env python3
"""Contact sheet of the v3 weapon screenshots: one row per weapon (tier II + tier IV), labelled.
Usage: python3 tools/contact_sheet.py [shotsdir] [out.png]"""
import sys,glob,os
from PIL import Image,ImageDraw,ImageFont
d=sys.argv[1] if len(sys.argv)>1 else '/workspace/toaster-brotato-shots/v3'
out=sys.argv[2] if len(sys.argv)>2 else os.path.join(d,'v3-contact-sheet.png')
NAMES={'cord':'Extension Cord (tether)','halo':'Toast Halo (orbit)','alarm':'Smoke Alarm (pulse)','skull':'Skullz Familiar (summon)','cannon':'No-Signal Cannon (glitch hop)','rctruck':'RC Therapy Truck (charge)','sauce':'Hot Sauce Lobber (lob + puddle)','jam':'Jam Trap (mines)'}
order=list(NAMES)
W,H=560,315;L=26
try:font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',16)
except Exception:font=ImageFont.load_default()
sheet=Image.new('RGB',(W*4,(H+L)*4),'#05070d');dr=ImageDraw.Draw(sheet)
for i,w in enumerate(order):
    col=(i%2)*2;row=i//2
    for j,t in enumerate((2,4)):
        f=glob.glob(f'{d}/{i+1:02d}-{w}-t{t}.png')
        x=(col+j)*W;y=row*(H+L)
        dr.rectangle([x,y,x+W,y+L],fill='#FFD400');dr.text((x+8,y+4),f'{NAMES[w]} - tier {["I","II","III","IV"][t-1]}',fill='#05070d',font=font)
        if f:sheet.paste(Image.open(f[0]).convert('RGB').resize((W-4,H-4)),(x+2,y+L+2))
sheet.save(out);print(out,sheet.size)
