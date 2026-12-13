// Lake Ad Excellentiam: the pavilion sits behind the low hedge, with the white
// zigzag causeway to the north and the stone arch to the south.
function lakeIII(){
 const savedSeed=seed,savedFern=fernSeed;
 seed=197602;fernSeed=194306;
 const site=group(), island=group(238.71,7.03,495.9,0,site);
 const viewLake=D.lakes.find(q=>q[1][0][0]===204.7)[1];
 const shore=viewLake.slice(48).concat(viewLake.slice(0,3));
 const local=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
 const vec=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t)];
 const tint=(c,s)=>C(c).multiplyScalar(s),random=(a,b)=>mix(a,b,rand());
 const patches=[];
 function patch(){
  const pos=[],idx=[],colors=[];
  function face(pts,col,light=[1,1,1,1]){
   let i=pos.length/3;
   for(let j=0;j<pts.length;j++){let p=pts[j],q=light[j];pos.push(...p);colors.push(col.r*q,col.g*q,col.b*q)}
   idx.push(i,i+1,i+2);if(pts.length===4)idx.push(i,i+2,i+3)
  }
  patches.push(()=>{let m=mesh(geometry(pos,idx,colors),matte(0xffffff,{vertexColors:true,side:T.DoubleSide}),site);return m});
  return face
 }
 const stoneFace=patch(),leaf=patch(),grasses=patch();
 const cream=0xeee6d4,wood=0x69523a;
 const crownGreens=[0x396237,0x658838,0x73993f,0x537838,0x6b8d42,0x497543];
 const bankGreens=[0x385424,0x4c7128,0x526b22,0x729340,0x6c872e,0x759541];
 const glow=new T.MeshBasicMaterial({color:0xffe6a4});
 glow.onBeforeCompile=s=>{
  s.uniforms.hush=night;
  s.fragmentShader='uniform float hush;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.45+smoothstep(.11,.48,hush)*1.94;')
 };
 const poolLamp=tileTexture(192,192,c=>{
  let gr=c.createRadialGradient(96,96,0,96,96,96);
  gr.addColorStop(0,'rgba(255,202,102,.82)');gr.addColorStop(.41,'rgba(255,164,89,.27)');
  gr.addColorStop(1,'rgba(255,148,87,0)');c.fillStyle=gr;c.fillRect(0,0,192,192)
 });
 const lit=new T.MeshBasicMaterial({map:poolLamp,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
 lit.onBeforeCompile=s=>{
  s.uniforms.hush=night;
  s.fragmentShader='uniform float hush;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=smoothstep(.15,.64,hush);')
 };
 function lightDisc(x,y,z,r,w){
  let m=mesh(unit,lit,site,false);m.scale.set(r,.002,w);m.position.set(x,y,z)
 }
 const lampPosts=[];
 function pathLamp(x,z){
  let y=7.045;
  for(let [h,r,l,ratio] of [[.16,.172,.31,.82],[.35,.105,.28,.77],[1.52,.053,2.38,.69],[2.59,.09,.22,1.18],[2.74,.13,.09,1.2],[3.17,.238,.124,.34],[3.27,.05,.134,.51]])cyl(site,0x394139,x,y+h,z,r,l,8,ratio);
  put(site,roundest,0xffefbe,x,y+2.956,z,.162,.215,.162,0,0,0,glow);
  for(let i=0;i<5;i++){let a=i*TAU/5;beam(site,0x3a3c35,[x+sin(a)*.13,y+2.73,z+cos(a)*.13],[x+sin(a)*.195,y+3.16,z+cos(a)*.195],.02,.02)}
  lampPosts.push([x,y+2.956,z]);
 }
 function varnish(ob,red){
  let co=ob.geometry.getAttribute('color'),p=ob.geometry.getAttribute('position');
  for(let i=0;i<co.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=co.getX(i),g=co.getY(i),b=co.getZ(i);
   if(red&&y>4.36&&g>r){
     let e=.92+.07*sin(y*53)+.14*cos(13*atan2(x,z));co.setXYZ(i,r*1.66*e,g*2.04*e,b*1.86*e)
   }else if(red&&r>g*2.48)co.setXYZ(i,r*1.82,g*1.25,b*1.01);
   else if(!red){let f=1.19+.09*sin(x*.47)*cos(y*2.8)+.025*sin(y*53);co.setXYZ(i,f*r*1.14,f*g*1.19,f*b*1.35)}
  }co.needsUpdate=true
 }
 const pavilion=bakedModel(island,0);
 varnish(pavilion,true);
 const arch=bakedModel(group(217.7,6.59,515,PI*.5,site),1);
 varnish(arch,false);
 for(let i=0;i<6;i++){
  let k=i*PI/3+PI/6;
  for(let l=1;l<11;l++){
   let a=PI*i/3,b=a+PI/3,r=4.89,dx=mix(cos(a),cos(b),l/11),dz=mix(sin(a),sin(b),l/11);
   let y=4.49+.3*pow(l/5.5-1,6);
   let m=group(r*dx,y,r*dz,-k,island);
   put(m,rounder,0x648965,0,0,0,.05,.069,.07)
  }
  if(i!==0&&i!==5&&i!==2){
   let benchG=group(2.74*cos(k),.65,2.74*sin(k),PI/2-k,island);
   for(let t of [-1,1])box(benchG,0x883528,t*1.13,.226,0,.13,.46,.42);
   for(let j of [-1,0,1])box(benchG,0xa63b2b,0,.46,.147*j,2.75,.083,.131);
   for(let h of [.69,.86])box(benchG,0x902e1f,0,h,.144,2.75,.09,.087)
  }
 }
 cyl(island,0x925c37,0,4.19,0,.084,.48);
 put(island,roundest,0xffd99c,0,3.91,0,.27,.168,.27,0,0,0,glow);
 lightDisc(238.71,7.671,495.9,7.54,7.54);
 for(let x of [-2.77,2.77])for(let z of [-1.6,1.6])lightDisc(238.71+x,7.67,495.9+z,2.1,2.26);
 // Face the water with a low stone revetment, then a slope up to growing beds.
 const walk=(pts,width,at)=>{
  for(let i=0;i<pts.length;i++){
   let [a,b]=pts[i],[u,v]=pts[(i+1)%pts.length];let l=hypot(u-a,v-b);
   if(l<.012)continue;
   let count=Math.ceil(l/width),nx=(v-b)/l,nz=(a-u)/l;
   for(let j=0;j<count;j++){
    let x=mix(a,u,(j+.5)/count),z=mix(b,v,(j+.5)/count);
    let P=(along,w,h)=>[x+along*(-nz)+nx*w,h,z+along*nx+nz*w];
    at(P,l/count,atan2(nx,-nz),i)
   }
  }
 };
 function riverStone(P,w,a,soil=true){
  let p=P(0,.127,6.6);
  box(site,pick([0x99947d,0xaba68f,0x928d75,0x9b9787]),...p,w+.014,.49,.383,-a);
  box(site,pick([0xc9c5ab,0xb7b099,0xc3bda6]),...P(0,.138,6.828),w-.009,.096,.458,-a);
  box(site,0x6a704d,...P(0,-.077,6.558),w+.012,.097,.034,-a);
  if(!soil)return;
  const q=w*.59;
  stoneFace([P(-q,.335,6.85),P(q,.335,6.85),P(q,1.68,7.126),P(-q,1.68,7.126)],tint(0xae9b66,.71+rand()*.32),[.79,.69,1,.91])
 }
 function clump(x,y,z,h,density,gr=bankGreens){
  for(let j=0;j<density;j++){
   let a=rand()*TAU,b=rand()*.21,q=[x+cos(a)*b,y-.026,z+sin(a)*b],a1=a+.07,dx=cos(a1),dz=sin(a1),s=h*random(.48,1.22),t=random(.23,.72)*s,d=.04+rand()*.08*s;
   let mid=local(q,dx*t*.61,s*.68,dz*t*.61),tip=local(q,dx*t*1.63,s*(1.14-t/s),dz*t*1.63);
   let L=local(mid,dz*d,0,-dx*d),R=local(mid,-dz*d,0,dx*d);
   let c=tint(pick(gr),random(.53,1.4));
   grasses([q,L,tip,R],c,[.32,1,1.34,.82])
  }
 }
 function hedge(x,y,z,r,h,c){
  addCard(site,x,y+h*.38,z,r,h*.73,c,rand(),1,true);
  addCard(site,x+.19,y+h*.74,z+.16,r*.87,h*.48,tint(c,1.33),rand(),1,true);
  addCard(site,x-.21,y+h*.62,z-.28,r*.85,h*.55,tint(c,.88),rand(),1,true)
 }
 let ground=poly(shore,7.049,matte(0x909a4d,{side:T.DoubleSide}),site);ground.receiveShadow=true;
 ground.material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 lakePos;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlakePos=position;');
  shader.fragmentShader='varying vec3 lakePos;\n'+shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec2 lp=lakePos.xz;float s1=.5+.5*sin(lp.x*2.1+sin(lp.y*.73))*cos(1.36*lp.y);float m=fract(sin(dot(floor(lp*24.),vec2(12.9898,78.233)))*43758.5453);float radial=smoothstep(4.25,6.31,length(lp-vec2(238.71,495.9)));diffuseColor.rgb*=vec3(.63,.71,.67)*(.48+.52*radial)*(.78+s1*.34+.38*m);')
 };

 walk(shore,.51,(P,w,a,i)=>{
  riverStone(P,w,a);
  let [x,y,z]=P(0,1.81,7.08);
  let skip=(abs(x-217.7)<2.39&&z>503)||(abs(x-226)<2.3&&z<486);
  if(skip)return;
  hedge(x,y,z,.77+rand()*.28,.72+.054*cos(x*.7)+rand()*.19,pick(bankGreens));
  clump(...P(0,1.36,7.047),random(.22,.45),9);
  clump(...P(0,random(.49,1.14),6.927),random(.15,.35),6);
  if(rand()<.16){
   for(let k=0;k<6;k++){
    let b=rand()-.5;put(site,sphere,pick([0xe8bd44,0xffdd5f,0xfff9dc]),...P(b,1.18+rand()*.25,7.28+.23*rand()),.052,.047,.067)
   }
  }
 });
 walk(viewLake,.83,(P,w,a,i)=>{if(i<48&&i>1){
  riverStone(P,w,a,false);
  if(i>=4&&i<=13||i>=39&&i<=46){
   let [x,y,z]=P(0,1.15,6.42);
   if(abs(x-217.7)<2.1||abs(x-235.7)<2.1||H(x,z)>8)return;
   hedge(x,y,z,random(.88,1.28),random(.81,1.61),pick(crownGreens));clump(...P(0,.69,6.41),.77,8)
  }
 }});
 // Curved walks link the pavilion to both bridges.
 function ribbon(ps){
  let curve=new T.CatmullRomCurve3(ps.map(([x,z])=>V(x,7.116,z)));
  let line=curve.getPoints(28);
  for(let j=1;j<line.length;j++){
   let A=line[j-1],B=line[j],L=B.distanceTo(A),t=atan2(B.z-A.z,B.x-A.x);
   box(site,0xbfad91,(A.x+B.x)/2,7.089,(A.z+B.z)/2,L+.12,.074,2.37,-t);
   for(let a of [-1,1])box(site,0xe4cdab,(A.x+B.x)/2+sin(t)*a*1.11,7.127,(A.z+B.z)/2-cos(t)*a*1.11,L+.14,.064,.18,-t)
  }
 }
 ribbon([[217.7,506.7],[217.7,503],[221,498],[226,496.5],[235,495.9]]);
 ribbon([[226,481.26],[226,487.6],[232,492.57],[235.5,493.9]]);
 // Zigzag walkway north of the garden, with mitred joins and stone rails.
 let corners=[[226,482.8],[226,477.68],[235.7,474.4],[235.7,467.2]];
 for(let j=0;j<3;j++){
  let [x,z]=corners[j],[u,v]=corners[j+1],angle=atan2(u-x,v-z),d=hypot(u-x,v-z),g=group((x+u)/2,6.53,(v+z)/2,angle,site);
  box(g,0x81796d,0,.31,0,2.63,.43,d+.54);
  box(g,0xd2c8af,0,.54,0,2.69,.14,d+.8);
  for(let s of [-1,1]){
   let L=-d*.5+((j===1?1:-1)*s)*.81*(j?1:0);
   let R=d*.5+((j===1?1:-1)*s)*.81*(j===2?0:-1);
   let N=Math.ceil((R-L)/1.62);
   for(let i=0;i<=N;i++){
    let Z=mix(L,R,i/N);
    box(g,cream,s*1.21,1.206,Z,.198,1.22,.194);box(g,0xd7d0c0,s*1.21,1.818,Z,.226,.088,.239);
    if(i%2===0)cyl(g,0x908975,s*1.02,-.068,Z,.134,1.32)
   }
   for(let h of [.82,1.45])box(g,0xe3dcc8,s*1.21,h,(L+R)/2,.126,.18,R-L+.18)
  }
 }

 // A palmate crown uses separate fluted, split fans around a naturally inclined bole.
 function fanPalm(x,z,h,lean,off){
   const y=7.044;
   let base=V(x,y,z),top=V(x+lean,y+h,z+off);
   let trunk=t=>base.clone().lerp(top,t).add(V(-sin(t*PI)*.14,0,sin(t*PI)*.25));
   for(let k=0;k<33;k++){
    let t=k/33,w=.181+.047*cos(5.8*t)+.053*pow(t,6)+.09*pow(1-t,4);
    beam(site,pick([0x76573b,0x836348,0x745e46,0x58442b]),trunk(t).toArray(),trunk((k+1.1)/33).toArray(),w,w,true);
    let b=trunk((k+.91)/33);cyl(site,0x564736,b.x,b.y,b.z,w*1.024,.03,9)
   }
   for(let k=0;k<49;k++){
    let t=k/51,a=2.399963*k,alt=1.19-2.56*t+rand()*.19,c=cos(a),s=sin(a),l=random(.82,1.19);
    let center=top.clone().add(V(c*.16,-t*.72,s*.16));
    let axis=V(c*cos(alt),sin(alt),s*cos(alt)),right=V(-s,0,c),up=V(-sin(alt)*c,cos(alt),-sin(alt)*s);
    let root=center.clone().addScaledVector(axis,1.35*l);
    let color=pick(t<.18?[0xafc378,0xb1b356,0x8bb256,0x8c983e]:t<.82?[0x698a49,0x487642,0x436938,0x6d9044,0x50824b]:[0x696328,0x8a703b,0x635634,0x947040]);
    beam(site,tint(color,.83),center.toArray(),root.toArray(),.042,.025);
    function point(f,d,fold=0,extra=.01){
     let aa=f*1.24,dy=l*1.37*d;
     let p=root.clone().addScaledVector(axis,dy*cos(aa)).addScaledVector(right,sin(aa)*dy*.84).addScaledVector(up,(fold-.21*f*f)*d);
     p.y-=d*d*d*(.085+.42*t+extra);
     return p.toArray()
    }
    for(let j=0;j<21;j++){
     let u=j/10.5-1,v=(j+1)/10.5-1,m=(u+v)/2;
     let a=point(u,.68),b=point(v,.68),c=point(m,.71,.069);
     let leafC=tint(color,random(1.17,2.13)),end=point(m,random(.86,1.16),0,.09+rand()*.23);
     leaf([root.toArray(),a,c],leafC,[.5,.85,1.18]);
     leaf([root.toArray(),c,b],leafC,[.54,1.05,.78]);
     leaf([a,end,c],leafC,[.85,1.22,1.16]);
     leaf([c,end,b],leafC,[1.08,1.13,.78])
    }
   }
 }
 fanPalm(227.2,502.15,7.94,.16,.6);fanPalm(224.48,500.48,8.74,-.41,1.69);
 fanPalm(221.88,502.83,7.66,.23,1.55);fanPalm(225.07,505.12,6.14,.34,.76);fanPalm(228.43,499.18,8.13,-.39,.54);
 fanPalm(232.94,486.66,5.48,.47,-1.18);fanPalm(241.21,485.3,6.35,-.87,-1.34);
 fanPalm(254.33,462.53,6.01,-.48,-1.74);
 for(let i=0;i<104;i++){
  let x=random(155,194),z=random(444,547);
  let y=H(x,z);
  if(z>492&&z<530&&x>177)continue;
  tree(site,x,y-.33,z,random(10,20),pick(crownGreens),.38)
 }
 for(let i=0;i<51;i++){
  let x=random(205,262),z=rand()<.5?random(456,465):random(530,535),y=H(x,z);
  if(z<468&&x>232&&x<239)continue;
  tree(site,x,y-.27,z,random(9,17),pick(i%14?crownGreens:[0xdfac43,0xca9243]),.37)
 }
 for(let i=0;i<52;i++){
  let x=random(208,242),z=random(485.68,502.5);
  if(x>230||z<489&&x<214||z>492&&z<499&&x>216)continue;
  hedge(x,7.11,z,random(.9,1.71),random(.62,1.54),pick(bankGreens))
 }
 for(let i=0;i<8;i++){
  let x=random(206,218),z=random(490,500);
  tree(site,x,6.95,z,random(7,12),pick(crownGreens),.41);
 }
 for(let j=0;j<3;j++)tree(site,223+j*4,6.95,484,random(8,14),pick(crownGreens),.34);
 for(let i=0;i<126;i++){
  let z=random(451,544),x=random(161,187);
  if(z>496&&z<526&&x>173)continue;
  let c=pick(crownGreens),h=H(x,z);
  hedge(x,h,z,random(2,4.3),random(2.6,6.4),c);
  if(i<66){
   let r=random(2.24,5.96);
   addCard(site,x,h+r,z,r*1.31,r,tint(c,.76),rand(),1)
  }
 }
 for(let j=0;j<110;j++){
  let north=j%2===0,x=random(196,258),z=north?random(453,463):random(529,536);
  if(north&&abs(x-235.7)<2)continue;
  hedge(x,H(x,z),z,random(1.6,3.7),random(1.75,4.21),pick(crownGreens))
 }
 for(let p of [[219.24,504.9],[222,499.65],[231.3,497.61],[228.43,487.4],[232.53,490.96]])pathLamp(...p);
 let halo=new T.SpriteMaterial({map:poolLamp,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending});
 for(let p of lampPosts.concat([[238.71,10.94,495.9]])){
  let lamp=new T.Sprite(halo);lamp.position.set(...p);lamp.scale.setScalar(2.5);site.add(lamp);
  lamp.onBeforeRender=()=>{halo.opacity=night.value*1.7}
 }
 // Egret, reflected where the hedge meets the lip of the island.
 function egret(x,y,z){
  let g=group(x,y,z,.27,site),white=0xfff9e5;g.scale.setScalar(1.16);
  for(let i of [-1,1]){
   beam(g,0x332f25,[i*.046,0,i*.11],[i*.049,.23,i*.069-.031],.014,.014,true);
   beam(g,0x393830,[i*.049,.23,i*.069-.031],[i*.043,.412,i*.043],.017,.017,true)
  }
  put(g,roundest,white,0,.502,-.062,.113,.143,.286,-.31);
  put(g,roundest,0xe7ede3,.036,.55,-.094,.105,.114,.254,-.35);
  let neck=new T.CatmullRomCurve3([V(0,.557,.101),V(0,.727,.149),V(0,.89,.105),V(0,.982,.183)]).getPoints(13);
  for(let i=1;i<neck.length;i++){
   let r=.061-i*.0026;
   beam(g,white,neck[i-1].toArray(),neck[i].toArray(),r,r,true)
  }
  put(g,roundest,white,0,.982,.195,.055,.058,.105,.09);
  beam(g,0xcb842b,[0,.983,.267],[0,.943,.462],.015,.015,true);
  put(g,rounder,0x454028,.05,.995,.218,.012,.012,.012)
 }
 egret(252.098,6.876,491.6);
 // Vertical clusters of faceted, oversailing branches frame the view from the eastern bank.
 function oversail(x,z,s){
  let origin=V(x,min(H(x,z)-.41,6),z);
  let trunkPts=[origin,V(x+.2,11,z-.55*s),V(x+1.1,16,z-1.3*s),V(x+2.3,19.25,z-2.7*s),V(x+3.9,21.4,z-4.6*s)];
  function tube(A,B,r,R,col){
   let dist=A.distanceTo(B),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),B.clone().sub(A).normalize());
   let geo=shapeCache.leaningBranch??=new T.CylinderGeometry(.741,1,1,9);
   put(site,geo,col,(A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2,r,dist*1.02,r,q)
  }
  for(let i=1;i<trunkPts.length;i++)tube(trunkPts[i-1],trunkPts[i],.72-i*.113,.65,0x50402c);
  for(let j=0;j<11;j++){
   let a=j*2.4,r=3+rand()*3,base=trunkPts[3+j%2],end=base.clone().add(V(r*sin(a),random(.95,5.26),r*cos(a)-3*s));
   let mid=base.clone().lerp(end,.53).add(V(.71,random(-.54,.3),0));
   tube(base,mid,.153,.08,0x513924);tube(mid,end,.114,.07,0x59442a);
   for(let k=0;k<5;k++){
    let u=TAU*k/5,t=end.clone().add(V(1.94*sin(u),rand()*.62,1.91*cos(u)));
    tube(end,t,.053,.023,0x593f26);
    addCard(site,t.x,t.y+.53,t.z,2.22,1.59,pick(crownGreens),k,1,true)
   }
  }
 }
 oversail(242.17,526.25,1);oversail(238.12,463.08,-1);
 // The two old trees lean out over the banks. Each terminal spray is a set of
 // folded leaves joining a curved rachis, so it has shape from either bank.
 function overhang(P){
  let curve=new T.CatmullRomCurve3(P.map(A=>V(...A)));
  function sprig(base,angle,pitch,length){
   const dir=V(cos(angle),pitch,sin(angle)).normalize();
   const blade=t=>base.clone().addScaledVector(dir,t*length).add(V(0,.14*sin(PI*t),0));
   let prev=base;
   const light=rand();
   for(let i=1;i<=5;i++){
    let t=i/5,a=blade(t);beam(site,0x584526,prev.toArray(),a.toArray(),.022-.011*t,.022-.011*t,true);
    for(let side of [-1,1]){
     let u=angle+side*(1.39-.83*t);
     let d=V(cos(u),random(-.62,.37),sin(u)).normalize(),lat=V(-sin(u),random(-.18,.27),cos(u));
     let len=random(.20,.48)*(1.25-.49*t),w=len*random(.22,.36);
     let start=prev.clone().lerp(a,.7),half=start.clone().addScaledVector(d,len*.53),mid=half.clone().add(V(0,w*.61,0)),end=start.clone().addScaledVector(d,len).add(V(0,-.06,0));
     let tone=tint(pick(light<.3?[0xa2b63d,0xc5c445,0x6e9635]:[0x516c1e,0x3e6828,0x659036,0x518631]),random(.97,1.8));
     for(let b of [-1,1]){
      let B=half.clone().addScaledVector(lat,b*w);
      leaf([start.toArray(),B.toArray(),mid.toArray()],tone,[.53,.99,1.36]);
      leaf([B.toArray(),end.toArray(),mid.toArray()],tone,[.93,1.19,1.36]);
     }
    }
    prev=a;
   }
  }
  let p=curve.getPoint(0);
  for(let i=1;i<=18;i++){
   let t=i/18,j=curve.getPoint(t),r=.223*pow(1-t,.88)+.019;
   beam(site,0x544326,p.toArray(),j.toArray(),r,r,true);p=j;
   for(let q=0;q<3;q++){
    let a=q*TAU/3+i*2.4,D=V(cos(a),random(-.63,.48),sin(a)).multiplyScalar(random(.65,1.53));
    let end=j.clone().add(D);beam(site,0x4b3b21,j.toArray(),end.toArray(),.037,.037,true);
    for(let l=0;l<4;l++){
     let seedpoint=j.clone().lerp(end,(l+1)/4);
     sprig(seedpoint,a+l*1.82,random(-.55,.28),random(.52,1.38))
    }
   }
  }
 }
 overhang([[244.47,19.25,523.55],[246.72,19.83,520.07],[248.46,20.34,517.78],[249.52,21.19,515.48],[250.08,21.38,513.73]]);
 overhang([[240.42,19.25,465.78],[239.72,21.65,469.53],[238.82,24.97,473.31],[238.28,25.44,477.25],[239.41,26.00,481.41]]);
 // Broken glints and small blossoms run along the low hedge.
 for(let i=0;i<230;i++){
  let t=random(-1.24,1.22),x=237.1+12.78*cos(t),z=495.15+13.22*sin(t);
  if(x<243||z<484.55||z>505.2)continue;
  clump(x,7.032,z,random(.15,.44),5);
 }
 for(let k=0;k<5;k++){
  let a=k*.69+.37,x=238.71+cos(a)*6.42,z=495.9+sin(a)*6.42;
  hedge(x,7.046,z,1.57,.84,pick(bankGreens));
 }
 for(let k=0;k<21;k++){
   let x=random(209,235),z=random(525,528.6);
   if(abs(x-217)<2.43)continue;
   hedge(x,H(x,z),z,2.34,2.47,pick(bankGreens))
 }

 // Lifted paving continues past the base of both bridge landings.
 for(let k=0;k<42;k++){
  let x=204+k*1.48,z=531.7-.14*(x-204);
  if(x>229)z=528.2+.051*(x-229);
  let a=x<229?.14:-.051, y=H(x,z)+.03;
  if(y<6.26||y>7.3)continue;
  box(site,0xc4b597,x,y,z,1.47,.114,1.46,a);
  for(let side of [-1,1])box(site,0xada38e,x,y+.028,z+side*.76,1.49,.115,.097,a)
 }
 for(let i=0;i<31;i++){
  let x=241+rand()*22,z=523+Math.max(x-248,0)*.244+rand()*1.1;
  if(x>246)z+=.51;
  clump(x,H(x,z),z,random(.31,.68),12)
 }
 for(let finish of patches)finish();
 for(let i=0;i<20;i++){
  let x=341+sin(i)*3.3,z=452+i*4;
  tree(site,x,H(x,z)-.25,z,9+rand()*10,pick(crownGreens),.4)
 }
 seed=savedSeed;fernSeed=savedFern
}
