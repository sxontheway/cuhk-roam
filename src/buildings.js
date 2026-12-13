function blocks(){
 const reconstructed=new Set([981,1119,1252,1278,1282,1284,1351,1358,1905,1336,1337,1338,1339,1340,1341,1359]);
 const verts=[],idx=[],uv=[],co=[],roofs=[],ids=[],tints=[];
 const palette=[0xfff5da,0xf4f1df,0xeee3cb,0xf2eada,0xfaf5ed,0xd7dedc,0xd5d6cc,0xe6c6a9,0xeeb395,0xefe0bd,0xcbd6d7,0xede5dd];
 const roofp=[0xbfc2b9,0xc4c6be,0xd4cfbe,0xb7bbc1,0xc7cec9,0xcbcbbe,0xe4d9c4];
 for(let [id,b,h,p] of D.buildings){
 if(id===1910)continue;let len=p.length;
 let x=p.reduce((s,a)=>s+a[0],0)/len,z=p.reduce((s,a)=>s+a[1],0)/len;
 let campus=abs(x)<675&&abs(z-105)<850;
 if(!campus&&h<5&&rand()<.5)continue;
 if(reconstructed.has(id)){
  // Keep the rest of the scene's randomisation stable when swapping out a footprint.
  const dim=new T.Box2().setFromPoints(p.map(([u,v])=>new T.Vector2(u,v))).getSize(new T.Vector2());
  for(let j=0;j<len+3+(campus&&h>7&&len>3&&dim.x>9&&dim.y>9?3:0);j++)rand();
  continue
 }
 let top=b+h,lo=min(b,...p.map(v=>H(...v)))-1.9;
 if(top<lo+2.0)top=lo+6;
 let color=pick(palette),roof=pick(roofp),style=floor(rand()*4);
 if([1258,1259,1249,1247,1315,1316,1911,1287].includes(id)){color=0xe7e1d7;style=id%2}
 if([1106,1327].includes(id)){style=4;color=0xd5e6e8;roof=0xced8d6}
 if(id===1251)color=0xf6dfbc;
 let i0=verts.length/3,pts=p.map(([x,z])=>new T.Vector2(x,z));
 let tri=T.ShapeUtils.triangulateShape(pts,[]);
 for(let j=0;j<len;j++){
 let [a,d]=p[j];verts.push(a,top,d);co.push(...C(roof).toArray());ids.push(-1);uv.push(a,d)
 }
 for(let face of tri)idx.push(i0+face[2],i0+face[1],i0+face[0]);
 let levels=max(1,round(h/(campus?3.65:3.14))),fh=h/levels;
 let ccw=T.ShapeUtils.isClockWise(pts);
 for(let j=0;j<len;j++){
 let [a,d]=p[j],[e,f]=p[(j+1)%len],l=hypot(e-a,d-f);
 let i=verts.length/3,k=max(1,round(l/(style===1?2.0:3.34)));
 verts.push(a,lo,d,e,lo,f,e,top,f,a,top,d);
 let offset=(lo-b)/fh;uv.push(0,offset,k,offset,k,levels,0,levels);
 let c=C(color).multiplyScalar(.94+rand()*.11);
 for(let t=0;t<4;t++){ids.push(style);co.push(...c.toArray())}
 if(ccw)idx.push(i,i+1,i+2,i,i+2,i+3);else idx.push(i,i+2,i+1,i,i+3,i+2);
 if(campus&&h>8&&l>6){
 let axis=-atan2(f-d,e-a),u=(a+e)/2,v=(d+f)/2;
 let m=[1247,1249,1259,1315,1316,1911,1254,1269,1287,1258,1291].includes(id);
 if(l>9){
 for(let fl=1;fl<levels;fl++){
 box(scene,fl%3===1?0xd8d6ce:0xb8b6af,u,top-fh*fl+.057,v,l+.13,.183,m?.88:.49,axis);
 if(m)box(scene,0xe3ddcd,u,top-fh*fl-.19,v,l,.103,1.07,axis);
 }}
 if(m||style===4){
 let num=max(2,round(l/(m?3.3:4.58)));
 for(let n=0;n<=num;n++){
 let t=n/num;box(scene,style===4?0x95acb2:0xd6d4c8,mix(a,e,t),top-h*.5,mix(d,f,t),n%3===0?.42:.19,h+.2,m?.96:.65,axis)
 }}
 }
 if(campus&&h>7&&l>4)beam(scene,0xe2dece,[a,top+.16,d],[e,top+.16,f],.31,.6)
 }
 if(campus&&h>7&&len>3){
 let bb=new T.Box2().setFromPoints(pts).getSize(new T.Vector2());
 if(bb.x>9&&bb.y>9){
 let w=clamp(bb.x*.26,3,12),d=clamp(bb.y*.27,3,13);
 let q=1+rand()*1.9;
 if([1247,1249,1259,1258,1911,1269,1282,1254].includes(id))rooftopDetail(x,top,z,w*1.8,d*1.8);
 box(scene,pick(roofp),x,top+q/2,z,w,q,d);
 box(scene,0xdedcce,x,top+q,z,w+.4,.34,d+.4);
 for(let i=0;i<3;i++){box(scene,0x848d8c,x-.33*w+w*.31*i,top+q+.61,z,w*.23,.9,d*.48);cyl(scene,0x586469,x-.33*w+w*.31*i,top+q+1.1,z,.48,.21,9)}
 if(rand()<.4)cyl(scene,0xdedcd3,x+w*.42,top+q+1.45,z,.07,3.6,5)
 }
 }}
 let g=geometry(verts,idx,co,uv);g.setAttribute('kind',new T.Float32BufferAttribute(ids,1));
 let m=matte(0xffffff,{vertexColors:true,side:T.DoubleSide});
 m.onBeforeCompile=s=>{
 s.uniforms.sundown=night;
 s.vertexShader='attribute float kind;varying vec3 vB;varying vec3 world;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=vec3(uv,kind);world=position;');
 s.fragmentShader=`uniform float sundown;
 varying vec3 vB;varying vec3 world;
 float hashB(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 float edge(float a,float b,float v,float s){return smoothstep(a-s,a+s,v)*(1.-smoothstep(b-s,b+s,v));}
 `+s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float kind=vB.z;
 if(kind<-.5){
 vec2 r=abs(fract(vB.xy*.44)-.5);diffuseColor.rgb*=.98-.067*smoothstep(.42,.48,max(r.x,r.y));
 }else{
 vec2 uv=vB.xy;vec2 a=clamp(fwidth(uv)*.44,.002,.49);
 vec2 f=fract(uv);
 float n=hashB(floor(uv)+kind*44.);
 float room=hashB(floor(uv*vec2(.32,1.))+kind*8.);
 n=mix(n,room,.52);
 float inset=kind==0.?.091:kind==1.?.25:kind==2.?.04:kind==3.?.19:.035;
 float w=edge(inset,1.-inset,f.x,a.x);
 float h=edge(kind==4.?.08:.23,.86,f.y,a.y);
 float far=smoothstep(.25,.67,a.x+a.y);
 float win=mix(w*h,(1.-2.*inset)*.64,far)*smoothstep(-.15,.0,uv.y);
 float reflection=.67+n*.37+max(0.,sin(uv.y*.25))*.23;
 vec3 glassC=(kind==4.?vec3(.10,.245,.30):vec3(.051,.119,.165))*reflection;
 glassC*=1.-.38*(1.-smoothstep(.01,.045,abs(f.x-.5)))*(1.-far);
 diffuseColor.rgb*=mix(.65,1.,smoothstep(-.15,3.,uv.y));
 diffuseColor.rgb*=1.-.17*edge(.85,.97,f.y,a.y)*(1.-far);
 diffuseColor.rgb=mix(diffuseColor.rgb,glassC,win);
 float light=smoothstep(.52,.56,n);
 totalEmissiveRadiance+=win*(light*sundown*mix(vec3(1.21,.66,.26),vec3(.8,.89,1.),step(.74,n))+glassC*.16);
 }`);
 };
 mesh(g,m);
 campusSilhouettes();
}

// Real-world terrain coordinates: +X east, +Z south, Y metres above HKPD.
// Sketch mesh for each distinct roofline. All curtain-wall panels share one draw.
function campusSilhouettes(){
 const saved=seed;seed=5347;
 // Remove only pre-existing tree cards that touch one of the new building envelopes.
 let keep=0;
 for(let card of leafCards){
  let [x,y,z,r]=card;
  if((x>55&&x<169&&z>160&&z<(x<110?215-(x-61)*.61:189)&&y+r*.48>87)||
     (hypot(x+42,z+73)<12)||(hypot(x-769,z-116)<9)||
     (x>251&&x<317&&z>410&&z<444)||
     (x>328&&x<401&&z>143&&z<176&&y>50)||
     (x>371&&x<530&&z>712&&z<842&&abs(.975*(x-448.2)+.224*(z-779.4))<69&&abs(.975*(z-779.4)-.224*(x-448.2))<47)||
     (x>369&&x<518&&z>380&&z<501&&abs(x+z-893)<30)
  )continue;
  leafCards[keep++]=card
 }
 leafCards.length=keep;
 const P=[],tri=[],tex=[],cols=[],style=[],cream=0xe7e7db,ash=0xc8ccc7,al=0xa8b2b3,
       inox=0x7a898d,iron=0x48545f,gl=0x426579,slate=0x27384a,bronze=0xaa705c;
 const pane=(g,x,y,z,w,h,az,color=gl,count=1,cells=6,kind=1)=>{
  let k=P.length/3;g.updateWorldMatrix(true,false);
  let u=.5*w*cos(az),v=-.5*w*sin(az),c=C(color);
  for(let [a,b] of [[-1,0],[1,0],[1,1],[-1,1]]){
   P.push(...V(x+a*u,y+h*b,z+a*v).applyMatrix4(g.matrixWorld).toArray());cols.push(c.r,c.g,c.b);style.push(kind);tex.push((a+1)*.5*cells,b*count)
  }
  tri.push(k,k+1,k+2,k,k+2,k+3)
 };
 function volume(g,x,z,b,w,d,h,fl,finish=gl,tone=cream,pitch=2.6,kind=1){
  // Slightly recessed spandrels and cap plates rather than opaque window decals.
  box(g,iron,x,b+h*.5,z,w-.08,h,d-.08);
  for(let s of [-1,1]){
   pane(g,x,b,z+s*d*.5,w,h,s===1?0:PI,finish,fl,max(1,round(w/pitch)),kind);
   pane(g,x+s*w*.5,b,z,d,h,s*PI*.5,finish,fl,max(1,round(d/pitch)),kind);
  }
  box(g,tone,x,b+h+.18,z,w+.72,.39,d+.72);
  box(g,tone,x,b-.25,z,w+.4,.54,d+.4)
 }
 function fins(g,x,z,b,w,d,h,step,size,tone,ends=true){
  for(let s of [-1,1]){
   let nx=round(w/step),nz=round(d/step);
   for(let i=0;i<=nx;i++)box(g,tone,x+(i/nx-.5)*w,b+h*.5,z+s*(d*.5+.2),size,h,.51);
   if(ends)for(let i=0;i<=nz;i++)box(g,tone,x+s*(w*.5+.2),b+h*.5,z+(i/nz-.5)*d,.51,h,size)
  }
 }
 function coping(g,x,z,y,w,d,c=ash,height=.94){
  for(let s of [-1,1]){
   box(g,c,x,y+height*.5,z+d*.5*s,w+.21,height,.21);
   box(g,c,x+w*.5*s,y+height*.5,z,.21,height,d)
  }
 }
 function machinery(g,x,y,z,w=10,d=5,num=2){
  box(g,al,x,y+.87,z,w,1.74,d);box(g,ash,x,y+1.8,z,w+.12,.14,d+.14);
  for(let i=0;i<num;i++){
   let u=x+((i+.5)/num-.5)*w,r=min(w/num,d)*.39;
   cyl(g,inox,u,y+1.98,z,r,.25,12);cyl(g,iron,u,y+2.13,z,r*.81,.11,12);
   cyl(g,al,u,y+2.21,z,r*.19,.12,8)
  }
 }
 function ribbon(g,x,z,y,w,d,h,n,c=ash,depth=.59){
  for(let j=1;j<=n;j++)box(g,c,x,y+j*h/n,z,w+depth,.23,d+depth)
 }
 // Hospital podium. Alternating slab edges follow the road-side radius.
 function deck(g,x,z,y,w,d,h,r,c){
  box(g,c,x,y,z,w-2*r,h,d);
  for(let s of [-1,1]){
   box(g,c,x+s*(w-r)*.5,y,z,r,h,d-2*r);
   for(let q of [-1,1])cyl(g,c,x+s*(w*.5-r),y,z+q*(d*.5-r),r,h,28)
  }
 }
 function hospital(){
  const g=group(448.2,5.4,779.4,-.226);
  deck(g,0,0,4.69,132,88,11.1,11,0x6c8084);
  for(let i=0;i<7;i++)deck(g,0,0,6.1+i*.67,134,90,.29,12,i%3===0?0xb8baba:0xd1d3d0);
  deck(g,0,0,10.85,136,92,1.28,12,0xd6d7ce);
  deck(g,0,0,11.53,130,86,.27,8,0x73845c);
  for(let s of [-1,1]){
   for(let i=0;i<=14;i++)box(g,cream,-55+i*7.9,4.97,s*44.16,.98,10.66,.8);
   for(let i=0;i<=10;i++)box(g,cream,66.15*s,4.97,-32+6.4*i,.82,10.66,.97);
   for(let j=0;j<4;j++)box(g,al,0,11.75,s*(32+1.4*j),99,.28,.71);
   for(let i=0;i<26;i++){
    let x=-56+i*4.46;
    put(g,rounder,pick([0x568445,0x679848,0x427149]),x,12.23,40.12*s,1.4,.92,1.21)
   }
  }
  volume(g,0,0,11.8,109,61,21.8,5,0x42626c,ash,1.87,1);
  fins(g,0,0,11.8,109,61,21.65,2.13,.33,al);
  for(let s of [-1,1]){
   box(g,0x979c9c,48*s,22.37,-21*s,16,21.8,22);
   box(g,al,48*s,16.8,31.38*s,16,7,.93);
   for(let x=0;x<8;x++)box(g,cream,(-7.3+x*6.74)*s,16.92,31.64*s,.72,10.18,1.22);
   box(g,0x999e9e,13*s,28.1,31.49*s,42,8,1.12)
  }
  box(g,0xc5c9c3,0,34.05,0,114,.53,65);
  volume(g,0,0,34.4,102,54,2.8,1,0x2a3945,al,2.25,1);
  // Four independently articulated ward wings around the dark atrium.
  volume(g,0,0,37.3,106,54,28.93,7,0x222e3c,slate,3.1,1);
  for(let s of [-1,1]){
   for(let [u,w] of [[-24.1,61.1],[35.5,37.7]]){
    let x=s*u,z=15.12*s;
    volume(g,x,z,37.38,w,29.84,28.43,7,0x437383,ash,1.97,1);
    fins(g,x,z,37.45,w,29.84,28.32,1.82,.279,al,false);
    box(g,0x475967,x,63.2,z+s*15.11,w,5.86,.71);
    ribbon(g,x,z,37.4,w,29.84,28.41,7,0x899ca1,.345);
    if(w<45)box(g,0xb8b9ae,x,49.6,z+s*15.25,36.5,.86,1.11);
    box(g,0xc6c8c3,x,65.87,z,w+.88,.48,30.32);
    coping(g,x,z,66.1,w,29.85,al);
    for(let j=-1;j<=1;j++)machinery(g,x,66.07,z+j*7.26,w*.68,4.52,round(w/6.8));
   }
   for(let j=-1;j<=1;j+=2){
    let x=54.88*s,z=16.81*j;
    pane(g,x,37.46,z,26,28.37,s*PI*.5,0x447282,7,14,1);
    for(let i=-7;i<=7;i++)box(g,0xabb1ae,x+.28*s,51.61,z+1.84*i,.48,28.6,.21);
    box(g,0x3c4d5b,x+.33*s,63.46,z,.56,5.76,26.12)
   }
  }
  // Air handling screens, rooftop access shaft and lightwells.
  box(g,0x90a1a4,0,68.33,0,40,5.18,11.7);
  for(let i=0;i<4;i++)box(g,ash,0,66.89+i*1.17,0,40.42,.16,12.12);
  for(let k of [-1,1])for(let i=0;i<10;i++){
   box(g,0x99a3a0,k*(21.28+i*3.2),66.42,0,.43,.8,11.9);
  }
  box(g,0xe0e1da,0,71.11,0,41,.52,12.4);
  sign(g,-25,63.76,30.99,27,2.34,'香港中文大學醫院','#f6f7f1');
  sign(g,-25,61.8,30.99,26,1.39,'CUHK Medical Centre','#f3f3f1');
  sign(g,12,28.12,32.19,25,3.4,'中大醫院','#65277b');
 }
 function yia(){
  // The YIA and Wu Ho Man Yuen Building share a low angular podium.
  const g=group(422,0,467,.344),w=group(478.3,0,426,-.783);
  let podium=group(445.1,0,449.1,.7854);
  volume(podium,0,0,13.3,127,26.4,19.87,5,0x48636f,ash,2);
  box(podium,0x97a49c,0,12.6,0,127.24,3.16,26.78);
  coping(podium,0,0,33.59,126.67,26.32,al);
  for(let i=0;i<28;i++){
   put(podium,rounder,0x77994b,-59.51+4.41*i,34.28,10.52,1.34,.88,1.72)
  }
  ribbon(podium,0,0,13.3,127,26.4,19.87,5,cream,1.46);
  let west=group(398,0,462,.477);
  volume(west,0,0,10.5,44,22.1,16.1,4,0x55727b,ash,1.8);
  ribbon(west,0,0,10.5,44,22.1,16.1,5,al,1.48);
  box(west,0x8d977f,0,27.24,0,42.61,.29,21.57);
  coping(west,0,0,27.18,43.4,21.8,stone);
  for(let j=0;j<6;j++)box(west,cream,-16+j*5.95,27.83,-1,2.26,.97,8.6);
  // Ribbed circular entrance to the lecture theatre.
  for(let k=0;k<20;k++){
    let a=k*TAU/20;box(g,0x708186,-2.3+9.4*sin(a),22.53,21.4+9.4*cos(a),.14,22.9,.17,a)
  }
  volume(g,1,-1,19.5,17,52.3,15.7,4,0x335366,cream,2.25);
  cyl(g,0x354657,-2.3,22.45,21.4,9.31,24.6,40);
  for(let j=0;j<17;j++)cyl(g,al,-2.3,11.55+j*1.38,21.4,9.51,.21,40);
  for(let x of [-9.48,9.48])for(let z=-22;z<22;z+=8)box(g,0xc3c4bb,x,24.2,z,.84,20.15,1);
  volume(g,0,0,34.7,21.7,54.89,40.24,10,0x5d7b88,cream,2.7,2);
  ribbon(g,0,0,34.7,21.74,54.87,40.23,10,cream,1.53);
  fins(g,0,0,34.7,21.67,54.9,40.23,4.28,.72,cream);
  for(let s of [-1,1]){
   box(g,0xd8dad3,-4.3,55.3,27.66*s,3.34,40,.8);
   for(let x=0;x<5;x++)box(g,al,-9.55+4.77*x,55.3,28.02*s,.26,40.1,1.11)
  }
  box(g,cream,0,75.21,0,23.87,.57,56.87);coping(g,0,0,75.48,22.7,55.6);
  for(let i=0;i<3;i++)machinery(g,0,75.6,-16+15*i,15,5,5);
  volume(w,0,0,33.5,20.2,60.8,34.9,9,0x587684,cream,2.7,2);
  ribbon(w,0,0,33.5,20.2,60.8,34.8,9,cream,1.49);
  fins(w,0,0,33.5,20,60.8,34.8,4.35,.64,cream);
  coping(w,0,0,68.8,20.6,60.9);
  for(let i=0;i<4;i++)machinery(w,0,68.67,-20+i*14,11,6,3);
  const link=group(444.7,0,446.5,.5);
  volume(link,0,0,34.11,33,10,6.12,1,0x5b8393,cream,1.89);
  sign(g,2.1,36.47,28.3,14.8,1.48,'康本國際學術園','#eeeade','#384c55');
 }
 function radar(x,z,base,s){
  let g=group(x,base,z);g.scale.setScalar(s);
  if(s>.9){
   put(g,rounder,0x918f81,-1.1,-9,1.76,14,9.61,11.4,.29,.32,.06);
   cyl(g,0xbebbad,0,-.7,0,9.1,1.55,24);
   cyl(g,0xe0dfd6,8.3,8.11,1.5,.105,18,6);
   for(let j=0;j<11;j++){
    let a=2.62+j*.36;
    put(g,rounder,0x66854d,12.11*cos(a),-2.12,11*sin(a),1.82,1.94,1.72)
   }
  }
  cyl(g,0xe1e2d8,0,2.2,0,7.8,10.7,28,.68);
  cyl(g,0xa3a69b,0,6.9,0,7.57,.38,32);
  for(let k=0;k<24;k++){
   let a=k*PI/12;
   cyl(g,iron,7.18*sin(a),7.46,7.18*cos(a),.035,1.04,6)
  }
  for(let y of [7.51,7.97]){
   let band=mesh(new T.TorusGeometry(7.26,.047,4,48),matte(iron),g,false);band.rotation.x=PI/2;band.position.y=y
  }
  cyl(g,cream,0,8.85,0,5.83,3.6,28,.89);
  put(g,roundest,0xf7f6f2,0,16.47,0,8.42,8.42,8.42);
  let shell=new T.IcosahedronGeometry(8.46,4);
  let wire=new T.LineSegments(new T.WireframeGeometry(shell),new T.LineBasicMaterial({color:0x788c95,transparent:true,opacity:.23,depthWrite:false}));
  wire.position.y=16.47;g.add(wire);
  for(let a of [-1,1])box(g,slate,a*1.17,4.76,7.01,.79,1.25,.24)
 }
 function engineering(){
  for(let [x,z,y,w,d,h,fl] of [[37,284,66,33,47,54,13],[97,275,56,31,39,41,10]]){
   let g=group(x,y,z);
   volume(g,0,0,-11,w,d,h+10,fl+2,0x647b87,cream,3.13,2);
   fins(g,0,0,0,w,d,h,w/10,.48,cream);
   ribbon(g,0,0,0,w,d,h,fl,cream,1.48);
   for(let k of [-1,1]){
    box(g,0xddd7ca,k*(w*.5-1),h/2,-d*.5,3.81,h+4,1.15);
    for(let n=0;n<fl;n++)box(g,bronze,w*.5*k,h/fl*(n+.32),0,1.1,.51,d)
   }
   box(g,cream,0,h+.18,d*.5,w+.93,3.5,1);
   coping(g,0,0,h-.6,w,d,cream,2.34);
   for(let t=0;t<3;t++)machinery(g,0,h-.24,(t-1)*d*.29,21,7,4)
  }
  let g=group(68,0,275,.154);
  volume(g,0,0,84.8,36.45,6.15,4.65,1,0x47697c,cream,2.51);
  for(let s of [-1,1])box(g,ash,s*14,73.7,0,1.11,23.9,4.7)
 }
 function morningside(){
  let g=group(352,0,171,.16);
  volume(g,0,0,48.3,56,19.55,20.76,6,0x5c7581,cream,2.7,2);
  ribbon(g,0,0,48.3,56.3,19.55,20.76,6,cream,.96);
  for(let j=-2;j<=2;j++)for(let s of [-1,1])box(g,0xad6450,j*11.11,59,9.96*s,4.64,20.7,.71);
  let h=group(383,0,151,.52);
  volume(h,0,0,48.2,26.8,16.12,49.9,14,0x566b75,cream,2.25,2);
  for(let s of [-1,1]){
   for(let k of [-1,1])box(h,0xb87865,8.46*k,73.27,s*8.11,7.7,50.1,.61);
   box(h,0xbe8271,s*13.59,73.16,0,.55,49.92,10.86)
  }
  ribbon(h,0,0,48.2,26.8,16.12,49.9,14,0xc7c4b6,1.62);
  coping(h,0,0,98.17,26.94,16.52,0xe1daca,1.29);
  machinery(h,0,98.49,0,14,7.8,3);
  volume(group(371,0,159,.25),0,0,62.5,19,5,3.5,1,gl,cream,1.86)
 }
 function chungChiHall(){
  const g=group(284,11.53,428,-.11);
  // The broad triangular gable and white projecting rafters face Lake Ad Excellentiam.
  volume(g,0,0,-3.5,53.6,20.9,8.4,2,0x485d65,ash,2.39,2);
  for(let s of [-1,1]){
   box(g,0xe9e6db,0,10.37,5.41*s,54.11,.42,15.69,0,s*.807);
   box(g,0x566972,0,4.68,10.86*s,54.5,1.72,.41);
   for(let k=-6;k<=6;k++)beam(g,cream,[k*4.51,4.37,11.43*s],[k*4.51,16.71,0],.57,.68);
   for(let j=0;j<4;j++)box(g,al,0,5.3+j*.96,s*(10.87-j*.91),54.3,.29,.69);
   let face=mesh(geometry([s*26.89,4.02,-11,s*26.89,4.02,11,s*26.89,16.25,0],[0,1,2]),matte(cream,{side:T.DoubleSide}),g)
  }
  for(let k=-5;k<=5;k++)box(g,cream,k*4.79,4.26,11.57,4.3,.5,2.36)
 }
 hospital();yia();engineering();morningside();chungChiHall();
 radar(-41.75,-73.5,155.7,1);radar(769.2,116.04,7.54,.76);
 let geo=geometry(P,tri,cols,tex);geo.setAttribute('skinType',new T.Float32BufferAttribute(style,1));
 let mat=matte(0xffffff,{vertexColors:true,side:T.DoubleSide});
 mat.customProgramCacheKey=()=>'CUHK-ribbon-glass';
 mat.onBeforeCompile=s=>{
  s.uniforms.dim=night;
  s.vertexShader='attribute float skinType; varying vec3 windowCell,glassWorld;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwindowCell=vec3(uv,skinType);glassWorld=position;');
  s.fragmentShader=`uniform float dim;
  varying vec3 windowCell,glassWorld;
  float officeHash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
  \n`+s.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 point=fract(windowCell.xy);
  vec2 fade=clamp(fwidth(windowCell.xy)*.49,.007,.5);
  vec2 edge=min(point,1.-point);
  float strip=windowCell.z;
  float sill=strip==2.?.18:.046;
  float mask=smoothstep(.032-fade.x,.032+fade.x,edge.x)*smoothstep(sill-fade.y,sill+fade.y,edge.y);
  float low=smoothstep(.25,.83,fade.x+fade.y);
  float noise=officeHash(floor(windowCell.xy)+floor(glassWorld.y*.006)*3.);
  float rooms=officeHash(floor(windowCell.xy*vec2(.23,1.)));
  noise=mix(noise,rooms,.46);
  float reflectivity=.77+noise*.21+.26*sin(glassWorld.y*.08+glassWorld.z*.03);
  vec3 tint=diffuseColor.rgb*(strip==3.?1.56:reflectivity);
  vec3 edgeColor=strip==2.?vec3(.73,.735,.688):strip==3.?vec3(.034,.042,.055):vec3(.18,.24,.27);
  mask=mix(mask,(1.-2.*sill)*.945,low);
  diffuseColor.rgb=mix(edgeColor,tint,mask);
  float glow=.043+smoothstep(.455,.491,noise)*noise;
  vec3 bulb=strip==3.?tint*1.97:mix(vec3(1.24,.71,.345),vec3(.68,.8,.95),step(.66,noise));
  totalEmissiveRadiance+=mask*(dim*glow*bulb*.84+.18*tint*(1.-dim));
  `)
 };
 mesh(geo,mat);
 seed=saved;
}
