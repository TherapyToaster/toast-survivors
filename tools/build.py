#!/usr/bin/env python3
"""Inline src/*.js into index.html (single page that runs from file:// or any static server)."""
import glob,os
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
js='\n'.join(open(f,encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(root,'src','*.js'))))
tpl=open(os.path.join(root,'src','index.template.html'),encoding='utf-8').read()
out=tpl.replace('/*__GAME_JS__*/',js)
open(os.path.join(root,'index.html'),'w',encoding='utf-8').write(out)
print('index.html',len(out),'bytes')
