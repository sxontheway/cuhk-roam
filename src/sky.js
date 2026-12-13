const skyImage=new Image();
skyImage.src='data:image/jpeg;base64,__SKY__';
const skymap=new T.Texture(skyImage);skymap.colorSpace=T.SRGBColorSpace;skymap.wrapS=T.MirroredRepeatWrapping;skyU.panorama={value:skymap};
const common=`
uniform vec3 sky,mid,hor,cloud,sh,solar,sea;
uniform sampler2D panorama;
uniform float night,time;
varying vec3 P;
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fractal(vec2 p){
 float s=.0,a=.5;mat2 mat=mat2(1.72,1.23,-1.23,1.72);
 for(int i=0;i<5;i++){s+=noise(p)*a;p=mat*p+5.7;a*=.51;}return s;
}
vec3 atmosphere(vec3 d){
 float t=max(0.,d.y),dp=max(0.,dot(d,solar)),dusk=1.-smoothstep(.26,.55,solar.y);
 vec3 c=mix(hor,mid,smoothstep(-.03,.19,t));
 c=mix(c,sky,smoothstep(.06,.35,t));
 vec3 light=mix(vec3(1.,.62,.23),vec3(.55,.72,1.),smoothstep(.4,.95,night));
 c+=light*(.22*pow(dp,8.)+.68*pow(dp,72.)+1.6*pow(dp,800.))*mix(1.,.3,night);
 c+=vec3(.9,.96,.86)*smoothstep(.99974,.99983,dp);
 return c;
}
`;
const worldV=`varying vec3 P;
void main(){vec4 p=modelMatrix*vec4(position,1.);P=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
let dome=mesh(new T.SphereGeometry(16500,42,26),new T.ShaderMaterial({
 uniforms:skyU,side:T.BackSide,depthWrite:false,vertexShader:worldV,fragmentShader:common+`
void main(){
 vec3 d=normalize(P-cameraPosition);float h=max(.0,d.y),dp=max(0.,dot(d,solar));
 vec3 c=atmosphere(d);
 // The 3D sky dome uses a generated cloud panorama. The azimuth wraps twice around the sphere.
 float az=atan(d.x,-d.z);
 float el=asin(clamp(d.y,-1.,1.));
 float high=smoothstep(195.,402.,cameraPosition.y);
 vec2 uvsky=vec2(az*.31830989+.14+high*(.482+.105*sin(2.*az+.91)),el*1.58+.015+high*(.127+.156*el));
 vec3 paint=texture2D(panorama,uvsky).rgb;
 float vapor=smoothstep(-.025-.037*high,.056-.041*high,el)*(1.-smoothstep(.50-.11*high,.69-.15*high,el));
 float sunset=smoothstep(.025,.305,night),dark=smoothstep(.35,.97,night);
 vec3 day=paint*vec3(1.022,1.045,1.018)+.015;
 vec3 evening=mix(vec3(.212,.206,.46),vec3(1.0,.52,.335),min(1.,paint.g*.92+paint.r*.26));
 evening+=vec3(.14,.071,.05)*paint.r;
 vec3 twilight=mix(c,evening,.63)*(.85+.15*paint.g);
 vec3 nightSky=mix(c,c*.68+paint*vec3(.045,.047,.082),.67);
 vec3 clouds=mix(mix(day,twilight,sunset),nightSky,dark);
 c=mix(c,clouds,vapor*(1.-pow(dp,102.)));
 c+=vec3(1.,.42,.076)*sunset*(1.-dark)*pow(dp,18.)*.31;
 vec2 st=d.xz/(h+.03)*214.;float s=hash(floor(st));
 c+=vec3(1.,.9,.75)*smoothstep(.995,1.,s)*(1.-smoothstep(.0,.23,length(fract(st)-.5)))*smoothstep(.5,.95,night)*smoothstep(.02,.3,h);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`}),scene,false);dome.renderOrder=-10;dome.frustumCulled=false;
let mirrorDirty=true,mirrorTarget=new T.WebGLRenderTarget(smallGPU?800:1536,smallGPU?640:1024,{samples:smallGPU?0:4}),reflectionCam=new T.PerspectiveCamera(),reflectM=new T.Matrix4(),waterMeshes=[];
function water(level,pts,kind){
 let u={...skyU,mirror:{value:mirrorTarget.texture},kind:{value:kind},useReflection:{value:0},projectMat:{value:reflectM}};
 let mat=new T.ShaderMaterial({uniforms:u,vertexShader:worldV,side:T.DoubleSide,fragmentShader:common+`
 uniform sampler2D mirror;
 uniform float kind,useReflection;
 uniform mat4 projectMat;
 void main(){
 vec3 d=normalize(P-cameraPosition);
 vec2 p=P.xz*(kind==0.?.088:(kind>1.5?4.8:3.6));
 float smallWave=noise(p*vec2(1.7,10.4)+vec2(-time*.55,time*.18));
 float ridge=noise(p*vec2(.71,2.1)+vec2(time*.25,-time*.37));
 float n=noise(p*.64+vec2(time*.19,.0));
 float rip=noise(p*vec2(1.65,4.35)+vec2(n,time*.42))-.5;
 float dist=length(P-cameraPosition);
 vec3 rd=reflect(d,vec3(0.,1.,0.));
 float wave=(n-.5)*.045+rip*.065;
 rd=normalize(rd+vec3(.014*wave,wave,.023*wave));
 float dp=max(0.,dot(rd,solar));
 vec3 light=mix(vec3(1.,.7,.34),vec3(.4,.61,1.),smoothstep(.47,.9,night));
 vec3 c=mix(sea,atmosphere(rd),.114+.39*pow(1.-abs(d.y),3.));
 if(kind==0.){
  vec3 sc=texture2D(panorama,vec2(atan(rd.x,-rd.z)*.31830989+.14,rd.y*1.58+.015)).rgb;
  c=mix(c,sc*vec3(.42,.67,.85),.31*(1.-smoothstep(.01,.31,night)));
  c+=vec3(.14,.13,.11)*pow(max(ridge,.0),4.)*(1.-night);
 }
 c+=light*(pow(dp,70.)*.46+pow(dp,750.)*.55+pow(dp,4800.)*1.55)*(1.-night*.7);
 c+=vec3(.085,.17,.22)*wave*(1.-.82*night);
 c+=vec3(.23,.37,.35)*smoothstep(.37,.5,rip)*(.36-.34*night);
 if(kind>.1){
  vec3 bed=(kind>1.5?vec3(.032,.165,.208):vec3(.036,.19,.134))*(1.-.92*night);
  vec4 uv=projectMat*vec4(P,1.);
  vec2 q=uv.xy/uv.w*.5+.5;
  vec2 offset=vec2((smallWave-.5)*.0022+rip*.0038, (n-.5)*.005+(ridge-.5)*.008+rip*.012);
  offset*=kind>1.5?.31:.87;
  q=clamp(q+offset,.001,.999);
  float fres=kind>1.5?clamp(.977-abs(d.y)*.4,.58,.958):clamp(.926-abs(d.y)*.66,.37,.91);
  vec3 refl=texture2D(mirror,q).rgb;
  vec3 reflected=mix(c,refl*vec3(.87,.982,1.04),useReflection);
  c=mix(bed,reflected,fres);
  float fleck=smoothstep(.705,.96,smallWave)*smoothstep(.55,.88,ridge);
  c+=fleck*vec3(.41,.55,.61)*(.76-night*.68);
  if(kind<1.5)c=mix(c,vec3(.043,.16,.074),.075*(1.-night));
 }
 c=mix(c,hor*.81,smoothstep(1600.,11200.,dist)*.94);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`});
 let m=poly(pts,level,mat);waterMeshes.push(m);return m
}
let seaMesh=water(1.4,[[-14700,-14700],[14700,-14700],[14700,14700],[-14700,14700]],0),lake,pool;
function reflectWater(useReflection){
 for(let m of [lake,pool,forumPond])m.material.uniforms.useReflection.value=+(m===useReflection);
 if(!useReflection||!mirrorDirty)return;
 mirrorDirty=false;let y=useReflection.userData.height??(useReflection===pool?141.37:6.53);
 reflectionCam.copy(camera);reflectionCam.position.y=2*y-camera.position.y;reflectionCam.up.set(0,-1,0);
 const d=camera.getWorldDirection(V());d.y*=-1;reflectionCam.lookAt(d.add(reflectionCam.position));reflectionCam.updateMatrixWorld();
 let pl=new T.Plane(V(0,1,0),-y).applyMatrix4(reflectionCam.matrixWorldInverse);
 let plane=new T.Vector4(...pl.normal.toArray(),pl.constant),p=reflectionCam.projectionMatrix.elements;
 let q=new T.Vector4((Math.sign(plane.x)+p[8])/p[0],(Math.sign(plane.y)+p[9])/p[5],-1,(1+p[10])/p[14]);
 plane.multiplyScalar(2/plane.dot(q));p[2]=plane.x;p[6]=plane.y;p[10]=plane.z+1;p[14]=plane.w;
 reflectM.multiplyMatrices(reflectionCam.projectionMatrix,reflectionCam.matrixWorldInverse);
 for(let m of waterMeshes)m.material.uniforms.mirror.value=null;useReflection.visible=false;renderer.setRenderTarget(mirrorTarget);renderer.render(scene,reflectionCam);renderer.setRenderTarget(null);useReflection.visible=true;for(let m of waterMeshes)m.material.uniforms.mirror.value=mirrorTarget.texture
}
const ships=[];
function harbour(){
 const wake=tileTexture(256,512,(ctx,w,h)=>{
 let d=ctx.createLinearGradient(0,0,0,h);d.addColorStop(0,'#ffffff00');d.addColorStop(.64,'#f1f8ff55');d.addColorStop(1,'#ffffffde');
 ctx.fillStyle=d;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(115,512);ctx.lineTo(141,512);ctx.lineTo(256,0);ctx.closePath();ctx.fill();
 for(let i=0;i<800;i++){
 let v=rand()*480;ctx.fillStyle='rgba(255,255,255,'+(rand()*.59*v/480)+')';
 ctx.fillRect((rand()<.5?128+randn()*13:116)*(1-v/512)*(rand()<.5?-1:1)+128,v,1+rand()*7,1+rand()*7)
 }
 });
 let points=[[915,387,1.4,1.35],[1055,-140,1.25,.92],[1312,-840,1.68,1.42],[1015,780,1.08,1.64],[1324,270,1.3,.78],[864,-1000,1.21,1.03],[838,-1468,1.32,.73],[1047,-1805,1.23,.9],[1175,1057,1.61,1.09]];
 points.forEach(([x,z,a,s],i)=>{
 let g=group(x,1.7,z,a);ships.push([g,z,(i%2?1:-1)*(2+rand()*2)]);
 g.scale.setScalar(s);
 box(g,0xfdf1e2,0,1,0,5.7,2.4,19.4);
 box(g,0x283e56,0,2,0,5.8,1.42,16.7);
 box(g,ivory,0,3.14,-1,5.81,.74,18);box(g,0xe6e1d5,0,4.04,-2,4.22,1.46,9.6);box(g,0x375679,0,4.06,-2,4.43,.81,9.8);cyl(g,ivory,0,6,0,.19,4.65,7);
 if(i%2===0){
 let sail=mesh(geometry([-8.1,5,0,0,5,0,0,22,0,1,6,0,6,6,0,1,18,0],[0,1,2,3,4,5]),matte(0xfff0cd,{side:T.DoubleSide}),g,false);
 sail.rotation.y=.34
 }
 let m=mesh(new T.PlaneGeometry(23,91),new T.MeshBasicMaterial({map:wake,transparent:true,depthWrite:false,side:T.DoubleSide}),g,false);m.rotation.x=-PI/2;m.position.set(0,.32,-53);m.rotation.z=PI;
 });
}
function animateWater(t){
 for(let [g,z,s] of ships){g.position.z=z+sin(t*.012)*s*39;g.rotation.y=s*cos(t*.012)<0?PI:0;g.rotation.z=sin(t+z)*.038}
}
function glimmers(){
 let v=[],colors=[];
 for(let [k,w,ps] of D.roads){
 if(!['road','highway'].includes(k)||w<3.8)continue;
 let gap=k==='highway'?13:21,count=0;
 for(let i=1;i<ps.length;i++){
 let [x,z]=ps[i-1],[a,b]=ps[i],l=hypot(a-x,b-z);
 while(count<l){
 let u=mix(x,a,count/l),d=mix(z,b,count/l);
 if(hypot(u,d)<1290&&H(u,d)>2){v.push(u,H(u,d)+3.6,d);colors.push(...C(pick([0xffb572,0xffce90,0xffe098,0xffc084,0xffd3a4])).toArray())}
 count+=gap
 }
 count-=l
 }}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 let m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{night},vertexColors:true,vertexShader:`
 varying vec3 vColor;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(8200./max(10.,-p.z),1.,20.);vColor=color*smoothstep(31.,99.,-p.z);}`,
 fragmentShader:`uniform float night; varying vec3 vColor;
 void main(){vec2 v=(gl_PointCoord-.5)*2.;float r=length(v);float a=(1.-smoothstep(.0,.38,r))+.34*pow(max(0.,1.-r),2.);gl_FragColor=vec4(vColor,a*night*1.5);}`});
 scene.add(new T.Points(g,m))
}
