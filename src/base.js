'use strict';
const T=THREE,PI=Math.PI,TAU=PI*2,rad=PI/180,{sin,cos,abs,min,max,sqrt,atan2,hypot,pow,floor,round}=Math,
clamp=(x,l=0,h=1)=>min(h,max(l,x)),mix=(a,b,t)=>a+(b-a)*t,V=(...q)=>new T.Vector3(...q),C=x=>new T.Color(x),$=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
let seed=6419;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296,pick=a=>a[floor(rand()*a.length)],randn=()=>rand()*2-1;
const canvas=$('#view'),scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.5,21000);
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false})}
catch(err){$('#status').textContent='未能啟動 WebGL。請用 Chrome 或 Safari 開啟檔案，並確認已開啟圖形加速。';throw err}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
const sun=new T.DirectionalLight(),hemi=new T.HemisphereLight(),sunTarget=new T.Object3D();
const fillLight=new T.DirectionalLight(0xffe9d5,.59);fillLight.position.set(450,240,190);
scene.add(sun,hemi,sunTarget,fillLight);sun.target=sunTarget;
scene.fog=new T.FogExp2(0xecdbc9,.00031);
let mobile=innerWidth<740,smallGPU=Math.max(screen.width,screen.height)<1100||navigator.maxTouchPoints>1;
sun.castShadow=true;sun.shadow.mapSize.setScalar(smallGPU?1536:3072);sun.shadow.bias=-.00017;sun.shadow.normalBias=.2;sun.shadow.radius=2;
let night={value:0},clock={value:0},modes=[
{sky:'#307ecd',mid:'#83c6f9',hor:'#fcffde',cloud:'#fffaef',sh:'#b0caea',light:'#fff0c9',ambient:'#d9edff',bounce:'#9fa7a9',fog:'#abcce7',sea:'#147ca6',sun:[.73,.76,.42],power:2.83,fill:1.69,haze:.000199,dark:0},
{sky:'#33487d',mid:'#d48492',hor:'#ffbe7d',cloud:'#fff0cd',sh:'#ad7c9d',light:'#ffd490',ambient:'#ffebff',bounce:'#ad94a3',fog:'#d8a7a3',sea:'#395d85',sun:[.123,.086,-.98],power:2.9,fill:1.67,haze:.000237,dark:.32},
{sky:'#070f38',mid:'#223574',hor:'#b184a2',cloud:'#64669a',sh:'#24345f',light:'#9bb9ff',ambient:'#728bdc',bounce:'#554377',fog:'#455284',sea:'#0c2253',sun:[.44,.36,-.78],power:.88,fill:.77,haze:.0003,dark:1}];
let mode=1,shadowKey='',moving=true;
const skyU={...Object.fromEntries(['sky','mid','hor','cloud','sh','sea'].map(k=>[k,{value:C(0)}])),solar:{value:V()},night,time:clock};
function lighting(k){
 mode=k;let m=modes[k];for(let c of ['sky','mid','hor','cloud','sh','sea']) skyU[c].value.set(m[c]);
 skyU.solar.value.fromArray(m.sun).normalize();night.value=m.dark;
 hemi.color.set(m.ambient);hemi.groundColor.set(m.bounce);hemi.intensity=m.fill*.93;fillLight.intensity=[.45,.66,.54][k];fillLight.color.set([0xdde5ff,0xffebcf,0x9ab6ff][k]);
 sun.color.set(m.light);sun.intensity=m.power;scene.fog.color.set(m.fog);scene.fog.density=m.haze;smoke.value.copy(scene.fog.color);air.value=m.haze;
 shadowKey='';mirrorDirty=true;
 all('[data-day]').forEach((e,i)=>e.setAttribute('aria-pressed',i===k));
}
function updateShadow(cx,cy,cz,r){
 let key=r>360?'all':r>145?'mid':'close',sz=key==='all'?1050:key==='mid'?285:76,ux=sz>500?40:round(cx/(sz*.5))*sz*.5,uz=sz>500?210:round(cz/(sz*.5))*sz*.5;
 let id=key+'/'+ux+'/'+uz;if(shadowKey===id)return;shadowKey=id;
 let p=modes[mode].sun;sunTarget.position.set(ux,sz>500?75:cy,uz);
 sun.position.copy(sunTarget.position).addScaledVector(V(p[0],max(p[1],.5),p[2]).normalize(),2250);
 let cam=sun.shadow.camera;
 Object.assign(cam,{left:-sz,right:sz,top:sz,bottom:-sz,near:10,far:4800});cam.updateProjectionMatrix();sun.shadow.normalBias=sz>500?.52:.042;sun.shadow.bias=sz>500?-.00017:-.000028;
 renderer.shadowMap.needsUpdate=true
}
function H(x,z){
 let u=clamp((x+1337.76)*.2,0,617.999),v=clamp((1836.77-z)*.2,0,756.999),a=floor(u),b=floor(v),i=a+b*619;u-=a;v-=b;
 return .1*mix(mix(grid[i],grid[i+1],u),mix(grid[i+619],grid[i+620],u),v)
}
for(let a of [...D.buildings,...D.areas,...D.roads,...D.lakes])for(let p of a.at(-1)){p[0]/=10;p[1]/=10}
const matte=(color,props={})=>new T.MeshLambertMaterial({color,...props});
function mesh(geo,mat,parent=scene,shadow=true){
 let m=new T.Mesh(geo,mat);parent.add(m);m.castShadow=m.receiveShadow=shadow;return m
}
function group(x=0,y=0,z=0,rot=0,parent=scene){let g=new T.Group();g.position.set(x,y,z);g.rotation.y=rot;parent.add(g);return g}
function geometry(pos,idx,cols,uv){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 if(cols)g.setAttribute('color',new T.Float32BufferAttribute(cols,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 if(idx)g.setIndex(idx);g.computeVertexNormals();return g
}
function tileTexture(w,h,paint){
 let cv=document.createElement('canvas');cv.width=w;cv.height=h;let ctx=cv.getContext('2d');paint(ctx,w,h);
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
function sign(g,x,y,z,w,h,txt,ink,bg='',weight=600,family='sans-serif'){
 const tex=tileTexture(1024,round(1024*h/w),(ctx,a,b)=>{
 if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,a,b)}ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;ctx.font=weight+' '+round(b*.86)+'px '+family;ctx.fillText(txt,a/2,b*.52,a*.98)});
 let m=mesh(new T.PlaneGeometry(w,h),matte(0xffffff,{map:tex,alphaTest:.3,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.27}),g,false);m.position.set(x,y,z);return m
}
const batches=new Map(),unit=new T.BoxGeometry(),shapeCache={},tr=new T.Object3D(),flat=matte(0xffffff),bulb=new T.MeshBasicMaterial({color:0xffeabd}),glass=matte(0x82b7c0,{transparent:true,opacity:.52,side:T.DoubleSide});
const sphere=new T.IcosahedronGeometry(1,0),rounder=new T.IcosahedronGeometry(1,1),roundest=new T.SphereGeometry(1,20,14);
function put(g,geo,c,x,y,z,w,h,d,a=0,b=0,l=0,material=flat){
 let bin=(g===scene&&(geo===tiny||geo===canopy))?Math.floor(x/388)+"_"+Math.floor(z/388):"";let key=bin+"."+g.id+'.'+geo.id+'.'+material.id, list=batches.get(key);if(!list){list={g,geo,material,items:[]};batches.set(key,list)}
 tr.position.set(x,y,z);tr.scale.set(w,h,d);if(a?.isQuaternion)tr.quaternion.copy(a);else tr.rotation.set(a,b,l,'YXZ');tr.updateMatrix();
 list.items.push([tr.matrix.clone(),c?.isColor?c:C(c)])
}
function flush(){
 for(let {g,geo,material,items} of batches.values()){
 let m=new T.InstancedMesh(geo,material,items.length);items.forEach(([mat,c],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,c)});m.castShadow=material===flat||material===foliage;m.receiveShadow=true;g.add(m)
 }batches.clear()
}
function box(g,c,x,y,z,w,h,d,b=0,a=0,l=0,material=flat){put(g,unit,c,x,y,z,w,h,d,a,b,l,material)}
function cyl(g,c,x,y,z,r,h,n=12,k=1){
 let geo=shapeCache[n+':'+k]??=new T.CylinderGeometry(k,1,1,n);put(g,geo,c,x,y,z,r,h,r)
}
function beam(g,c,A,B,r=.08,t=r,pipe=false){
 let a=V(...A),b=V(...B),d=b.clone().sub(a),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize());
 let geo=pipe?(shapeCache.tube??=new T.CylinderGeometry(1,1,1,8)):unit;
 put(g,geo,c,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,d.length(),t,q)
}
function poly(pts,y,material,g=scene){
 let a=pts.map(([x,z])=>new T.Vector2(x,z)),tri=T.ShapeUtils.triangulateShape(a,[]).flat().reverse();
 return mesh(geometry(pts.flatMap(([x,z])=>[x,y,z]),tri),material,g,false)
}
