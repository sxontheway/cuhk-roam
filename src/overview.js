// The Tolo corridor. All centre lines below join contiguous OpenStreetMap ways.
// Three instanced draws animate the whole roadway. Distance is in metres.
const trafficIII={cars:[],last:-1,carrier:new T.Object3D(),lightPoints:null};
function overviewIII(){
 const wasSeed=seed,wasFern=fernSeed;
 let s0=153267;const U=()=>((s0=Math.imul(s0,1664525)+1013904223|0)>>>0)/4294967296;
 const N=()=>2*U()-1,one=a=>a[floor(U()*a.length)];
 const gaps=new Set(),lightpos=[],lightcolors=[],deckGrid=new Map();
 const hash=(x,z)=>round(x/4)+round(z/4)*1024;
 function reserve(x,z,r,h=0){
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
    let key=hash(x+4*i,z+4*j);
    if(i*i+j*j<r*r+.2)gaps.add(key);
    if(h&&i*i+j*j<8)deckGrid.set(key,h)
  }
 }
 function marker(x,y,z,c){lightpos.push(x,y,z);lightcolors.push(...C(c).toArray())}
 // Expand a surveyed line into cross-sections of the carriageway.
 function way(ids){
  let p=[];
  for(let id of ids){
   let path=D.roads[abs(id)][2];if(id<0)path=path.slice().reverse();
   for(let [x,z] of path){
     if(!p.length||p[p.length-1].distanceToSquared(V(x,0,z))>1.)p.push(V(x,0,z))
   }
  }
  return p
 }
 const cross=[],grav=[],norm=[],tex=[],traffic=trafficIII;
 function vertices(p,col){cross.push(...p);grav.push(...C(col).toArray())}
 function surface(a,b,c,d,tone){
   let n=cross.length/3;vertices(a,tone);vertices(b,tone);vertices(c,tone);vertices(d,tone);
   norm.push(n,n+1,n+2,n,n+2,n+3)
 }
 function strip(route,laneCount,width,bridge,decor){
   let p=way(route);
   // arc-length sampling avoids bunching through the interchange and merges.
   let flat=new T.CatmullRomCurve3(p),L=flat.getLength(),samples=Math.ceil(L/4.75);
   let line=flat.getSpacedPoints(samples),raw=[],station=[],roadP=[],roadIx=[],roadUv=[];
   let elev=bridge===2?5.8:bridge===1?2.6:.6;
   for(let k=0;k<=samples;k++){
     let u=line[k],d=line[min(k+1,samples)].clone().sub(line[max(k-1,0)]).normalize(),ax=d.z,az=-d.x;
     let hh=H(u.x,u.z);
     for(let j of [-.47,.47])hh=max(hh,H(u.x+ax*width*j,u.z+az*width*j));
     raw.push(min(hh,bridge===1?19:22)+elev)
     station.push({x:u.x,z:u.z,ax,az,y:0})
   }
   for(let k=0;k<=samples;k++){
     let h=raw[k];
     for(let j=max(0,k-22);j<=min(k+22,samples);j++)h=max(h,raw[j]-abs(j-k)*(bridge===3?.69:.43));
     station[k].y=h;
   }
   function at(k,x=0,y=0){let m=station[k];return [m.x+x*m.ax,m.y+y,m.z+x*m.az]}
   for(let k=0;k<=samples;k++){
    let m=station[k];const r=width*.5;
    if(bridge!==3)reserve(m.x,m.z,3,m.y);else reserve(m.x,m.z,1);
    let v=roadP.length/3;
    for(let sign of [-1,1]){
      roadP.push(...at(k,sign*r));roadUv.push((sign+1)*.5,k*L/samples)
    }
    if(k){
      roadIx.push(v-2,v-1,v+1,v-2,v+1,v);
      for(let sign of [-1,1]){
        let d=r*sign,y=bridge===3?.18:.72;
        surface(at(k-1,d,y),at(k,d,y),at(k,d,-1.19),at(k-1,d,-1.19),0x95948b);
        surface(at(k-1,d,y),at(k,d,y),at(k,d-sign*.44,y),at(k-1,d-sign*.44,y),0xe7d9b6);
        if(bridge===1||bridge===0)surface(at(k-1,d,-1.18),at(k,d,-1.18),at(k,d*.8,-7.8),at(k-1,d*.8,-7.8),0x63765a)
      }
    }
    if(bridge===2&&k%5===0){
       let ht=m.y-H(m.x,m.z);
       if(ht>1.15){
         box(scene,0xb4b6ac,m.x,m.y-.6*ht,m.z,2.1,ht*1.54,1.7);
         box(scene,0x9a9f98,m.x,m.y-1.62,m.z,width*.8,1.08,2.24,atan2(-m.az,m.ax));
       }
    }
    if(decor&&k%9===0){
       let x=at(k,r-.32,.18),l=at(k,r-.32,8.32),a=at(k,r-2.76,8.92);
       beam(scene,0xb6b2a3,x,l,.145,.155);
       beam(scene,0xd4d1bc,l,a,.136,.2);
       marker(...a,0xffcd7b)
    }
   }
   let street=matte(0xffffff,{side:T.DoubleSide});
   street.onBeforeCompile=shader=>{
     shader.uniforms.M={value:laneCount};shader.uniforms.W={value:width};
     shader.vertexShader='varying vec2 along;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nalong=uv;');
     shader.fragmentShader='varying vec2 along;uniform float M,W;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float across=along.x;
       float t=fract(across*M);
       float dist=min(across,1.-across)*W;
       float aa=clamp(fwidth(across)*W,.02,.86);
       float line=(1.-smoothstep(.02,.13+aa,min(t,1.-t)*W/M))*(1.-smoothstep(.35,.44,fract(along.y/8.3)));
       float outside=1.-smoothstep(.1,.17+aa,abs(dist-.82));
       vec3 base=M<1.5?vec3(.418,.195,.134):vec3(.175,.186,.195);
       base*=.92+.09*cos(t*12.566)+.04*sin(along.y*8.);
       diffuseColor.rgb=mix(base,vec3(.97,.919,.758),clamp(line*.59+outside*.59,0.,.78));
     `);
   };
   let m=mesh(geometry(roadP,roadIx,null,roadUv),street,scene,false);
   m.name=bridge===3?'Harbour cycling track':'Tolo Highway';m.receiveShadow=true;
   if(bridge===3)return;
   const interval=bridge===2?96:75;
   let count=floor(L/interval*laneCount);
   for(let i=0;i<count;i++){
      let bus=U()<.115,j=i%laneCount;
      traffic.cars.push({line:station,len:L,start:(floor(i/laneCount)+.39+N()*.22)*interval+j*.63*interval,speed:16.8+j*1.57,offset:(j-(laneCount-1)*.5)*3.51,body:one([0xffeee0,0xe4e4e0,0xc34238,0xb3c5c8,0x304153,0x4e6e95,0xbed6db,0xefeddf]),bus})
   }
 }
 strip([1066,1562,1561,1569,1563,1560,1559,413,850,854,851,858,857,620,438,372,373],4,16.45,1,true);
 strip([370,369,405,859,849,846,845,410,1567,1536,1571,1566,1570,1084],4,16.45,1,true);
 strip([440,439,542,841,570,839,767,544,843,611,848,847],2,9.25,2,false);
 strip([1565,1564,1453,441,555,740],2,9.16,2,false);
 strip([661,702,426,1543,1457,1542,1556,1458,1622,1900,1899,1796],1,4.01,3,false);
 strip([1853],1,4.05,3,false);
 const n=traffic.cars.length;
 for(let k of ['paint','windows']){
   let m=traffic[k]=new T.InstancedMesh(unit,flat,n);m.frustumCulled=false;
   for(let [i,o] of traffic.cars.entries())m.setColorAt(i,C(k==='paint'?o.body:0x253d4c));
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.name='Tolo traffic '+k;scene.add(m)
 }
 traffic.pos=new Float32Array(n*6);traffic.tone=[];
 for(let i=0;i<n;i++)traffic.tone.push(...C(0xfff7cc).toArray(),...C(0xff3113).toArray());

 // Surveyed bank, backed by a concrete cap and irregular armour stone.
 const coastline=[];
 for(let z=-1140;z<=1180;z+=5){
   let x=1030;while(x>59&&H(x,z)<2.3)x-=2.5;
   if(z>597&&z<681)x=min(x,z<615?799:(z>650?795:798));
   if(z< -1080)x=min(x,161+(z+1100)*1.31);
   if(x>61)coastline.push(V(x,0,z))
 }
 const bank=[];
 for(let j=0;j<coastline.length;j++){
   let pt=V();
   for(let i=-2;i<=2;i++)pt.addScaledVector(coastline[clamp(j+i,0,coastline.length-1)],(3-abs(i))/9);
   bank.push(pt)
 }
 for(let j=0;j<bank.length;j++){
   let v=bank[j],d=bank[min(j+1,bank.length-1)].clone().sub(bank[max(0,j-1)]).normalize();
   let at=(offset,y)=>[v.x+d.z*offset,y,v.z-d.x*offset];
   let hi=clamp(H(v.x-10*d.z,v.z+10*d.x),5.68,8.48)+.4;
   let p=[at(-15,hi-.41),at(-11.8,hi),at(-8.2,hi),at(-8.14,hi+.63),at(-7.27,hi+.63),at(-7.24,hi-.65),at(.55,1.17),at(2.5,1.24)];
   bank[j].cap=p;
   if(j){
    let q=bank[j-1].cap;
    let c=[0x92956a,0xbcbba9,0x979583,0xffebcf,0xc9c8b1,0x797c71,0xa8beb1];
    for(let k=0;k<c.length;k++)surface(q[k],p[k],p[k+1],q[k+1],c[k]);
   }
   let foot=at(-4.8,0);reserve(foot[0],foot[2],3);
   if(j%6===0&&!(v.z>593&&v.z<678)){
     let base=at(-8.6,hi),top=at(-8.6,hi+4.4);
     beam(scene,0x5c665e,base,top,.116,.116);
     marker(...top,0xffdfae)
   }
   if(j%3===0&&j>2&&v.z<550&&v.z>-1080){
      let a=at(-17.9,hi);
      if(H(a[0],a[2])>5&&H(a[0],a[2])<9){
       addCard(scene,a[0],hi+2.1,a[2],2.69,2.31,one([0x578249,0x89a844,0x749046]),0,1);
      }
   }
   for(let k=0;k<9;k++){
     let t=U(),r=.59+U()*1.22,y=hi-.63+t*(1.52-hi)+U()*.47;
     let point=at(-6.96+8.4*t,y);
     put(scene,sphere,one([0x927f6f,0xc1bca5,0xa8a499,0x999891,0xd3cbb2,0x758487]),point[0]+N()*1.4,point[1],point[2]+N()*2.51,r*1.09,r*.77,r,N()*.5,U()*5,N()*.47)
   }
 }
 // Public landing stages use the recorded polygon, paired fenders and mooring rails.
 for(let [k,w,p] of D.areas){
   if(k!=='pier')continue;
   let m=poly(p,5.86,matte(0xd2ccbe,{side:T.DoubleSide}));
   m.receiveShadow=true;
   for(let i=0;i<p.length;i++){
    let [x,z]=p[i],[u,v]=p[(i+1)%p.length];
    surface([x,5.85,z],[u,5.85,v],[u,4.64,v],[x,4.64,z],0x999a8c);
    let count=Math.ceil(hypot(x-u,z-v)/8.);
    for(let k=0;k<count;k++){
     let t=k/count,xx=mix(x,u,t),zz=mix(z,v,t);
     box(scene,0x7b7b6f,xx,2.7,zz,.89,5.22,.89);
     cyl(scene,0x353c41,xx,3.35,zz,.76,2.68,6);
     if(k%4===0){
      cyl(scene,0xbcc8ca,xx,8.17,zz,.138,4.91,5);
      marker(xx,10.64,zz,0xffe09b)
     }
    }
   }
 }
 let m=mesh(geometry(cross,norm,grav),matte(0xffffff,{vertexColors:true,side:T.DoubleSide}),scene,false);
 m.receiveShadow=true;m.name='Embankments, ramps and sea wall';
 // Preserve groups of real trees. Do not leave their impostors above the lane surfaces.
 // Damp ravines and the brighter shoulders on the east slope. Their subtle
 // colour variation follows the actual height field and slope exposure.
 for(let a of leafCards){
   let [x,y,z,r,h]=a;
   if(r<3.7||y<47||x>360||z< -80||z>1270)continue;
   let level=H(x,z);
   if(level<64||y>level+21)continue;
   let dx=H(x+14,z)-H(x-14,z),dz=H(x,z+14)-H(x,z-14);
   let basin=H(x+22,z)+H(x-22,z)+H(x,z-22)+H(x,z+22)-4*level;
   let shade=clamp(.88-dx*.018+dz*.013-basin*.011+.11*sin(z*.022+x*.053)+.076*sin(x*.012-z*.015),.56,1.25);
   let t=clamp((level-100)/165);
   a[5]*=shade*(.81+t*.19);a[6]*=.84*shade+.14;a[7]*=.87*shade+.32+t*.12;
 }
 // Extend wooded slopes seamlessly from the 5m height field onto the surrounding
 // 50m terrain. The broadleaf texture is sized to disappear into the atmosphere.
 function terrainBeyond(x,z){
   let u=x/50+280,v=z/50+280,i=floor(u),j=floor(v),idx=j*561+i;
   let y=mix(mix(distantGrid[idx],distantGrid[idx+1],u-i),mix(distantGrid[idx+561],distantGrid[idx+562],u-i),v-j);
   let over=max(-x-1337,x-1750,z-1834,-z-1944);
   return mix(H(x,z),y,clamp((over+56)/121))
 }
 for(let z=-3150;z<=1910;z+=17.6)for(let x=-2990;x<=-32;x+=17.9){
   if(x>-1300&&z>-1900&&z<1805)continue;
   let u=x+N()*8.4,v=z+N()*8.6,h=terrainBeyond(u,v);
   if(h<49||U()<.04)continue;
   let r=11.7+U()*7.9;
   let tone=one([0x316143,0x356542,0x497243,0x3a6750,0x467458,0x57734b]);
   addCard(scene,u,h+3.4,v,r*1.16,r*.88,tone,0,1)
 }
 const count=leafCards.length;let used=0;
 for(let j=0;j<count;j++){
   let a=leafCards[j],k=hash(a[0],a[2]);
   if(gaps.has(k)&&a[1]<34)continue;
   leafCards[used++]=a
 }
 leafCards.length=used;
 for(let m of scene.children){
   if(!m.isPoints)continue;
   let p=m.geometry.getAttribute('position');
   for(let j=0;j<p.count;j++){
     let h=deckGrid.get(hash(p.getX(j),p.getZ(j)));
     if(h)p.setY(j,-48)
   }
   p.needsUpdate=true
 }
 function glow(v,c,size,level){
   let p=new T.BufferGeometry();
   p.setAttribute('position',new T.BufferAttribute(v,3));p.setAttribute('color',new T.Float32BufferAttribute(c,3));
   let haze=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,uniforms:{night,n:{value:size},brightness:{value:level}},
   vertexShader:`
     varying vec3 lamp;uniform float n,brightness;
     void main(){
       vec4 q=modelViewMatrix*vec4(position,1.);
       gl_Position=projectionMatrix*q;
       gl_PointSize=clamp(n/max(12.,-q.z),1.53,13.);
       lamp=color*brightness*smoothstep(30.,120.,-q.z)*(1.-smoothstep(2000.,5500.,-q.z));
     }`,
   fragmentShader:`
     varying vec3 lamp;uniform float night;
     void main(){
      float d=length(2.*gl_PointCoord-1.);
      float h=1.-smoothstep(.08,.46,d);
      gl_FragColor=vec4(lamp,(h+.46*pow(max(0.,1.-d),2.))*night);
     }`});
   let lights=new T.Points(p,haze);lights.frustumCulled=false;scene.add(lights);return lights
 }
 glow(new Float32Array(lightpos),lightcolors,7700,1.37);
 traffic.lightPoints=glow(traffic.pos,traffic.tone,5650,1.48);
 animateOverviewIII(0);
 seed=wasSeed;fernSeed=wasFern
}
function animateOverviewIII(t){
 const tr=trafficIII;
 if(!tr.lightPoints||abs(t-tr.last)<.026)return;
 tr.last=t;
 const show=camera.position.y>100||camera.position.x>400||t===0;
 if(!show)return;
 const o=tr.carrier;
 for(let i=0;i<tr.cars.length;i++){
   let c=tr.cars[i],p=c.line,K=p.length-1,d=((t*c.speed+c.start)%c.len)/c.len*K,k=floor(d),f=d-k,a=p[k],b=p[k+1];
   let ux=mix(a.ax,b.ax,f),uz=mix(a.az,b.az,f),yaw=atan2(-uz,ux);
   let x=mix(a.x,b.x,f)+ux*c.offset,z=mix(a.z,b.z,f)+uz*c.offset,y=mix(a.y,b.y,f);
   let len=c.bus?10.33:4.78,h=c.bus?3.63:1.82,w=c.bus?2.69:2.19;
   o.position.set(x,y+h*.49,z);o.rotation.set(-atan2(b.y-a.y,hypot(b.x-a.x,b.z-a.z)),yaw,0,'YXZ');o.scale.set(w,h*.72,len);o.updateMatrix();tr.paint.setMatrixAt(i,o.matrix);
   o.position.y=y+h*.77;o.scale.set(w*.93,h*.42,len*(c.bus?.9:.64));o.updateMatrix();tr.windows.setMatrixAt(i,o.matrix);
   let j=i*6;
   tr.pos[j]=x-uz*len*.55;tr.pos[j+1]=y+1.35;tr.pos[j+2]=z+ux*len*.55;
   tr.pos[j+3]=x+uz*len*.55;tr.pos[j+4]=y+1.35;tr.pos[j+5]=z-ux*len*.55
 }
 tr.paint.instanceMatrix.needsUpdate=tr.windows.instanceMatrix.needsUpdate=true;tr.lightPoints.geometry.attributes.position.needsUpdate=true
}
