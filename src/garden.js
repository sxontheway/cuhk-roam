// University Library extension and the sunken learning garden under the pond.
// Local X is north, local Z is east. The three shoreline rings are from D.lakes.
let forumPond;
function libraryGarden({g,b,slab,pane,line,pole,light,bouquet,streetLamp,blade,blossom,grit}){
 const saved=seed,oldFern=fernSeed;seed=127637;fernSeed=4448;
 const granite=0xa29b89,white=0xe3e1d8,iron=0x354753,shadow=0x1e2a30,trim=0x819398;
 let keep=0;
 for(let card of leafCards){
  let x=112-card[2],z=card[0]+175;
  if(x>14.5&&x<48&&z>-31&&z<36&&card[1]<129)continue;
  leafCards[keep++]=card
 }
 leafCards.length=keep;
 for(let obj of scene.children){
  if(!obj.isMesh||obj.material?.map?.image?.width!==4096)continue;
  const geo=obj.geometry,attr=geo.attributes.position;
  for(let j=0;j<attr.count;j++){
   let x=112-attr.getZ(j),z=attr.getX(j)+175;
   if(x>=47&&x<63&&z> -25&&z<48){
    attr.setY(j,min(attr.getY(j),102.4+1.25*(x-47)))
   }
   if(x>13&&x<47&&z>-20&&z<37){
    let y=x<30?101.76:103.57;
    if(z< -6)y=101.77;
    attr.setY(j,min(y,attr.getY(j)))
   }
  }
  attr.needsUpdate=true;geo.computeVertexNormals()
 }
 // North addition. The upper study floors project above a recessed transparent lobby.
 b(0x263541,26.64,8.7,-22.03,18.22,17.27,7.8);
 b(0x6b7a7c,26.74,17.87,-24.73,18.04,.64,16.48);
 b(0x303b44,26.89,12.15,-16.99,16.56,11.65,2.45);
 b(0x384958,26.9,6.22,-16.93,16.52,.21,2.31);
 b(0x56616c,26.87,18.04,-16.9,16.67,.21,2.45);
 const curtain=matte(0xffffff,{side:T.DoubleSide});
 curtain.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{ulSky:skyU.panorama,ulNight:night});
  s.vertexShader='varying vec3 wp;varying vec2 paneUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;paneUV=uv;');
  s.fragmentShader='varying vec3 wp;varying vec2 paneUV;uniform float ulNight;uniform sampler2D ulSky;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 ray=normalize(wp-cameraPosition);
   vec2 xy=vec2(112.-wp.z,wp.y-102.);
   vec2 proj=vec2(-ray.z,ray.y)/max(abs(ray.x),.19);
   vec2 pos=xy+proj*4.;
   float band=fract((xy.y-6.22)/3.92);
   float frame=1.-smoothstep(.65,.665,band);
   float interior=smoothstep(.69,.91,fract(pos.y/3.92));
   float roll=fract(sin(dot(floor(pos/vec2(2.84,3.92)),vec2(33.66,14.6)))*532.077);
   vec3 room=vec3(.022,.049,.066)*(.5+.5*roll+interior*.68);
   vec2 lightGrid=fract((xy+proj*1.76)/vec2(1.414,3.92))-.5;
   float point=1.-smoothstep(.012,.037+min(.034,fwidth(lightGrid.y)),length(lightGrid*vec2(.59,1.)));
   vec3 ceiling=vec3(1.,.79,.51)*(point*(.51+1.53*ulNight)+.16*interior*ulNight);
   vec2 id=floor(xy/vec2(1.414,3.92));float off=sin(dot(id,vec2(2.072,51.1)));
   vec2 tex=vec2(.246+atan(-ray.z,-ray.x)*.38,.17+ray.y*.984)+.0047*off;
   vec3 sky=texture2D(ulSky,clamp(tex,.004,.986)).rgb;
   float line=.014+.044*sin(ray.z*14.)+.074*cos(ray.z*4.)+.006*sin(270.*ray.z);
   float hill=1.-smoothstep(line-.02,line+.02,ray.y);
   sky=mix(sky,vec3(.037,.11,.096)*(.79+.34*cos(ray.z*54.)),hill);
   sky=mix(sky,sky*vec3(.7,.39,.43)+vec3(.23,.068,.032),smoothstep(.016,.32,ulNight));
   sky*=1.-.84*smoothstep(.32,.9,ulNight);
   vec3 reflection=sky*vec3(.299,.421,.556)*(.874+.13*off);
   float shine=.74+.44*pow(1.-abs(ray.x),2.);
   vec3 pane=mix(room*1.2+reflection*.34,(room+reflection*shine+ceiling),frame);
   pane+=vec3(.022,.023,.015)*(1.-ulNight)*(.24+.45*off);
   pane*=1.-.22*step(.985,paneUV.x);
   pane+=vec3(.061,.076,.095)*smoothstep(.27,.31,ulNight)*(1.-.73*ulNight);
   if(xy.y<6.22)pane=(room+.4*reflection+ceiling*.48)*.85;
   outgoingLight=pane;
   #include <opaque_fragment>`)
 };
 let quad=new T.PlaneGeometry(1,1);
 for(let j=0;j<14;j++){
  let x=17.5+(j+.5)*1.327;
  for(let k=0;k<4;k++){
   let d=k===0?6.08:3.92,y=k===0?3.18:6.22+(k-.5)*3.92,z=k===0?-17.93:j===0||j===13?-16.59:-15.726;
   put(g,quad,0xffffff,x,y,z,1.332,d,1,0,0,0,curtain);
   b(iron,x-.664,y,z+.027,.043,d+.03,.066);
   b(iron,x,y+d*.5,z+.04,1.352,.046,.114);
   b(iron,x,y+(k===0?-.043:.61),z+.03,1.36,.035,.076);
   if(k===0){
    b(trim,x,1.53,z+.111,.038,2.96,.091);
    b(iron,x,.37,z+.07,1.34,.43,.13);
    b(trim,x,1.44,z+.085,1.342,.052,.079)
   }
  }
 }
 for(let s of [-1,1]){
  b(iron,26.79+7.98*s,12.11,-16.14,.126,11.88,.97);
  b(iron,26.79+9.26*s,9.07,-17.3,.193,17.77,1.78)
 }
 for(let k=0;k<11;k++)light(19.39+1.42*k,6.067,-16.51,.15,.045,.15);
 for(let i=0;i<7;i++)b(white,27.5,18.38+i*.33,-22.14,10.82,.17,4.12);
 b(0x788487,27.51,19.39,-22.15,10.53,2.08,3.88);
 for(let s of [-1,1]){
  b(white,16.59*s,8.46,-15.856,1.72,2.58,.364);
  for(let k=0;k<11;k++){
   const x=s*(6.22+k*.82);
   pole(iron,x,.703,-15.568,.026,1.119,8)
  }
  line(trim,[s*6.22,1.26,-15.568],[s*14.42,1.26,-15.568],.037,.037,true);
 }
 // Smooth granite terraces; a curved outdoor classroom cuts into the pool's east side.
 const rock=matte(0xffffff,{side:T.DoubleSide});
 rock.onBeforeCompile=s=>{
   s.uniforms.ulGrain={value:grit};
   s.vertexShader='varying vec3 ulP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nulP=(instanceMatrix*vec4(position,1.)).xyz;');
   s.fragmentShader='uniform sampler2D ulGrain;varying vec3 ulP;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 p=ulP.xz+vec2(.62,1.33)*ulP.y;
    float n=texture2D(ulGrain,p*.737).r;
    float m=texture2D(ulGrain,p*.088).r;
    float grain=.65+.51*n+.256*m;
    float grains=texture2D(ulGrain,p*.112).r-.458;
    float pat=texture2D(ulGrain,p*.0192).r-.458;
    grain=grain+.79*grains+.364*pat;
    if(ulP.x>22.29&&ulP.x<22.62&&ulP.y<2.98){
      float v=ulP.y, u=ulP.z;
      grain*=.91+.13*sin(u*6.4+v*2.28)+.05*sin(v*33.67+u*5.796);
      grain*=.73+.28*smoothstep(.11,.96,v);
      grain*=1.-.28*smoothstep(2.38,2.91,v);
      grain*=.66+.34*smoothstep(.0,.068,abs(fract((v-.182)/.455+.495)-.5));
    }
    float damp=.44+.56*smoothstep(.12,.7,ulP.y);
    diffuseColor.rgb*=grain*mix(damp,1.,.32);
   `)
 };
 const block=(c,x,y,z,w,h,d,a=0)=>b(c,x,y,z,w,h,d,a,0,0,rock);
 const bed=(x,z,w,d,h=.15)=>block(0xbab6aa,x,h-.51,z,w,1.02,d);
 bed(25.28,-13.52,21.6,9.5);
 bed(25.53,31.39,21.9,5.51);
 bed(30.25,9.93,15.45,37.69,.126);
 const arcX=23.25,arcZ=9.5;
 function curve(inner,outer,height,thick,color,a0=-1.57,a1=1.57,n=58){
  let p=[],ids=[];
  for(let i=0;i<=n;i++){
   let t=mix(a0,a1,i/n),dx=cos(t),dz=sin(t);
   for(let [r,y] of [[inner,height-thick],[inner,height],[outer,height],[outer,height-thick]])p.push(arcX+dx*r,y,arcZ+dz*r);
   if(i>0){
    let k=i*4;for(let j=0;j<3;j++)ids.push(k+j-4,k+j,k+j+1,k+j-4,k+j+1,k+j-3)
   }
  }
  let m=mesh(geometry(p,ids),matte(color,{side:T.DoubleSide}),g);m.receiveShadow=true
 }
 curve(.001,3.82,.23,.097,0xe3ddcb,-PI,PI,96);
 for(let k=0;k<6;k++){
   let r=3.76+k*.774,h=.23+.357*(k+1);
   curve(r,r+.791,h,.366,k%2?0xc3bdaf:0xd0cabe);
   curve(r-.033,r+.067,h+.008,.053,0xe0d8c4);
   curve(r-.007,r+.052,h-.066,.039,0x837f73);

 }
 curve(8.4,9.4,2.4,1.77,0xb2ab9d);
 for(let i=-13;i<=13;i++){
  let a=i*PI/27,x=arcX+cos(a)*8.93,z=arcZ+sin(a)*8.93;
  for(let k=0;k<3;k++)block(pick([0x948977,0xb5a889,0x968d72,0xbeb295,0xa09580]),x,2.61+k*.46,z,1.02,.451,1.032,-a);
  block(0xb3ad99,x,3.804,z,1.086,.108,1.056,-a);
  bush(g,x,3.81,z,.71+rand()*.54,0x697448)
 }
 for(let s of [-1,1]){
   let finish=s===1?28.64:-8.81,z0=arcZ+s*4.05,len=abs(finish-z0),z=(finish+z0)*.5;
   block(0x6b6454,22.85,1.24,z,.494,2.86,len);
   for(let j=0;j<12;j++){
    let v=arcZ+s*(4.026+j*.376);
    let h=.395+j*.178;
    block(0xb7aa90,23.599,h*.5,v,.751,h,.383);
    block(0xcac3b6,23.569,h,v,.775,.038,.377);
   }
   for(let j=0;j<6;j++)for(let k=0;k<2;k++)
     block(0x9e9179,22.714+k*.323,.386+j*.452,z0,.314,.442,.171);
   for(let k=0;k<2;k++)block(0xbaa986,22.647+k*.365,2.849,z0,.366,.518,.241);
   for(let n=0;n<6;n++){
    let count=Math.ceil(len/.97);
    for(let k=0;k<count;k++){
     let d=z0+s*(k+.5)*(len/count);
     block(pick([0xae9c80,0xb7a889,0xc2b095,0xa6967e,0x9b8978]),22.714+rand()*.042,.396+n*.456,d,.44,.441,len/count-.014)
    }
   }
   block(0xbcb29c,22.98,2.971,z,1.128,.257,len);
   for(let j=0;j<Math.ceil(len/2.53);j++){
    let v=z0+s*(.98+j*2.54);
    if(v< -8.65||v>28.57)continue;
    for(let i=0;i<2;i++)bush(g,22.9,3.041,v+randn()*.442,.43+.41*rand(),pick([0x597040,0x647237,0x63813f]));
    for(let k=0;k<15;k++){
     let u=v+randn()*.92,L=.26+rand()*1.01;
     line(0x507040,[22.47,3.035,u],[22.36,3.017-L,u+.18],.015,.018,true);
     for(let m=0;m<9;m++)blade(22.38,3.05-L*m/9,u+.02*m,m*1.43,.115,.06,.054,C(0x647842))
    }
   }
 }
 // Bronze wall spouts and low glints along the wet stone.
 const streamMat=new T.MeshBasicMaterial({color:0xd0e9ea,opacity:.64,transparent:true,depthWrite:false});
 for(let z of [-7.21,-4.53,-1.85,.83,3.51,15.44,18.12,20.8,23.48,26.16]){
  block(0x646251,22.389,.937,z,.204,.222,.267);
  block(0x544734,22.277,.973,z,.281,.093,.131);
  let sp=new T.CatmullRomCurve3(Array.from({length:8},(_,i)=>V(22.16-i*.049,.964-.797*(i/7)**2,z+.0037*sin(i*3.1))));
  mesh(new T.TubeGeometry(sp,12,.021,5,false),streamMat,g,false);
  for(let i=0;i<7;i++)put(g,rounder,0xd1e7db,21.819+randn()*.081,.18+rand()*.07,z+randn()*.11,.032,.043,.036,0,0,0,streamMat)
 }
 // Stone shelf above the pond and the colonnade along the base of the cliff.
 block(0x908871,35.4,1.22,9.71,6.36,2.68,37.84);
 for(let s of [-1,1]){
   let z=s===1?21.71:-2.707,d=s===1?14.11:12.22;
   block(0x97927f,30.16,1.23,z,6.44,2.41,d)
 }
 for(let j=0;j<17;j++){
   const z=-8.82+j*2.34;
   let edge=z>1&&z<18?max(23.28,arcX+sqrt(max(0.,8.8**2-(z-arcZ)**2))):23.28;
   for(let x of [edge+.31,36.26]){
    pole(0xabaa9c,x,3.911,z,.193,5.02,16);
    pole(0xc3beb0,x,6.087,z,.247,.193,16);
   }
   block(0xb4aea2,(36.88+edge)*.5-.22,6.386,z,37.86-edge,.511,.27);
   if(j>0){
    block(0xa5a194,36.36,6.16,z-1.17,.257,.381,2.45);
    let l=z-2.34,e=l>1&&l<18?max(23.28,arcX+sqrt(max(0.,8.8**2-(l-arcZ)**2))):23.28;
    line(0xbab5a7,[e+.18,6.17,l],[edge+.18,6.17,z],.329,.299)
   }
   if(j%2===0)light((36.88+edge)*.5,6.11,z,.924,.043,.106)
 }

 // A cut rock face behind the covered footpath. Heights taper into the existing hillside.
 const rp=[],ri=[],rc=[];
 for(let i=0;i<=41;i++)for(let j=0;j<=55;j++){
   let z=-26+j*1.38+randn()*.33,f=i/41,x=43.87+f*14.5;
   let y=2+f*(H(-175+z,112-59)-101.9)+sin(z*.4+.46*i)*.27;
   let x0=x+randn()*.28+.26*sin(z*.264+i*.038)+.26*sin(i*.819+.51*z);
   let n=rp.length/3;
   rp.push(x0,y,z);
   let shade=C(pick(f<.06||f>.93?[0x53683a,0x6c7540,0x7a7254]:[0x946b52,0x9a725c,0x7a6252,0x986d4f,0x877659]));
   shade.multiplyScalar(1.02+.25*sin(z*.73)+.18*randn());rc.push(...shade.toArray());
   if(i&&j)ri.push(n-57,n-1,n,n-57,n,n-56)
 }
 const hill=mesh(geometry(rp,ri,rc),matte(0xffffff,{vertexColors:true,side:T.DoubleSide}),g);
 hill.receiveShadow=true;
 for(let k=0;k<78;k++){
  let z=-24+rand()*64,x=42+rand()*3;
  bush(g,x,2.3,z,2.32+rand()*1.93,pick([0x406445,0x426439,0x578145]));
  if(k%2===1)tree(g,x+11,14+rand()*4.54,z,7+rand()*5,pick(foliagePalette),.37)
 }
 for(let k=0;k<=12;k++){
  let d=-8.13+k*2.99;
  bouquet(14.121,d,.84);
  b(0x766553,14.11,.16,d,.59,.031,.594)
 }
 block(0xbfbba9,14.54,.138,9.92,.254,.248,37.72);
 block(0x5a5645,14.715,.078,9.92,.111,.152,37.71);
 for(let j=0;j<50;j++)block(0xded8ca,14.61,.257,-8.54+.753*j,.369,.088,.742);
 for(let z of [-8.93,28.78])block(0xb6b5a5,18.55,.184,z,8.14,.136,.277);
 for(let z of [-9.67,30.21])streetLamp(12.97,z,false);
 block(0xa3998a,30.04,1.1,-8.22,12.6,2.2,.71);
 for(let i=0;i<14;i++){
  let x=27.37+i*.62,h=.15+(i+1)*.172;
  block(0xb7b2a8,x,h*.5,-11.07,.63,h,3.45);
  block(0xd0cab8,x,h,-11.07,.629,.043,3.42)
 }
 for(let z of [-12.88,-9.28]){
  for(let i=0;i<5;i++)pole(iron,27.06+2.041*i,.683+.567*i,z,.034,1.07,10);
  line(trim,[27.06,1.21,z],[35.27,3.49,z],.038,.038,true)
 }
 // Submerged glass skylights, ripples, moving jets and a planar reflection of the two wings.
 const pg=[[-8.81,14.6],[-8.81,22.56],[5.35,22.57],[6.32,21.17],[7.53,20.28],[9.2,19.83],[10.56,19.94],[12.09,20.64],[13.67,22.69],[28.67,22.55],[28.67,14.6]];
 const surface=new T.ShaderMaterial({
   uniforms:{...skyU,mirror:{value:mirrorTarget.texture},useReflection:{value:0},projectMat:{value:reflectM}},
   vertexShader:worldV,side:T.DoubleSide,
   fragmentShader:common+`
   uniform sampler2D mirror;
   uniform float useReflection;
   uniform mat4 projectMat;
   void main(){
     vec2 p=vec2(112.-P.z,P.x+175.);
     vec2 d=vec2(p.x-17.74,mod(p.y+7.04+1.54,3.08)-1.54);
     float r=length(d);
     float rim=sin(r*43.-time*5.6)*exp(-r*2.38);
     float h=noise(p*vec2(12.,4.)+time*.53)-.5;
     float q=noise(p*vec2(4.,18.)-time*.38)-.5;
     vec3 V=normalize(P-cameraPosition);
     float ratio=1.-abs(V.y);
     vec2 ripple=vec2(h,q)+rim*1.53*d/(r+.03);
     vec4 screen=projectMat*vec4(P,1.);
     vec2 st=screen.xy/screen.w*.5+.5;
     vec3 reflection=texture2D(mirror,clamp(st+ripple*vec2(.009,.024),.002,.998)).rgb;
     reflection=mix(vec3(.115,.28,.29)*(1.-.87*night),reflection,useReflection);
     vec2 uv=p+V.xz*.032+ripple*.018;
     vec2 grid=abs(fract((uv-vec2(14.6,-8.81))/vec2(.996,1.892)+.5)-.5);
     float seam=1.-smoothstep(.018,.041,min(grid.x,grid.y*1.86));
     float dark=step(-5.34,p.y)*step(p.y,2.03)+step(16.,p.y)*step(p.y,28.61);
     vec3 bed=mix(vec3(.245,.39,.19),vec3(.041,.13,.13),dark);
     bed*=1.-.73*seam*dark;
     vec3 water=mix(bed*(1.-.86*night),reflection*vec3(.79,.98,1.),.18+pow(ratio,3.)*.72);
     water*=1.-.58*seam*dark;
     water+=vec3(.07,.1,.125)*seam*dark*(.54+.31*sin(p.x*60.));
     water+=vec3(.22,.32,.31)*smoothstep(.25,.78,q+h+rim)*(.75-.49*night);
     water+=smoothstep(.03,.61,night)*vec3(1.,.533,.15)*exp(-.76*abs(22.55-p.x)-6.*abs(sin((p.y-1.92)*1.14+.53*q)));
     water+=vec3(.44,.69,.67)*exp(-r*17.)*(.7+.33*sin(22.*time));
     gl_FragColor=vec4(water,1.);
     #include <colorspace_fragment>
   }`
 });
 forumPond=poly(pg.map(([v,u])=>[v-175,112-u]),102.17,surface);
 forumPond.userData.height=102.17;
 forumPond.name='Library · skylight pool';waterMeshes.push(forumPond);
 let drops=[];
 for(let j=0;j<12;j++)for(let n=0;n<90;n++)drops.push(rand()*TAU,rand(),j,rand());
 const mist=new T.BufferGeometry();
 mist.setAttribute('position',new T.Float32BufferAttribute(drops.flatMap((_,i)=>i%4===0?[17.74,.4,-7.04+3.08*drops[i+2]]:[]),3));
 mist.setAttribute('jet',new T.Float32BufferAttribute(drops,4));
 const spray=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{time:clock,night},
  vertexShader:`
  uniform float time;attribute vec4 jet;varying float alpha;
  void main(){
   float t=fract(jet.y+time*1.49);
   float r=.011+t*(.031+.108*jet.w*jet.w);
   vec3 p=position+vec3(sin(jet.x)*r,-.222+4.*t*(1.-t)*(.23+.28*jet.w+.061*sin(jet.z+time*2.52)),cos(jet.x)*r);
   vec4 a=modelViewMatrix*vec4(p,1.);
   alpha=.44+.41*(1.-t);
   gl_Position=projectionMatrix*a;
   gl_PointSize=clamp(21./max(1.,-a.z),1.,5.);
  }`,fragmentShader:`
  uniform float night;varying float alpha;
  void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.9,.97,1.)*(1.-night*.36),alpha*(1.-smoothstep(.18,.5,r)));}
  `
 });
 let jets=new T.Points(mist,spray);g.add(jets);
 // Small submerged lights, with pools of reflected warmth at dusk.
 const points=[];
 for(let j of [-6.5,-3.7,-.9,1.9,4.7,15.23,17.95,20.67,23.39,26.11]){
  block(0x544e42,22.351,.343,j,.11,.134,.264);
  light(22.283,.361,j,.025,.058,.171);
  points.push(22.155,.37,j)
 }
 const bulbs=new T.BufferGeometry();bulbs.setAttribute('position',new T.Float32BufferAttribute(points,3));
 let glow=new T.ShaderMaterial({uniforms:{night},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:'void main(){vec4 a=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*a;gl_PointSize=clamp(433./max(1.,-a.z),4.,143.);}',
 fragmentShader:'uniform float night;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(1.,.583,.204,pow(max(0.,1.-d),3.)*smoothstep(.01,.78,night));}'});
 g.add(new T.Points(bulbs,glow));
 seed=saved;fernSeed=oldFern;
}
function fromGarden(i=selected){
 const yaw=mobile?87:92.7,tilt=mobile?-6.1:-3.82,r=24.4;
 const eye=[-147.24,mobile?103.92:103.74,94.76];
 return {...pose(i),x:eye[0]-r*sin(yaw*rad)*cos(tilt*rad),y:eye[1]-r*sin(tilt*rad),z:eye[2]-r*cos(yaw*rad)*cos(tilt*rad),yaw,tilt,r,fov:mobile?73:57}
}
