// East Rail: the tangent of each car follows the curved platform.
// Scene units are metres. The +x platform looks north over the running lines.
const eastRailIII={coaches:[],last:-1,head:NaN,arrival:0};
function railLineIII(z){return z*z/880}
function platformPose(){
 const az=(mobile?30:24)*rad, radius=18.5, pitch=1.48*rad,z=mobile?43.1:39.15,x=railLineIII(z)+6.62;
 const localX=x-sin(az)*cos(pitch)*radius,localZ=z-cos(az)*cos(pitch)*radius;
 return [320+localX*cos(-.214)+localZ*sin(-.214),9.48+3.28-sin(pitch)*radius,784-localX*sin(-.214)+localZ*cos(-.214),radius,(az-.214)/rad,pitch/rad]
}
function animateRailIII(t){
 const e=eastRailIII;
 if(!e.coaches.length)return;
 if(e.last<0||t<e.last)e.arrival=t;
 // The train brakes gently, then rests at the platform. A new approach
 // begins off screen when visiting on another tour.
 const local=typeof selected==='number'&&selected===1;
 if(!local&&t-e.arrival>95)e.arrival=t;
 const dt=t-e.arrival,approach=clamp(dt/9),z0=20.65-16*(1-approach)**2;
 e.last=t;
 if(Math.abs(e.head-z0)<1e-5)return;
 e.head=z0;
 for(let i=0;i<e.coaches.length;i++){
  let car=e.coaches[i],z=z0-i*18.74;
  car.position.set(railLineIII(z)-2.31,.19,z);car.rotation.y=Math.atan(z/440)
 }
}
function railIII(g){
 const deck=1.63,edge=4.18,cyan=0x75b1bd,steel=0x78878a,light=0xe0dfd3,dark=0x24333a;
 const seq=seed;seed=18031983;
 // Each material layer is consolidated in world-space geometry or instanced batches.
 let panels=new Map(),warm=new T.MeshBasicMaterial({color:0xfff5cf});
 function billboard(parent,material,center,w,h,yaw=0,pitch=0){
  let b=panels.get(material);
  if(!b||b.parent!==parent){b={parent,mat:material,pos:[],idx:[],uv:[]};panels.set(material,b)}
  let i=b.pos.length/3;
  let v=V(...center),r=new T.Euler(pitch,yaw,0,'YXZ');
  for(let [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    b.pos.push(...V(x*w*.5,y*h*.5,0).applyEuler(r).add(v).toArray());b.uv.push(x*.5+.5,y*.5+.5)
  }
  b.idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 function graphic(w,h,paint,k=.32){
  let map=tileTexture(w,h,paint);return matte(0xffffff,{map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:k,side:T.DoubleSide})
 }
 function label(c,text,x,y,size,col='#fff',font='Arial',weight=500){
  c.fillStyle=col;c.font=weight+' '+size+'px '+font;c.textBaseline='middle';c.textAlign='center';c.fillText(text,x,y)
 }
 const plaque=graphic(384,880,c=>{
  const v=c.createLinearGradient(0,0,370,880);v.addColorStop(0,'#52afc5');v.addColorStop(.72,'#46a0b4');v.addColorStop(1,'#357991');
  c.fillStyle=v;c.fillRect(0,0,384,880);c.fillStyle='#235869';c.fillRect(0,754,384,8);
  c.beginPath();c.arc(192,758,23,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(192,758,12,0,TAU);c.fill();
  for(let i of [0,1])label(c,'大學'[i],192,255+161*i,153,'#ffffff','"Songti TC","Songti SC",serif',600);
  label(c,'University',192,573,64);
 },.37);
 const station=graphic(1350,224,c=>{
  c.fillStyle='#57abc1';c.fillRect(0,0,1350,224);c.fillStyle='#fff';c.fillRect(0,163,1350,8);
  label(c,'大 學',677,52,83,'white','serif',600);
  for(let [x,a,b] of [[176,'火炭','Fo Tan'],[1168,'大埔墟','Tai Po Market']]){label(c,a,x,66,44);label(c,b,x,119,30)}
  label(c,'University',677,124,48);
  for(let x of [176,677,1168]){c.fillStyle='#153446';c.beginPath();c.arc(x,166,18,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x,166,11,0,TAU);c.fill()}
 },.29);
 function hanging(id,cn,en){
 return graphic(1280,252,c=>{
   c.fillStyle='#122636';c.fillRect(0,0,1280,252);c.fillStyle='#5aaec1';c.fillRect(0,0,220,252);
   label(c,id,110,130,188);label(c,cn,729,82,96);label(c,en,729,190,59,'#edfaff');
 },.55)}
 const north=hanging(2,'往羅湖 / 落馬洲','Lo Wu / Lok Ma Chau'),south=hanging(1,'往金鐘','Admiralty');
 const greenSign=graphic(1152,244,c=>{
  c.fillStyle='#142b34';c.fillRect(0,0,1152,244);
  c.fillStyle='#26914e';c.fillRect(18,18,205,205);label(c,'出',119,83,123);label(c,'EXIT',119,182,54);
  label(c,'出口  Exit',602,125,103);label(c,'↑',996,117,189)
 },.42);
 const caution=graphic(384,160,c=>{
  c.fillStyle='#242e39';c.fillRect(0,0,384,160);label(c,'小心月台空隙',192,48,47,'#fdd878');label(c,'Mind the gap',192,116,44,'#f3deb1')
 },.19);
 const timbers=graphic(960,960,c=>{
  c.fillStyle='#6e6054';c.fillRect(0,0,960,960);
  for(let i=0;i<104000;i++){
   let x=rand()*960,y=rand()*960,s=rand()*6,light=42+rand()*118;
   c.fillStyle='rgb('+light+','+(light*.95)+','+light*.9+')';
   c.fillRect(x,y,s,s*.67)
  }
 },.04);timbers.map.wrapS=timbers.map.wrapT=T.RepeatWrapping;
 const tiled=graphic(1320,800,c=>{
  c.fillStyle='#86857e';c.fillRect(0,0,1320,800);
  for(let i=0;i<11;i++)for(let j=0;j<8;j++){
   let f=173+rand()*24;c.fillStyle='rgb('+f+','+(f*.97)+','+(f*.91)+')';
   c.fillRect(i*120+1,j*100+1,118,98);
   c.fillStyle='#f7f3e744';c.fillRect(i*120+1,j*100+1,118,1.6)
  }
  for(let i=0;i<36000;i++){c.fillStyle=i&1?'#ffffff12':'#241d161a';c.fillRect(rand()*1320,rand()*800,1.7,1.7)}
 },.015);tiled.map.wrapS=tiled.map.wrapT=T.RepeatWrapping;
 function band(start,end,a,b,y,mat,u=1,v=0){
  let get=(fn,z)=>typeof fn==='function'?fn(z):fn;
  let pos=[],uv=[],idx=[];
  for(let k=start;k<=end;k++){
   for(let s of [a,b]){pos.push(railLineIII(k)+get(s,k),y,k);uv.push(s===a?0:u,k*(v||.25))}
   let i=(k-start)*2;if(i)idx.push(i-2,i,i-1,i-1,i,i+1)
  }
  let m=mesh(geometry(pos,idx,null,uv),mat,g,false);m.receiveShadow=true
 }
 const xOf=(x,z)=>[railLineIII(z)+x,z];
 function along(x,y,z,w,h,d,c,rot=0,mat=flat){
  let a=Math.atan(z/440);
  box(g,c,railLineIII(z)+x,y,z,w,h,d+a*a*d*.505,a,0,rot,mat)
 }
 function ribbon(x,y,w,h,c,start=-72,end=72,step=3,mat=flat){
  for(let z=start;z<end;z+=step)along(x,y,z+step*.5,w,h,step+.013,c,0,mat)
 }
 function trackRod(x,y,z,U,Y,Z,r,c){
  beam(g,c,[railLineIII(z)+x,y,z],[railLineIII(Z)+U,Y,Z],r,r,true)
 }
 // Track hardware and ballast.
 band(-108,108,-4.27,4.27,.19,timbers,2.4,.265);
 ribbon(0,-.62,8.5,1.56,0x71685d,-108,108,4);
 for(let s of [-1,1]){
  let x=s*2.31;
  for(let z=-106;z<106;z+=.698){
   along(x,.234,z,2.53,.142,.231,pick([0x938877,0x847868,0x7c7367]));
   for(let offset of [-.732,.732])along(x+offset,.326,z,.308,.07,.197,dark)
  }
  for(let offset of [-.732,.732]){
    let r=x+offset;ribbon(r,.393,.117,.138,0x5e4435,-108,108,2);
    ribbon(r,.472,.083,.042,0xacafb0,-108,108,2)
  }
  // Side platforms. The campus edge reaches the concourse behind it.
  let margin=s<0?z=>-11.1-railLineIII(z)*clamp((45-abs(z))/10):11.1;
  band(-72,72,s>0?edge:margin,s>0?margin:-edge,deck,tiled,1,.243);
  ribbon(7.62*s,.71,6.78,1.69,0x767675);
  ribbon(4.43*s,1.15,.4,.81,0x49474a);
  ribbon(4.355*s,1.493,.36,.266,0xe7e1c8);
  ribbon(4.38*s,1.638,.371,.02,0xeee8d6);
  for(let j=0;j<3;j++)ribbon((4.28+j*.081)*s,1.655,.017,.009,0xb7b2a4);
  ribbon(4.73*s,1.642,.176,.02,0xffc337);
  ribbon(4.96*s,1.641,.049,.016,0xffd048);
  ribbon(6.34*s,1.638,.35,.01,0x777a7b);
  for(let k=0;k<6;k++)ribbon((6.207+.055*k)*s,1.651,.028,.019,0x97938b);
  for(let z=-68;z<72;z+=4){
   let x=s*5.42;
   along(x,1.646,z,.58,.014,1.33,0x394852);
   along(x,1.659,z,.25,.009,.058,0xe6e4d6);
   for(let dir of [-1,1])box(g,0xfff5da,railLineIII(z)+x-.092*s,1.665,z+.059*dir,.158,.015,.052,dir*.791*s);
   along(4.108*s,1.083,z,.167,.17,.41,0x6c6558);
   if(z%8===0)billboard(g,caution,[railLineIII(z)+4.119*s,1.476,z],.68,.22,-s*PI/2+Math.atan(z/440))
  }
  // Fluted post pairs, lattice cantilevers and rain gutter in real scale.
  for(let z=-68;z<=68;z+=8){
   let x=8.31*s;
   along(x,3.47,z,.22,3.69,.31,cyan);
   along(x,1.78,z,.38,.30,.48,0x687a76);
   for(let n of [-1,1]){
    along(x,3.58,z+n*.129,.295,3.42,.048,0x91b3b9);
    trackRod(x,4.76,z, x+2.16*n,5.41,z,.066,steel);
   }
   along(7.43*s,5.386,z,7.84,.17,.146,0xabc2c1);
   along(7.43*s,5.507,z,7.66,.1,.198,0xddddcc);
   if((z+68)%16===0){
    along(x,3.178,z,.718,1.624,.408,0x73959a);
    for(let dir of [-1,1])billboard(g,plaque,[railLineIII(z)+x+dir*.22*z/440,3.178,z+dir*.218],.71,1.622,Math.atan(z/440)+(dir<0?PI:0))
   }
   let xw=10.97*s;
   along(xw,2.946,z,.14,2.71,.137,0x8eafac);
   if((z+68)%24===0)billboard(g,station,[railLineIII(z)+10.8*s,3.168,z],4.8,.795,-s*PI/2+Math.atan(z/440))
  }
  ribbon(7.498*s,5.723,7.91,.188,0xb5bcb8,-68,68,2);
  for(let n=0;n<4;n++)ribbon(3.56*s,5.6+n*.115,.13,.087,n%2?0xc6cecc:0x92a2a3,-68,68,2);
  for(let n=0;n<8;n++)ribbon(s*(4.12+n*.93),5.577,.068,.136,0x777d74,-68,68,4);
  for(let z=-66;z<68;z+=2)along(7.43*s,5.845,z,7.76,.058,.042,0x8d9a9a);
  for(let z=-65;z<=67;z+=4){
   for(let x of [4.04,7.63]){
    along(s*x,5.33,z,.18,.102,3.82,0x919d9b);
    along(s*x,5.257,z,.089,.046,3.68,0xffecc5,0,warm)
   }
  }
  // Route panels, passenger information and the white corrugated boundary.
  for(let z=-54;z<62;z+=24){
   let x=6.496*s;
   along(x,4.759,z,2.65,.563,.126,0x30474d);
   billboard(g,s>0?north:south,[railLineIII(z)+x+.082*z/440,4.753,z+.082],2.57,.51,Math.atan(z/440));
   billboard(g,greenSign,[railLineIII(z)+x-.082*z/440,4.753,z-.082],2.52,.51,PI+Math.atan(z/440));
   for(let a of [-1,1])along(x+.955*a,5.284,z,.05,.58,.05,0x58655d)
  }
  for(let z=-70;z<72;z+=4){
   along(s*10.97,2.194,z,.11,1.11,4.08,0xb3bab3);
   along(s*10.97,4.82,z,.10,.86,4.08,0xd2d5cd);
   for(let i=0;i<8;i++)along(s*10.895,1.79+i*.12,z,.05,.038,4.07,0x9fa9a4);
   for(let h of [2.712,4.425])along(s*10.88,h,z,.184,.095,4.05,0x648b8a)
  }
 }

 // Curved power line follows each track with a catenary and dropper wires.
 for(let z=-100;z<=100;z+=25){
  let X=railLineIII(z);
  for(let s of [-1,1]){
   along(11.61*s,4.19,z,.31,9.02,.35,steel);
   for(let i of [-1,1])along(11.61*s,4.21,z+i*.178,.42,8.98,.063,0x9aa3a4);
   along(11.61*s,.46,z,.87,1.12,.78,0x929486);
   trackRod(11.61*s,6.19,z,8.5*s,8.01,z,.087,steel);
   let x=s*2.31;along(x,7.56,z,.119,1.04,.122,0x464747);
   for(let k=0;k<4;k++)along(x,7.594+k*.088,z,.25,.05,.24,0x685b49);
   trackRod(x,7.16,z,x+1.18*s,6.84,z,.038,dark);
   trackRod(x+1.18*s,6.84,z,x,6.31,z,.023,dark)
  }
  for(let h of [8,8.63])box(g,steel,X,h,z,23.7,.113,.16);
  for(let j=-11;j<=11;j++)trackRod(j-.49,j%2?8:8.63,z,j+.49,j%2?8.63:8,z,.047,steel)
 }
 for(let s of [-1,1]){
  for(let z=-100;z<100;z+=5){

   let k=((z%25)+25)%25;
   let alt=m=>6.64+.62*((m-12.5)/12.5)**2;
   trackRod(s*2.31,6.31,z,s*2.31,6.31,z+5,.016,0x59462e);
   trackRod(s*2.31,alt(k),z,s*2.31,alt(k+5),z+5,.012,dark);
   trackRod(s*2.31,6.31,z,s*2.31,alt(k),z,.011,dark)
  }
 }
 // The train uses the same sidewall canvas for all cars.
 const carriage=graphic(2048,412,c=>{
  let grad=c.createLinearGradient(0,0,0,412);
  for(let [v,k] of [[0,'#888a8b'],[.08,'#cbd4d9'],[.12,'#ededec'],[.21,'#afbabf'],[.47,'#dbe2df'],[.84,'#929b9e'],[.94,'#adb9bf'],[1,'#626b6b']])grad.addColorStop(v,k);
  c.fillStyle=grad;c.fillRect(0,0,2048,412);
  function rect(x,y,w,h,r,c0){c.fillStyle=c0;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
  function glass(x,y,w,h){
   rect(x-4,y-4,w+8,h+8,10,'#7a8184');rect(x-1,y-1,w+2,h+2,9,'#121d29');
   let gr=c.createLinearGradient(x,y,x,y+h);gr.addColorStop(0,'#263549');gr.addColorStop(.08,'#657784');gr.addColorStop(.21,'#607779');gr.addColorStop(.46,'#414e54');gr.addColorStop(.58,'#344548');gr.addColorStop(1,'#1e272e');
   rect(x+5,y+5,w-10,h-10,6,gr);rect(x+10,y+8,w-20,5,2,'#dce6d7');
   for(let j=0;j<4;j++){
    rect(x+10+j*w*.219,y+20,w*.16,h*.22,4,'#adbbbc65');
    rect(x+w*.19+j*w*.196,y+20,w*.098,h*.49,5,'#c4bca436')
   }
   rect(x+9,y+36,w-16,3,1,'#faf1ce45');rect(x+w*.49,y+13,4,h-22,1,'#829394')
  }
  rect(0,23,2048,19,0,'#b52536');rect(0,43,2048,5,0,'#78131d');
  rect(0,107,2048,161,0,'#293847');
  for(let j=0;j<4;j++){
   let m=190+j*550;
   for(let k of [-1,1]){
    let x=m+(k<0?-83:1);
    rect(x-2,89,86,275,5,'#343b3c');rect(x,92,82,269,3,'#77858e');
    rect(x+3,94,76,265,2,'#aab8bb');glass(x+8,122,66,130);
    rect(x+7,313,69,5,2,'#777c7e');rect(x+14,326,56,6,2,'#d0dad8')
   }
   rect(m-84,79,168,12,3,'#544238');rect(m-81,80,162,7,2,'#dfdeb0');rect(m-90,361,181,8,1,'#9da3a1');
   if(j<3){glass(m+119,121,309,128);rect(m+263,126,5,116,2,'#152631')}
   label(c,'EAST RAIL LINE',m+277,300,13,'#2a5a7a','Arial',600)
  }
  for(let y of [69,374,384,398])rect(0,y,2048,2,0,'#63717c');
  for(let x of [60,1973]){rect(x-2,95,3,270,0,'#475665');rect(x,95,1,270,0,'#aeb6bc')}
 },.15);
 carriage.onBeforeCompile=shader=>{
  shader.uniforms.railNight=night;
  shader.fragmentShader='uniform float railNight;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   vec2 railuv = vMapUv;
   float v = smoothstep(.377,.423,railuv.y)*(1.-smoothstep(.685,.704,railuv.y));
   float glassy=smoothstep(.037,.078,diffuseColor.b-diffuseColor.r+.035);
   totalEmissiveRadiance+=v*glassy*railNight*vec3(.165,.135,.066);
  `)
 };
 const board=graphic(624,120,c=>{
  c.fillStyle='#13161e';c.fillRect(0,0,624,120);
  label(c,'金 鐘',165,62,83,'#ffb340','sans-serif',700);
  label(c,'Admiralty',458,61,58,'#ffae45','Arial',700);
  c.fillStyle='#19212b66';for(let i=0;i<624;i+=4)c.fillRect(i,0,1,120);
  for(let i=0;i<120;i+=4)c.fillRect(0,i,624,1)
 },1);
 function carShell(head){
  let template=group(),pos=[],idx=[],cols=[];
  function wrapBody(rows,shape,col){
   let n=shape.length,start=pos.length/3;
   for(let [z,w,h,b] of rows)for(let [x,y,em] of shape){
    pos.push(x*w,b+y*h,z);let c=C(em||col);cols.push(c.r,c.g,c.b)
   }
   for(let r=0;r<rows.length-1;r++)for(let j=0;j<n;j++){
    let a=start+r*n+j,b=start+r*n+(j+1)%n;idx.push(a,b,b+n,a,b+n,a+n)
   }
   for(let j=1;j<n-1;j++)idx.push(start,start+j+1,start+j);
   let f=start+(rows.length-1)*n;for(let j=1;j<n-1;j++)idx.push(f,f+j,f+j+1)
  }
  let E=head?7.38:9.04,carrier=0xd6ddd8;
  let bodyShape=[[-1.49,.91],[-1.576,1.19],[-1.577,3.87],[-1.49,4.14],[-1.32,4.29],[-1.14,4.35],[1.14,4.35],[1.32,4.29],[1.49,4.14],[1.577,3.87],[1.576,1.19],[1.49,.91]];
  wrapBody([[-9.11,.96,.97,.059],[-8.94,1,1,0],[E,1,1,0]],bodyShape,carrier);
  if(head){
   wrapBody([[7.36,1,1,0],[7.96,.972,.993,.022],[8.375,.95,.937,.071],[8.68,.928,.701,.242],[9.12,.879,.440,.482],[9.421,.838,.189,.837]],bodyShape,carrier);
   // Perimeter gasket and rounded, raked windscreen, stepped inward at the roof.
   const rim=(scale,alpha)=>{
    let out=[];
    for(let k=0;k<=36;k++){
     let t=k*TAU/36,f=Math.sign(cos(t))*pow(abs(cos(t)),.54),q=Math.sign(sin(t))*pow(abs(sin(t)),.52),x=1.421*scale*f,y=2.922+1.284*scale*q;
     let z=9.692-.302*(y-1.704)-.423*f*f+alpha;
     out.push(V(x,y,z))
    }return out
   };
   let prev=null;
   for(let [r,depth,color] of [[1.045,-1.20,0x91a3a6],[1.088,-.48,0x788c97],[1.085,-.17,0xbe3143],[1.058,-.023,0xc32539],[1,.029,0x172333],[.922,.044,0x163041],[.762,.094,0x27475b],[.392,.162,0x1b2c38],[0,.207,0x13202e]]){
    let next=rim(r,depth);
    if(prev)for(let i=0;i<36;i++){
     let k=pos.length/3;
     for(let p of [prev[i],prev[i+1],next[i+1],next[i]]){
      pos.push(...p.toArray());let c=C(color).multiplyScalar(.74+.45*p.y/4);
      if(r<=1){
        c=C(0x0f2131).lerp(C(0x7893a6),clamp(.29*(p.y-2.49)+.044*abs(p.x)));
        if(r> .95)c=C(0x1b2330)
       }
      cols.push(...c.toArray())
     }
     idx.push(k,k+1,k+2,k,k+2,k+3)
    }
    prev=next
   }
  }
  const body=mesh(geometry(pos,idx,cols),matte(0xffffff,{vertexColors:true,side:T.DoubleSide}),template);
  const endZ=head?7.39:9.017;
  let plane=new T.PlaneGeometry(endZ+8.958,3.137);
  for(let s of [-1,1]){
   let m=mesh(plane,carriage,template,false);m.rotation.y=s*PI/2;m.position.set(1.582*s,2.54,(endZ-8.958)/2)
  }
  if(head){
   const m=mesh(new T.PlaneGeometry(1.26,.247),board,template,false);m.rotation.x=.293;m.position.set(0,3.738,9.27)
  }
  return template
 }
 let templates=[carShell(false),carShell(true)];
 for(let j=0;j<5;j++){
  let head=j===0;
  let car=group(0,.19,0,0,g);eastRailIII.coaches.push(car);car.add(templates[+head].clone());
  box(car,0x344044,0,.721,0,2.48,.6,16.31);
  box(car,0xc9d3d7,0,4.426,-.31,2.31,.18,14.1);
  for(let s of [-1,1]){
   box(car,0x949d9f,0,4.639,s*4.7,2.03,.272,3.32);
   for(let k=0;k<7;k++)box(car,0x626967,0,4.79,s*4.7+k*.227-.75,1.73,.031,.075);
   for(let k=-1;k<=1;k+=2){
    let z=s*6+k*.82;
    for(let a of [-1,1])put(car,rounder,0x282c31,a*.756,.692,z,.187,.462,.462)
   }
   for(let k=0;k<4;k++)box(car,0x657179,s*1.56,1.19,(k-1.5)*4.82-.72,.22,.092,1.63);
   if(head){
    box(car,0x283439,s*1.494,2.82,7.95,.096,1.36,.89,s*.107);
    box(car,0x9c1523,s*1.454,1.61,8.28,.162,.148,1.71,s*.199);
    put(car,roundest,0x222738,s*1.02,1.954,9.48,.277,.161,.126);
    put(car,roundest,0xffffdf,s*1.02,1.978,9.585,.179,.086,.032,0,0,0,warm);
    beam(car,0x131819,[s*.24,2.24,9.772],[s*.773,3.009,9.402],.017,.019);
    beam(car,0x152229,[s*.53,2.671,9.61],[s*.967,3.253,9.221],.021,.019);
    beam(car,0x0d1a22,[s*.712,2.26,9.581],[s*.67,3.848,9.08],.031,.028);
    box(car,0xbbc0c1,s*1.212,1.168,9.33,.22,.158,.225)
   }
  }
  if(head){
   box(car,0x263642,0,1.075,9.426,.708,.278,.113);
   box(car,0x48575a,0,1.069,9.501,.46,.196,.102);
   for(let i=0;i<5;i++)box(car,0xb8c2c4,0,3.109+i*.097,7.35,2.381,.052,.054);
   put(car,roundest,0xba3035,0,2.201,9.814,.117,.118,.024);
   for(let x of [-.044,.044])beam(car,0xf9eee2,[x,2.15,9.841],[x,2.25,9.841],.015,.011);
   box(car,0xfdf6ec,0,2.2,9.842,.087,.016,.01)
  }
  if(j<4){
   box(car,0x384046,0,2.459,-9.25,2.66,2.72,.94);
   for(let k=0;k<5;k++)box(car,0x617178,0,2.459,-9.14-k*.109,2.81,2.72,.047)
  }
  if(j===1||j===3){
   for(let x of [-.38,.38]){
    beam(car,0x525753,[x,4.52,-1.34],[x,5.14,.47],.061,.043);
    beam(car,0x636568,[x,5.14,.47],[x,6.053,-.89],.046,.039)
   }
   box(car,0x353b41,0,6.076,-.89,1.64,.067,.156)
  }
 }
 // Screen-gate glass and the narrow blue mullions, leaving the track visible.
 const barrier=matte(0x78b9c5,{opacity:.115,transparent:true,depthWrite:false,side:T.DoubleSide});
 for(let s of [-1,1]){
  for(let z=-68;z<68;z+=4){
   let x=s*4.405;
   along(x,2.13,z,.044,.878,3.96,0xffffff,0,barrier);
   along(x,1.735,z,.067,.094,3.986,0x36536b);
   along(x,2.59,z,.09,.079,3.993,0xbecbca);
   for(let d of [-1,1])along(x,2.155,z+1.957*d,.073,.93,.053,0x4d798d);
   along(x,2.201,z+.023,.16,1.122,.136,0x337da0);
   along(x,2.781,z+.023,.178,.043,.177,0xf59b40);
   along(x,2.46,z+.023,.176,.201,.174,0x77a7bf);
   along(x,2.475,z+.023,.18,.096,.177,0xf6e094);
  }
 }
 // A faint amber strip of bounced fluorescent light under the canopy.
 const pools=tileTexture(128,128,(c,w,h)=>{
  let gradient=c.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,'rgba(255,232,177,.79)');gradient.addColorStop(.42,'rgba(255,224,162,.61)');gradient.addColorStop(1,'rgba(255,203,141,0)');
  c.fillStyle=gradient;c.fillRect(0,0,w,h)
 });
 const bounce=new T.MeshBasicMaterial({map:pools,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
 bounce.onBeforeCompile=shader=>{
  shader.uniforms.railNight=night;
  shader.fragmentShader='uniform float railNight;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=.018+.21*smoothstep(.16,.94,railNight);')
 };
 for(let s of [-1,1]){
  for(let z=-64;z<=64;z+=8){
   billboard(g,bounce,[railLineIII(z)+7.53*s,1.681,z],6.81,15.3,Math.atan(z/440),-PI/2)
  }
  for(let z=-59;z<=59;z+=12){
   let x=s*8.29;
   along(x,4.988,z,.309,.14,.268,0x42575f);
   along(x,4.818,z+.056,.119,.246,.118,0x779492);
   along(x,4.681,z+.18,.784,.47,.117,0x23353e);
   along(x,4.681,z+.252,.701,.399,.021,0x99b1b1);
   for(let j=-1;j<=1;j++){
    along(x,4.683+j*.087,z+.269,.55,.026,.017,0x466978)
   }
  }
  for(let z=-67;z<67;z+=.44){
   along(10.957*s,3.583,z,.063,1.68,.04,0x7b9998)
  }
  for(let j=0;j<4;j++)ribbon(s*(5.4+j*.107),5.399,.061,.055,j%2?0x879692:0x718085,-68,68,4)
 }
 for(let b of panels.values()){
  let m=mesh(geometry(b.pos,b.idx,null,b.uv),b.mat,b.parent,false);m.receiveShadow=true
 }
 seed=seq;animateRailIII(0)
}
