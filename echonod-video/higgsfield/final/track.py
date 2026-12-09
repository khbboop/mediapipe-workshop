import cv2, numpy as np, glob, json
fs = sorted(glob.glob('disp/*.png'))
ref_i = 24
ref = cv2.imread(fs[ref_i])
icons = [(130,440,278,566),(366,432,502,552),(586,424,714,544),(794,418,914,532)]
labels = [(212,596),(442,583),(657,570),(858,560)]
res = {}
def track(order):
    prev = [(x0,y0,x1,y1) for x0,y0,x1,y1 in icons]
    tpl = [cv2.cvtColor(ref[y0:y1,x0:x1],cv2.COLOR_BGR2GRAY) for x0,y0,x1,y1 in icons]
    for i in order:
        g = cv2.cvtColor(cv2.imread(fs[i]),cv2.COLOR_BGR2GRAY)
        out=[]
        for k,(x0,y0,x1,y1) in enumerate(prev):
            w0,h0 = icons[k][2]-icons[k][0], icons[k][3]-icons[k][1]
            cs = (x1-x0)/w0
            best=(-1,)
            for s in cs*np.linspace(.94,1.06,7):
                t = cv2.resize(tpl[k],None,fx=s,fy=s)
                th,tw = t.shape
                cx,cy=(x0+x1)/2,(y0+y1)/2
                sx0=int(max(0,cx-tw/2-60)); sy0=int(max(0,cy-th/2-60))
                sx1=int(min(g.shape[1],cx+tw/2+60)); sy1=int(min(g.shape[0],cy+th/2+60))
                win=g[sy0:sy1,sx0:sx1]
                if win.shape[0]<th or win.shape[1]<tw: continue
                r=cv2.matchTemplate(win,t,cv2.TM_CCOEFF_NORMED)
                _,mv,_,ml=cv2.minMaxLoc(r)
                if mv>best[0]: best=(mv,sx0+ml[0],sy0+ml[1],tw,th)
            mv,x,y,tw,th=best
            out.append((x,y,x+tw,y+th)); res.setdefault(i,[None]*4)[k]=dict(box=(x,y,x+tw,y+th),score=round(float(mv),3))
        prev=out
track(range(ref_i,len(fs)))
track(range(ref_i,-1,-1))
json.dump({fs[i]:res[i] for i in sorted(res)},open('track.json','w'))
for i in sorted(res)[::4]: print(i,[ (r['score'],r['box']) for r in res[i]])
