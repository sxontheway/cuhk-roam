# CUHK offline renderer: no network, private files or mounted drives.
# Run inside the unpacked cuhk-bake directory using Python with torch, Pillow and numpy.
import math, time, json, os, sys, zipfile
from pathlib import Path
import torch as t
import torch.nn.functional as F
import numpy as np
from PIL import Image, ImageDraw
t0=time.perf_counter()
dev='cuda' if t.cuda.is_available() else 'cpu'
gpu=t.cuda.get_device_name(0) if dev=='cuda' else 'CPU'
print('Rendering on', gpu, flush=True)
t.manual_seed(7218)
def noise(n):return t.rand(n,device=dev)
def normal(*shape):return t.randn(*shape,device=dev)
def unit(x):return x/(t.linalg.norm(x,dim=-1,keepdim=True)+.00001)
def leaf_pass():
    # Three nested 3D branch levels. Each leaf is a separate oriented elliptical splat.
    # Generate a 4x2 atlas of cutout branch, crown, and shrub clusters.
    W=512; S=W*3
    atlas=np.zeros((W*2,W*4,4),dtype=np.uint8)
    for tile in range(8):
        big=(tile<4)
        q=28 if big else 12
        a=normal(q,3)
        a=unit(a)*(.20+.54*noise((q,1)))
        a[:,1]*=.82
        if tile==5: a[:,1]*=.5
        if tile==6: a[:,0]*=.64
        b=a.repeat_interleave(13,dim=0)+normal(q*13,3)*.111
        branches=b.repeat_interleave(7,dim=0)+normal(q*91,3)*.061
        count=30 if big else 19
        pos=branches.repeat_interleave(count,dim=0)+normal(q*91*count,3)*.049
        pos=pos-pos.mean(dim=0)
        pos/=pos.abs().amax(dim=0)*1.07
        N=len(pos)
        norm=unit(pos+normal(N,3)*.68)
        # Rays from the leaves into sky sectors see the actual depth of other leaves.
        light=t.zeros(N,device=dev)
        for j in range(38):
            theta=j*2.4
            u=(j+.5)/38
            L=t.tensor([math.cos(theta)*math.sqrt(1-u*u),-u,math.sin(theta)*math.sqrt(1-u*u)],device=dev)
            X=unit(t.cross(L,t.tensor([0.,1.,0.],device=dev),dim=0))
            Y=t.cross(X,L,dim=0)
            x=((pos@X)*117+154).long().clamp(0,307)
            y=((pos@Y)*117+154).long().clamp(0,307)
            z=pos@L
            zz=t.full((308**2,),-2.,device=dev)
            zz.scatter_reduce_(0,y*308+x,z,'amax')
            depth=F.max_pool2d(zz.view(1,1,308,308),5,1,2).flatten()[y*308+x]
            v=t.exp(-((depth-z).relu()*(9 if big else 6)))
            light+=v*(.43+.57*(norm@L).relu())*max(.12,1.-L[0].item()*.69)
        intensity=(.135+light/38*1.7+(.48-pos[:,1])*.104)*(.52+noise(N)*.85)
        major=S*(.0042 if big else .0085)*(.56+noise(N)*.87)
        ang=noise(N)*6.283
        cos=t.cos(ang);sin=t.sin(ang)
        minor=major*(.24+.42*noise(N))
        depthbuf=t.zeros(S*S,dtype=t.int32,device=dev)
        for start in range(0,N,4096):
            k=slice(start,start+4096)
            h=13 if big else 21
            c=t.arange(-h,h+1,device=dev,dtype=t.float32)
            p,qx=t.meshgrid(c,c,indexing='ij')
            dx=qx.flatten()[None,:];dy=p.flatten()[None,:]
            x=(dx*cos[k,None]+dy*sin[k,None])/major[k,None]
            y=(dy*cos[k,None]-dx*sin[k,None])/minor[k,None]
            d=x*x+y*y
            xx=((pos[k,0:1]+1.)*.5*S+dx).long()
            yy=((pos[k,1:2]+1.)*.5*S+dy).long()
            value=((intensity[k,None]*(1.-y.abs()*.15))*255).clamp(10,255).int()
            key=((pos[k,2:3]+2.)*85000+dx*.6+dy).int()*256+value
            depthbuf.scatter_reduce_(0,(yy*S+xx).flatten(),t.where(d<1,key,0).flatten(),'amax')
        a=(depthbuf>0).float().view(1,1,S,S)
        v=F.avg_pool2d((depthbuf%256).float().view(1,1,S,S),3,3)
        a=F.avg_pool2d(a,3,3)
        out=t.stack([(v/(a+.0001)).clamp(0,255)]*3+[a*255],dim=-1)[0,0].byte().cpu().numpy()
        r,c=divmod(tile,4);atlas[r*W:r*W+W,c*W:c*W+W]=out
    Image.fromarray(atlas).save('grove.webp',quality=94,method=5)
    print('Foliage finished',round(time.perf_counter()-t0,1),'seconds',flush=True)
def ground_pass():
    # 3,072² pixels, 48 directions and 18 samples/ray. Obstruction by terrain and buildings.
    N=3072; stride=.6875; minx=-1024; minz=-888
    x=(t.arange(N,device=dev)*stride+minx+1337.76)/5
    z=(1836.77-t.arange(N,device=dev)*stride-minz)/5
    zz,xx=t.meshgrid(z,x,indexing='ij')
    raw=t.tensor(np.load('mesh.npy'),device=dev,dtype=t.float32)
    xy=t.stack([xx/309.-1.,zz/378.5-1.],dim=-1)
    floor=F.grid_sample(raw.view(1,1,758,619),xy[None],align_corners=True,mode='bilinear')[0,0]
    img=Image.new('F',(N,N))
    dr=ImageDraw.Draw(img)
    for i,b,h,ps in json.load(open('blocks.json')):
        dr.polygon([((u*.1-minx)/stride,(v*.1-minz)/stride) for u,v in ps],fill=float(b+h))
    roofs=t.tensor(np.asarray(img),device=dev)
    top=t.maximum(floor,roofs)
    ao=t.zeros_like(top)
    for k in range(48):
        a=k*math.pi/24;dx=math.cos(a);dz=math.sin(a)
        h=t.zeros_like(ao)
        for r in [1,2,3,4,5,7,9,12,16,21,27,35,46,59,75,95,123,155]:
            p=t.roll(top,(round(dz*r),round(dx*r)),(0,1))
            h=t.maximum(h,(p-floor-.29)/(stride*r)*max(.1,1.-r*.0047))
        ao+=h*h/(1.+h*h)
    visibility=(1.-ao/48).clamp(.12,1.)
    visibility=F.avg_pool2d(visibility[None,None],3,1,1)[0,0]
    Image.fromarray((visibility*255).byte().cpu().numpy()).save('horizon.png',compress_level=6)
    print('Horizon finished', round(time.perf_counter()-t0,1), 'seconds',flush=True)
with t.inference_mode():
    leaf_pass()
    ground_pass()
meta={'device':gpu,'torch':str(t.__version__),'render_seconds':round(time.perf_counter()-t0,2),'ambient_samples':3072*3072*48*18,'atlas_resolution':[2048,1024]}
print(meta,flush=True)
with zipfile.ZipFile('cuhk-light-v2.zip','w') as z:
    for f in ['grove.webp','horizon.png']:z.write(f)
    z.writestr('render.json',json.dumps(meta,indent=2))
