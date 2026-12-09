import cv2, numpy as np, json, glob, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
T = json.load(open('track.json')); fs = sorted(T)
icons = [(130,440,278,566),(366,432,502,552),(586,424,714,544),(794,418,914,532)]
cref = np.array([((a+c)/2,(b+d)/2) for a,b,c,d in icons])
labels = np.array([(212,596),(442,583),(657,570),(858,560)],float)
names = ['엄마','아들','딸','아빠']
font = ImageFont.truetype('P600.ttf', 27)
os.makedirs('disp_out', exist_ok=True)
def fit(i):
    r = T[fs[i]]; P=[];Q=[]
    for k in range(4):
        if r[k]['score']>.9:
            b=r[k]['box']; P.append(cref[k]); Q.append(((b[0]+b[2])/2,(b[1]+b[3])/2))
    if len(P)<2: return None
    P=np.array(P);Q=np.array(Q)
    pm,qm=P.mean(0),Q.mean(0)
    s=np.sqrt(((Q-qm)**2).sum()/((P-pm)**2).sum())
    return s, qm - s*pm
fits={i:fit(i) for i in range(len(fs))}
good=[i for i in fits if fits[i]]
g0,g1=min(good),max(good)
print('good range',g0,g1,len(good))
for i in range(len(fs)):
    img=cv2.imread(fs[i])
    f=fits[i]
    if f is None and g0-3<=i<g0: f=fits[g0]; alpha=(i-(g0-4))/4
    elif f is None: cv2.imwrite('disp_out/%04d.png'%(i+1),img); continue
    else: alpha=1
    s,t=f
    L=labels*s+t
    # inpaint garbled text
    mask=np.zeros(img.shape[:2],np.uint8)
    for (x,y) in L:
        w,h=int(80*s),int(21*s)
        x0,y0,x1,y1=int(x-w),int(y-h),int(x+w),int(y+h)
        x0,y0=max(x0,0),max(y0,0)
        roi=img[y0:y1,x0:x1]
        if roi.size==0: continue
        gry=cv2.cvtColor(roi,cv2.COLOR_BGR2GRAY).astype(float)
        bg=np.percentile(gry,30)
        m=(gry>bg+28).astype(np.uint8)*255
        mask[y0:y1,x0:x1]=np.maximum(mask[y0:y1,x0:x1],m)
    mask=cv2.dilate(mask,np.ones((5,5),np.uint8),2)
    inp=cv2.inpaint(img,mask,5,cv2.INPAINT_TELEA)
    inp=(img*(1-alpha)+inp*alpha).astype(np.uint8)
    pil=Image.fromarray(cv2.cvtColor(inp,cv2.COLOR_BGR2RGB)).convert('RGBA')
    lay=Image.new('RGBA',pil.size,(0,0,0,0)); d=ImageDraw.Draw(lay)
    fnt=ImageFont.truetype('P600.ttf',max(10,int(27*s)))
    for (x,y),n in zip(L,names):
        d.text((x,y),n,font=fnt,fill=(255,255,255,int(245*alpha)),anchor='mm')
    glow=lay.filter(ImageFilter.GaussianBlur(float(4*s))); ga=np.array(glow); ga[...,3]=(ga[...,3]*.5).astype(np.uint8)
    pil=Image.alpha_composite(pil,Image.fromarray(ga)); pil=Image.alpha_composite(pil,lay)
    cv2.imwrite('disp_out/%04d.png'%(i+1),cv2.cvtColor(np.array(pil.convert('RGB')),cv2.COLOR_RGB2BGR))
