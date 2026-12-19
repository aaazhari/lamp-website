
import cv2,sys,numpy as np
for n in sys.argv[2:]:
    im=cv2.imread(f'/home/claude/r/{n}_{sys.argv[1]}.png').astype(np.float32)/255;h=im.shape[0];dull=n[:2]=='u_'
    if not dull:
        b=np.clip(im-.62,0,1);g=sum(cv2.GaussianBlur(b,(0,0),h*k)*w for k,w in((.006,.5),(.02,.45),(.06,.4)));im=1-(1-np.clip(im,0,1))*(1-np.clip(g,0,1))
        l=im@np.array([.11,.59,.30],np.float32);im=l[...,None]+(im-l[...,None])*(1.12 if n=='desk' else 1.38)
        im=np.clip(im,0,1);im=im+.10*(im*(1-im))*(2*im-1)*4
    else:
        l=im@np.array([.11,.59,.30],np.float32);im=l[...,None]+(im-l[...,None])*.5;im=im*1.12
    rng=np.random.default_rng(1);im+=rng.normal(0,.0025,im.shape[:2])[...,None];cv2.imwrite(f'/home/claude/r/{n}_p.png',(np.clip(im,0,1)*255).astype(np.uint8))
