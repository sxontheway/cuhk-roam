import json, math, zlib,base64
import numpy as np
from shapely.geometry import Polygon
from pathlib import Path
def read(n):return json.load(open('research/'+n+'.json'))
T=np.fromfile('research/terrain.bin',dtype='<f4').reshape(758,619)
def elev(x,z):return T[min(757,max(0,round((-z+1836.77)/5))),min(618,max(0,round((x+1337.76)/5)))]
xx,zz=np.meshgrid(np.arange(619)*5-1337.76,1836.77-np.arange(758)*5)
def terrace(x,z,w,d,y,p=9):
 a=np.clip(1-np.maximum(abs(xx-x)-w/2,abs(zz-z)-d/2)/p,0,1)
 T[:]=T*(1-a)+y*a
for zone in [(-54,112,307,52,101.9,8),(160,-14,21,19,147,9),(-191,-12,22,23,143.4,10),(298,-119,27,19,141.1,7),(300,-134,54,8,131,8),(-396,275,54,45,99.7,15),(506,205,113,199,24.2,9),(5,503,68,41,29.8,12),(253,497,186,77,6.4,12),(313,574,36,120,6.4,11),(246,620,119,201,7.6,8),(168,574,37,68,7.6,8),(324,777,86,129,9.2,20),(333,704,30,88,9.2,18)]:terrace(*zone)
# Align the curved East Rail platform and its station forecourt to their retaining walls
co,si=np.cos(.214),np.sin(.214)
u=(xx-320)*co+(zz-784)*si
v=-(xx-320)*si+(zz-784)*co
mask=np.minimum(np.maximum(abs(u-v*v/880)-19,abs(v)-114),np.maximum(abs(u+30)-39,abs(v-6)-45))
a=np.clip(1-mask/14,0,1)
T[:]=T*(1-a)+9.24*a
# Continue the surveyed rail corridor north and south of the station throat.
links=[[(355.85,681.3),(370,650),(383,629),(398,607),(428,575),(476,531),(510,500),(548,458),(586,407)],[(310,892),(315,918),(327,950),(349,1007),(383,1087),(407,1147)]]
from shapely.geometry import LineString
from shapely import contains_xy
for l in links:
 path=LineString(l)
 for width,height in [(21,11.35),(16,9.66),(12,9.18)]:
  a=contains_xy(path.buffer(width),xx,zz)
  T[a]=np.minimum(T[a],height)
def convert(ps):return [[round(10*x),-round(10*y)] for x,y in ps]
def inside(x,z):return -1334<x<1570 and -1930<z<1830
blds=[]
for i,b in enumerate(read('buildings')['buildings']):
 poly=Polygon(b['outline']).simplify(.65)
 if poly.is_empty or poly.area<14:continue
 x,y=poly.centroid.coords[0];z=-y
 if not inside(x,z) or i in [1307,1262,989,1032,1112,1113,1345,1110,958] or (abs(x-326)<19 and 706<z<860) or (abs(x-302)<10 and abs(z+122)<10):continue
 p=convert(poly.exterior.coords[:-1]);base=b['base'];h=b['h']
 if i==1119:h=50
 if i==1319:p=[[3040,-690],[3380,-690],[3380,-1070],[3040,-1070]]
 if i==1258:h=27
 if i==1905:h=54
 if i in (1247,1249,1259,1315,1316,1911):base=101.9
 if i==1263:continue
 blds.append([i,round(base,1),round(h,1),p])
def conv(f,l,withwidth=False):return [[v.get('k','rail'),v.get('w',0),convert(v['pts'])] for v in read(f)[l]]
roads=conv('roads','roads')+conv('rail','lines')
areas=conv('areas','areas')
lakes=[[round(l['elev'],1),convert(l['pts'])] for l in read('water')['lakes'] if len(l['pts'])>12]
# Preserve the lake surface across neighbouring terraces. Pad by one grid
# diagonal so a sloping grid triangle cannot break through the water.
water=Polygon([(x/10,z/10) for x,z in next(p for h,p in lakes if p[0][0]==2047)])
mask=contains_xy(water.buffer(5.8),xx,zz)
T[mask]=np.minimum(6.34,T[mask])
# Near the south science facade, flatten the 5 m DTM only beneath the road
# and its retaining walls. A finer swept mesh carries the pavement and kerb.
shawRoad=[[103,70.06,236],[103,71.2,223],[103.14,72.5,211],[104,73.45,204],[106,74.06,199.64],[110.8,74.63,195.83],[117,75.22,194.13],[127,76.24,193.21],[143,77.85,192.4],[160,79.63,191.22],[174,80.91,188.46],[188,82.07,182.95],[198,83.12,175.22]]
rds=np.array(shawRoad)
rdD=np.full(T.shape,1.e4)
rdH=np.zeros(T.shape)
for (x,y,z),(u,v,w) in zip(rds,rds[1:]):
 q=np.clip(((xx-x)*(u-x)+(zz-z)*(w-z))/((u-x)**2+(w-z)**2),0,1)
 d=np.hypot(xx-x-q*(u-x),zz-z-q*(w-z))
 use=d<rdD
 rdH[use]=y+q[use]*(v-y)
 rdD[use]=d[use]
 b=np.clip((22-rdD)/9,0,1)
T[:]=T*(1-b)+np.minimum(T,rdH-.48)*b
arr=np.round(T*10).astype(np.int16)
def serialize(x):
 return base64.b64encode(zlib.compress(x,9)).decode()
data=dict(buildings=blds,roads=roads,areas=areas,lakes=lakes,links=links,shawRoad=shawRoad)
Path('src/dataset.js').write_text('const unpack=s=>fflate.unzlibSync(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));\nconst grid=new Int16Array(unpack("'+serialize(arr.tobytes())+'").buffer,0,469202),D=JSON.parse(fflate.strFromU8(unpack("'+serialize(json.dumps(data,separators=(',',':')).encode())+'")));\n')
print(arr.size,len(blds),len(lakes))
