// The T4 pass produces alpha-tested leaf clusters with individual light visibility.
// Mesh branches and branch forks remain in world space. Turned crown clusters
// keep a front, middle and back layer with their own depth when the view moves.
const leafImage=new Image(),ambientImage=new Image();
leafImage.src='data:image/webp;base64,__GROVE__';
ambientImage.src='data:image/png;base64,__AO__';
const leafCards=[],smoke={value:C(0)},air={value:0};
const foliagePalette=[0x4a7e48,0x648944,0x3b7451,0x437b46,0x356a48,0x77a052,0x44733d,0x5f863f,0x588644,0x386547];
let localFoliage=false;
let fernSeed=8901;
function fern(){return ((fernSeed=Math.imul(fernSeed,1664525)+1013904223|0)>>>0)/4294967296}
function addCard(g,x,y,z,r,v,c,a,s,detail=false){
 let vec=V(x,y,z);
 if(g!==scene){g.updateWorldMatrix(true,false);vec.applyMatrix4(g.matrixWorld)}
 if(localFoliage&&vec.x>252&&vec.x<290&&vec.z<-124&&vec.y>135)return;
 const col=c?.isColor?c.clone():C(c);
 if(col.g>col.r*.84)col.lerp(C(foliagePalette[floor(fern()*foliagePalette.length)]),.5);
 const rot=fern()*.75-.375,colscale=.91+fern()*.27;
 col.multiplyScalar(colscale);
 leafCards.push([vec.x,vec.y,vec.z,r,v,col.r,col.g,col.b,floor(fern()*4)+(detail?4:0),rot,fern()>.5?1:-1]);
}
function branchStructure(g,x,y,z,h,r,c){
 let end=[x+.15,y+h*.49,z];
 for(let k=0;k<6;k++){
 let a=TAU*(k+fern()*.5)/6,l=r*(.48+fern()*.51);
 let p=[x+sin(a)*l*.63,y+h*(.53+fern()*.13),z+cos(a)*l*.63];
 let q=[x+sin(a)*l,y+h*(.65+fern()*.17),z+cos(a)*l];
 beam(g,0x655647,end,p,h*.012,h*.013,true);
 beam(g,0x534838,p,q,h*.009,h*.009,true);
 for(let i=-1;i<=1;i++){
 let A=a+i*.9,t=[q[0]+sin(A)*r*.4,q[1]+r*(.1+fern()*.42),q[2]+cos(A)*r*.4];
 beam(g,0x5c4d3c,q,t,h*.004,h*.004,true);
 addCard(g,...t,r*(.3+.19*fern()),r*(.32+.17*fern()),c,A,1,true)
 }
 }
}
function plantCrowns(){
 const tex=new T.Texture(leafImage);tex.needsUpdate=true;tex.anisotropy=4;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 // Coverage is resolved by the multisampled colour target. Within a cluster
 // use a rounded depth profile, so that two crowns pass one another leaf by leaf.
 let mat=new T.ShaderMaterial({alphaToCoverage:renderer.capabilities.isWebGL2,uniforms:{leaves:{value:tex},night,smoke,air,solar:skyU.solar},
 vertexShader:`
 attribute vec4 shape;
 attribute vec3 center,shade;
 attribute float turn;
 varying vec2 st;
 varying vec3 tint;
 varying float haze,fade;
 varying vec4 crownDepth;
 uniform float night,air;
 uniform vec3 solar;
 void main(){
  vec4 base=viewMatrix*vec4(center,1.0);
  float eye=max(0.,-base.z);
  vec2 pt=position.xy*2.;
  float a=shape.w;
  vec2 r=mat2(cos(a),sin(a),-sin(a),cos(a))*pt;
  vec2 local=r*shape.xy;
  float elevation=abs(viewMatrix[1].z);
  local.y=mix(local.y,r.y*shape.x,elevation*elevation);
  vec3 vpos=base.xyz+vec3(local,0.);
  gl_Position=projectionMatrix*vec4(vpos,1.);
  float bulge=min(min(shape.x,shape.y)*.58,eye*.225);
  crownDepth=vec4(pt,bulge,projectionMatrix[3].z);
  vec2 tile=vec2(mod(shape.z,4.),floor(shape.z/4.));
  vec2 uv0=vec2(pt.x*turn,pt.y)*.495+.5;
  st=(uv0+vec2(tile.x,1.-tile.y))/vec2(4.,2.);
  vec3 warm=mix(vec3(1.05,1.085,1.02),vec3(1.2,.96,.81),smoothstep(.0,.32,night));
  vec3 light=mix(warm,vec3(.164,.197,.41),smoothstep(.34,1.,night));
  float bank=.86+.185*sin(center.x*.032+sin(center.z*.053)*2.)*cos(center.z*.029);
  float top=(.95+clamp(r.y,-.75,1.)*.34)*mix(1.,bank,smoothstep(25.,510.,eye));
  float horizon=smoothstep(110.,640.,eye);
  light*=mix(vec3(1.),vec3(.84,1.05,.96),horizon);
  tint=shade*light*top*(1.+.14*r.x*(viewMatrix*vec4(solar,0.)).x);
  haze=1.-exp(-air*air*eye*eye);
  fade=smoothstep(.73,1.85,eye/max(.11,shape.x));
  // Fade foreground foliage only along the steep transition to the pool.
  float slope=smoothstep(.22,.74,abs(viewMatrix[1].z));
  float poolRadius=distance(center.xz,vec2(299.,-120.));
  fade*=1.-slope*(1.-smoothstep(10.,18.,poolRadius))*(1.-smoothstep(19.,44.,eye));
 }`,
 fragmentShader:`
 uniform sampler2D leaves;
 varying vec2 st;varying vec3 tint;
 varying float haze,fade;
 varying vec4 crownDepth;
 uniform vec3 smoke;
 void main(){
  vec4 leaf=texture2D(leaves,st,.22);
  float opacity=leaf.a*fade;
  float coverage=1.;
  #if __VERSION__ >= 300
   float band=clamp(.19+fwidth(opacity)*.255,.19,.316);
   coverage=smoothstep(.326-band,.326+band,opacity);
   if(coverage<.02)discard;
   // In perspective, z/w = -P22 + P32 / distance. Change the depth only,
   // preserving screen-space UVs, and the oblique clipping plane in reflections.
   float r2=dot(crownDepth.xy,crownDepth.xy);
   float dz=crownDepth.z*max(.0,1.-r2*.90);
   float invZ=gl_FragCoord.w;
   float bias=.5*crownDepth.w*invZ*invZ*dz/max(.7,1.-invZ*dz);
   gl_FragDepth=clamp(gl_FragCoord.z+bias,0.,1.);
  #else
   if(opacity<.305)discard;
  #endif
  vec3 color=tint*(.11+pow(leaf.r,1.78)*1.99);
  color*=vec3(.98,1.,.925)+vec3(.18,.075,-.04)*smoothstep(.65,.96,leaf.r);
  color+=vec3(.012,.016,.014)*min(tint.g*6.,1.);
  gl_FragColor=vec4(mix(color,smoke,haze),coverage);
  #include <colorspace_fragment>
 }`});
 const buckets=new Map();
 for(let c of leafCards){let k=floor(c[0]/350)+':'+floor(c[2]/350);if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(c)}
 for(const b of buckets.values()){
 let p=new T.PlaneGeometry(1,1),g=new T.InstancedBufferGeometry();g.index=p.index;g.setAttribute('position',p.attributes.position);
 let attr=(key,indices)=>{g.setAttribute(key,new T.InstancedBufferAttribute(Float32Array.from(b.flatMap(c=>indices.map(i=>c[i]))),indices.length))};
 attr('center',[0,1,2]);attr('shape',[3,4,8,9]);attr('shade',[5,6,7]);attr('turn',[10]);
 g.instanceCount=b.length;g.boundingSphere=new T.Box3().setFromBufferAttribute(g.attributes.center).expandByScalar(26).getBoundingSphere(new T.Sphere());
 let m=mesh(g,mat,scene,false);m.renderOrder=2;
 }
}
function distant(){
 let saved=seed,idx=[],pos=[],co=[],n=561;
 const col0=C(0x344f59),col1=C(0x56806a);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
 let x=(i-280)*50,z=(j-280)*50,k=j*n+i;
 let elev=distantGrid[k],jump=abs(elev-distantGrid[k-1]);
 if(jump>120)elev=(distantGrid[k-1]+distantGrid[k+1])*.5;
 let y=clamp(elev,-5,940);
 let outside=max(-x-1337,x-1750,z-1834,-z-1944);
 if(outside<-55)y=-9;
 else if(outside<65)y=mix(H(x,z)-1.2,y,clamp((outside+55)/120));
 if(y<1.95)y=-3;
 pos.push(x,y,z);
 let col=col0.clone().lerp(col1,clamp(y/470)).multiplyScalar(.91+.21*rand());
 co.push(col.r,col.g,col.b);
 if(i&&j&&outside>-95&&(y>0||distantGrid[k-n]>1||distantGrid[k-1]>1||distantGrid[k-n-1]>1))idx.push(k-1-n,k-1,k,k-1-n,k,k-n)
 }
 let m=matte(0xffffff,{vertexColors:true,side:T.DoubleSide});
 m.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 hill;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhill=position;');
 s.fragmentShader='varying vec3 hill;\n'+s.fragmentShader.replace('#include <fog_fragment>',`
 float mist=1.-exp(-.000165*max(vFogDepth,0.));
 float pat=sin(hill.x*.031+sin(hill.z*.04)*.8)*sin(hill.y*.156+hill.x*.022);
 float tiny=fract(sin(dot(floor(hill.xz*.19),vec2(12.9898,78.233)))*43758.5453);
 float shade=.81+pat*.15+tiny*.23+.14*sin(hill.z*.009+hill.x*.004);
 vec3 mountain=gl_FragColor.rgb*vec3(.73,.97,.91)*shade;
 gl_FragColor.rgb=mix(mountain,fogColor*vec3(.73,.858,.955),mist*.94);
 `)};
 mesh(geometry(pos,idx,co),m,scene,false);
 // Apartments along the inhabited shores, kept out of open water.
 for(let [cx,cz,count] of [[-1700,-3670,44],[-2400,-4100,48],[2450,600,27],[1900,1470,16],[3280,-280,30],[4300,-950,38],[1490,2300,30],[-1750,2600,62],[-2330,3100,40]]){
 for(let k=0;k<count;k++){
 let x=cx+randn()*365,z=cz+randn()*237,h=56+rand()*103,y=distantGrid[(round(z/50)+280)*561+round(x/50)+280];
 if(y<4||y>55)continue;
 box(scene,pick([0x8c99a1,0xb5b9b9,0xddd4be,0x8b9aa8]),x,h*.5+y-6,z,24,h+12,26);
 box(scene,0xb6b7b5,x,h+y,z,17,11,15)
 }}
 seed=saved;
}
