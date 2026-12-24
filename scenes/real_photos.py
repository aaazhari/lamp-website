import cv2,numpy as np
from PIL import Image,ImageFilter
O='/home/claude/lamp-website/public/site/home/'
def sv(im,n,q=82):im.convert('RGB').save(O+n+'.webp',quality=q,method=6)
def tiny(im,n):
    t=im.convert('RGB').resize((48,48)).filter(ImageFilter.GaussianBlur(7));t.save(O+n+'-b.webp',quality=70)
car=Image.open('/home/claude/car.png').convert('RGB');sv(car.resize((1900,1080),3),'r-car',78);p=car.crop((1480,0,3641,2161)).resize((1150,1150),3);sv(p,'r-car-p',78);tiny(p,'r-car')
b=Image.open('/tmp/old/f-built.webp').convert('RGB');sv(b,'r-built',78);p=b.crop((560,0,1608,1048));sv(p,'r-built-p',80);tiny(p,'r-built')
d=Image.open('/tmp/old/w-drawn.webp').convert('RGB');sv(d,'r-drawn',78);p=d.crop((260,0,1052,792));sv(p,'r-drawn-p',80);tiny(p,'r-drawn')
f=Image.open('/tmp/old/f-ferrari.webp').convert('RGB');sv(f,'r-night',80);p=f.crop((120,0,1312,1192));sv(p,'r-night-p',80);tiny(p,'r-night')
# gift cut-outs
g=cv2.imread('/home/claude/lp2/x') ;im=cv2.cvtColor(np.array(Image.open('/tmp/old/g-box.webp').convert('RGB')),cv2.COLOR_RGB2BGR)
m=np.full(im.shape[:2],cv2.GC_PR_BGD,np.uint8);hull=np.array([[140,405],[520,95],[775,320],[770,360],[480,750],[440,745],[150,425]]);cv2.fillConvexPoly(m,cv2.convexHull(hull),cv2.GC_PR_FGD);m[:60]=0;m[-40:]=0;m[:,:90]=0;m[:,-90:]=0
cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),8,cv2.GC_INIT_WITH_MASK);a=np.where((m==1)|(m==3),255,0).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(a);a=(l==1+np.argmax(s[1:,4])).astype(np.uint8)*255;a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((9,9)));a=cv2.erode(a,np.ones((3,3)));a=cv2.GaussianBlur(a,(0,0),1.1)
box=Image.fromarray(cv2.cvtColor(im,cv2.COLOR_BGR2RGB)).convert('RGBA');box.putalpha(Image.fromarray(a));box=box.crop(box.getbbox())
bk=Image.open('/home/claude/book.png').convert('RGBA');bk=bk.crop(bk.getbbox());tr=Image.open('/home/claude/troph.png').convert('RGBA');tr=tr.crop(tr.getbbox());ch=Image.open('/home/claude/cham.png').convert('RGBA')
def comp(W,H,items,gl):
    Y,X=np.mgrid[0:H,0:W].astype(np.float32);B=np.zeros((H,W,3),np.float32)+np.array([7,4,15])
    for cx,cy,r,c in gl:
        q=np.clip(1-np.hypot((X-cx*W)/(r*W),(Y-cy*H)/(r*W)),0,1)**2;B+=q[...,None]*np.array(c)
    fl=int(.8*H);k=np.ones((H,1,1),np.float32);k[fl:]=.35;B*=k;C=Image.fromarray(np.clip(B,0,255).astype(np.uint8)).convert('RGBA')
    for im,h,cx,base in items:
        w=int(im.width*h/im.height);i=im.resize((w,int(h)),3);x=int(cx*W-w/2);y=int(base*H-h)
        if im is not ch:
         rf=i.transpose(1);fa=np.array(rf);fa[...,3]=(fa[...,3]*np.clip(1-np.arange(fa.shape[0])/(.35*h),0,1)[:,None]*.28).astype(np.uint8);C.alpha_composite(Image.fromarray(fa).crop((0,0,w,max(1,min(int(h),H-int(base*H))))),(max(x,0),int(base*H)-2))
        sh=Image.new('RGBA',C.size);sh.paste((0,0,0,170),(x+6,y+14),i.split()[3]);C=Image.alpha_composite(C,sh.filter(ImageFilter.GaussianBlur(18)));C.alpha_composite(i,(x,y))
    return C
gl=[(.5,.45,.62,(120,30,170)),(.62,.35,.4,(150,50,60))]
L=comp(1900,1080,[(bk,560,.43,.86),(tr,600,.7,.86),(ch,360,.515,.485)],gl);sv(L,'r-gift',84)
P=comp(1150,1150,[(bk,540,.36,.82),(tr,560,.82,.82),(ch,350,.5,.46)],gl);sv(P,'r-gift-p',84);tiny(P,'r-gift')
L.convert('RGB').resize((1100,625)).save('/tmp/gL.jpg');P.convert('RGB').resize((625,625)).save('/tmp/gP.jpg')
