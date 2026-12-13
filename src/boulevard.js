// Central campus from the library forecourt towards the Science Centre.
// +Z along the Mall, +X to the north. All street furniture uses the same local axes.
function boulevardIII(){
 const last=seed,oldFern=fernSeed;seed=730341;fernSeed=99231;
 const g=group(-175,102,112,PI/2);
 const stoneWhite=0xe3e1db,marble=0xd0cec3,steel=0x9ba4a5,iron=0x3d4549,ink=0x222d31,wood=0xa2704c;
 const b=(...args)=>box(g,...args),pole=(...args)=>cyl(g,...args),line=(...args)=>beam(g,...args);
 const glow=matte(0xfff1d0,{emissive:0xffcea1,emissiveIntensity:.61});
 glow.onBeforeCompile=s=>{
  s.uniforms.blHour=night;
  s.fragmentShader='uniform float blHour;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=.085+smoothstep(0.,.55,blHour)*2.35;')
 };
 const light=(x,y,z,w,h,d)=>b(0xffe0ab,x,y,z,w,h,d,0,0,0,glow);
 // A second layer of perforated shadows stands in for the fine leaves that the cascaded
 // shadow atlas cannot resolve. Its direction follows the current environment.
 const leaf=tileTexture(1024,1024,(c,w,h)=>{
  c.fillStyle='#fff';c.fillRect(0,0,w,h);
  for(let i=0;i<115;i++){
   let x=rand()*w,y=rand()*h;
   for(let j=0;j<12;j++){
    let a=j*2.4,r=75*rand(),u=x+sin(a)*r,v=y+cos(a)*r;
    for(let l=0;l<17;l++){
     let a=rand()*TAU,r=rand()*26;
     c.fillStyle=l%3?'#151d21d5':'#26313592';c.beginPath();
     c.ellipse(u+r*cos(a),v+r*sin(a),2+rand()*5,7+rand()*5,a,0,TAU);c.fill()
    }
   }
  }
 });
 leaf.wrapS=leaf.wrapT=T.RepeatWrapping;
 // A paired square meander, photographed on the paving at the library end.
 const inlay=tileTexture(512,512,(c,w,h)=>{
  c.fillStyle='#242424';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=45;
  for(let k of [-1,0,1]){
   c.beginPath();c.moveTo(-40+k*w,50);c.lineTo(463+w*k,50);c.lineTo(463+w*k,462);c.lineTo(50+w*k,462);
   c.lineTo(50+w*k,157);c.lineTo(354+w*k,157);c.lineTo(354+w*k,354);c.lineTo(158+w*k,354);c.lineTo(158+w*k,260);
   c.lineTo(256+w*k,260);c.stroke()
  }
 });
 inlay.wrapS=inlay.wrapT=T.RepeatWrapping;
 const grit=tileTexture(768,768,(c,w,h)=>{
  let im=c.createImageData(w,h),p=im.data;
  for(let i=0;i<p.length;i+=4){
   let v=clamp(180+27*(randn()+randn())+(rand()<.079?randn()*67:0),0,255);
   p[i]=v;p[i+1]=v;p[i+2]=v;p[i+3]=255
  }
  c.putImageData(im,0,0)
 });grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.anisotropy=8;
 function apply(m,key,vert,frag,hook,params){
  m.customProgramCacheKey=()=>key;
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{blNight:night,blSun:skyU.solar,blShadow:{value:leaf},blGrit:{value:grit}},params);
   s.vertexShader='varying vec3 blPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vert);
   s.fragmentShader=`varying vec3 blPos;uniform vec3 blSun; uniform float blNight;uniform sampler2D blShadow,blGrit;
   float blHash(vec2 p){vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));v+=dot(v,v.yzx+31.13);return fract((v.x+v.y)*v.z);}
   `+frag+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+hook)
  };return m
 }
 const road=apply(matte(0xffffff),'blPlaza','blPos=vec3(position.x,0.,-position.y+104.5);',`
 uniform sampler2D blKey;
 float blLine(float p,float w,float a){return 1.-smoothstep(w,w+a,abs(p));}
 `,`
 vec2 p=blPos.xz; float x=abs(p.x);
 if(p.x>14.52&&p.y> -8.81&&p.y<28.67)discard;
 // Dry exposed aggregate. All grain is fixed in paving coordinates and filtered
 // through mip levels, including at a shallow angle during an eye-level walk.
 vec2 tile=vec2(.88,.61),q=p/tile;
 vec2 id=floor(q),aa=max(fwidth(p),vec2(.00065));
 vec2 edge=abs(fract(q+.5)-.5)*tile;
 vec2 line=1.-smoothstep(vec2(.0014),.62*aa+.0039,edge);
 vec2 hi=1.-smoothstep(vec2(.005),aa+.008,edge);
 float mark=blHash(id+vec2(6.53,1.64));
 vec2 turn=mat2(.799,.601,-.601,.799)*p;
 float fines=texture2D(blGrit,p*.327).r-.466;
 float chips=texture2D(blGrit,turn*.152).r-.466;
 float sand=texture2D(blGrit,p*.075).r-.466;
 float weather=texture2D(blGrit,turn*.0086).r-.466;
 float dust=texture2D(blGrit,p*.0028).r-.466;
 float joint=1.-smoothstep(.007,.052+aa.x*.23,min(edge.x,edge.y));
 float v=.296+.058*mark+.325*fines+.393*chips+.18*sand+.062*weather+.076*dust;
 v-=.067*smoothstep(.11,.22,-chips)*smoothstep(.02,.12,-sand);
 v*=1.-(.084+.053*mark)*joint;
 vec3 stone=vec3(.953,.975,.998)*clamp(v,.122,.67);
 stone+=vec3(.006,.002,-.007)*sin(mark*26.+sand*.21);
 if(x<6.16&&p.y>10.){
  float motif=blHash(floor(p/vec2(1.76,1.22)));
  float variation=blHash(floor(p/vec2(.88,1.22))+vec2(3.,1.));
  stone*=motif>.835?1.25:mix(.917,1.057,variation);
 }
 if(x>6.16&&x<7.92&&p.y>9.76){
  float k=texture2D(blKey,vec2(x/.88,p.y/.915)).r;
  stone*=.756+1.542*k;
 }
 if(abs(p.y-9.15)<.62&&x<8.8)stone*=.764+1.53*texture2D(blKey,vec2(p.x/1.1,p.y/1.22)).r;
 if(x>8.8&&x<9.2){
  vec2 t=vec2((x-8.8)/.10,p.y/.122);
  float dotD=length(fract(t)-.5);
  float dotM=1.-smoothstep(.062,.08+min(.2,length(aa)*4.),dotD);
  stone*=.91-.71*dotM*(1.-smoothstep(.05,.18,length(aa)));
  stone*=1.-.8*blLine(x-9.,.006,aa.x)*(1.-smoothstep(.16,.42,length(aa)));
 }
 vec2 fade=vec2(.016)/(aa+vec2(.016));
 stone*=1.+.052*max(hi.x*fade.x,hi.y*fade.y)-.69*max(line.x*fade.x,line.y*fade.y);
 float s=p.y-25.;
 float dist=abs(mod(s+6.,12.)-6.);
 float planter=length(max(vec2(abs(x-12.5)-2.41,dist-4.2),0.));
 float reach=smoothstep(17.,22.,p.y)*(1.-smoothstep(210.,216.,p.y));
 stone*=1.-.43*exp(-planter*3.1)*reach;
 vec2 projPt=p+vec2(-blSun.z,blSun.x)*vec2(6.9,7.1);
 float d=length(vec2(abs(projPt.x)-12.5,mod(projPt.y-19.,12.)-6.));
 float sh=(1.-smoothstep(3.05,5.96,d))*reach;
 float leaves=texture2D(blShadow,(p+sin(p.yx*.35)*.36)*.091).r;
 float shade=(.17+.47*(1.-leaves))*sh*(1.-smoothstep(.25,1.,blNight));
 stone*=mix(vec3(1.),vec3(.142,.236,.393),shade);
 float aaLamp=abs(mod(s-4.7+12.,24.)-12.);
 float spot=.45*exp(-1.42*abs(x-9.8))*reach*(1.-smoothstep(3.9,4.98,dist))+exp(-.085*((x-9.53)*(x-9.53)+aaLamp*aaLamp))*reach;
 float stepAO=length(max(vec2(x-7.,abs(p.y)-5.),0.));
 stone*=1.-.38*exp(-stepAO*4.);
 float pots=length(max(vec2(abs(x-8.37)-.93,abs(p.y-4.44)-.17),0.));
 stone*=1.-.64*exp(-pots*3.54);
 stone*=1.-.46*exp(-5.*length(vec2(x-7.76,p.y+1.1)));
 stone*=1.-.37*exp(-3.56*length(vec2(x-9.59,aaLamp)))*reach;
 stone*=1.-.28*smoothstep(10.2,18.4,x);
 spot+=.62*exp(-.2*pow(max(0.,x-6.),2.)-.25*(p.y-5.45)*(p.y-5.45));
 totalEmissiveRadiance+=stone*vec3(.44,.225,.071)*spot*smoothstep(.0,.6,blNight);
 diffuseColor.rgb=stone;
 `,{blKey:{value:inlay}});
 const plaza=mesh(new T.PlaneGeometry(44,243),road,g,false);plaza.receiveShadow=true;plaza.rotation.x=-PI/2;plaza.position.set(0,.15,104.5);
 const trim=apply(matte(0xf7f4ec),'blStone',`
 #ifdef USE_INSTANCING
 blPos=(instanceMatrix*vec4(position,1.)).xyz;
 #else
 blPos=position;
 #endif
 `,'',`
 vec2 st=blPos.xz+blPos.y*vec2(.087,1.);
 float tone=texture2D(blGrit,st*.43).r;
 diffuseColor.rgb*=.84+tone*.29;
 `);
 function slab(c,x,y,z,w,h,d){b(c,x,y,z,w,h,d,0,0,0,trim)}
 // Project the opposite tree line onto the glass as the camera moves. The view of
 // the foyer is behind the reflection and has independent ceiling coves and jambs.
 const sheets=new T.PlaneGeometry(1,1);
 const smoked=apply(matte(0xffffff),'blPane',`
 blPos=(instanceMatrix*vec4(position,1.)).xyz;
 `,'',`
 vec3 eye=vec3(112.-cameraPosition.z,cameraPosition.y-102.,cameraPosition.x+175.);
 vec3 ray=normalize(blPos-eye);
 bool portal=blPos.z< -11.||blPos.z>225.||abs(blPos.z-164.82)<.3||abs(blPos.z-120.86)<.3;
 vec2 dir=portal?ray.xy:ray.zy;
 vec2 wall=portal?blPos.xy:blPos.zy;
 float view=portal?abs(ray.z):abs(ray.x);
 vec2 film=wall+dir/max(.12,view)*12.;
 vec2 room=wall+dir/max(.18,view)*1.85;
 float n=texture2D(blShadow,film/17.).r;
 float branches=1.-smoothstep(3.,5.8,abs(film.y-6.1)+sin(film.x*.57)*.95);
 vec3 sky=mix(vec3(.55,.71,.79),vec3(.13,.27,.43),smoothstep(4.,25.,film.y));
 sky=mix(sky,vec3(.075,.094,.087),1.-smoothstep(.5,2.,film.y));
 sky=mix(sky,vec3(.047,.161,.107)*(.57+n*.82),branches*(1.-.42*n));
 sky*=mix(vec3(1.),vec3(.17,.21,.37),blNight);
 vec2 j=fract(room/vec2(1.4,3.31));
 float ceilLight=smoothstep(.815,.85,j.y)*(1.-smoothstep(.865,.91,j.y))*step(.24,j.x);
 float dark=blHash(floor(wall/vec2(3.33,3.38)));
 vec3 lobby=vec3(.099,.133,.137)*(.48+dark*.78);
 lobby*=.64+.36*step(.07,j.x);
 float lighted=portal&&abs(blPos.x)<3.7?1.:step(.57,dark);
 float lightOn=lighted*(.126+.56*smoothstep(0.,.71,blNight));
 vec3 amber=vec3(1.,.556,.236);
 totalEmissiveRadiance+=amber*lightOn*(.41+ceilLight*1.23);
 diffuseColor.rgb=lobby+sky*(.27+.36*pow(1.-view,2.));
 `);
 const pane=(x,y,z,w,h,a=0)=>put(g,sheets,0xffffff,x,y,z,w,h,1,0,a,0,smoked);
 function label(x,y,z,w,h,zh,en,rotation=0,tone='#272421'){
  for(let [t,H,Y] of [[zh,h,y],[en,h*.55,y-h*.83]]){
   let m=sign(g,x,Y,z,w,H,t,tone,'',670);m.rotation.y=rotation
  }
 }
 // Library portal, white ceramic rain screen and the setback upper storeys.
 slab(stoneWhite,-8.64,3.78,-16.48,5.21,7.27,.27);
 label(-8.64,3.87,-16.305,3.43,.567,'大 學 圖 書 館','UNIVERSITY LIBRARY');
 for(let i=-40;i<=40;i++){
  let x=i*.407;
  if([14,12,8,4.7].some(u=>abs(abs(x)-u)<.34)||abs(x)<3.63)continue;
  b(0xb4b2aa,x,3.71,-16.758,.013,7,.041)
 }
 for(let h of [1.97,5.57])for(let i of [-14,-12,-4.7,4.7,8,12,14]){
  pane(i,h,-16.54,.525,3.09);
  for(let k of [-1,0,1])b(steel,i,h+k*.825,-16.51,.57,.034,.052)
 }
 for(let i=0;i<18;i++)b(0xc9c9bd,0,7.42+.119*i,-15.77,34.92,.045,.062,0,.19);
 // Repeating paired openings sit inside the projecting white ceramic fins.
 const bay=35.88/23;
 b(0xebeae3,0,13.62,-15.965,35.88,8.15,.127);
 for(let j=0;j<23;j++){
   const x=(j-11)*bay;
   slab(0xf3f2eb,x,13.63,-15.664,.345,8.23,.63);
   for(let s of [-1,1]){
    b(0xeae9e4,x+.554*s,13.62,-15.589,.472,8.24,.763,s*.147);
    b(0xc9c9c1,x+.34*s,13.66,-15.711,.035,8.18,.375);
    for(let k of [11.92,15.13]){
      b(0x263443,x+.246*s,k,-15.872,.204,2.384,.046);
      b(0xd9d5c7,x+.246*s,k-1.187,-15.774,.221,.062,.264);
      b(0x425565,x+.246*s,k+.163,-15.824,.177,.028,.063)
    }
   }
   for(let [h,d] of [[10.081,1.14],[13.54,.829],[16.997,1.49]])slab(0xecebe4,x,h,-15.61,bay-.006,d,.656)
 }
 b(0x909996,0,18.385,-29.78,31.73,1.262,12.45);
 b(0xe0e0d9,0,18.931,-27.51,29.8,.223,8.13);
 b(0xb1b6b5,0,19.61,-36.7,23.81,11.6,23.7);
 b(stoneWhite,0,24.85,-34.7,24.2,4.73,21.2);
 for(let i=-8;i<=8;i++){
  let x=i*1.37;
  if(abs(i)!==1){
   pane(x,24.77,-24.032,1.04,2.93);
   b(steel,x,24.78,-23.97,.044,2.96,.082);
   b(steel,x,24.65,-23.97,1.07,.049,.082)
  }
  b(0xe4e5df,x+.69,24.88,-24.02,.13,4.66,.26);
 }
 for(let i=0;i<24;i++)pane(-11.53+i,21.94,-24.78,.917,1.08);
 for(let x of [-9,-7,6.2,9.7])pole(steel,x,27.76,-29,.033,1.98,8);
 for(let i=-3;i<3;i++){
  let x=(i+.5)*1.08;
  pane(x,2.44,-15.855,1.069,4.54);
  b(iron,x-.54,2.42,-15.805,.067,4.58,.114);
  b(steel,x,1.29,-15.734,1.085,.052,.02);
  if(abs(x)<2.12)b(0xe1c393,x-Math.sign(x)*.34,1.46,-15.645,.039,.615,.063)
 }
 for(let x of [-3.31,3.31]){
  b(stoneWhite,x,2.47,-15.46,.225,4.68,.76);
  light(x,2.4,-15.047,.032,4.25,.05)
 }
 b(iron,0,3.27,-15.786,6.45,.104,.13);
 slab(stoneWhite,0,4.641,-14.67,7.01,.36,3.28);
 b(0x754335,0,4.436,-14.67,6.91,.064,3.1);
 light(0,4.376,-13.337,6.71,.031,.087);
 for(let j=-3;j<=3;j++)light(j*.96,4.379,-14.24,.127,.067,.127);
 for(let s of [-1,1]){
  for(let i=0;i<7;i++){
   let x=s*(5.1+i*1.43),h=1.47+rand()*1.6;
   for(let d=0;d<3;d++)addCard(g,x,.41+h*.48,-13.31,.37,h*.56,0x26614b,0,1,true)
  }
  slab(marble,s*10.41,.317,-13.25,11.93,.331,1.47);
  for(let i=0;i<3;i++)b(iron,s*4.1,.7,-13.9+2.1*i,.045,1.08,.045);
  line(iron,[4.1*s,1.25,-13.9],[4.1*s,1.25,-9.7],.033,.033,true)
 }
 // Relief lines and small bullnoses on the original granite plinth.
 for(let i=0;i<4;i++){
  let z=5.009-i*.37,y=.205+i*.16,w=13.98-i*.72;
  b(0x81796f,0,y-.062,z+.014,w,.031,.031);
  slab(0xece5db,0,y-.006,z,w,.05,.037);
  for(let j=-5;j<=5;j++)b(0x8c867c,j*w/11,y-.042,z+.022,.007,.13,.012)
 }
 // The Pi Ch'iu, Sui Loong Pao and Chinese Studies elevations follow their
 // surveyed faces. The panels sit outside the older map-derived window strips.
 function front(s,dist,z0,z1,levels,h,w,count,name,en,mid,gate){
  const x=dist*s,a=-s*PI/2,span=z1-z0,dz=span/count,L=levels*h,center=(z0+z1)*.5;
  b(stoneWhite,x, L*.5+.15,center,.32,L,span);
  for(let k=0;k<levels;k++){
   let low=.15+k*h;
   b(stoneWhite,x-s*.31,low+h-.16,center,.86,.411,span);
   b(0x8d9691,x-s*.33,low+h-.406,center,.76,.058,span);
   for(let j=0;j<count;j++){
    let z=z0+dz*(j+.5),rise=k===0?.22:.713;
    let dh=h-.51-rise,y=low+rise+dh*.5;
    pane(x-s*.187,y,z,dz-.12,dh,a);
    b(iron,x-s*.215,y+dh*.197,z,.052,.052,dz-.06);
    for(let n=1;n<w;n++)b(iron,x-s*.23,y,z+dz*(n/w-.5),.092,dh,.042);
    b(0xb2b1a9,x-s*.25,low+rise,z,.326,.093,dz);
    b(stoneWhite,x-s*.31,low+h*.5,z-dz*.5,.755,h,j%3?.168:.41);
   }
  }
  b(0xdadad2,x-s*.24,L+.39,center,.85,.72,span+.22);
  let entry=gate;
  if(!entry)return;
  for(let u of [-1,1]){
   b(stoneWhite,x-s*.52,1.88,entry+u*3.32,1.07,3.53,.347);
   b(0x8d8c86,x-s*.67,.271,entry+u*3.32,1.26,.28,.617)
  }
  b(stoneWhite,x-s*1.12,3.51,entry,2.94,1.02,7.21);
  b(0x704735,x-s*1.12,2.957,entry,2.91,.1,7.12);
  label(x-s*2.615,3.701,entry,mid,.377,name,en,a);
  light(x-s*2.45,2.899,entry,.075,.061,6.81);
  light(x-s*1.31,2.899,entry,.075,.061,6.81);
  b(ink,x-s*.77,1.582,entry,.162,2.82,6.25);
  for(let j=-3;j<3;j++){
   let z=entry+j+.5;
   pane(x-s*.864,1.55,z,.948,2.72,a);
   b(steel,x-s*.882,1.54,z-.48,.052,2.71,.047);
   b(steel,x-s*.933,1.34,z,.04,.05,.985);
   b(0xd5be98,x-s*1.007,1.21,z-.35,.063,.59,.033)
  }
 }
 front(1,17.91,38.22,62.51,4,3.39,3,8,'兆 龍 樓','SUI LOONG PAO BUILDING',2.92,54.42);
 front(1,17.98,70.5,163.88,4,3.23,4,28,'碧 秋 樓',"PI CH’IU BUILDING",2.56,115.06);
 front(-1,16.76,33.92,80.66,2,3.54,3,14,'中 國 文 化 研 究 所','INSTITUTE OF CHINESE STUDIES',3.91,55);
 front(-1,14.11,84.44,102.36,3,3.78,4,5);
 front(-1,14.11,108.77,115.8,4,3.57,3,2);
 // Lamp globes are mounted above the banners. Share each woven banner texture.
 const posters=['文物館','藝文展','圖書館'].map((text,i)=>{
  let map=tileTexture(224,640,(c,w,h)=>{
   c.fillStyle=['#394353','#734165','#32655d'][i];c.fillRect(0,0,w,h);
   for(let j=0;j<7;j++){
    c.beginPath();c.moveTo(0,h);for(let u=0;u<230;u+=6)c.lineTo(u,h-j*57-23*sin(u*.027+j*.74)-rand()*23);
    c.lineTo(w,h);c.fillStyle=['#8bc6bb69','#e5b26371','#9bb86672'][i];c.fill()
   }
   c.fillStyle='#fff7df';c.font='bold 33px serif';c.fillText('CUHK',18,45);
   c.fillStyle='#ffe9bf';c.fillRect(20,66,178,2);
   c.font='bold 103px serif';[...text].forEach((ch,k)=>c.fillText(ch,34+k*24,176+k*142));
   c.font='bold 21px sans-serif';c.fillText(['ART MUSEUM','EXHIBITIONS','LIBRARY'][i],20,599);
  });
  return matte(0xffffff,{map,side:T.DoubleSide})
 });
 const lampAura=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{blNight:night},
  vertexShader:`varying vec2 uvLamp;
  void main(){
   vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
   p.xy+=position.xy*2.35;
   p.z+=.18;
   gl_Position=projectionMatrix*p;
   uvLamp=position.xy*2.;
  }`,
  fragmentShader:`varying vec2 uvLamp;uniform float blNight;
  void main(){
   float d=length(uvLamp);
   float aura=(.36*exp(-d*3.75)+.44*exp(-d*d*19.))*(1.-smoothstep(.72,1.,d));
   gl_FragColor=vec4(vec3(.99,.501,.133),aura*smoothstep(.03,.42,blNight));
  }`
 });
 function streetLamp(x,z,twin,banner=-1){
  let h=twin?4.17:3.65;
  pole(iron,x,h*.5+.1,z,.061,h,10,.71);
  pole(ink,x,.374,z,.11,.45);pole(iron,x,.178,z,.174,.064);
  for(let y of [.25,.543,h-.19,h+.06])pole(steel,x,y,z,.082,.034);
  if(banner>=0){
   let u=x+Math.sign(x)*.415;
   put(g,sheets,0xffffff,u,h-1.27,z,.696,1.974,1,0,0,0,posters[banner]);
   for(let y of [h-.259,h-2.276])line(iron,[x,y,z],[x+Math.sign(x)*.818,y,z],.017,.017,true)
  }
  if(twin)b(ink,x,h+.034,z,1.05,.056,.064);
  for(let j of twin?[-1,1]:[0]){
   let u=x+j*.5;
   if(j)line(ink,[x,h-.41,z],[u,h+.044,z],.023,.023,true);
   pole(ink,u,h+.1,z,.108,.126,12,1.23);
   pole(steel,u,h+.147,z,.153,.051,12);
   put(g,sheets,0xffffff,u,h+.332,z,1,1,1,0,0,0,lampAura);
   put(g,roundest,0xfffffc,u,h+.332,z,.212,.221,.212,0,0,0,glow);
   pole(0xbfc8c2,u,h+.34,z,.214,.02,16);
  }
 }
 // Creases down the leaves and petal cups catch the light at eye level.
 const pp=[],cc=[],ff=[];
 function blade(x,y,z,a,len,rise,width,c){
  let i=pp.length/3,dx=len*sin(a),dz=len*cos(a),px=width*cos(a),pz=-width*sin(a);
  pp.push(x,y,z,x+dx*.48-px,y+rise*.87,z+dz*.48-pz,x+dx*.51,y+rise*.75,z+dz*.51,
          x+dx*.48+px,y+rise*.87,z+dz*.48+pz,x+dx,y+rise,z+dz);
  for(let f of [.39,.81,.68,.92,1.18])cc.push(c.r*f,c.g*f,c.b*f);
  ff.push(i,i+1,i+2,i,i+2,i+3,i+4,i+2,i+1,i+4,i+3,i+2)
 }
 const greens=[0x3d763b,0x85a137,0x497b30,0x618431,0x375e35,0x6e9035].map(C);
 const reds=[0xe73545,0xc9142e,0xff654d,0xff9470,0xe2352f,0xf8344d].map(C);
 function blossom(x,y,z,h){
  let top=y+h,c=pick(reds);
  for(let j=0;j<6;j++)blade(x,y,z,j*2.4,.04+rand()*.09,h*(.38+rand()*.5),.032,pick(greens));
  for(let j=0;j<5;j++)blade(x,top-.057,z,j*1.26,.053,.021+rand()*.039,.03,c);
  blade(x,top-.057,z,.1,.013,.06,.014,C(0xffd967))
 }
 function bouquet(x,z,s=1){
  let y=.15;
  pole(0xab6044,x,y+s*.257,z,.201*s,.514*s,16,1.58);
  pole(0xc77650,x,y+s*.477,z,.337*s,.086*s,16);
  pole(0x4c3023,x,y+s*.521,z,.301*s,.028*s,12);
  for(let j=0;j<43;j++){
   let r=rand()*.282*s,a=j*2.4;
   blossom(x+r*sin(a),y+.531*s,z+r*cos(a),s*(.36-r*.51+rand()*.148))
  }
 }
 function seat(s,z){
  let x=s*9.716;
  for(let j of [-1,1]){
   b(iron,x,.37,z+j*.83,.441,.43,.08);
   b(iron,x,.181,z+j*.83,.471,.046,.161);
   line(iron,[x+.19*s,.403,z+j*.83],[x+.34*s,1.038,z+j*.83],.061,.07)
  }
  for(let i=-2;i<=2;i++)b(i%2?0xb07d50:0x986240,x+.103*i,.593,z,.091,.056,2.18);
  for(let i=0;i<3;i++)b(wood,x+s*(.233+i*.025),.745+i*.117,z,.079,.103,2.18,0,0,-.14*s)
 }
 for(let s of [-1,1]){
  streetLamp(7.76*s,-1.1,true);
  streetLamp(9.113*s,12.63,true,2);
  for(let i=0;i<3;i++)bouquet(s*(7.54+.833*i),4.61-i*.17,1.01-i*.063);
  for(let j=0;j<16;j++){
   let z=25+j*12,x=12.5*s;
   slab(marble,10.2*s,.461,z,.23,.184,8.38);
   for(let t of [-1,1])slab(marble,12.6*s,.44,z+t*4.085,4.54,.131,.213);
   for(let i=0;i<7;i++){
    let a=i*2.4,l=.27+rand()*.69;
    line(0x644936,[x,.69,z],[x+l*sin(a),.468,z+l*cos(a)],.066,.058,true);
   }
   let a=s*.394+randn()*.25;
   line(0x574037,[x+.046,1.401,z],[x+sin(a)*1.08,2.75,z+cos(a)*.91],.136,.127,true);
   line(0x544438,[x+sin(a)*1.08,2.75,z+cos(a)*.91],[x+sin(a)*2.91,4.68,z+cos(a)*1.79],.094,.094,true);
   for(let i=0;i<27;i++){
    let u=s*(10.59+rand()*.12),v=z-3.81+i*.3;
    addCard(g,u,.667,v,.421,.298,0x638633,0,1,true);
    for(let j=0;j<3;j++)blade(u-.19*s,.535,v,rand()*TAU,.124,.18+rand()*.24,.052,pick(greens));
    if((j%3===0||i<4||i>22)&&rand()<.8)blossom(u-.14*s,.773,v,.221)
   }
   if(j%2===0)streetLamp(9.59*s,z+4.7,j%4===0,(j/2+(s===1?1:0))%3);
   if(j%3===0&&j!==15)seat(s,z-1.12)
  }
  for(let z of [15,44,80,110,147,182,211]){
   slab(marble,s*9.83,.445,z+2,.858,.59,4.91);
   for(let j=0;j<18;j++){
    let v=z-.14+j*.248;
    addCard(g,s*9.554,.703,v,.43,.287,0x709747,0,1,true);
    blossom(s*(9.57+rand()*.121),.797,v,.182+rand()*.179)
   }
  }
 }
 libraryGarden({g,b,slab,pane,line,pole,light,bouquet,streetLamp,blade,blossom,grit});
 const garden=mesh(geometry(pp,ff,cc),matte(0xffffff,{side:T.DoubleSide,vertexColors:true}),g,false);
 garden.receiveShadow=true;
 // The projecting lecture theatre and the deep stairs close the far end.
 // The shield is a small original phoenix silhouette in the campus colours.
 for(let j=0;j<15;j++){
  let h=.17+j*.142;
  slab(marble,0,h*.5,222+j*.361,23.95,h,.369);
  b(0xb0aa9e,0,h-.054,221.811+j*.361,23.87,.03,.018)
 }
 b(marble,0,1.069,246.1,24,2.161,37.79);
 b(0x404349,0,4.91,239.49,10.82,6.72,4.74);
 b(0x64696e,0,9.92,239.11,18.72,5.53,14.71);
 b(0xbdbbb3,0,6.632,238.23,19.26,1.043,14.93);
 slab(stoneWhite,0,8.69,231.49,19.42,1.229,.755);
 slab(stoneWhite,0,13.92,232.47,19.58,1.04,3.53);
 b(0xd7d8d2,0,12.07,231.34,5.14,3.57,.61);
 for(let i=-2;i<=2;i++){
  let x=i*4.689+2.29;
  if(i===2)continue;
  b(stoneWhite,x,10.6,231,.52,7.66,1.24);
  b(stoneWhite,x,6.31,237.7,.52,1.14,14.67);
  line(stoneWhite,[x,14.09,231],[x,16.838,242],.33,.33)
 }
 const shield=tileTexture(512,512,(c,W,H)=>{
  c.fillStyle='#dda83e';c.strokeStyle='#672969';c.lineWidth=6;
  let path=new Path2D('M117 18 H395 V209 Q388 336 256 397 Q123 336 117 209 Z');
  c.fill(path);c.stroke(path);
  c.fillStyle='#58245c';
  c.fill(new Path2D('M178 166 L206 143 Q223 117 242 137 Q263 147 273 158 Q342 125 344 52 Q367 168 284 195 Q355 186 360 119 Q373 209 275 227 Q258 275 202 269 Q144 257 157 193 Q171 239 212 223 Q254 197 223 165 L210 156 Z'));
  c.lineWidth=12;c.lineCap='round';
  for(let j=0;j<4;j++){
   c.beginPath();c.moveTo(267+j*12,223);c.bezierCurveTo(324+j*14,258,251+j*6,291,229+j*8,316);c.stroke()
  }
  c.fillStyle='#e4b759';c.fillRect(38,383,436,87);c.strokeRect(38,383,436,87);
  c.fillStyle='#4d1641';c.font='bold 57px serif';c.textAlign='center';c.fillText('博 文 約 禮',256,448)
 });
 put(g,sheets,0xffffff,0,11.944,230.95,3.24,3.24,1,0,PI,0,matte(0xffffff,{alphaTest:.2,map:shield}));
 for(let s of [-1,1]){
  line(steel,[11.5*s,1.16,221.91],[11.5*s,3.14,227.16],.039,.039,true);
  for(let j=0;j<6;j++)pole(steel,11.5*s,.653+j*.405,222+j*1.08,.041,1.069,8);
  for(let j=0;j<3;j++)light(3.68*s,6.058,232+j*1.7,.16,.06,.16)
 }
 // Localised school directory, built from the actual order of the buildings.
 const guide=tileTexture(768,896,(c,w,h)=>{
  c.fillStyle='#eceadf';c.fillRect(0,0,w,h);
  c.fillStyle='#433050';c.fillRect(0,0,w,141);
  c.fillStyle='#fff9ec';c.font='bold 57px serif';c.fillText('中央校園',54,76);
  c.font='26px serif';c.fillText('CENTRAL CAMPUS    /    CUHK',55,115);
  c.fillStyle='#c0d0a6';c.fillRect(42,173,678,296);c.fillStyle='#fffcf0';c.fillRect(42,301,678,57);
  c.fillStyle='#66536e';
  for(let [x,y,w,h] of [[58,245,82,158],[171,208,64,79],[261,208,241,79],[569,208,80,79],[163,373,112,47],[286,373,81,72],[559,372,79,68],[648,251,55,127]])c.fillRect(x,y,w,h);
  c.fillStyle='#87412a';c.font='bold 30px serif';c.textAlign='center';c.fillText('百 萬 大 道',377,339);
  c.textAlign='left';c.fillStyle='#2e3434';
  let items=[['大學圖書館','University Library'],['仲門','Gate of Wisdom'],['中國文化研究所','Institute of Chinese Studies'],['碧秋樓','Pi Ch’iu Building'],['科學館','Science Centre']];
  items.forEach(([zh,en],i)=>{
   let y=550+i*66;c.font='bold 31px sans-serif';c.fillText(zh,50,y);c.font='25px sans-serif';c.fillText(en,324,y);c.fillRect(49,y+18,665,1)
  })
 });
 const notice=tileTexture(768,896,(c,w,h)=>{
  c.fillStyle='#3d4139';c.fillRect(0,0,w,h);
  c.fillStyle='#fbf4de';c.font='bold 48px serif';c.fillText('校園活動',40,71);
  c.font='26px serif';c.fillText('CAMPUS EVENTS',468,67);
  for(let i=0;i<6;i++){
   let x=27+(i%3)*239,y=110+floor(i/3)*382;
   c.fillStyle=['#bc8143','#546889','#d34d38','#328179','#886384','#265263'][i];
   c.fillRect(x,y,226,357);
   c.fillStyle='#ffdea9bb';c.beginPath();c.arc(x+112,y+102,48+i*4,0,TAU);c.fill();
   c.fillStyle='#fff';c.font='bold 44px serif';c.fillText(['書展','音樂會','演講','文物館','展覽','藝文'][i],x+21,y+227);
   for(let l=0;l<8;l++)c.fillRect(x+21,y+258+l*9,75+rand()*97,2)
  }
 });
 const guideMat=matte(0xffffff,{map:guide}),noticeMat=matte(0xffffff,{map:notice});
 for(let [u,z,material] of [[-1,19.53,guide],[1,67,notice],[-1,94,notice],[1,140,guide],[-1,175,guide],[1,199,notice]]){
  let x=u*10.56;
  for(let k of [-1,1])b(iron,x+k*.682,1.32,z,.068,2.37,.092);
  b(iron,x,1.577,z,1.391,1.587,.12);
  b(steel,x,2.419,z,1.615,.078,.456);
  light(x,2.37,z+.164,1.32,.032,.052);
  put(g,sheets,0xffffff,x,1.571,z-.072,1.248,1.454,1,0,PI,0,material===guide?noticeMat:guideMat);
  put(g,sheets,0xffffff,x,1.571,z+.072,1.248,1.454,1,0,0,0,material===guide?guideMat:noticeMat)
 }
 // Lines of downlights and thin edge coves beneath the planter overhang.
 for(let s of [-1,1]){
  for(let j=0;j<16;j++){
   let z=j*12+25;
   light(s*10.078,.356,z,.024,.034,7.835);
   for(let k of [-1,1])b(0xbebbb4,s*10.075,.46,z+k*2.319,.023,.177,.017)
  }
  if(s<0)for(let i=0;i<13;i++)addCard(g,s*(15.57+rand()*1.64),1.2+rand()*.56,25.34+i*.92,.9+rand(),.95+rand(),pick(greens),0,1,true);
  for(let i=0;i<21;i++)addCard(g,s*(16.243+rand()*1.5),.58+rand()*.3,164.23+i*1.36,1.46,.75+rand()*.2,pick(greens),0,1,true)
 }
 // Dark mullions on the end elevation of each wing.
 for(let [s,x,z,w,h,n] of [[1,27.14,164.82,16.75,13.25,4],[-1,28.11,120.86,17.07,14.44,4],[1,28,227.68,17.64,16.82,5],[-1,22.96,226.21,19.97,11.62,4]]){
  let az=z>220?PI:0,dir=z>220?-1:1;
  b(0xc8c7c1,x*s,h+.055,z,w+.31,.316,.77);
  b(0x565e62,x*s,h*.5,z-dir*.268,w,h,.497);
  for(let i=0;i<n;i++){
   let dh=h/n,y=i*dh+.11;
   b(0xe5e3d9,x*s,y+.501,z,w,.94,.441);
   for(let j=0;j<6;j++){
    let u=x*s+(j-2.5)*w/6;
    pane(u,y+dh*.5+.388,z+dir*.222,w/6-.072,dh-1.17,az);
    b(0xc8c7bc,u+w/12,y+dh*.5,z+dir*.304,.18,dh,.32);
    b(iron,u,y+dh*.5+.388,z+dir*.265,.072,dh-1.17,.06);
    b(iron,u,y+dh*.78,z+dir*.277,w/6,.06,.081);
   }
  }
 }
 for(let x=-3;x<=3;x++){
  b(iron,x*1.41,3.91,237.036,1.366,3.43,.151);
  pane(x*1.41,3.91,236.938,1.29,3.16,PI)
 }
 light(0,5.657,236.55,10.38,.068,.07);
 for(let s of [-1,1]){
  if(s===1)continue;
  for(let j=0;j<6;j++)addCard(g,s*(17.26+rand()),.96,-9.39+j*1.33,1.38,1.07,0x598347,0,1,true);
  for(let j=0;j<12;j++)addCard(g,s*(17.36+rand()),1.72+rand()*.63,13.71+j*1.46,2.11,1.71+rand()*.63,0x417749,0,1,true);
  for(let j=0;j<9;j++)addCard(g,s*(21.72+rand()),2.12+rand()*.63,6.71+j*1.46,2.34,2.12+rand()*.63,0x689346,0,1,true)
 }
 seed=last;fernSeed=oldFern
}
