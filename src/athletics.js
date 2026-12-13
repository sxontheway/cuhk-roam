// Haddon-Cave. All heights are measured from the top of the EPDM, at 24.44 m.
function athleticsIII(){
 const g=group(508,24.44,206),old=seed,oldF=fernSeed,W=0xf5f1e4,A=0xa6b1b6,D=0x40515a,G=0x31837a,B=(...p)=>box(g,...p),rod=(a,b,r=.032,c=W)=>beam(g,c,a,b,r,r,true);
 seed=802;
 // The last tree row behind the gym predates the façade. Trim just the crowns
 // whose billboards would otherwise protrude through its rear wall.
 for(let i=leafCards.length-1;i>=0;i--){
   let [x,y,z,r,v]=leafCards[i];
   if((x<445&&x+r>442&&z>=188&&z<=244&&y-v<35)||(x<544&&x>455&&z>64&&z<102&&y-v<30.1))leafCards.splice(i,1)
 }
 const paint=tileTexture(768,3072,(c,w,h)=>{
  c.scale(w/24,h/96);c.translate(54,48);c.fillStyle='#fff6de';
  c.textBaseline='middle';c.textAlign='center';
  for(let i=0;i<8;i++){
   let x=-37.11-i*1.22;
   for(let z of [39,-34.9]){
    c.save();c.translate(x,z);c.scale(.8,1.6);c.font='bold 1.22px Arial';c.fillText(i+1,0,0);c.restore();
   }
   for(let j=0;j<6;j++){
    let z=-31+j*13.72;
    c.fillStyle='#faf2d3';c.fillRect(x-.61,z,.27,.06);
    c.fillStyle='#ffc948';c.fillRect(x-.61,z+2,.18,.12);
    c.fillStyle='#62c5cc';c.fillRect(x+.35,z-1,.26,.1);
    if(j%3===0){c.fillStyle='#ffdf67';c.beginPath();c.moveTo(x-.3,z+5);c.lineTo(x,z+4);c.lineTo(x+.3,z+5);c.fill()}
   }
   c.fillStyle='#fff6de';
  }
  for(let z of [-36.25,36.7])c.fillRect(-46.26,z,9.76,.075);
 });paint.anisotropy=12;
 const noise=tileTexture(512,512,c=>{
  let img=c.createImageData(512,512);for(let i=0;i<img.data.length;i+=4){let v=round(rand()*255);img.data.set([v,round(rand()*255),v,255],i)}c.putImageData(img,0,0)
 });noise.colorSpace=T.NoColorSpace;noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.anisotropy=8;
 // Analytic curves keep the lane paint crisp even at eye level. Noise is mip-filtered in the distance.
 const mat=matte(0xffffff);
 mat.customProgramCacheKey=()=>'athletics-v2';
 mat.onBeforeCompile=s=>{
  s.uniforms.spPaint={value:paint};s.uniforms.spGrain={value:noise};s.uniforms.spNight=night;
  s.vertexShader='varying vec2 sp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n sp=vec2(position.x,-position.y);');
  s.fragmentShader=`
  varying vec2 sp;
  uniform sampler2D spPaint,spGrain;
  uniform float spNight;
  float boxD(vec2 p, vec2 b){vec2 d=abs(p)-b;return max(d.x,d.y);}
  float ink(float d,float w){float a=max(.001,fwidth(d)*.65);return clamp((w-abs(d)+a)/(2.*a),0.,1.)*min(1.,w*2./a);}
  `+s.fragmentShader.replace('#include <color_fragment>',`
  vec2 p=sp,q=abs(p);
  float R=length(vec2(q.x,max(q.y-42.195,0.)))-36.5;
  float straight=max(abs(p.x+41.38)-4.88,abs(p.y-13.)-54.5);
  float track=min(R-7.32,straight);
  float runway=boxD(p+vec2(48.4,18.),vec2(.84,33.));
  vec2 grain=texture2D(spGrain,p*.275).rg;
  float cloud=texture2D(spGrain,p*.0016).g+texture2D(spGrain,p*.00033).g;
  float speck=texture2D(spGrain,p*.038).g-.5;
  float patches=texture2D(spGrain,p*.0062).g-.5;
  float grass=step(0.,min(track-.6,runway))+step(R,0.)*step(q.y,51.);
  float stripes=smoothstep(-.07,.07,sin((p.y+49.)*.448799));
  vec3 turf=mix(vec3(.114,.277,.043),vec3(.223,.420,.076),.45*stripes+cloud*.245);
  turf*=.88+.12*cloud+.12*patches+.23*speck+.48*(grain.r-.5);
  vec3 trackBase=vec3(.487,.094,.062)*(.88+.12*cloud+.10*patches+.22*speck+.86*(grain.g-.5));
  float groove=min(0.,sin(R*5.1502));
  float wear=texture2D(spGrain,p*vec2(.015,.0015)).g-.5;
  trackBase*=1.+.059*groove+.14*wear;
  trackBase+=vec3(.065,.038,.03)*pow(max(0.,wear+.33),2.);
  float lane=max(ink(R-clamp(floor(R/1.22+.5),0.,6.)*1.22,.031),
    step(max(straight,p.x+36.51),.025)*ink(p.x+36.5+clamp(floor((-p.x-36.5)/1.22+.5),0.,8.)*1.22,.031));
  lane=max(lane,ink(runway,.033));
  lane=max(lane,ink(p.y-63.75,.031)*step(straight,0.));
  for(int i=1;i<=5;i++){
   float f=float(i),u=f*1.22;
   vec2 v=vec2(q.x-36.5,p.y-42.195);
   float a=u*6.2831853/(36.5+u);
   vec2 edge=vec2(cos(a),sin(a));
   vec2 diff=vec2(q.x,v.y)-edge*(35.89+u);
   float cut=abs(dot(diff,vec2(-edge.y,edge.x)));
   lane=max(lane,ink(cut,.066)*step(abs(dot(diff,edge)),.59));
  }
  float edge=max(ink(R+.07,.079),ink(R+.22,.019));
  float drain=ink(R+.09,.032)*step(.055,mod(p.y,.115))*step(q.y,42.195);
  vec4 nums=texture2D(spPaint,(p+vec2(54.,-48.))/vec2(24.,-96.));
  lane=max(lane,step(q.x,31.)*step(q.y,49.)*ink(p.y,.067));
  float pitch=min(abs(boxD(p,vec2(31.,49.))),min(abs(length(p)-9.15),max(0.,length(p)-.16)));
  pitch=min(pitch,abs(boxD(vec2(p.x,q.y-40.75),vec2(20.16,8.25))));
  pitch=min(pitch,abs(boxD(vec2(p.x,q.y-46.25),vec2(9.16,2.75))));
  float penalty=length(vec2(p.x,q.y-38.));
  pitch=min(pitch,min(max(0.,penalty-.14),max(q.y-32.5,abs(penalty-9.15))));
  pitch=min(pitch,max(boxD(p,vec2(31.,49.)),abs(length(q-vec2(31.,49.))-1.)));
  lane=max(lane,ink(pitch,.066));
  vec3 top=mix(trackBase,turf,grass);
  top=mix(top,vec3(.54,.56,.49),edge);top*=1.-.7*drain;
  top=mix(top,vec3(.91,.884,.79)*(.85+.23*grain.g),lane);
  top=mix(top,nums.rgb*(.88+.24*grain.g),nums.a*step(p.x,-30.)*step(q.y,48.));
  diffuseColor.rgb=top;
  `).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*spNight*spNight*(.26+.18*cos(sp.y*.116)*cos(sp.x*.054));')
 };
 let ground=mesh(new T.PlaneGeometry(108,190),mat,g,false);ground.rotation.x=-PI/2;ground.receiveShadow=true;
 B(0x687738,0,-1.53,0,108,3,190);
 const netTex=tileTexture(128,128,c=>{c.fillStyle='white';for(let i=0;i<128;i+=16){c.fillRect(i,0,1.3,128);c.fillRect(0,i,128,1.3)}});
 netTex.wrapS=netTex.wrapT=T.RepeatWrapping;
 let nets=[[],[]],uv=[[],[]];
 function net(a,b,c,d,w,h,k=0){
   nets[k].push(...a,...b,...d,...b,...c,...d);uv[k].push(0,0,w,0,0,h,w,0,w,h,0,h)
 }
 function flag(x,z){
  rod([x,0,z],[x,1.56,z],.021,W);
  let points=[],faces=[];for(let j=0;j<6;j++){let f=j*.2,t=z+.13*sin(f*5),y=1.56-.09*f*f;points.push(x+.45*f,y,t,x+.45*f,y-.28,t);let n=j*2;if(j)faces.push(n-2,n-1,n,n+1,n-1,n)}
  mesh(geometry(points,faces),matte(0xe98625,{side:T.DoubleSide}),g)
 }
 for(let s of [-1,1]){
  let z=49*s;
  for(let k of [-1,1]){
   let x=3.66*k;
   rod([x,0,z],[x,2.47,z],.064);rod([x,.05,z],[x,.05,z+2*s],.04);
   rod([x,2.45,z],[x,2.45,z+.89*s],.036);
   rod([x,2.45,z+.89*s],[x,.05,z+2*s],.03);
   net([x,0,z],[x,0,z+2*s],[x,2.44,z+.89*s],[x,2.44,z],1.8,3);
   flag(k*31,z)
  }
  for(let [h,f,r] of [[2.46,0,.064],[2.45,.89,.032],[.05,2,.04]])rod([-3.66,h,z+f*s],[3.66,h,z+f*s],r);
  net([-3.66,0,z+2*s],[3.66,0,z+2*s],[3.66,2.44,z+.89*s],[-3.66,2.44,z+.89*s],9.15,3.2);
  net([-3.66,2.44,z],[3.66,2.44,z],[3.66,2.44,z+.89*s],[-3.66,2.44,z+.89*s],9.15,1.1);
 }
 // Full-scale balls, with pentagonal panels.
 let panel=new T.CircleGeometry(.034,5);
 for(let [x,z] of [[-35.5,14],[-33.4,-24],[1.9,-48],[0,0]]){
  put(g,roundest,W,x,.112,z,.112,.112,.112);
  let verts=new T.IcosahedronGeometry(1,0).attributes.position,seen=new Set();
  for(let j=0;j<verts.count;j++){let d=V().fromBufferAttribute(verts,j);let key=d.toArray().join();if(seen.has(key))continue;seen.add(key);let q=new T.Quaternion().setFromUnitVectors(V(0,0,1),d);put(g,panel,0x2a3242,x+d.x*.113,.112+d.y*.113,z+d.z*.113,1,1,1,q)}
 }
 // Sandpit, take-off board, high jump and discus cage
 B(W,-48.4,.025,-55,3.5,.065,8.4);B(0xe1bd88,-48.4,.065,-55,3.2,.025,8.14);
 B(0xf6f6ec,-48.4,.009,-48.6,1.64,.018,.22);
 for(let j=0;j<140;j++)B(pick([0xd5ac7b,0xc89e6c,0xe7c998]),-48.4+randn()*1.52,.08,-55+randn()*3.9,.05,.01,.13,0,rand()*PI);
 for(let x of [-11,9]){
  B(0x354450,x,.12,62,6.3,.22,3.7);B(0x3d83ae,x,.49,62,6.2,.57,3.6);B(0x579dd1,x,.805,62,6.21,.08,3.65);
  for(let k of [-1,1]){rod([x+2.08*k,0,60],[x+2.08*k,2.55,60],.055,A);B(A,x+k*2.08,.07,60,.3,.14,.99)}
  rod([x-2.14,1.45,60],[x+2.14,1.45,60],.025,0xface4c);
  sign(g,x,.46,60.185,1.46,.34,'C U H K','#fff').rotation.y=PI
 }
 for(let i=0;i<=12;i++){
  let z=28-i*6.4,x=-35.77;
  cyl(g,0xdd5c18,x,.132,z,.108,.236,12,.18);cyl(g,W,x,.142,z,.066,.047,12,.74);
  B(0xdd5414,x,.015,z,.26,.03,.26,0,rand())
 }

 // Concrete terraces, four smaller stair flights and the open cantilever over the west stand.
 const cement=matte(0xffffff);
 cement.customProgramCacheKey=()=>'sportsconcrete';
 cement.onBeforeCompile=s=>{
  s.uniforms.spGrain={value:noise};
  s.vertexShader='varying vec3 spPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nspPos=(instanceMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec3 spPos;uniform sampler2D spGrain;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   vec2 p=vec2(spPos.z,spPos.y-spPos.x*.615);
   diffuseColor.rgb*=.74+.21*texture2D(spGrain,p*.016).g+.15*texture2D(spGrain,p*.196).g+.19*texture2D(spGrain,p*vec2(.009,.002)).r;
  `)
 };
 const concrete=(c,x,y,z,w,h,d)=>B(c,x,y,z,w,h,d,0,0,0,cement);
 const step=.35,depth=.78,first=-50.56;
 B(0xb4b4aa,-59.1,-.27,2,18,.48,70);
 let aisles=[-32,-21,-10,1,12,23,34];
 for(let i=0;i<20;i++){
  let y=step*(i+1),x=first-i*depth;
  concrete(pick([0xaaa598,0xa3a09a,0xaba9a2,0xa9a6a4]),x,y/2-.15,1,depth+.01,y+.3,67.6);
  B(0xbebcb8,x+.384,y-.018,1,.025,.035,67.6);
  B(0x908f8d,x+.394,y-.316,1,.012,.06,67.6);
  for(let z of aisles){
   concrete(0xa1a296,x+.58,y-.25,z,.39,.15,1.31);
   if(i%3===0)rod([x,y,z],[x,y+.83,z],.026,A)
  }
  for(let z=-29.25;z<34;z+=5.5){
   B(0x969790,x,y+.003,z,.78,.007,.014);B(0x969790,x+.39,y-.19,z,.015,.34,.014)
  }
 }
 for(let z of aisles){
  rod([first+.24,1.05,z],[first-19*depth-.17,7.96,z],.033,A);
  rod([first-19*depth-.17,7.96,z],[first-19*depth-.17,6.94,z],.033,A)
 }
 for(let i=14;i<=18;i++)for(let z=-8.84;z<-0.04;z+=.58){
  let x=first-i*depth,y=step*(i+1);
  B(0x544a48,x,y+.12,z,.22,.24,.39);
  B(0x7d3645,x,y+.23,z,.42,.07,.5);
  B(0x8c3541,x-.204,y+.42,z,.06,.38,.49,0,0,.115);
  B(A,x-.18,y+.35,z+.254,.08,.43,.022)
 }
 // Herringbone metal beams and concave ring ribs.
 const z0=-14.8,dz=6.1;
 B(0xbec3bd,-69.9,4,9.6,8,8.3,48.8);
 B(0xe0e1d9,-72,13.35,9.6,12,11.83,49.1);
 B(0xe3e3de,-69.45,7.18,9.6,9,.36,49.1);
 B(0xbabfbd,-67.8,8.86,9.6,2,3.6,49.03);
 B(0x656867,-66.07,8.86,9.6,1.42,3.6,49);
 B(0xb6bbb3,-66.5,4,-23.65,1.22,8.25,17.85);
 for(let i=0;i<=8;i++){
  let z=z0+dz*i;
  concrete(0xedece4,-66.37,15.6,z,3.7,8.56,.31);
  beam(g,0xe1e1dc,[-64.65,11.5,z],[-66.7,9.93,z],.31,.32);
  if(i<8){
   let v=z+dz/2;
   concrete(0xdde1df,-65.76,15.42,v,1.34,7.68,5.966);
   B(0x344950,-65.9,11.24,v,1.91,.17,5.76,0,0,.75);
   B(0x617375,-65.32,9.32,v,.16,1.37,4.7);
   for(let j=-4;j<=4;j++){
    B(A,-65.89,11.29,v+j*.63,1.99,.19,.059,0,0,.75);
    B(0xc0c2bb,-65.17,9.32,v+j*.55,.12,1.42,.06)
   }
   B(0xefeade,-65.24,8.57,v,.27,.11,4.94);
   B(0xbfc0b8,-56.82,10.3,v,17.3,.28,dz+.02,0,0,.047);
   B(0x419e92,-56.82,10.48,v,17.49,.14,dz+.01,0,0,.047);
   for(let j=-5;j<=5;j++)B(0x7ebeb2,-56.78,10.55,v+j*.544,17.43,.033,.043,0,0,.047);
   for(let j=-1;j<=1;j++)B(0xebe4ce,-56.73+j*4.4,10.137+j*.21,v,1.17,.099,.19,0,0,.047);
  }
  for(let k=0;k<12;k++){
   let a=PI*k/12,b=PI*(k+1)/12;
   beam(g,0x63524f,[-62.96-1.6*sin(a),8.48+1.62*cos(a),z],[-62.96-1.6*sin(b),8.48+1.62*cos(b),z],.34,.35);
  }
  beam(g,0x634f47,[-64.1,9.71,z],[-48.04,10.46,z],.31,.27);
  beam(g,W,[-65.45,10.16,z],[-47.95,10.98,z],.3,.33);
  beam(g,W,[-48.04,10.98,z],[-47.64,10.5,z],.25,.28);
  rod([-64.83,10.13,z],[-64.83,7.04,z],.058,A)
 }
 B(0xe2e2d8,-48.16,10.67,9.6,.24,.53,49.15);
 B(0x38897f,-48,10.52,9.6,.12,.066,49.15);
 // Fence-mounted field panel leaves the serrated gym façade legible.
 B(0x28565d,-65.82,8.55,-23.5,.3,2.04,15.64);
 sign(g,-65.64,8.96,-23.5,9.37,.87,'夏 鼎 基 運 動 場','#fbe9b0').rotation.y=PI/2;
 sign(g,-65.64,8.067,-23.5,13.73,.69,'Sir Philip Haddon-Cave Sports Field','#f7f1e9').rotation.y=PI/2;
 // Spectator rail and three gates.
 for(let a of [-32,-10,12]){
  for(let y of [.39,.84])rod([-50,y,a],[-50,y,a+20],.034,0xd6dbd7);
  for(let v=a;v<=a+20;v+=2)rod([-50,0,v],[-50,.85,v],.034,0xd6dbd7)
 }
 for(let z of [-21,17]){
  cyl(g,0xb65042,-49.74,.34,z,.224,.65,12,1.14);
  cyl(g,D,-49.74,.69,z,.258,.13,12,.98)
 }
 // Six floodlight towers with maintenance catwalks and individually hooded lamps.
 const lamps=new T.MeshBasicMaterial({color:0xfffbe5});
 lamps.onBeforeCompile=s=>{s.uniforms.spNight=night;s.fragmentShader='uniform float spNight;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=1.+spNight*6.;')};
 for(let side of [-1,1])for(let z of (side<0?[-44,45]:[-55,0,55])){
  let x=side<0?-50.7:48.4;
  cyl(g,0xd6d8d5,x,12,z,.231,24,12,.64);cyl(g,0xa0a7a8,x,.43,z,.36,.86,12,.84);
  B(0xd1d6d1,x,22.82,z,.87,.15,3.86);
  for(let h of [23.44,24.23]){
   B(A,x,h,z,.16,.16,4.38);
   for(let j=-3;j<=3;j++){
    B(0x758185,x-side*.22,h,z+j*.62,.51,.52,.56,0,0,.57*side);
    B(0xfffbec,x-side*.45,h-.15,z+j*.62,.058,.411,.496,0,0,.57*side,lamps);
   }
  }
  for(let j=-3;j<=3;j++)B(0x8b989c,x+side*.35,23.33,z+j*.62,.05,1,.045);
  B(A,x+side*.35,23.86,z,.06,.055,3.85);
 }
 function fence(x,z,dx,dz,n,h){
  let last;
  for(let i=0;i<=n;i++){
   let a=x+dx*i,b=z+dz*i;
   rod([a,-.1,b],[a,h+.1,b],.045,D);
   if(i){
    let [u,v]=last;net([a,.1,b],[u,.1,v],[u,h,v],[a,h,b],hypot(dx,dz)*1.3,h*1.3,1);
    for(let y of [.12,h])rod([u,y,v],[a,y,b],.032,D);
   }last=[a,b]
  }
 }
 fence(50.7,-89,0,3.51,51,2.77);fence(-49.6,-91,3.83,0,26,2.72);fence(-50.9,89.8,3.91,0,26,2.8);
 fence(-50.64,48,0,3.4,11,4.8);fence(-50.64,-88,0,3.44,10,3.3);
 // Hammer practice enclosure in the far southern apron.
 for(let j=0;j<6;j++){
  let f=k=>[31+4.62*cos(k*PI/6),70+4.62*sin(k*PI/6)],a=f(j),b=f(j+1);fence(a[0],a[1],b[0]-a[0],b[1]-a[1],1,6.7)
 }
 for(let k of [0,1]){
  let m=mesh(geometry(nets[k],null,null,uv[k]),matte(k?0x425e54:0xfaf6ef,{map:netTex,side:T.DoubleSide,transparent:true,opacity:k?.65:.93,depthWrite:false}),g,false);m.receiveShadow=true
 }

 // Rebuild the row of corrugated barrel roofs behind the north bend.
 for(let x of [-43,-30,-17,-1,13,26]){
  let y=-.14,z=-123;
  B(0xcdcfc4,x,y-.47,z,10.1,7,29.6);
  B(0xe4e1d3,x,y+.18,-108.04,10.5,.54,.65);
  B(0x344b50,x,y+1.36,-108.12,1.62,2.38,.21);
  B(0xaaa99d,x,y+2.57,-107.99,1.88,.12,.75);
  for(let s of [-1,1]){
   B(0x435760,x+3.36*s,y+1.73,-108.11,1.67,1.08,.22);
   for(let i=-1;i<=1;i++)B(0xdfdfdf,x+3.36*s+i*.54,y+1.73,-107.981,.057,1.08,.076);
   B(0xdfded3,x+3.36*s,y+2.38,-108,1.95,.09,.68);
  }
  if(x===-1){
   B(0xbbbcb1,x,y+3.19,z,12,.41,30.1);
   for(let j=0;j<13;j++)B(0x425467,x,y+3.62,z-13+2.06*j,11,.11,2.04,-.23)
  }else{
   let hue=pick([0x989784,0x849277,0x839487,0x8b8e84,0x87897c]);
   let curve=u=>[x+5.14*cos(u),y+2.96+3.39*sin(u)];
   for(let i=0;i<22;i++){
    let [a,b]=curve(PI*i/22),[c,d]=curve(PI*(i+1)/22);
    B(hue,(a+c)*.5,(b+d)*.5,z,hypot(a-c,b-d)+.04,.13,30.27,0,0,atan2(d-b,c-a));
    for(let v of [-137.71,-133,-124,-115,-108.14])beam(g,0xccccc4,[a,b,v],[c,d,v],.17,.155);
    for(let v of [-108.3,-137.71])B(0xe2e2dc,(a+c)*.5,(b+d)*.25+y*.5+1.48,v,abs(a-c)+.02,(b+d)*.5-y-2.94,.2)
   }
   for(let j=-1;j<=1;j++)B(0x51646b,x+j*2.97,y+3.78,-108.14,1.05,.47,.155);
   for(let i=0;i<6;i++)B(0xe5e7da,x,y+6.34,z+4.24*i-10.6,1.21,.16,1.6)
  }
 }
 // Sideline grass blades pick up grazing sunlight. Heights taper near the kerb.
 let blades=[],tints=[];
 for(let i=0;i<28750;i++){
  let x=-36.25+rand()**1.7*5.16,z=randn()*48,h=.016+rand()*.041,a=rand()*TAU,u=sin(a)*.009,v=cos(a)*.009;
  let c=C(pick([0x8caf4b,0x90a64d,0x739639,0x80a143,0xb8c456])).multiplyScalar(.83+rand()*.28);
  blades.push(x-u,.001,z-v,x+u,.001,z+v,x+randn()*.033,h,z+randn()*.03);
  tints.push(c.r*.63,c.g*.66,c.b*.61,c.r*.64,c.g*.66,c.b*.61,c.r*1.18,c.g*1.18,c.b*1.18)
 }
 let grass=mesh(geometry(blades,null,tints),matte(0xffffff,{vertexColors:true,side:T.DoubleSide}),g,false);grass.receiveShadow=true;
 grass.material.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n objectNormal=vec3(0.,1.,0.);');
  s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*.165;')
 };
 for(let j=0;j<48;j++){
  let x=j<21?560+rand()*2:j<36?450+rand()*6:466+rand()*87,z=j<21?119+8.59*j:j<36?(j%2?108+rand()*43:261+rand()*37):298+rand()*2;
  tree(scene,x,max(24.18,H(x,z)),z,6+rand()*8,pick(treeColors),.32)
 }
 // Mix low hedges and broad trees along the cut faces beyond the concrete terraces.
 for(let k=0;k<120;k++){
  let x,z;
  if(k<68){x=439+rand()*10;z=k%2?99+rand()*67:248+rand()*58}
  else if(k<86){x=544+rand()*18;z=90+rand()*13}
  else {x=561+rand()*4;z=113+rand()*176}
  let h=H(x,z),r=1.3+rand()*3.2;
  crown(scene,x,h+r*.52,z,r,r*.91,pick(treeColors),rand()*6);
 }
 // Small timber hurdle cart by the finish. Nest the bars at staggered heights.
 for(let z of [24,-29]){
  let x=-49.66;
  B(0x3c7274,x,.18,z,.53,.1,2.15);
  for(let k of [-1,1])for(let i of [-1,1])put(g,rounder,0x273238,x+k*.197,.11,z+i*.85,.041,.108,.108);
  for(let j=0;j<4;j++){
   let h=1.05+j*.068,u=x-.18+.12*j;
   for(let k of [-1,1])rod([u,.2,z+k*.72],[u,h,z+k*.72],.025,A);
   B(W,u,h,z,.061,.087,1.56);
   for(let i=-3;i<=3;i+=2)B(0x426079,u,h,z+i*.2,.064,.089,.19)
  }
 }
 seed=old;fernSeed=oldF
}
