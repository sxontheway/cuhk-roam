// The simplified dormitory footprints have two corners that occupied the same
// space as the pool and its setback. Trim only these in the rendered site plan.
(function fitHallsToPavilion(){
 const corner=(x,z)=>[299+cos(.39)*x-sin(.39)*z,-120+sin(.39)*x+cos(.39)*z];
 for(let [id,b,h,outline] of D.buildings){
  if(id===1373&&outline.length===16){
   outline[10]=corner(-8.54,15.36);outline[11]=corner(-11.03,6.31)
  }
  if(id===1319&&outline.length===4)outline[3]=corner(10.17,12.48)
 }
})();
// Pavilion of Harmony. Local y = 0 is 141.18 mPD. The optical edge of the
// spillway stays at .19 metres, shared with the reflected camera's clip plane.
function harmonyIII(){
 const g=group(299,141.18,-120,-.39);
 const saved=seed,fsaved=fernSeed;
 let state=332221;
 const U=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
 const N=()=>2*U()-1,one=arr=>arr[floor(U()*arr.length)];
 const bark=[],barkIx=[],barkCo=[],barkUV=[],leafPos=[],leafIx=[],leafCo=[];
 const woods=[0x857950,0x6c593e,0x8e805b,0x665839,0x685b45,0x5f533f];
 const greens=[0x42691f,0x466734,0x384f2a,0x48732b,0x7e9e38,0x627f32,0x617b28,0x395634,0x7b903a,0x517437];
 // Swept limbs with progressive taper, twisting buttress ridges and growth rings.
 function limb(path,r1,r2,steps=9,sides=7,color=one(woods),scar=.11){
   let route=new T.CatmullRomCurve3(path.map(p=>V(...p)));
   let c=C(color),q0=bark.length/3,axis=V(.14,.27,.8).normalize(),length=route.getLength(),s=U()*9.;
   for(let j=0;j<=steps;j++){
     let t=j/steps,center=route.getPoint(t),deriv=route.getTangent(t);
     let normal=deriv.clone().cross(axis).normalize();axis=normal.clone().cross(deriv).normalize();
     let radius=mix(r2,r1,pow(1-t,1.16))*(1.+scar*sin(t*7.1+s));
     for(let k=0;k<sides;k++){
       let a=TAU*k/sides,wiggle=sin(a*4+t*3.45+s)*.76+sin(a*7+s*2.7+t*1.54)*.37;
       let d=radius*(1+wiggle*scar);
       let p=center.clone().addScaledVector(axis,d*cos(a)).addScaledVector(normal,d*sin(a));
       bark.push(p.x,p.y,p.z);
       let value=(.95+wiggle*.38+N()*.05)*(.97+clamp(center.y*.24)*.22);
       barkCo.push(c.r*value,c.g*value,c.b*value);
       barkUV.push(a*r1*.84+s,t*length+s);
       if(j){
         let i=q0+(j-1)*sides+k,l=q0+(j-1)*sides+(k+1)%sides;
         barkIx.push(i,l,i+sides,l,l+sides,i+sides)
       }
     }
   }
   return route
 }
 function leaf(root,v,axis,w,c){
   let tip=root.clone().add(v),mid=root.clone().addScaledVector(v,.51),land=mid.clone().add(V(0,w*.18,0));
   let i=leafPos.length/3,light=C(c),level=.82+U()*.42;
   for(let [a,k] of [[root,.58],[mid.clone().addScaledVector(axis,w),.80],[land,1.03],[mid.clone().addScaledVector(axis,-w),1.14],[tip,1.44]]){
     leafPos.push(a.x,a.y,a.z);
     leafCo.push(light.r*k*level,light.g*k*level,light.b*k*level)
   }
   leafIx.push(i,i+1,i+2,i,i+2,i+3,i+1,i+4,i+2,i+3,i+2,i+4)
 }
 function spray(origin,az,span,number=11,col=one(greens),size=1){
   let slope=U()*.85-.57,v=V(cos(az),slope,sin(az)).multiplyScalar(span);
   let base=origin.clone(),end=base.clone().add(v),mid=base.clone().addScaledVector(v,.54);mid.y+=span*.14;
   limb([base.toArray(),mid.toArray(),end.toArray()],.012*size,.0016,3,4,0x655433,.018);
   for(let i=0;i<number;i++){
     let t=(i+.8)/number;
     let r=base.clone().addScaledVector(v,t);r.y+=sin(t*PI)*span*.115;
     let a=az+N()*.48+(i%2?1:-1)*1.09;
     let vec=V(cos(a),.38-U()*1.29,sin(a)).multiplyScalar(size*(.085+.099*U()));
     leaf(r,vec,V(-sin(a),N()*.69,cos(a)).normalize(),vec.length()*.213,col)
   }
 }
 function rootlet(p,len,r,droop=0){
   let steps=min(18,5+floor(len*3)),line=[p.toArray()],a=U()*TAU;
   for(let k=1;k<=steps;k++){
     let t=k/steps,b=a+.97*k;
     line.push([p.x+.018*sin(b)+.011*N()+t*droop,p.y-t*len,p.z+.024*cos(b*.69)+t*.024*N()])
   }
   limb(line,r,.0017,steps,4,one([0x554231,0x57432b,0x493e27,0x494136]),.08)
 }
 function hanging(path,t,len,count){
   let p=path.getPoint(t);
   for(let j=0;j<count;j++){
     let base=p.clone().add(V(N()*.046,U()*.052,N()*.041)),l=len*(.53+U()*.62);
     l=min(l,base.y-.84);if(l<.28)continue;
     rootlet(base,l,.009+U()*.010,N()*.08);
     if(j%5===0){
       rootlet(base.clone().add(V(.008,-.008,.008)),l*.79,.005,-.046)
     }
   }
 }
 // Broad fig leaves are geometrical in silhouette and a denser canopy sits behind them.
 function twig(p,q,scale=1,volume=true){
   let h=p.clone().lerp(q,.57).add(V(N()*.18,.11,N()*.17));
   let route=limb([p.toArray(),h.toArray(),q.toArray()],.035*scale,.005,6,5);
   if(volume){
     let tone=C(one(greens)).multiplyScalar(.54);
     if(q.y>4.6||abs(q.x)>6.5)addCard(g,q.x,q.y+.31*scale,q.z,.61*scale,.39*scale,tone,.3,1,true)
   }
   for(let j=0;j<8;j++){
    let o=route.getPoint(.22+U()*.78),a=TAU*j/7+U()*.9;
    spray(o,a,(.19+.32*U())*scale,10,one(greens),scale)
   }
 }
 const treeOrigin=V(6.83,.06,.17);
 const barkBase=0x6a583d;
 // Mature ficus in the circular cut-out. Multiple fused trunks coalesce into one
 // hanging canopy, including live secondary stems rooting into the brick bed.
 for(let j=0;j<9;j++){
   let a=TAU*j/9,d=.58+U()*.26;
   let x=treeOrigin.x+cos(a)*d,z=treeOrigin.z+sin(a)*d;
   let points=[[x+cos(a)*.59,-.19,z+sin(a)*.61],[x,.78,z],[x-.14+N()*.23,2.5,z+N()*.24],[x+cos(a)*1.06,4.78,z+sin(a)*.83],[x+cos(a)*1.91,6.62,z+sin(a)*1.77],[x+cos(a)*3.64,8.85,z+sin(a)*3.7]];
   let stem=limb(points,.45+U()*.14,.08,20,12,one(woods),.185);
   for(let k=0;k<4;k++){
     let from=stem.getPoint(.39+U()*.31),dist=.31+U()*.79;
     limb([from.toArray(),[x+cos(a)*.45,2.36+U(),z+sin(a)*.5],[x+N()*.29,1.67,z+N()*.26],[x+cos(a)*dist,.3,z+sin(a)*dist],[x+cos(a)*(dist+.55),-.08,z+sin(a)*(dist+.55)]],.043+U()*.067,.061,14,6)
   }
   for(let k=0;k<8;k++){
    let b=stem.getPoint(.78+U()*.22);
    addCard(g,b.x+N()*1.5,b.y+N()*.88,b.z+N()*1.8,1.62+U()*.74,1.33+U()*.55,one(greens),0,1)
   }
 }
 // Upper and lower canopy arms define the window onto Tolo Harbour.
 function arm(path,r,tips,fringe){
   let b=limb(path,r,.018,18,10);
   for(let j=0;j<tips;j++){
     let t=.26+.74*(j+U())/tips;
     let from=b.getPoint(t);
     let to=from.clone().add(V(N()*1.24,N()*.48+.31,N()*1.17));
     let m=from.clone().lerp(to,.5).add(V(N()*.19,.08,N()*.19));
     let small=limb([from.toArray(),m.toArray(),to.toArray()],.081*(1-t*.72),.006,6,5);
     for(let j2=0;j2<4;j2++){
       let p=small.getPoint(.43+U()*.57),e=p.clone().add(V(N()*.74,N()*.51,N()*.74));
       twig(p,e,.72+U()*.41,j2<2)
     }
     if(j%3===0&&fringe)hanging(small,.46,.76+U()*1.05,3)
   }
   if(fringe) for(let [t,l,n] of fringe)hanging(b,t,l,n);
 }
 arm([[6.52,.02,.14],[6.02,1.75,-.55],[5.19,2.93,-.49],[3.79,3.82,-.67],[2.13,4.37,-.45],[.33,4.53,-.58],[-1.68,4.48,-1.3]],.39,13,[[.51,1.55,5],[.58,2.3,7],[.64,2.07,3],[.72,2.88,8],[.79,2.04,3],[.86,2.44,2],[.96,1.85,4]]);
 arm([[6.84,.23,.64],[6.06,1.75,1.12],[5.42,3.68,2.18],[4.65,4.17,2.66],[3.13,4.02,3.7],[1.1,4.24,4.09]],.35,8,[[.51,1.6,3],[.69,1.2,5]]);
 arm([[7.15,.04,.27],[6.88,1.45,-1.05],[6.17,2.11,-2.24],[5.33,2.59,-3.18],[4.54,2.84,-3.62]],.29,7,null);
 arm([[-10.64,-3,-4.79],[-9.52,.47,-4.34],[-7.19,2.12,-4.14],[-5.88,2.6,-4.48],[-4.62,2.77,-4.82],[-3.65,3.29,-4.8]],.39,11,null);
 arm([[-10.44,-1.04,-4.3],[-9.06,1.38,-4.73],[-7.02,3.76,-3.72],[-4.63,4.67,-3.23],[-2.74,5.07,-3.48],[-1.08,5.48,-3.06]],.41,11,null);
 for(let i=0;i<48;i++){
   let t=U(),x=-11.3+U()*5,z=-5.5+N();
   addCard(g,x,2+t*5.85,z,1.11+U()*.75,.87+U()*.64,C(one(greens)).multiplyScalar(.51),0,1,true)
 }
 // Tufts of leaves sprout on the main branch crotches and catch skylight.
 const fillSeed=state;
 for(let j=0;j<10;j++){
    let X=(j<5?-1:1),i=j%5;
    let o=V(X*(4.94+i*.37),2.55+i*.19,-3.04+N()*.51);
    let p=V(X*(6.24+i*.15),2.31+i*.24,-3.31+N()*.42);
    for(let t=0;t<3;t++)twig(p,o.clone().add(V(.34*N(),.57*N(),.64*N())),.98,false);
 }
 state=fillSeed;
 // The far ends of the pool are softened by foliage on the slope below.
 for(let k of [-1,1])for(let i=0;i<8;i++){
   let start=V(k*(8.4+U()*4),-3.45,-4.22-U()*2.4),end=start.clone().add(V(N()*1.65,4.8+U()*3.22,N()*.8));
   limb([start.toArray(),start.clone().lerp(end,.44).add(V(N()*.66,.0,N()*.44)).toArray(),end.toArray()],.14,.035,9,6,barkBase);
   for(let j=0;j<8;j++){
     let q=end.clone().add(V(N()*1.4,N()*1.35,N()*1.41));let col=C(one(greens)).multiplyScalar(.38); if(q.y>1.7||abs(q.x)>9.1){limb([end.toArray(),q.toArray()],.045,.014,3,5,0x63482c,.12);addCard(g,q.x,q.y,q.z,.82,.74,col,0,1,true)}
     if(j%3===0)twig(end,q,.83,true)
   }
 }

 // Trunks above the path grow directly out of buttress roots. Air roots curtain
 // the top of the composition but do not break the waterline at normal height.
 let over=limb([[-11.26,-2,-4.62],[-8.4,2.1,-4.7],[-6.98,3.5,-3.4],[-4,4.2,-1.95],[-1.8,4.8,-1.9],[.3,4.56,-1.78]],.29,.018,21,11);
 for(let j=0;j<21;j++){
  let i=j/21,t=.31+.67*i;
  let p=over.getPoint(t);
  let end=p.clone().add(V(N()*1.1,-.48+N()*.45,N()*.78));
  twig(p,end,1.14,false);
  if(j===8||j===11||j===14||j===19)hanging(over,t,.89+U()*1.72,3+j%4);
 }
 for(let i=0;i<42;i++){
  let t=i/41,a=TAU*U();
  let start=V(6.88+cos(a)*.52,4.84+U()*1.27,.12+sin(a)*.68);
  let r=.26+U()*.67;
  let path=[start.toArray(),[6.85+cos(a-.14)*r,3.72+N()*.6,sin(a)*1.17],[6.79+cos(a-.09)*1.05,2.53+N()*.26,.14+sin(a+.13)*1.04],[6.72+cos(a+.16)*1.14,1.22+N()*.21,.1+sin(a)*1.08],[6.85+cos(a+.26)*1.41,.12,.08+sin(a)*1.47]];
  let wood=limb(path,.06+U()*.065,.045,16,5,one([0x8b7444,0x8d7958,0x77633e,0xb29b77]));
  if(i%3===0)hanging(wood,.33,1.8,3)
 }
 for(let k of [-1,1]){
   for(let i=0;i<13;i++){
     let a=k*(7.16+U()*3.0),z=-5.4+N();
     let from=V(a,-2.85,z),to=from.clone().add(V(k*(U()*.94-.83),3.55+U()*1.53,.31+N()));
     limb([from.toArray(),from.clone().lerp(to,.51).add(V(N()*.33,.21,N()*.55)).toArray(),to.toArray()],.093,.017,7,6);
     for(let j=0;j<3;j++)twig(to,to.clone().add(V(N()*.88,N()*.39,N()*.6)),.78,true)
   }
 }
 for(let j=0;j<38;j++){
    let t=j/37;
    let a=TAU*U(),p=V(9.8+U()*1.69,-.42,-4.2+t*12);
    let top=p.clone().add(V(-1.2*U(),3.85+U()*4.5,.88*N()));
    limb([p.toArray(),p.clone().lerp(top,.52).add(V(N()*.28,0,N()*.31)).toArray(),top.toArray()],.063,.023,6,6,0x6d8444);
    for(let k=0;k<4;k++){
      let mid=p.clone().lerp(top,.22+.68*U());
      let q=mid.clone().add(V(cos(a+k)*(.6+U()*.53),.35+N()*.36,sin(a+k)));
      spray(mid,a+k,.68+U()*.57,12,0x74993f,1.5);
      addCard(g,q.x,q.y,q.z,.89,.54,one(greens),.4,1,true)
    }
 }
 // The pool perimeter is a cutout in a broad apron, interrupted by the roots.
 const outline=[[-8.97,-2.93],[6.91,-2.93]];
 const cut=[];
 for(let i=0;i<=64;i++){
  let a=-PI/2-i*PI/64;
  let p=[6.91+2.96*cos(a),.03+2.96*sin(a)];cut.push(p);if(i)outline.push(p)
 }
 const sweep=[];
 for(let j=0;j<=114;j++){
   let t=j/114,a=mix(.665,PI,t);
   let p=[8.77*cos(a),9.6*sin(a)-2.93];
   if(a>PI*.5)p[0]=8.97*cos(a);
   p[1]+=.47*sin(PI*t);
   sweep.push(p);
   if(j>0&&j<114)outline.push(p)
 }
 sweep[0]=cut[64];sweep[114]=outline[0];
 // The coping follows the water arc, using a two-tier stone cross section.
 function arcStrip(points,width,low,high,shade){
   let p=[],idx=[],co=[];
   for(let i=0;i<points.length;i++){
     let [x,z]=points[i],a=points[max(i-1,0)],b=points[min(i+1,points.length-1)];
     let dx=b[1]-a[1],dz=a[0]-b[0],len=hypot(dx,dz);
     dx*=width/len;dz*=width/len;
     for(let [d,y,lum] of [[-.5,low,.57],[-.5,high-.012,.73],[-.43,high,1.09],[.42,high,.98],[.5,high-.012,.86],[.5,low,.63]]){
       p.push(x+dx*d,y,z+dz*d);co.push(...C(shade).multiplyScalar(lum*(.96+N()*.04)).toArray())
     }
     if(!i)continue;
     let k=(i-1)*6;
     for(let j=0;j<5;j++)idx.push(k+j,k+j+1,k+j+6,k+j+1,k+j+7,k+j+6)
     if(i%4===0)beam(g,0x424b43,[x-dx*.47,high+.001,z-dz*.47],[x+dx*.47,high+.001,z+dz*.47],.009,.006)
   }
   mesh(geometry(p,idx,co),matte(0xffffff,{vertexColors:true,side:T.DoubleSide}),g);
 }
 box(g,0x63665d,0,-4.8,4.56,21.23,9.56,14.98);
 box(g,0x716d65,0,-.13,4.57,21.29,.376,15.02);
 paved(g,0,.066,4.57,21.26,15,.913,0x747775,.0);
 // Recessed red-brown pavers in the circular well.
 let circle=new T.CircleGeometry(2.86,96);
 let brick=tileTexture(768,768,(c,w,h)=>{
   c.fillStyle='#807065';c.fillRect(0,0,w,h);
   for(let j=0;j<34;j++)for(let i=-1;i<24;i++){
     c.fillStyle=one(['#b49475','#b89980','#b88b74','#a77d66','#b7997e']);
     c.fillRect(i*32+(j%2)*16+.5,j*23+.5,31,22)
   }
   let shadow=c.createRadialGradient(379,377,60,395,381,395);
   shadow.addColorStop(0,'#190c00d9');shadow.addColorStop(.68,'#31271835');shadow.addColorStop(1,'#27241368');
   c.fillStyle=shadow;c.fillRect(0,0,w,h)
 });
 let basin=mesh(circle,matte(0xffffff,{map:brick}),g,false);basin.position.set(6.91,.071,.03);basin.rotation.x=-PI/2;basin.receiveShadow=true;
 pool=water(.19,outline,2);g.add(pool);
 arcStrip(cut,.247,.058,.21,0x6c726b);arcStrip(sweep,.196,.048,.216,0x6c797a);
 arcStrip([outline[0],outline[1]],.057,.122,.194,0x747a74);
 // Narrow joints between the submerged slate squares emerge in the shallows.
 let tiles=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{uNight:night,tick:clock},
   vertexShader:`varying vec2 coord;
     varying vec3 world;
     void main(){
      coord=position.xz;
      vec4 p=modelMatrix*vec4(position,1.);
      world=p.xyz;
      gl_Position=projectionMatrix*viewMatrix*p;
     }`,
   fragmentShader:`varying vec2 coord;varying vec3 world;
    uniform float uNight,tick;
    void main(){
      if(cameraPosition.y<world.y)discard;
      vec2 u=(coord+vec2(.29,.111))/.72;
      u+=.0024*sin(vec2(6.,5.)*u.yx+vec2(.29,.16)*tick);
      vec2 cell=fract(u),f=min(cell,1.-cell);
      vec2 df=max(fwidth(u),vec2(.001));
      vec2 m=1.-smoothstep(vec2(.002),vec2(.006)+df,f);
      float t=clamp(dot(normalize(cameraPosition-world),vec3(0.,1.,0.))*2.51,.0,1.);
      float lim=1.-smoothstep(5.,16.,distance(world,cameraPosition));
      float alpha=max(m.x*max(.22,1.-df.x*20.),m.y*max(.22,1.-df.y*20.));
      gl_FragColor=vec4(vec3(.018,.047,.055)*(1.-uNight*.78),alpha*lim*t*.26);
      #include <colorspace_fragment>
    }`
 });
 let grout=mesh(pool.geometry,tiles,g,false);grout.position.y=.0009;
 // Root collar, scattered fig leaves and tiny fern fronds.
 for(let k=0;k<66;k++){
   let a=k*TAU/66;
   let root=V(6.76+cos(a)*(1.34+U()*.25),.086,.13+sin(a)*(1.16+U()*.37));
   spray(root,a,.13+.25*U(),7,one(greens),.71)
 }
 for(let i=0;i<186;i++){
   let x=N()*10.3,z=U()*13.65-2.5;
   if(x*x+(z-1)*(z-1)*1.45<39&&z<6.9)continue;
   let a=U()*TAU,r=V(x,.084,z);if(x>0&&z<6.2&&!(x>4&&hypot(x-6.91,z-.03)<2.78))continue;
   leaf(r,V(cos(a),-.003,sin(a)).multiplyScalar(.08+.05*U()),V(-sin(a),0,cos(a)),.026,one([0xbd9d4f,0xc38d39,0xd5a54b,0x8f7234,0x82963d]))
 }
 // Slender edge-supported laminated glass canopy with stainless spider fixings.
 const steel=0x849693;
 const glazing=matte(0x93c0b5,{opacity:.42,transparent:true,depthWrite:false,side:T.DoubleSide});
 for(let j=0;j<=6;j++){
   let z=-2.11+1.53*j;
   box(g,steel,-8.83,3.53,z,3.65,.143,.075);
   for(let i=0;i<3;i++){
     let x=-10.21+i*1.43;
     beam(g,0x798b8a,[x,3.47,z],[x,3.72,z],.025,.025,true);
     cyl(g,0x83897f,x,3.74,z,.059,.033,11)
   }
   if(j===6)break;
   box(g,0xffffff,-8.83,3.68,z+.765,4.07,.038,1.516,0,0,0,glazing);
   box(g,0x7baca5,-6.795,3.68,z+.765,.021,.053,1.519);
   box(g,0x87ada9,-8.83,3.69,z+.013,4.07,.043,.019)
 }
 for(let z of [-1.86,1.28,4.36,6.89]){
   cyl(g,steel,-10.21,1.811,z,.093,3.47,20);
   cyl(g,0x657471,-10.21,.12,z,.182,.1,20);
   beam(g,0xb1c9bd,[-10.21,2.49,z],[-8.77,3.52,z],.047,.047,true)
 }
 box(g,0x778b86,-10.21,3.46,2.49,.198,.217,9.31);
 for(let z of [2.48,5.09]){
   box(g,0x797c78,-9.4,.51,z,.52,.105,2.2);
   for(let k of [-1,1])box(g,0x6c6d68,-9.4,.27,z+k*.82,.407,.42,.18)
 }
 // A lacquer-red leaf on the reflective plane, its midrib and a faint
 // capillary ripple. Surface disturbances fade before the edge of the pool.
 const redLeaf=group(.548,.193,5.82,.28,g);
 let pos=[],ii=[],co=[];
 for(let k=0;k<=15;k++){
    let t=k/15,r=pow(sin(t*PI),.77),x=.269*(t-.5),z=.013*sin(t*PI),y=.002+pow(abs(t-.51),3)*.145+.008*sin(t*PI);
    for(let j=-1;j<=1;j++){
      pos.push(x,y+.004*r*(1-abs(j))+.004*r*N(),z+j*r*.067);
      let c=C(j>0?0xec6926:j<0?0xae2318:0xfb8337).multiplyScalar(.76+.35*t+.12*N());
      co.push(...c.toArray());
    }
    if(k>0){
      let i=k*3;ii.push(i-3,i,i-2,i-2,i,i+1,i-2,i+1,i-1,i-1,i+1,i+2);
      let q=(k-1)*9+3;
      beam(redLeaf,0xffb449,pos.slice(q,q+3),pos.slice(q+9,q+12),.0017,.0017,true);
      if(k%2&&k<14)for(let h of [-1,1])beam(redLeaf,0xfaa249,pos.slice(q,q+3),pos.slice(q+18+3*h,q+21+3*h),.0008,.0008,true)
    }
 }
 mesh(geometry(pos,ii,co),matte(0xffffff,{vertexColors:true,side:T.DoubleSide,emissive:0x703407,emissiveIntensity:.17}),redLeaf,false);
 beam(redLeaf,0xe9a045,[.132,.017,0],[.183,.043,-.031],.003,.002,true);
 let rings=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,
   uniforms:{uTime:clock,uNight:night},
   vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform float uTime,uNight;varying vec2 p;
   void main(){
      float k=length(p);float phase=k*7.85-uTime*.29;
      float wave=sin(phase*6.283+.11*sin(p.x*14.))*.5+.5;
      float a=pow(wave,7.)*smoothstep(.07,.14,k)*(1.-smoothstep(.11,.54,k));
      gl_FragColor=vec4(vec3(.56,.69,.78)*(1.-uNight*.72),a*.106);
      #include <colorspace_fragment>
   }`});
 let ring=mesh(new T.PlaneGeometry(1.18,1.18),rings,redLeaf,false);ring.rotation.x=-PI*.5;ring.position.y=-.0017;
 // The foreground tracery stays open enough to see the skyline between the
 // smaller limbs. Clusters branch into individual curled, folded leaves.
 const sprigStart=V(5.51,3.44,.82);
 const tracer=limb([sprigStart.toArray(),[4.02,3.56,1.25],[3.65,3.44,1.49],[2.24,3.93,1.52],[.43,3.94,1.6],[-.5,4.49,1.5]],.131,.037,14,9,0x524934);
 const tracer2=limb([[-7.83,3.18,-3.82],[-6.53,3.42,-2.45],[-5.44,3.66,-1.81],[-3.56,3.94,-1.46],[-2.37,4.44,-1.52]],.151,.021,14,8,0x79653f);
 const tracer3=limb([[6.16,2.23,.011],[5.36,2.44,.46],[4.68,2.94,.35],[4.2,3.24,.48],[3.61,3.36,.59]],.073,.008,9,7,0x715937);
 for(let arm of [tracer,tracer2,tracer3])for(let j=1;j<=16;j++){
   let start=arm.getPoint(j/17),angle=TAU*U();
   let to=start.clone().add(V(.83*cos(angle),N()*.48-.25,sin(angle)*.81));
   let q=limb([start.toArray(),start.clone().lerp(to,.5).add(V(N()*.19,.09,N()*.19)).toArray(),to.toArray()],.032,.006,4,5,0x695335);
   for(let k=0;k<9;k++){
    let source=q.getPoint(.18+.82*U()),a=TAU*k/9+U()*.21;
    let col=one([0x32531c,0x3f601e,0x4e8129,0x375027,0x679336,0x678728,0x44681c,0x48672b]);
    spray(source,a,.265+U()*.28,8,col,.95+U()*.37);
   }
 }
 for(let j=0;j<72;j++){
   const a=U()*TAU,z=.22+(1.+U()*.27)*sin(a),y=U()*4.69,x=6.77+1.17*cos(a)+max(0,1.-y)*.37*cos(a);
   if(j%3!==1)spray(V(x,y,z),a,.25+U()*.19,9,one([0x456429,0x5c7b28,0x799e2d]),.78)
 }
 // Extra foreground branchlets climb over the incomplete silhouettes.
 for(let k of [-1,1]){
   for(let i=0;i<35;i++){
     let x=k*(7.51+U()*2.9),z=-5.36+N(),from=V(x,-1.58,z);
     let to=V(x-.6*k,.63+U()*1.2,z-.46+N());
     let q=limb([from.toArray(),from.clone().lerp(to,.61).add(V(N()*.28,.07,N()*.33)).toArray(),to.toArray()],.058,.005,7,5,0x534935);
     for(let j=0;j<4;j++)twig(q.getPoint(.46+.53*U()),to.clone().add(V(N()*.8,.21*N(),N()*.39)),.83,j%3===0)
   }
 }
  for(let k=0;k<2;k++){
   let tip=k?V(4.09,2.84,-3.54):V(-3.64,3.23,-4.82);
   let origin=k?V(4.57,2.83,-3.64):V(-4.55,2.68,-4.88);
   for(let i=0;i<6;i++)twig(origin,tip.clone().add(V(N()*.36,N()*.14,N()*.4)),.91,false)
 }
 // White sails, island canopy and a thin foreshore on the existing DEM.
 // Kept in one mesh so the distant parallax costs only one additional draw.
 const islandsPos=[],islandsIx=[],islandsCo=[];
 function ringPeak(x,h,z,r,hgt,tone,n){
    let q=islandsPos.length/3;
    for(let i=0;i<n;i++){
      let a=TAU*i/n,u=.76+U()*.38;
      islandsPos.push(x+r*cos(a),h-hgt*.49,z+r*sin(a),x+.65*r*cos(a),h+hgt*.61*u,z+.65*r*sin(a));
      islandsCo.push(...tone.clone().multiplyScalar(.71*u).toArray(),...tone.clone().multiplyScalar(u*.99).toArray());
      let j=q+i*2,k=q+(i+1)%n*2;
      islandsIx.push(j,j+1,k,j+1,k+1,k,j+1,q+n*2,k+1);
    }
    islandsPos.push(x,h+hgt,z);islandsCo.push(...tone.clone().multiplyScalar(1.38).toArray())
 }
 function profile(x,z){
   let i=x/50+280,j=z/50+280,idx=floor(j)*561+floor(i),s=i-floor(i),t=j-floor(j);
   return mix(mix(distantGrid[idx],distantGrid[idx+1],s),mix(distantGrid[idx+561],distantGrid[idx+562],s),t)
 }
 for(let x=290;x<2570;x+=20){
  for(let z=-3750;z< -1920;z+=21){
     let h=profile(x,z);
     if(h<3||h>151)continue;
     let sea=h<6;
     let tone=sea?C(0xa8996a):C(one([0x32623c,0x3d704a,0x4d7550,0x4e7b42,0x456345,0x59824a]));
     let r=sea?13:18+U()*11;
     ringPeak(x+N()*5,h-(sea?4:2),z+N()*7,r,sea?5:4+U()*9,tone,5);
  }
 }
 let isleMat=matte(0xffffff,{vertexColors:true,side:T.DoubleSide});
 isleMat.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`
    float mist=1.-exp(-.000175*max(vFogDepth,0.));
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,mist);
   `)
 };
 mesh(geometry(islandsPos,islandsIx,islandsCo),isleMat,scene,false);
 for(let [a,d,span] of [[29.4,2090,1.11],[25.5,1830,.68],[2.8,2270,.84],[8.4,2480,.72],[33,2070,.73],[36,1760,.64],[51,2230,.88]]){
   let x=299+sin(a*rad)*d,z=-120-cos(a*rad)*d;
   if(profile(x,z)>1)continue;
   let hull=group(x,1.52,z,-a*rad);
   hull.scale.setScalar(span);
   box(hull,0x52616b,0,1.4,0,15,2.1,4.6);
   box(hull,0xf5eee2,0,2.54,0,15.32,1.29,4.6);
   cyl(hull,ivory,.66,13,0,.145,22.4,6);
   mesh(geometry([.71,4,0,8,4,.5,.71,23,0,-.22,4,0,-7.,4,.4,-.22,17.,0],[0,1,2,3,4,5]),matte(0xfff4eb,{side:T.DoubleSide,emissive:0xccc19d,emissiveIntensity:.19}),hull,false)
 }
 // Distant low-rise clusters follow the actual shoreline. Their window strips
 // are filtered with derivatives to stay stable at the widest field of view.
 let town=[],townCo=[],townUV=[],townIx=[];
 function facade(x,y,z,w,h,face,tint){
   let k=town.length/3,dx=cos(face)*w*.5,dz=sin(face)*w*.5;
   let pt=[[x+dx-dz,z+dz+dx],[x-dx-dz,z-dz+dx],[x-dx+dz,z-dz-dx],[x+dx+dz,z+dz-dx]];
   for(let n=0;n<4;n++){
      let A=pt[n],B=pt[(n+1)%4],j=k+n*4;
      town.push(A[0],y,A[1],B[0],y,B[1],B[0],y+h,B[1],A[0],y+h,A[1]);
      townUV.push(0,0,w/5,0,w/5,h/4,0,h/4);
      for(let i=0;i<4;i++)townCo.push(...tint.clone().multiplyScalar((n===0?1.18:n===1?.78:.94)*(i<2?.74:1.2)).toArray());
      townIx.push(j,j+1,j+2,j,j+2,j+3);
   }
   townIx.push(k+3,k+7,k+11,k+3,k+11,k+15)
 }
 for(let [a,spread,count,rise] of [[-1,4,55,1.25],[3,2,15,.66],[8,2,9,.55],[15,2,29,.55],[20,1.6,25,.5],[23,1.8,25,.47],[26,1.1,13,.55],[34,2,24,.79],[38,3,43,1.13],[44,2,31,.84]]){
   for(let i=0;i<count;i++){
     let A=(a+N()*spread)*rad,dist=5200;
     for(;dist<6800;dist+=26)if(profile(299+sin(A)*dist,-120-cos(A)*dist)>4)break;
     if(dist>=6800)continue;
     dist+=U()*155;
     let x=299+sin(A)*dist,z=-120-cos(A)*dist,h=profile(x,z);
     if(h<2.5||h>71)continue;
     let H=(26+U()*63)*rise;
     let tint=C(one([0xeeeed9,0xd0e2df,0xe8cdaa,0xf7e2ca,0xdbd7c5]));
     facade(x,h-6,z,12+U()*23,H,.31+N()*.08,tint);
     facade(x,h+H-8,z,7+U()*9,7,.31,tint);
   }
 }
 let backdrop=matte(0xffffff,{vertexColors:true,side:T.DoubleSide});
 backdrop.onBeforeCompile=s=>{
   s.uniforms.harmDusk=night;
   s.vertexShader='varying vec2 buildingCell;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbuildingCell=uv;');
   s.fragmentShader='uniform float harmDusk;varying vec2 buildingCell;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 f=fract(buildingCell);
    float antialias=smoothstep(.8,2.,fwidth(buildingCell.x));
    float strips=mix(step(.31,f.y)*step(.22,f.x),.46,antialias);
    diffuseColor.rgb*=1.-.48*strips;
    float luminous=fract(sin(dot(floor(buildingCell),vec2(13.547,2.675)))*3417.);
    totalEmissiveRadiance+=vec3(1.,.59,.22)*strips*harmDusk*mix(luminous,.53,antialias);
   `).replace('#include <fog_fragment>',`
    float haze=1.-exp(-.000148*max(vFogDepth,0.));
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,haze);
   `);
 };
 mesh(geometry(town,townIx,townCo,townUV),backdrop,scene,false);
 // Detail is culled as a whole outside the site. All surfaces have real depth.
 const barkMat=matte(0xffffff,{vertexColors:true,side:T.DoubleSide});
 barkMat.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 woodUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwoodUV=uv;');
    s.fragmentShader=`varying vec2 woodUV;
  float harmHash(vec2 p){
    vec3 p3=fract(vec3(p.xyx)*.1031);
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
  }
  float harmN(vec2 p){
   vec2 f=fract(p),k=floor(p);f=f*f*(3.-2.*f);
   return mix(mix(harmHash(k),harmHash(k+vec2(1,0)),f.x),mix(harmHash(k+vec2(0,1)),harmHash(k+1.),f.x),f.y);
  }
  `+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float ridge=sin(woodUV.x*95.+sin(woodUV.y*2.3)*1.8+sin(woodUV.x*34.+woodUV.y*4.6)*.91);
     float fiber=sin(woodUV.x*236.+ridge*3.5+sin(woodUV.y*6.7));
     float knot=harmN(woodUV*vec2(16.,5.))+harmN(woodUV*vec2(42.,44.))*.40+harmN(woodUV*vec2(153.,124.))*.23;
     float pores=harmHash(floor(woodUV*vec2(146.,234.)));
     diffuseColor.rgb*=.54+.08*ridge+.083*fiber+.48*knot+.33*pores;
     diffuseColor.rgb+=vec3(.026,.032,.013)*smoothstep(.95,1.34,knot);
    `);
 };
 let nearTrees=new T.Group(),trunkLOD=new T.LOD();
 g.add(trunkLOD);trunkLOD.addLevel(nearTrees,0);trunkLOD.addLevel(new T.Group(),216);
 mesh(geometry(bark,barkIx,barkCo,barkUV),barkMat,nearTrees);
 let lm=matte(0xffffff,{vertexColors:true,side:T.DoubleSide});
 lm.onBeforeCompile=s=>{
   s.uniforms.harmSun=skyU.solar;
   s.fragmentShader='uniform vec3 harmSun;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    float throughLeaf=pow(max(.0,dot(normalize(vViewPosition),-(mat3(viewMatrix)*harmSun))),4.);
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(.83,.52,.20)*throughLeaf;
   `);
 };
 mesh(geometry(leafPos,leafIx,leafCo),lm,nearTrees);
 seed=saved;fernSeed=fsaved;
}
