import bpy,bmesh,math,random,json,zlib,os,time
from math import sin,cos,pi,sqrt
from mathutils import Vector,Matrix,Euler
os.chdir(os.path.dirname(os.path.realpath(__file__)))
random.seed(389)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.device='GPU'
prefs=bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type='CUDA'
prefs.refresh_devices()
for d in prefs.devices: d.use=d.type=='CUDA'
print('CUDA bake devices:', [(d.name,d.use) for d in prefs.devices],flush=True)
assert any(d.use for d in prefs.devices)
sc.cycles.samples=36
sc.world=bpy.data.worlds.new('Diffuse sky')
sc.world.color=(.6,.65,.7)
sc.world.light_settings.distance=2.8
verts=[];faces=[];colors=[];objs=[];mats={}
def vec(p):return (p[0],-p[2],p[1])
def poly(V,F,c):
    start=len(verts);verts.extend(vec(p) for p in V);faces.extend(tuple(start+i for i in f) for f in F);colors.extend([c]*len(F))
def loft(rows,c,cap=True):
    n=len(rows[0]);m=len(rows);fs=[]
    for j in range(m-1):
        for i in range(n):
            a=j*n+i;b=j*n+(i+1)%n
            fs.append((a,b,b+n,a+n))
    if cap:fs.extend([tuple(range(n-1,-1,-1)),tuple(range(n*(m-1),n*m))])
    poly(sum(rows,[]),fs,c)
def rect(x,h,z,w,d,ang=0):
    return [(x+u*cos(ang)+v*sin(ang),h,z-u*sin(ang)+v*cos(ang)) for u,v in [(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]]
def box(c,x,y,z,w,h,d,a=0):loft([rect(x,y+s*h/2,z,w,d,a) for s in [-1,1]],c)
def lathe(c,x,z,levels,n=20,rot=0):loft([[(x+r*cos(rot+2*pi*i/n),y,z+r*sin(rot+2*pi*i/n)) for i in range(n)] for y,r in levels],c)
def rod(c,A,B,r,n=8):
    a=Vector(A);b=Vector(B);v=(b-a).normalized();X=v.orthogonal().normalized()*r;Y=v.cross(X)
    loft([[tuple(p+X*cos(i*2*pi/n)+Y*sin(i*2*pi/n)) for i in range(n)] for p in [a,b]],c)
def end(name,bevel=.012):
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();ob=bpy.data.objects.new(name,me);sc.collection.objects.link(ob)
    cs=list(dict.fromkeys(colors));idx={c:i for i,c in enumerate(cs)}
    for c in cs:
        if c not in mats:
            mat=bpy.data.materials.new(c);mat.diffuse_color=tuple((int(c[i:i+2],16)/255)**2.2 for i in [0,2,4])+(1,);mats[c]=mat
        me.materials.append(mats[c])
    for p,col in zip(me.polygons,colors):p.material_index=idx[col]
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);bm.to_mesh(me);bm.free();me.update()
    bpy.context.view_layer.objects.active=ob;ob.select_set(True)
    if bevel:
        mod=ob.modifiers.new('Chamfered profiles','BEVEL');mod.width=bevel;mod.segments=2;mod.limit_method='ANGLE';mod.angle_limit=.57
        bpy.ops.object.modifier_apply(modifier=mod.name)
    ob.location.x=36*len(objs)
    objs.append(ob);verts.clear();faces.clear();colors.clear()
    print(name,len(ob.data.vertices),'vertices',flush=True)
limestone='d2c9b5';cream='e7dfc9';dark='727064';red='a32820';rust='74261e';gold='d4a74f';jade='376956';verdigris='608764'
# Hexagonal lake pavilion, compound tiled eaves and bracket sets.
lathe(limestone,0,0,[(-.18,4.7),(.18,4.7),(.18,4.43),(.37,4.43),(.37,4.14),(.56,4.14),(.56,3.99),(.63,3.99)],12)
for j in range(6):
    a=j*pi/3;b=a+pi/3
    def at(t,r,y):return Vector((cos(t)*r,y,sin(t)*r))
    x,y,z=at(a,3.2,0)
    lathe(limestone,x,z,[(.59,.36),(.72,.36),(.75,.31),(.89,.3),(.98,.24)],12)
    lathe(red,x,z,[(.94,.214),(4.25,.185)],16)
    lathe(gold,x,z,[(1.02,.226),(1.10,.226)],16)
    lathe(rust,x,z,[(3.86,.21),(4.03,.29),(4.18,.29),(4.26,.38)],12)
    for l in range(3):
        h=4.03+l*.165
        for t in (a,a+pi/2):box(red,x,h,z,.3,.155,.83+.35*l,-t)
    for h,r in [(3.68,.078),(3.84,.063),(4.18,.12),(4.42,.13)]:rod(red,at(a,3.2,h),at(b,3.2,h),r,8)
    for k in range(1,14):
        v=at(a,3.2,3.8).lerp(at(b,3.2,3.8),k/14)
        rod(red,v,v+Vector((0,.42,0)),.031,6)
    for v in [a,b]:
        e=at(v,3.2,3.24);d=at(a,3.2,4.08).lerp(at(b,3.2,4.08),.28 if v==a else .72)
        rod(red,e,d,.073)
    def tile(t,u):
        r=4.88*(1-t)+.095
        h=4.52+1.01*t+1.77*t*t+.30*(2*u-1)**6*(1-t)**3
        return at(a,r,h).lerp(at(b,r,h),u)
    for i in range(19):
        u=i/19;w=(i+1)/19
        for k in range(9):
            t=k/9;T=(k+1)/9
            quad=[tile(t,u),tile(t,w),tile(T,w),tile(T,u)]
            poly([tuple(q) for q in quad],[(0,1,2,3)],random.choice([jade,'42705a','4b785c']))
            rod(verdigris if i else '45745b',tile(t,u),tile(T,u),(.043 if i else .087)*(1-.57*t),6)
        rod(jade,tile(0,u),tile(0,w),.087,8)
        rod('703126',tile(0,u)+Vector((0,-.13,0)),tile(.28,u)+Vector((0,-.11,0)),.058,6)
    rod('325946',tile(0,0),at(a,5.1,5.06),.084)
lathe(rust,0,0,[(4.36,3.72),(4.44,4.36),(4.57,4.45)],6)
lathe(verdigris,0,0,[(7.12,.305),(7.22,.41),(7.36,.38),(7.46,.2),(7.56,.23),(7.73,.265),(7.9,.19),(8.13,.02)],20)
end('01 Lion pavilion',0)
# Masonry arch, radiating voussoirs, parapets, balusters and finials.
def deck(x):return .24+2.61*(1-(x/9)**2)
def arch(x):return -.44+2.69*sqrt(max(0,1-(x/7.4)**2))
for i in range(44):
    a=-9+i*18/44;b=a+18/44-.012
    def slab(x):return [(x,arch(x),-1.41),(x,deck(x),-1.41),(x,deck(x),1.41),(x,arch(x),1.41)]
    loft([slab(a),slab(b)],random.choice(['b4ac99','bdb7a9','b7afa2','cdc4b4']))
    for s in [-1,1]:
        for k in range(2):
            def lip(x):
                y=deck(x)-k*.174
                return [(x,y-.15,1.37*s),(x,y+.012,1.37*s),(x,y+.012,1.5*s),(x,y-.15,1.5*s)]
            loft([lip(a),lip(b)],cream if k==0 else limestone)
for i in range(29):
    a=pi*i/29;b=a+pi/29-.006
    def block(t):return [(cos(t)*r,sin(t)*h-.44,z) for r,h,z in [(7.38,2.69,-1.45),(7.38,2.69,1.45),(7.77,3.1,1.45),(7.77,3.1,-1.45)]]
    loft([block(a),block(b)],cream if i%2 else limestone)
for s in [-1,1]:
    for j in range(13):
        x=-9+j*1.5;y=deck(x);z=s*1.268
        box(cream,x,y+.57,z,.25,1.23,.25)
        lathe(limestone,x,z,[(y+1.07,.185),(y+1.18,.24),(y+1.25,.22),(y+1.3,.136)],4,pi/4)
        lathe(dark,x,z,[(y+1.29,.109),(y+1.38,.123),(y+1.49,.025)],10)
        if j==12:continue
        for dy,w in [(.16,.13),(.38,.071),(.94,.096)]:rod(cream,(x,y+dy,z),(x+1.5,deck(x+1.5)+dy,z),w,8)
        for k in range(1,5):
            X=x+k*.3;box(cream,X,deck(X)+.64,z,.07,.54,.084)
end('02 Moon bridge',.009)
# Faceted sculptural arch built from twisted stone sections in local facade coordinates.
rock='423933'
def chisel(rows,c=rock):
    layers=[]
    for x,y,z,w,d,a in rows:
        layer=[]
        for i,(u,v) in enumerate([(-.44,-.5),(.34,-.5),(.5,-.32),(.5,.43),(.22,.5),(-.39,.5),(-.5,.27),(-.5,-.33)]):
            layer.append((x+w*u*cos(a)+d*v*sin(a),y+random.uniform(-.036,.036),z-w*u*sin(a)+d*v*cos(a)))
        layers.append(layer)
    loft(layers,c)
chisel([(-1.86,.73,0,1.05,1.25,-.1),(-1.81,1.62,0,1.1,1.32,-.04),(-1.63,2.23,0,1.31,1.42,.18),(-1.92,2.74,0,1.19,1.38,.12),(-1.82,3.03,.02,.87,1.18,.02)])
chisel([(1.83,.73,0,1.,1.19,.18),(1.77,1.45,0,1.05,1.27,.13),(1.65,2,0,1.13,1.37,-.07),(1.36,2.47,0,1.34,1.22,.27),(1.56,2.89,0,1.3,1.33,.1)])
chisel([(-2.0,2.06,0,.8,1.2,.23),(-2.07,2.44,.07,1.16,1.39,.38),(-1.94,2.89,.08,1.,1.31,.07),(-1.83,3.36,.07,.83,1.2,.37)],'443d38')
chisel([(1.42,2.1,0,1.12,1.2,.08),(1.95,2.41,.02,1.58,1.17,.3),(2.25,2.71,.01,1.18,1.32,.28),(2.44,3.18,.02,.82,1.17,.5)])
chisel([(2.12,2.78,.02,.93,1.31,.27),(2.42,3.13,.01,1.38,1.37,.15),(2.33,3.48,0,1.14,1.15,.22),(2.51,3.87,0,.41,.94,.12)],'4a433c')
beam=[]
for x,z,h,d in [(-1.97,0,3.37,.87),(-1.56,0,3.45,1.0),(-.92,-.04,3.34,.99),(-.22,-.06,3.18,1.05),(.52,-.08,3.04,.96),(1.3,-.03,2.88,1.08),(1.9,.01,2.72,.92)]:
    beam.append([(x,y+h,z+v) for y,v in [(-d*.5,-.41),(-d*.54,.32),(-d*.36,.62),(.38*d,.66),(.5*d,.51),(.47*d,-.56),(-.2*d,-.69)]])
loft(beam,'4b423b')
for j in range(5):
    x=-1.52+j*.66
    rod('332e2a',(x,3.83-.125*j,.634),(x+.069,3.05-.125*j,.629),.012,5)
end('03 Gate of Wisdom',.026)
# Entrance: splayed granite supports, stone panel coursing and four Huabiao.
for i in [-4,1]:
    loft([rect(i,.04,0,1.08,2.21),rect(i,.92,0,.88,2.18),rect(i,1.11,0,1.26,2.18)],'bab4a5')
box('bdb9af',-1.5,.88,0,10.41,.23,1.08)
for i in range(8):
    box(['dbd6c7','ded9ca','ddd8ca'][i%3],-6.01+i*1.29,2.24,0,1.282,2.63,.807)
box('e4e0d3',-1.5,3.59,0,10.43,.131,.907)
for i in [-1,1]:
    for j in [-1,1]:
        x=6.8+i*4.48;z=-2.92+j*1.77
        box('ebe9de',x,3.77,z,.81,7.41,.81)
        for s in [-1,1]:
            loft([rect(x+.97*s,5.3,z,1.18,.59),rect(x+1.01*s,6.31,z,1.25,.73)],'eae6d9')
        box('c5c1b2',x,.25,z,.97,.42,.97)
end('04 Main entrance',.036)
# Fine concrete lifts, radiused haunch, fall protection and service gallery.
for lady in [True,False]:
    h=33 if lady else 36.6
    c='c4bfb3' if lady else 'b4ada0'
    layers=[rect(0,0,0,7.2,7.3)]
    for i in range(1,14):layers.append(rect(0,i*(h-12)/13,0,7.2,7.3))
    if lady:
        for j in range(1,18):
            a=j*pi/34
            layers.append(rect(0,h-12+4*sin(a),0,7.2+6.86*(1-cos(a)),7.3+.7*(1-cos(a))))
    else:layers.append(rect(0,h-8,0,7.2,7.3))
    loft(layers,c)
    for i in range(5):box(c,0,h-8+(i+.5)*1.6,0,14.08,1.596,8.05)
    for s in [-1,1]:
        if lady:
            for j in [-1,1]:box('78726b',j*.94,(h-7)*.5,s*3.655,.176,h-7,.08)
        else:
            box('30353c',0,h*.5,3.89*s,2.33,h,.52)
            for j in [-1,1]:lathe('c5beb0',j*1.44,4.16*s,[(0,.364),(h+.89,.364)],28)
        for dx,dz,lim,n in [(1,0,6.93,10),(0,1,3.89,6)]:
            def p(t,y):return (t*dx+dz*6.93*s,h+y,t*dz+dx*3.89*s)
            for i in range(n+1):
                u=(2*i/n-1)*lim;rod('64645d',p(u,0),p(u,1.1),.035,6)
            for y in [.46,1.08]:rod('a3a39b',p(-lim,y),p(lim,y),.039)
    end('05 Lady tower' if lady else '06 Gentleman tower',.015)
for ob in objs:
    me=ob.data;me.color_attributes.new(name='Cycles_AO',type='FLOAT_COLOR',domain='CORNER');me.color_attributes.active_color_index=0
sc.render.bake.target='VERTEX_COLORS'
bpy.context.view_layer.objects.active=objs[0]
print('Starting Cycles GPU AO pass',flush=True)
bpy.ops.object.bake(type='AO',target='VERTEX_COLORS',use_clear=True)
packed=[]
for ob in objs:
    me=ob.data;me.calc_loop_triangles();ao=me.color_attributes['Cycles_AO'].data
    coords=[round(x*1000) for v in me.vertices for x in (v.co[0],v.co[2],-v.co[1])]
    levels=[min(255,max(0,round(c.color[0]*255))) for c in ao]
    stream=[]
    for tri in me.loop_triangles:
        stream.extend([*tri.vertices,int(me.materials[tri.material_index].name,16),*[levels[i] for i in tri.loops]])
    print(ob.name,'Triangles',len(stream)//7,'AO range',min(levels),max(levels),'mean',sum(levels)//len(levels),flush=True)
    packed.append([ob.name,coords,stream])
open('cuhk-blender.dat','wb').write(zlib.compress(json.dumps(packed,separators=(',',':')).encode(),9))
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('CUHK-sculptures.blend'),compress=True)
print('Cycles AO complete',bpy.app.version_string,flush=True)
