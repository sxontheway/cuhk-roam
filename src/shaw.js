// Run Run Shaw Science Building, road-level south facade.
const shawSpline=new T.CatmullRomCurve3(D.shawRoad.map(p=>V(...p)));
function shawIII(){
 const g=group(),old=seed,oldF=fernSeed;seed=252121;fernSeed=93246;
 const grey=0xd0d0c6,rail=0x919798,black=0x29323a,light=0xffeecc;
 const GL=matte(0xffffff,{side:T.DoubleSide,vertexColors:true});
 const pos=[],idx=[],co=[],uv=[];
 function face(a,b,c,d,color,u=1,v=1){
   let i=pos.length/3;
   for(let x of [a,b,c,d]){pos.push(...x);co.push(...C(color).toArray())}
   uv.push(0,0,u,0,u,v,0,v);idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 GL.onBeforeCompile=s=>{
  s.uniforms.uSky=skyU.panorama;s.uniforms.dusk=night;
  s.vertexShader='varying vec3 paneP;varying vec2 panel;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npaneP=position;panel=uv;');
  s.fragmentShader='uniform sampler2D uSky;uniform float dusk;varying vec2 panel;varying vec3 paneP;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 I=normalize(paneP-cameraPosition);
    vec3 N=normalize(cross(dFdx(paneP),dFdy(paneP)));
    vec3 R=reflect(I,N);
    vec2 lookup=vec2(atan(R.x,-R.z)*.31831+.14,clamp(R.y*1.72+.14,.012,.985));
    float cell=floor(paneP.y/4.16)*.121+floor(paneP.x*.81)*.029;
    lookup.x+=.004*sin(cell*12.12);
    vec3 env=texture2D(uSky,lookup).rgb;
    vec3 cloud=texture2D(uSky,vec2(.081+R.x*.247+sin(cell*12.12)*.002,R.y*.65+.155)).rgb;
    env=mix(env,cloud,.49);
    float mullion=1.-smoothstep(.0,.025,min(panel.x,1.-panel.x));
    float drapes=.5+.5*sin(panel.x*93.+.42*sin(paneP.y*2.1));
    env*=mix(vec3(1.),vec3(.33,.19,.26),smoothstep(.01,.47,dusk));
    env*=1.-.84*smoothstep(.35,1.,dusk);
    float fres=pow(1.-abs(dot(I,N)),3.);
    float shade=.8+.2*smoothstep(.04,.37,panel.y);
    float h=panel.y+I.y*.21+sin(I.x*3.)*.031;
    float strips=smoothstep(.51,.535,h)*(1.-smoothstep(.548,.553,h));
    float lamp=smoothstep(.87,.91,sin(paneP.x*.7+floor(paneP.y/4.08)*344.));
    float slats=.5+.5*sin(409.5*panel.y+panel.x*.3)*(1.-smoothstep(.002,.017,fwidth(panel.y)));
    vec3 glassHue=diffuseColor.rgb;
    vec3 through=glassHue*(1.-.82*dusk)*(.325+.127*slats+.134*drapes+.44*strips);
    outgoingLight=shade*(through+.12*outgoingLight+env*(.195+.45*fres+.441*glassHue)*(1.-.45*mullion))
      +lamp*smoothstep(.05,.29,dusk)*vec3(1.,.75,.4)*(.32+.87*strips)*(.21+.96*glassHue);
    #include <opaque_fragment>`)
 };
 const path=new T.CatmullRomCurve3([[61,215],[78,204.7],[94,190.05],[106,181.6],[115,180.2],[128,181.05],[142,180.47],[156.5,182.04]].map(([x,z])=>V(x,0,z)));
 const points=path.getSpacedPoints(87);
 const dyes=[0x1551b0,0x1f80cc,0x418ec6,0x487f9b,0x6795b9,0x9badbb,0x496986,0x294471,0xea7432,0xff9853,0x81c63a,0x3ab462,0x8dca58,0x214eb0];
 for(let j=0;j<points.length-1;j++){
  let {x,z}=points[j],{x:xx,z:zz}=points[j+1],a=-atan2(zz-z,xx-x),w=hypot(xx-x,zz-z)+.021;
  const X=(x+xx)*.5,Z=(z+zz)*.5;
  const course=(c,y,b,l,h,d)=>box(g,c,X+sin(a)*b,y,Z+cos(a)*b,l,h,d,a);
  let band=j<28?[0,2,8,6,4,1,2,1,0,7,8,13]:j<39?[1,0,7,0,4,5,13,3,4]:j<53?[10,11,5,4,10,12,5,12]:j<64?[9,5,2,3,5,6,1,8,3,0,9]:[0,1,13,3,0,1,8,5,2,3,7,13];
  const base=pick(band);
  for(let k=0;k<5;k++){
   let c=C(dyes[rand()<.59?base:pick(band)]).multiplyScalar(.72+rand()*.55),y=90.24+k*4.16;
   face([x,y,z],[xx,y,zz],[xx,y+4.13,zz],[x,y+4.13,z],c);
   course(0x9ba8ac,y,-.06,w+.06,.194,.46);
   course(0xe3e4df,y+.097,.175,w+.054,.064,.057);
   course(0x63737a,y-.16,.036,w,.086,.134)
  }
  box(g,0x344555,xx,100.57,zz,.048,20.82,.097,a);
  course(0x243444,87.97,-4.13,w+.23,3.86,9.07);
  for(let k=0;k<12;k++)course(0x49535a,87.95+.164*k,.397,w+.19,.049,.11);
  course(grey,87.02,-5.23,w+.71,1.68,11.47);
  course(0xebede7,89.8,-3.16,w+.36,.716,7.02);
  course(0x616f76,100,-5.2,w+.74,21.74,9.56);
  course(0xcbcfce,111.19,-5.75,w+.59,.68,12.48);
  course(0x8e8b80,78.64,-3.38,w+.7,17.61,4.16);
  course(0x657152,81.67,-1.12,w+.36,1.6,1.11);
  for(let k=0;k<3;k++){
   let h=84.-k*1.96,x=X+sin(a)*.27,z=Z+cos(a)*.27;
   put(g,rounder,C(0x887f6e).multiplyScalar(.72+.09*sin(j*44.)+.07*k),x,h,z,w*.921,1.6+cos(j*3+k)*.231,1.3+k*.35,0,a,.35*cos(j))
  }
  if(j%7===0)course(0x999687,78.18,-1.16,1.55,16.26,2.78);
 }
 mesh(geometry(pos,idx,co,uv),GL,g).name='Five storeys of laminated glass';
 const end=group(159,0,171.2,0,g);
 box(end,0x333a46,0,95.23,0,17.23,35.97,24.21);
 for(let j=0;j<42;j++)box(end,0x4a505b,0,87.17+j*.606,0,17.24,.031,24.27);
 for(let j=-7;j<=7;j++)box(end,0x252b36,j*1.15,99.89,12.144,.022,26.08,.018);
 box(end,rail,0,113.31,0,17.57,.28,24.54);
 sign(end,-.96,111.76,12.26,14.21,1.09,'RUN RUN SHAW SCIENCE BUILDING','#fffdf4','',600,'Arial');
 for(let [k,c] of [...'逸夫科學大樓'].entries())sign(end,6.86,109.66-k*1.57,12.26,1.42,1.43,c,'#fffdf6','',650,'"Songti TC",serif');
 for(let [x,z,w,d,a] of [[62.84,206,12.4,19,.61]]){
  let edge=group(x,0,z,a);
  box(edge,0x313543,0,98.26,0,w,29,d);
  box(edge,rail,0,113,0,w+.54,.28,d+.57)
 }
 const roof=group(85.9,0,183.94,.621,g);
 box(roof,0xdcded9,0,110.51,0,51.31,.67,18);
 for(let s of [-1,1])box(roof,grey,0,111,s*8.94,51,.61,.17);
 box(g,0xe2e0d8,130,101.01,164,51,20.21,12);
 for(let x=0;x<4;x++)rooftopDetail(114+x*10.3,111.32,163.93,9,4);
 // The ribbon follows the graded road. Widths below are real metres.
 const L=shawSpline.getLength(),steps=Math.ceil(L/.58);
 const roadAt=(t,q=0,h=0)=>{
  let u=clamp(t/L),p=shawSpline.getPointAt(u),d=shawSpline.getTangentAt(u),l=hypot(d.x,d.z);
  return [p.x-q*d.z/l,p.y+h,p.z+q*d.x/l]
 };
 const surfP=[],surfF=[],surfC=[],surfU=[];
 const surf=matte(0xffffff,{vertexColors:true,side:T.DoubleSide});
 surf.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 roadUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroadUV=uv;');
  s.fragmentShader='varying vec2 roadUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 t=roadUV;
   float n=fract(sin(dot(floor(t*156.),vec2(17.146,39.288)))*729.591);
   float fading=1.-smoothstep(.01,.19,max(fwidth(t.x),fwidth(t.y)));
   diffuseColor.rgb*=.9+n*(.024+.26*fading);
   if(abs(t.x)>3.56&&abs(t.x)<5.45){
    vec2 p=t*vec2(4.,8.);p.x+=.5*mod(floor(p.y),2.);
    vec2 b=abs(fract(p)-.5);
    diffuseColor.rgb*=1.-(.3*smoothstep(.425,.493,max(b.x,b.y))+.13*fract(sin(dot(floor(p),vec2(53.,132.)))*819.))*fading;
   }
   if(abs(t.x)<3.35)diffuseColor.rgb*=.91+.089*smoothstep(.0,.38,abs(abs(t.x)-1.37));
   if(abs(t.x)>5.4)diffuseColor.rgb*=.86+.23*sin(t.x*3.1+t.y*.24)*cos(t.x+t.y*.89);
  `)
 };
 function band(q,h,r,k,c,start=0,end=L){
  let n=Math.ceil((end-start)/.53);
  for(let j=0;j<=n;j++){
   let u=mix(start,end,j/n),p=surfP.length/3;
   for(let [d,y] of [[q,h],[r,k]]){
    surfP.push(...roadAt(u,d,y));surfU.push(d,u);surfC.push(...C(c).toArray())
   }
   if(j)surfF.push(p-2,p,p-1,p-1,p,p+1)
  }
 }
 band(-3.52,0,3.52,0,0x929097);
 for(let a of [-1,1]){
  band(a*3.51,0,a*3.51,.164,0x827662);
  band(a*3.51,.164,a*3.65,.164,0xc7b5a2);
  band(a*3.65,.164,a*5.54,.164,0xb47969);
  band(a*5.54,.164,a*5.69,.378,0x665a4b);
  band(a*5.69,.378,a*6.45,.365,0x7ea043);
  if(a>0){
   band(6.45,.365,9.36,.38,0x7c9447);
   band(9.36,.38,13.5,-3,0x5b7938)
  }else band(-6.45,.365,-13.5,1.45,0x698247);
  if(a>0)band(13.5,-3.,14.,-14.,0x4b7041);
  band(a*3.32,.009,a*3.4,.009,0xfbe7b3);
  band(a*.053,.011,a*.177,.011,0xf5eee0)
 }
 band(-5.73,.32,-6.45,3.4,0x676858);
 const granite=matte(0xffffff);
 granite.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 rock;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrock=(instanceMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec3 rock;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float grain=fract(sin(dot(floor(rock*138.),vec3(19.03,83.9,72.1)))*691.14);
   float p=sin(rock.y*15.+3.*sin(rock.x*2.3+rock.z*3.27))*sin(rock.z*13.+rock.x*12.);
   diffuseColor.rgb*=.83+.39*grain+.138*p;
  `)
 };
 band(-6.45,3.4,-8,3.54,0x749944);
 for(let j=8;j<93;j+=1.03)for(let k=0;k<7;k++){
  const p=roadAt(j+(k%2)*.44,-5.98-.098*k,.604+.424*k);
  let d=shawSpline.getTangentAt(j/L);
  box(g,pick([0x8f8b83,0x96897b,0x88877b,0x786f67]),...p,.512,.403,1.028,atan2(d.x,d.z),-.088,-.21,granite)
 }
 for(let i=0;i<41;i++){
  let u=i*2.77,d=shawSpline.getTangentAt(u/L);
  for(let a of [-1,1]){
   let p=roadAt(u,3.23*a,.012);
   if(i%3===0){
    box(g,black,...p,.38,.021,.65,atan2(d.x,d.z));
    for(let j=-2;j<=2;j++)box(g,rail,...roadAt(u+j*.108,3.23*a,.028),.365,.018,.041,atan2(d.x,d.z))
   }
  }
 }
 const road=mesh(geometry(surfP,surfF,surfC,surfU),surf,g,false);road.receiveShadow=true;

 let keep=0;
 for(let p of leafCards){
  if(p[0]>74&&p[0]<179&&p[2]>179&&p[2]<244&&p[1]<116)continue;
  leafCards[keep++]=p
 }
 leafCards.length=keep;
 for(let i=0;i<94;i++){
  let u=rand()*L;
  for(let a of [-1,1]){
   let p=roadAt(u,a*(5.8+rand()*.35),.39);
   bush(g,...p,.31+.51*rand(),pick([0x5a823a,0x507938,0x739e43,0x638345]));
   if(a===-1){
    let t=roadAt(u,-7.31,3.36);
    bush(g,...t,1.24+rand()*1.17,pick([0x396045,0x4d793a,0x6a8932]))
   }
  }
 }
 for(let i=0;i<24;i++){
   let [x,y,z]=roadAt(18+3.69*i,-7.84,2.47);
   let h=1.4+rand()*3.6;
   for(let k=0;k<3;k++)bush(g,x+.5*k,y+k*h*.34,z,h*.61,pick([0x234f37,0x446446,0x507643]))
 }
 for(let i=0;i<51;i++){
  let x=73+i*2.32,z=227+rand()*17;
  if(x>=94&&x<=113)continue;
  tree(g,x,H(x,z)-.2,z,9+rand()*10,pick(foliagePalette),.37)
 }
 for(let [u,v,h] of [[13,-8.1,12],[21,-8.4,13],[33,-7.82,10],[45,-8.1,9.4],[66,-7.6,9],[77,-6.9,12],[103,-8,10],[24,12,7],[31,12,7],[51,10,9],[69,11,9],[80,9,12],[104,8,21]]){
   const [x,y,z]=roadAt(u,v,v<0?2.5:-1.28);
   tree(g,x,y,z,h,pick([0x446b48,0x40664a,0x547c55]),.23)
 }
 for(let i=0;i<49;i++){
  const p=roadAt(rand()*L,11+rand()*4,-1.85);
  bush(g,...p,2.55+rand()*1.68,pick(foliagePalette))
 }
 for(let u of [8,30,55,81,102]){
  let [x,y,z]=roadAt(u,-5.34,.13),d=shawSpline.getTangentAt(u/L),b=group(x,y,z,atan2(-d.x,-d.z),g);
  cyl(b,rail,0,3.8,0,.069,7.61,10,.55);cyl(b,rail,0,.451,0,.124,.902,10);
  beam(b,rail,[0,7.47,0],[1.53,7.84,0],.047,.047,true);beam(b,rail,[1.53,7.84,0],[2.39,7.84,0],.047,.047,true);
  box(b,rail,2.3,7.81,0,.75,.1,.36);box(b,light,2.3,7.756,0,.68,.083,.321,0,0,0,bulb)
 }
 for(let a of [-1,1]){
  let [x,y,z]=roadAt(15,a*6.15,.13),b=group(x,y,z,-.21*a,g);
  for(let s of [-1,1])cyl(b,rail,s*.57,.95,0,.034,1.94);
  box(b,black,0,1.41,0,1.52,1.16,.084);
  sign(b,0,1.69,.06,1.45,.236,a<0?'崇 基 學 院':'逸夫科學大樓','#ffffff','#3a4646');
  sign(b,0,1.43,.06,1.43,.152,a<0?'Chung Chi College':'Shaw Science Building','#fff8db','#3a4646');
  sign(b,0,1.09,.06,1.46,.33,'↑    中央校園   Central Campus','#342824','#f7e9cb');
  for(let k=0;k<=4;k++)cyl(b,rail,k*.9*a,.48,1.19,.027,.96);
  for(let h of [.48,.94])beam(b,rail,[0,h,1.19],[a*3.6,h,1.19],.034,.034,true)
 }
 let warn=group(...roadAt(20,-5.36,.149),-.18,g);
 cyl(warn,rail,0,1.11,0,.041,2.24);
 const plate=tileTexture(256,256,c=>{
  for(let [k,col] of [[0,'#af2826'],[1,'#fff9e2']]){
   c.beginPath();c.moveTo(128,10+k*45);c.lineTo(251-39*k,226-22*k);c.lineTo(5+39*k,226-22*k);c.closePath();
   c.fillStyle=col;c.fill()
  }
  c.strokeStyle='#292e38';c.lineWidth=20;c.beginPath();c.moveTo(158,187);c.lineTo(98,158);c.lineTo(150,130);c.lineTo(122,99);c.stroke()
 });
 let warning=mesh(new T.PlaneGeometry(1.02,1.02),matte(0xffffff,{map:plate,alphaTest:.48}),warn);warning.position.set(0,2.27,.06);
 for(let i=0;i<100;i++){
  let x=110+rand()*52,z=211+rand()*16;
  let y=H(x,z);
  if(z<219&&x>118||x<113)continue;
  bush(g,x,y-.45,z,2.1+rand()*2.1,pick(foliagePalette))
 }
 for(let i=0;i<69;i++){
  let [x,y,z]=roadAt(14+rand()*75,-6.48,3.2);
  for(let k=0;k<3;k++)bush(g,x+.41*k,y+k*1.28,z,1.74+rand()*.831,pick([0x2e4f27,0x48623a,0x556e38]))
 }
 // Low clipping hedge and small clumps along the outside of the bend.
 for(let i=0;i<203;i++){
  let p=roadAt(4+i*.344,6.61+rand()*.25,.397);
  let h=.38+rand()*.132;
  addCard(g,p[0],p[1]+h*.54,p[2],.65,h,pick([0x4f7b24,0x50902c,0x709f2c]),i*.711,1,true)
 }
 let foliageVerts=[],colors=[];
 for(let i=0;i<2600;i++){
  const p=roadAt(7+rand()*43,6.05+rand()*3.35,.394),color=C(pick([0x638734,0x81983f,0x91b344,0x466a29]));
  let a=i*2.41;
  for(let j=0;j<4;j++){
   let q=a+j*1.57,d=.052+.19*rand();
   foliageVerts.push(...p,p[0]+cos(q)*d,p[1]+.048+rand()*.17,p[2]+sin(q)*d,p[0]-.047*sin(q),p[1],p[2]+.047*cos(q));
   for(let m of [.51,1.46,.63])colors.push(color.r*m,color.g*m,color.b*m)
  }
 }
 mesh(geometry(foliageVerts,null,colors),matte(0xffffff,{side:T.DoubleSide,vertexColors:true}),g,false);
 for(let i=0;i<55;i++){
   const p=roadAt(9+i*.67,8.91+rand()*.68,.07);
   bush(g,...p,1.33+rand()*.77,pick(foliagePalette))
 }
 for(let [u,v,h] of [[26.6,8.2,13.3],[29.5,8.6,11.3],[88,8.43,14.62]]){
   let [x,y,z]=roadAt(u,v,.35);
   let A=[x,y,z];
   for(let j=1;j<12;j++){
     let t=j/11,B=[x+.76*t+.16*sin(j*1.2),y+h*t,z+.17*cos(j*.89)];
     beam(g,j%3?0xaaa08b:0x8b8978,A,B,.145-.093*t,.125,true);
     if(j>5)for(let k=0;k<3;k++){
       let a=j*2.27+k*2.09,l=(.42+1.34*rand())*(1.1-.41*t);
       let C=[B[0]+sin(a)*l,B[1]+.81+rand(),B[2]+cos(a)*l];
       beam(g,0x756f5a,B,C,.027,.021,true);
       addCard(g,...C,l*.71+.39,.88+rand()*.47,pick([0x30634b,0x3f6149,0x728264,0x698351]),j,1,true)
     }
     A=B;
   }
 }
 seed=old;fernSeed=oldF
}
