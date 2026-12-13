// Chung Chi Chapel. Local z points down the approach, y=.12 is the court.
const chapelEntry={court:22.2,end:30.6,width:4.42,risers:7,rise:.156,tread:.346};
function chapelIII(){
 const g=group(1,30.04,503,PI/2-.133),old=seed,oldFern=fernSeed;
 seed=419;fernSeed=713;
 const chalk=0xf3eee0,cream=0xe5dec8,zinc=0xadc2bf,navy=0x345879;
 const B=(...a)=>box(g,...a),P=(...a)=>beam(g,...a);
 const both=[-1,1];
 function repeatTex(n,paint){
  const t=tileTexture(n,n,(ctx,w,h)=>{
   paint(ctx,w);
   let im=ctx.getImageData(0,0,w,h),d=im.data;
   for(let i=0;i<d.length;i+=4){
    const q=1+(rand()+rand()+rand()-1.5)*.17;
    d[i]*=q;d[i+1]*=q;d[i+2]*=q
   }
   ctx.putImageData(im,0,0)
  });
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
 }
 // Periodic Voronoi blocks. Inset edges give a separate mortar bed and bevel.
 const granite=repeatTex(768,(ctx,n)=>{
  ctx.fillStyle='#eee3cb';ctx.fillRect(0,0,n,n);
  const N=16,L=n/N,pts=Array.from({length:N*N},()=>[randn()*.387,randn()*.405]);
  function site(i,j){let [u,v]=pts[(j+N)%N*N+(i+N)%N];return [(i+u)*L,(j+v)*L]}
  for(let j=-1;j<=N+1;j++)for(let i=-1;i<=N+1;i++){
    let [x,y]=site(i,j),v=[[-L,-L],[L,-L],[L,L],[-L,L]];
    for(let u=i-2;u<=i+2;u++)for(let k=j-2;k<=j+2;k++){
     if(u===i&&k===j)continue;
     let [a,b]=site(u,k);a-=x;b-=y;
     let front=([q,w])=>q*a+w*b-(a*a+b*b)/2,w=[];
     for(let m=0;m<v.length;m++){
      let p=v[m],r=v[(m+1)%v.length],e=front(p),f=front(r);
      if(e<=0)w.push(p);
      if(e*f<0)w.push([mix(p[0],r[0],e/(e-f)),mix(p[1],r[1],e/(e-f))])
     }
     v=w
    }
    ctx.save();ctx.translate(x,y);ctx.beginPath();
    for(let [a,b] of v)ctx.lineTo(a*.886,b*.891);
    ctx.closePath();ctx.lineJoin='round';ctx.lineWidth=1.4;ctx.strokeStyle='#756b56';ctx.stroke();
    let tone=pick(['#948c7e','#969583','#706d62','#918779','#666765','#cba977','#b59c80','#7b7466','#525759','#968078','#b7aa94','#a79178']);
    const grad=ctx.createLinearGradient(-20,-24,14,19);
    grad.addColorStop(0,'#'+C(tone).multiplyScalar(1.19).getHexString());
    grad.addColorStop(.42,tone);grad.addColorStop(1,'#'+C(tone).multiplyScalar(.81).getHexString());ctx.fillStyle=grad;ctx.fill();
    ctx.clip();for(let k=0;k<66;k++){
     ctx.fillStyle=rand()<.5?'#57483045':'#fff5df39';ctx.fillRect(randn()*28,randn()*28,rand()*5,rand()*4)
    }ctx.restore()
  }
 });
 const slabs=repeatTex(1024,(ctx,n)=>{
  ctx.fillStyle='#827864';ctx.fillRect(0,0,n,n);
  for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
   let x=i*128+(j%2)*64,y=j*64;
   ctx.fillStyle='#e5dcca';ctx.fillRect(x+1,y+1,126,62);
   ctx.fillStyle=pick(['#bdb6a9','#b9b5ab','#cfc7b4','#c0beae','#c5bdaa','#b2aca3','#c6beaf','#b9b7ae','#c9bfad']);
   ctx.fillRect(x+2,y+2,125,61);ctx.fillStyle='#352e263e';ctx.fillRect(x+4,y+62,122,1)
  }
  for(let i=0;i<35000;i++){
   ctx.fillStyle=rand()<.48?'#423e302c':'#fff7d742';ctx.fillRect(rand()*n,rand()*n,rand()*3,rand()*3)
  }
 });
 // Tree silhouettes used for the changing reflections in the curtain wall.
 const skyline=tileTexture(1024,512,(ctx,w,h)=>{
  let sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#3877ae');sky.addColorStop(.57,'#ebfaff');sky.addColorStop(1,'#b4ac82');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  for(let i=0;i<38;i++){
    let x=i*29,y=238+60*cos(i*.36)+28*randn(),r=42+rand()*40;
    ctx.strokeStyle='#41483b';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x,512);ctx.lineTo(x-5,y);ctx.stroke();
    for(let j=0;j<96;j++){
     let a=rand()*TAU,u=rand()*r,v=x+sin(a)*u,b=y+cos(a)*u;
     let t=pick(['#354837','#4e703b','#748743','#1f3930','#29463c','#244636']);
     ctx.fillStyle=t;
     for(let k=0;k<31;k++)ctx.fillRect(v+randn()*13,b+randn()*12,2+rand()*5,3+rand()*4)
    }
  }
 });
 function finish(kind){
  let m=matte(0xffffff);
  m.customProgramCacheKey=()=>('ccc'+kind);
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{stoneTex:{value:granite},paveTex:{value:slabs},groveTex:{value:skyline},night});
   s.vertexShader='varying vec3 cp,cw,cn;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    cp=(instanceMatrix*vec4(position,1.)).xyz;
    cw=(modelMatrix*vec4(cp,1.)).xyz;
    cn=normalize(mat3(instanceMatrix)*normal);
   `);
   s.fragmentShader='varying vec3 cp,cw,cn;uniform float night;uniform sampler2D stoneTex,paveTex,groveTex;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 camRay=normalize(cw-cameraPosition);
    vec3 dir=vec3(dot(camRay.xz,vec2(.13261,-.99117)),camRay.y,dot(camRay.xz,vec2(.99117,.13261)));
    vec3 refl=reflect(dir,cn);
    vec2 wall=vec2(abs(cn.x)>.5?cp.z:cp.x,cp.y);
   `+(
    kind===0?`
     vec2 st=abs(cn.y)>.65?cp.xz:wall;
     vec3 granite=texture2D(stoneTex,st*vec2(.169,.196)+.14*sign(cn.z)).rgb;
     float facing=clamp(.92+.174*sin(cp.y*.97+cp.x*.6),.74,1.);
     diffuseColor.rgb*=granite*facing;
     totalEmissiveRadiance+=granite*vec3(1.3,.82,.35)*night*exp(-.31*max(0.,cp.y-7.))*(.47+.51*pow(abs(cos(cp.x*1.52)),4.));
    `:kind===1?`
     vec2 uv=cp.xz/4.8;
     vec3 pave=texture2D(paveTex,uv).rgb;
     vec3 sky=texture2D(groveTex,vec2(.51+.53*refl.x,.58-.68*refl.y+pave.r*.12),2.).rgb;
     float gloss=pow(1.-abs(dir.y),4.);
     float border=abs(abs(cp.x)-2.13);
     float ao=1.-.39*exp(-border*1.7)*smoothstep(23.,27.,cp.z);
     vec2 t=cp.xz;
     float shade=texture2D(groveTex,vec2(fract(t.y*.041+t.x*.014),.44+.085*t.x+.08*sin(.7*t.y)),1.4).r;
     diffuseColor.rgb*=pave*ao*(.72+.33*shade);
     totalEmissiveRadiance+=(sky+.41)*gloss*.158*mix(vec3(1.),vec3(.20,.22,.39),night);
     vec2 dist=vec2(abs(cp.x)-2.376,min(abs(cp.z-23.03),abs(cp.z-29.64)));
     totalEmissiveRadiance+=vec3(.49,.226,.086)*night*exp(-.14*dot(dist,dist));
     totalEmissiveRadiance+=vec3(.67,.36,.145)*night*exp(-.54*max(cp.z-19.2,0.))*(.87+.13*cos(2.04*cp.x));
     float bulb=exp(-abs(abs(cp.x)-3.38)*2.26);
     totalEmissiveRadiance+=vec3(.69,.37,.125)*night*bulb*smoothstep(24.,25.,cp.z);
    `:kind===2?`
     vec2 sampleUV=vec2(.48+.44*(refl.x+.23*refl.z),.57-.44*refl.y);
     vec3 treescape=texture2D(groveTex,sampleUV+.004*sin(floor(wall*vec2(.96,1.)))).rgb;
     float curtain=.72+.13*sin(wall.x*38.3+.32*sin(cp.y))+.06*sin(63.*wall.x);
     float lit=.76+.20*cos(cp.x*2.6+.13*cp.y);
     diffuseColor.rgb*=curtain*(.55+.44*treescape.g);
     totalEmissiveRadiance+=treescape*mix(vec3(.25,.33,.39),vec3(.043,.042,.115),night);
     totalEmissiveRadiance+=vec3(1.1,.67,.29)*night*curtain*lit*(.4+diffuseColor.r);
    `:`
     totalEmissiveRadiance+=vec3(2.7,1.5,.51)*night;
    `));
  };return m
 }
 const rock=finish(0),pave=finish(1),pane=finish(2),light=finish(3);
 const block=(mat,...a)=>B(...a,0,0,0,mat);
 const stone=(...a)=>block(rock,...a),shine=(...a)=>block(light,...a),glass=(...a)=>block(pane,...a);


 function plaque(x,k){
  const title=['崇基學院','主日崇拜','禮拜堂','崇基學院'][k+2];
  const subtitle=['CHUNG CHI COLLEGE','SUNDAY SERVICE','COLLEGE CHAPEL','CHUNG CHI COLLEGE'][k+2];
  let map=tileTexture(256,384,(c,w,h)=>{
    let main=k%2?'#824539':'#30485b';
    c.fillStyle='#f2e7c8';c.fillRect(0,0,w,h);
    c.fillStyle=main;c.fillRect(0,0,256,81);
    c.fillStyle='#fffbdf';c.textAlign='center';c.font='600 35px serif';c.fillText(title,128,41);
    c.font='13px serif';c.fillText(subtitle,128,65);
    c.fillStyle=main;c.strokeStyle=main;c.lineWidth=5;
    c.beginPath();c.moveTo(42,157);c.lineTo(128,134);c.lineTo(214,157);c.stroke();
    for(let s of both){
     c.fillRect(128+47*s-20,156,39,102);c.fillRect(128+81*s-11,210,22,48)
    }
    c.fillRect(126,171,4,49);c.fillRect(115,185,26,4);
    c.fillRect(23,262,210,5);c.fillRect(48,273,160,2);
    c.font='19px serif';c.fillText('香 港 中 文 大 學',128,324);
    c.font='12px serif';c.fillText('THE CHINESE UNIVERSITY',128,348);c.fillText('OF HONG KONG',128,365)
  });
  let paper=mesh(new T.PlaneGeometry(.589,.9),matte(0xffffff,{map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.092}),g,false);
  paper.position.set(x,1.618,17.45)
 }
 // The recessed lobby and raised gallery. The second storey has its own set of doors.
 B(0xd9ceba,0,3.24,-1.23,15.8,6.5,35.84);
 B(0xa69e91,0,11.52,-1.1,15.56,10.1,35.53);
 B(chalk,0,3.65,16.52,21.92,.39,5.45);
 B(cream,0,3.48,19.04,21.9,.23,.25);
 B(0x9e9689,0,3.92,19.13,21.85,.081,.18);
 B(0xfbf5df,0,3.88,17.34,21.8,.074,3.51);
 for(let k=-2;k<=2;k++){
  let u=k*3.07;
  for(let j=0;j<=1;j++){
   let y=.14+j*3.78;
   B(0x5f6056,u,y+1.344,16.728,1.997,2.738,.145);
   glass(0x51777e,u,y+1.344,16.833,1.914,2.626,.052);
   for(let a of both){
    let x=u+a*.467;
    B(zinc,u+a*.936,y+1.325,16.914,.067,2.659,.11);
    B(0xe9dfc4,u+a*.027,y+1.136,16.911,.045,2.25,.11);
    B(0x776b5f,x,y+.212,16.914,.87,.333,.09);
    B(zinc,x,y+.354,16.964,.894,.037,.042);
    B(zinc,x,y+1.019,16.927,.88,.096,.074);
    B(0xf1d296,u+a*.12,y+1.117,17.01,.026,.536,.045);
    for(let q of [.903,1.311]) B(0xb59d70,u+a*.12,y+q,16.968,.025,.025,.086);
    if(!j)B(0x775c40,x,y+.167,16.964,.767,.211,.043);
   }
   for(let h of [.023,2.219,2.649])B(zinc,u,y+h,16.92,1.968,.071,.078);
   B(cream,u,y+2.827,16.984,3.09,.281,.342);
  }
  if(k<2){
   let x=u+1.535;
   B(cream,x,1.713,16.925,1.047,3.44,.777);
   B(chalk,x,5.365,16.919,1.074,2.989,.752);
   B(0x584b37,x,1.562,17.344,.767,1.207,.068);
   B(0xae9b7c,x,1.558,17.389,.689,1.127,.042);
   B(0xf0dfb9,x,1.618,17.421,.577,.904,.036);
   plaque(x,k)
  }
  shine(0xfdf4d7,u,3.433,18.063,1.615,.043,.137);
 }
 for(let s of both)for(let x of [3.08,7.73,10.57]){
   B(chalk,x*s,1.76,18.563,.42,3.53,.468);
   B(0x9a9486,x*s,.266,18.563,.454,.334,.498)
 }
 B(navy,0,5.048,19.082,21.943,.084,.078);
 for(let i=0;i<=22;i++){
   let x=-10.89+.99*i;
   B(i%4===0?navy:0xbdb5a1,x,4.464,19.08,.045,1.116,.056);
   if(i<22){
    for(let h of [4.117,4.827])B(zinc,x+.495,h,19.076,.998,.024,.026);
    B(0xd0bea2,x+.495,4.475,19.076,.025,.718,.03)
   }
 }
 // Broken roof pitch with slim white fascia, cantilevered wings and steel finial.
 for(let s of both){
   B(chalk,s*4.77,17.837,-.35,9.869,.382,40.42,0,0,-s*.141);
   B(0xd7d5c8,s*4.77,18.049,-.35,9.876,.08,40.41,0,0,-s*.141);
   B(0xfaf4ed,s*4.77,17.805,19.888,9.891,.285,.081,0,0,-s*.141);
   B(0xfeefcf,s*4.77,17.609,19.828,9.85,.042,.072,0,0,-s*.141);
   B(cream,s*4.14,16.972,-.918,8.32,1.57,36.74,0,0,-s*.14);
   B(cream,s*9.411,17.16,-.467,.153,.442,39.61);
 }
 B(cream,0,17.877,18.032,5.454,.807,.826);
 cyl(g,0x97938b,0,20.34,12.15,.119,4.2,8,.083);
 cyl(g,0xb0b0aa,0,22.52,12.15,.013,.493,6);
 // Central folded glass panel and cross standing forward of the mullions.
 glass(0xa6cccf,0,12.16,18.248,5.146,10.189,.083);
 for(let i=-2;i<=2;i++)B(zinc,i*1.055,12.162,18.34,.057,10.146,.093);
 for(let j=0;j<=10;j++){
  let y=7.207+j*.998;
  B(j%2?0x739093:0xb6cdca,0,y,18.365,5.335,j%2?.036:.067,.093)
 }
 for(let s of both){
   B(cream,1.34*s,17.406,18.33,2.66,.55,.237,0,0,-s*.164);
   stone(0xffffff,3.447*s,12.529,18.445,1.911,10.89,.92);
   stone(0xfff9ee,6.631*s,12.084,17.461,3.143,10.647,.887);
   glass(0x427178,4.731*s,11.665,17.473,.78,10.47,.286);
   for(let i=0;i<6;i++)B(0x74969e,s*4.745,7.171+i*1.746,17.673,.877,.073,.14);
   B(chalk,s*7.866,6.68,17.219,6.797,.344,3.903);
   B(chalk,s*9.695,10.593,.018,3.277,.331,37.68);
   B(cream,s*11.131,8.627,18.23,.33,3.752,1.755);
 }
 stone(0xe5d7c2,0,6.895,17.603,9.89,.786,1.955);
 B(chalk,0,7.191,18.595,9.214,.397,2.399);
 B(0xfdf4e0,0,7.371,19.833,9.25,.083,.093);
 shine(0xffebbc,0,6.978,19.486,8.923,.045,.083);
 for(let [x,y,w,h] of [[0,13.18,.305,5.1],[0,14.498,2.96,.31]]){
   B(0x777876,x,y,18.633,w+.019,h+.024,.304);
   B(0xfffaec,x,y,18.825,w,h,.132);
   for(let s of both)if(h>w)shine(0xffedd2,x+s*.134,y,18.734,.039,h,.043);
 }
 // Staggered lower breeze blocks and square interlocking upper grille.
 for(let s of both){
   B(cream,s*9.639,6.658,-.565,3.217,.463,38.921);
   B(0x755b42,s*9.138,8.665,16.748,3.565,3.471,.191);
   B(0x6f5a48,s*9.413,8.605,-.783,.134,3.746,34.883);
   for(let j=0;j<=15;j++){
     let y=6.911+j*.23;
     B(chalk,s*9.657,y,18.66,2.953,.075,.211);
     B(chalk,s*11.051,y,-.68,.212,.075,38.41);
     if(j===15)continue;
     for(let k=0;k<6;k++)B(cream,s*(8.297+.464*k+(j%2)*.228),y+.113,18.626,.081,.177,.202);
     for(let k=0;k<80;k++)B(cream,s*11.036,y+.113,-19.73+.474*k+(j%2)*.237,.189,.174,.079)
   }
   for(let i=0;i<8;i++){
     let z=14.04-i*4.148;
     B(chalk,s*8.216,13.612,z,.511,6.437,.535);
     if(i===0) continue;
     B(0xc3abc2,s*8.08,12.524,z+2.076,.374,3.607,3.761);
     glass(0x436778,s*8.113,15.243,z+2.07,.254,1.862,3.74);
     for(let k=0;k<=5;k++)B(zinc,s*8.257,15.255,z+.23+k*.737,.083,1.804,.052);
     for(let h of [14.336,15.212,16.127])B(zinc,s*8.255,h,z+2.077,.108,.071,3.75)
   }
   glass(0x376168,s*7.923,13.644,15.69,.19,5.84,3.427);
   for(let j=0;j<5;j++)for(let i=0;i<3;i++){
    let y=10.82+j*1.168,z=14.19+i*1.16;
    B(chalk,s*8.275,y,z+.578,.222,.115,1.166);
    B(chalk,s*8.275,y+.579,z,.222,1.165,.112);
    for(let a of both){
      B(chalk,s*8.278,y+.577+a*.193,z+.577+a*.196,.221,.113,.772);
      B(chalk,s*8.278,y+.58+a*.389,z+.577-a*.196,.223,.383,.114)
    }
   }
   B(cream,s*8.156,13.65,17.606,.513,6.365,.434);
   for(let k=0;k<20;k++){
    let z=17.33-k*.361,y=.12+k*.177;
    B(chalk,s*9.737,y,z,2.84,.231,.41);
    B(0xbeb3a3,s*9.737,y+.123,z,2.82,.041,.377);
    if(k%3===0)B(navy,s*11.082,y+.59,z,.056,1.064,.053)
   }
   P(navy,[s*11.082,1.201,17.4],[s*11.082,4.675,10.23],.064)
 }

 // The entry porch opens on a small court. A short path meets the crosswalk at the foot of the steps.
 const {court,end,width,risers,rise,tread}=chapelEntry;
 const foot=end+risers*tread,low=.12-risers*rise;

 for(let m of scene.children){
   if(!m.isMesh||m.material?.map?.image?.width!==4096)continue;
   const geo=m.geometry,p=geo.attributes.position;
   for(let i=0;i<p.count;i++){
    const x=p.getX(i)-1,z=p.getZ(i)-503,v=x*cos(.133)+z*sin(.133),u=x*sin(.133)-z*cos(.133);
    if(v>17&&v<41&&abs(u)<17){
     const top=29.76-1.13*clamp((v-24)/6)-.51*clamp((v-34)/5);
     p.setY(i,min(top,p.getY(i)))
    }
   }
   p.needsUpdate=true;geo.computeVertexNormals()
 }
 for(let i=leafCards.length-1;i>=0;i--){
  let [x,y,z]=leafCards[i];x-=1;z-=503;
  if(x>26&&x<55&&abs(x*.13261-z*.99117)<12.5)leafCards.splice(i,1)
 }
 B(0x969184,0,-.56,.4,24.44,1.054,44.3);
 const apronStart=15.83;
 block(pave,0xffffff,0,.009,(apronStart+court)/2,25.36,.222,court-apronStart);
 block(pave,0xffffff,0,.009,(end+court)/2,width,.222,end-court);
 B(0x817969,0,-.814,(end+court)/2,width,1.537,end-court);
 for(let j=0;j<risers;j++){
  const y=.12-(j+1)*rise,z=end+(j+.5)*tread;
  B(0xa8a28d,0,y-.2,z,width+.18,.35,tread+.018);
  B(0xd7d3c5,0,y-.023,z,width+.19,.046,tread+.018);
  B(0x8c8b7f,0,y+.001,z+tread*.3,width+.12,.003,.03)
 }
 // The path at the lower level runs across the site. It meets a curved side path on the downhill side.
 const lowerW=2.5;
 block(pave,0xe7dfcd,0,low-.115,foot+lowerW/2,26,.23,lowerW);
 B(0x978e78,0,low-1.52,foot+lowerW/2,26,2.832,lowerW);
 for(let s of both){
   let center=(2.34+12.56)*.5*s;
   B(0x739248,center,-.91,(court+end)/2,10.26,2.06,end-court);
   stone(0x918875,center,-.722,end-.26,10.22,1.42,.23);
   B(0x8aa24e,center,.081,end-.19,10.23,.043,.36);
   for(let j=0;j<=risers;j++){
    const y=.12-j*rise;
    B(0xafa88c,s*(width/2+.145),y-.185,end+(j+.4)*tread,.217,.65,tread+.02);
    B(0xd6ccb1,s*(width/2+.145),y+.158,end+(j+.4)*tread,.238,.053,tread+.04)
   }
 }
 // Paved turns, grass and flowering azaleas form a low bank at the street.
 const ridge=(u,v)=>low-.034-(v-foot-lowerW)*.155-.007*abs(u);
 const lawnEdge=foot+lowerW;
 const lawn=[],texC=[],tri=[];
 const strip=(fun,col)=>{
  for(let j=0;j<=18;j++)for(let i=0;i<=50;i++){
   const u=(i-25)*.585,v=lawnEdge+.435*j,k=lawn.length/3;
   lawn.push(u,fun(u,v),v);
   let color=C(col).multiplyScalar(.923+.096*sin(u*1.38+cos(v*3.15))+.09*cos(v*.83));
   texC.push(color.r,color.g,color.b);
   if(i&&j)tri.push(k-52,k-1,k,k-52,k,k-51)
  }
 };
 strip(ridge,0x829d4d);
 let slope=mesh(geometry(lawn,tri,texC),matte(0xffffff,{vertexColors:true,side:T.DoubleSide}),g,false);slope.receiveShadow=true;
 for(let j=0;j<21;j++){
  let v=lawnEdge+(j+.5)*.377,u=-8.3-.28*j;
  B(0xb5ac96,u,ridge(u,v)-.13,v,2.58,.27,.509,0,.148);
  for(let s of both) B(0x9d947d,u+s*1.29,ridge(u,v)-.06,v,.11,.21,.52,0,.148)
 }

 // Flower beds, scuppers, granite edging and brass marker strips.
 const glows=[];
 seed=45321;
 const bedCols=[0x7b9953,0x829949,0x477d49,0x689044,0x508352,0x407449];
 const pos=[],co=[],idx=[];
 function petal(x,y,z,A,L,h,w,c,bend){
   let dx=cos(A),dz=sin(A),r=pos.length/3,col=C(c);
   function v(t,u,l,light){
    pos.push(x+t*dx*L-dz*u*w,y+h*t+l,z+t*dz*L+dx*u*w);
    co.push(col.r*light,col.g*light,col.b*light)
   }
   v(0,0,0,.33);v(.49,-1,bend,.75);v(.57,0,bend*1.21,.91);v(.48,1,bend,1.11);v(1,0,0,1.34);
   idx.push(r,r+2,r+1,r,r+3,r+2,r+1,r+2,r+4,r+2,r+3,r+4)
 }
 for(let s of both){
   // Low, discontinuous planting preserves the sight line to the porch.
   for(let j=0;j<12;j++){
    const z=court+.35+.7*j;
    B(0xc2bdad,s*(width*.5+.066),.121,z,.133,.092,.696);
    B(0x7a786b,s*(width*.5-.068),.121,z,.136,.008,.698);
    for(let t=0;t<12;t++)B(0xaaa696,s*(width*.5-.068),.127,z-.32+t*.0581,.127,.007,.027)
   }
   for(let j=0;j<13;j++){
    const z=court+.43+.624*j;
    const x=s*(4.75+.29*cos(j*1.12)+.66*rand());
    const r=.55+.29*rand(),h=.12+.62*r;
    bush(g,x,.112,z,r,pick(bedCols));
    for(let k=0;k<47;k++){
     let t=rand()*TAU,b=rand()*.64,u=x+b*cos(t),v=z+b*sin(t),w=h+r*.38+randn()*.084;
     for(let n=0;n<4;n++)petal(u,w-.173,v,t+n*1.63,.111+rand()*.096,.069+.049*n,.039,pick(bedCols),.059);
     if(k<14&&(j<5||j===9||j===10)){
      const tint=pick([0xdd403b,0xca2940,0xee6851,0xd22023,0xfd836d]);
      for(let n=0;n<5;n++)petal(u,w+.009,v,n*1.256+t,.065,.013+rand()*.034,.033,tint,.019)
     }
    }
    for(let i=0;i<42;i++){
     const u=s*(2.46+rand()*1.65),v=z+randn()*.26;
     for(let k=0;k<4;k++)petal(u,.121,v,k*1.55+rand(),.072,.035+rand()*.054,.015,pick(bedCols),.019)
    }
    if(j%2===0)for(let k=0;k<5;k++)bush(g,s*(6.6+1.22*k),.11,z+randn()*.26,.68+rand()*.55,pick(bedCols))
   }
   for(let j=0;j<15;j++){
    let x=s*(2.94+j*.616),z=end-.82-.46*rand();
    bush(g,x,.123,z,.533+rand()*.418,pick(bedCols))
   }
   let u=s*2.376;
   for(let z of [23.03,29.64]){
    B(0x746952,u,.182,z,.143,.116,.254);
    shine(0xffebce,u,.23,z,.125,.044,.147);glows.push(u,.241,z)
   }
   for(let j=0;j<19;j++){
    const x=s*(3.82+.683*j),z=35.89+1.11*rand();
    if(x>-13.8&&x< -6.7)continue;
    bush(g,x,ridge(x,z)-.11,z,.735+rand()*.696,pick(bedCols))
   }
   // Tall columnar cypresses along the entry and mature broadleaves behind.
   for(let i=0;i<4;i++){
    let h=4.2+rand()*2.93;
    tree(g,s*(7.82+i*1.56),.26,23.72+randn()*.48,h,pick([0x355638,0x3c6029,0x486539]),.142,'pine')
   }
   for(let i=0;i<9;i++){
    let z=-21.71+5.377*i,x=s*(15.6+rand()*2.41);
    tree(g,x,-.95,z,9.07+rand()*6.27,pick(foliagePalette),.351);
    bush(g,x,-.46,z,2.11)
   }
   for(let j=0;j<3;j++)tree(g,s*(15.61+j*1.488),-.05,25+j*4.43,6.63+1.89*rand(),pick(foliagePalette),.324);
   for(let i=0;i<5;i++)tree(g,s*(22.8+rand()*4.88),-.442,26+2.44*i,5+rand()*3.6,pick(foliagePalette),.334);
 }
 // The lawn descends on each side of the short stair.
 for(let s of both){
  const verts=[],faces=[],col=[];
  for(let j=0;j<=13;j++)for(let i=0;i<24;i++){
   const x=2.51+i*.47,z=end-.25+(foot-end+.29)*j/13,y=.13-(.12-low)*j/13;
   const v=verts.length/3;
   verts.push(s*x,y+.018*sin(x*3.32)*sin(PI*j/13),z);
   let c=C(pick([0x7e9c4f,0x748f49,0x6b8e44,0x809c52]));col.push(c.r,c.g,c.b);
   if(i&&j)faces.push(v-25,v-24,v-1,v-1,v-24,v)
  }
  let bank=mesh(geometry(verts,faces,col),matte(0xffffff,{side:T.DoubleSide,vertexColors:true}),g,false);bank.receiveShadow=true;
  for(let i=0;i<68;i++){
   let x=s*(3.45+rand()*9.4),k=rand()*.781,z=end+k*(foot-end),y=.14-1.092*k;
   let h=.42+.26*rand()+.26*sin(x*1.54);
   bush(g,x,y,z,h,pick(bedCols));
   if(abs(x)>5.6&&abs(x)<9.8){
    for(let n=0;n<14;n++){
     let a=x+.67*randn(),v=z+.4*randn(),t=pick([0x9b1630,0xc22337,0xe34b40,0xe54e59,0xfc8e81]);
     for(let j=0;j<5;j++)petal(a,y+h*.87+rand()*.116,v,j*TAU/5,.08,.053,.038,t,.013)
    }
   }
  }
 }
 for(let i=0;i<98;i++){
  let x=randn()*(width/2-.1),z=19.24+rand()*(end-19.32);
  petal(x,.124,z,TAU*rand(),.064+rand()*.081,rand()*.014,.022,pick([0xac8836,0x969043,0xaa6a29,0xc4aa51,0xbb8762]),.014)
 }
 let petals=matte(0xffffff,{vertexColors:true,side:T.DoubleSide});
 petals.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   if(length(vViewPosition)<.85)discard;
  `)
 };
 let m=mesh(geometry(pos,idx,co),petals,g,false);
 m.receiveShadow=true;m.name='Chung Chi · azaleas and liriope';
 for(let j=0;j<17;j++)tree(g,-26+j*3.26,-1,-24-rand()*7,13+rand()*9,pick(treeColors),.32);
 // Entrance marker and chapel notice case.
 for(let x of [-6.928,-5.836])B(0x52544b,x,1.006,25.25,.071,1.83,.079);
 B(0x47483d,-6.382,1.652,25.32,1.326,.843,.128);
 sign(g,-6.382,1.799,25.4,1.131,.196,'崇 基 禮 拜 堂','#fff2dc','',500,'serif');
 sign(g,-6.382,1.582,25.4,1.169,.09,'CHUNG CHI COLLEGE CHAPEL','#ecebd7','',500,'serif');
 B(0xb69c5e,-6.382,1.428,25.405,1.145,.015,.012);
 B(0xede4c2,-6.389,1.336,25.406,.307,.016,.016);
 P(0xede4c2,[-6.537,1.336,25.41],[-6.473,1.392,25.41],.014);
 P(0xede4c2,[-6.537,1.336,25.41],[-6.473,1.28,25.41],.014);

 for(let i=-2;i<=2;i++)glows.push(i*3.07,3.393,18.063);
 const sparks=new T.BufferGeometry();
 sparks.setAttribute('position',new T.Float32BufferAttribute(glows,3));
 let glow=new T.ShaderMaterial({transparent:true,uniforms:{night},blending:T.AdditiveBlending,depthWrite:false,vertexShader:`
   varying float f;
   void main(){
    vec4 pos=modelViewMatrix*vec4(position,1.);
    f=smoothstep(1.,3.,-pos.z)*(1.-smoothstep(36.,90.,-pos.z));
    pos.z+=.177;
    gl_Position=projectionMatrix*pos;
    gl_PointSize=clamp(1440./max(1.,-pos.z),3.,247.);
   }`,fragmentShader:`
   varying float f;uniform float night;
   void main(){
    float d=length(gl_PointCoord-.5)*2.;
    float h=pow(max(0.,1.-d),3.);
    gl_FragColor=vec4(1.,.596,.198,h*f*night*.78);
   }`});
 g.add(new T.Points(sparks,glow));
 seed=old;fernSeed=oldFern;
}
