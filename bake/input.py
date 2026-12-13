import os,json,zipfile
exec(open('src/pack.py').read().split('Path(\'src/dataset')[0])
for i,b,h,x,z,w,d in [(1262,102,18,-213,112,42,36),(989,30,13,2,503,38,20),(1112,9,9,330,780,23,90),(0,143,33,-190,-10,8,8),(0,147,36,160,-12,8,8)]:
 blds.append([i,b,h,[[10*x+s*5*w,10*z+t*5*d] for s,t in [(1,1),(1,-1),(-1,-1),(-1,1)]]])
np.save('bake/mesh.npy',T)
Path('bake/blocks.json').write_text(json.dumps(blds))
with zipfile.ZipFile('bake/cuhk-bake.zip','w',zipfile.ZIP_DEFLATED) as z:
 for n in ['bake.py','mesh.npy','blocks.json']:z.write('bake/'+n,n)
