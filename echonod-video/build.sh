#!/bin/sh
# src/ 조각을 합쳐 index.html 생성
cd "$(dirname "$0")" && python3 - <<'PY'
src=open('index_v4.html').read().split('\n')
helpers='\n'.join(src[18:239]).replace("const ctx = cv.getContext('2d');","const mainCtx = cv.getContext('2d');\nlet ctx = mainCtx;").replace("DUR = 30,","DUR = 40,").replace("S3 = 7 * BAR, S4 = 11 * BAR, S5 = 14 * BAR;","S3 = 12 * BAR, S4 = 16 * BAR, S5 = 19 * BAR;")
run=open('src/run.js').read().replace("for (const o of ELS) if (o.draw && o.grp.visible && o.dyn && o.dyn(t)) paint(o, t);",
 "for (const o of ELS) if (o.draw && o.grp.visible && o.dyn && (o.dyn(t) || o.pt === undefined || Math.abs(t - o.pt) > .8)) { paint(o, t); o.pt = t; }")
open('index.html','w').write(open('src/head.html').read()+helpers+'\n'+open('src/world.js').read()+open('src/story.js').read()+run)
PY
