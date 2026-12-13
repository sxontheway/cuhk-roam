function makeStation(){
 const g=group(320,9.48,784,-.214);
 if(typeof railIII==='function')railIII(g);
 exitIII(g);
}
// West side arrival hall, forecourt and the bus loop. The broad glass canopy
// is a series of triangular steel bays tied into the clerestory.
function exitIII(root){
 const g=group(-20,.2,6,-PI/2,root);
 const saved=seed,savedF=fernSeed;seed=7781;fernSeed=12897;
 const white=0xe0e2dd,steel=0xc1cecb,edge=0x77898e,deep=0x314046,cyan=0x6593a2;
 const lit=new T.MeshBasicMaterial({color:0xffebbd});
 function panel(g,x,y,z,w,h,paint,light=.26){
  let map=tileTexture(1536,round(1536*h/w),paint);
  let m=mesh(new T.PlaneGeometry(w,h),matte(0xffffff,{map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:light}),g,false);
  m.position.set(x,y,z);return m;
 }
 function post(x,z,h,r=.12,y=0){
  cyl(g,steel,x,y+h/2,z,r,h,12);
  cyl(g,edge,x,y+.15,z,r*1.22,.3,12);
  cyl(g,white,x,y+h-.15,z,1.13*r,.19,12)
 }
 function rail(A,B,r=.04,c=steel){beam(g,c,A,B,r,r,true)}
 function gateRow(x,z,w,n){
  for(let i=0;i<=n;i++){
   let d=x+w*i/n;
   box(g,0x879493,d,.52,z,.237,1.04,1.65);
   box(g,0x334048,d,1.044,z,.22,.059,1.56);
   box(g,0x45565b,d,.83,z+.834,.206,.272,.037);
   put(g,unit,i%4===1?0xff3722:0x41ff85,d,.85,z+.864,.12,.048,.02,0,0,0,bulb);
   box(g,0xe8a434,d,1.09,z+.48,.128,.082,.24);
   if(i!==n)box(g,0x8cbac9,d+w/n*.5,.63,z+.03,w/n-.23,.51,.047,0,0,0,glass);
  }
 }
 function guide(x,z,w,dir=1){
  let end=x+w*dir;
  for(let i of [x,end])rail([i,0,z],[i,.91,z],.036);
  for(let y of [.95,.4])rail([x,y,z],[end,y,z],.029);
 }
 function stanchion(u,v,c){
  cyl(g,deep,u,.053,v,.193,.1);cyl(g,c,u,.481,v,.056,.91);
  cyl(g,0xd7d8ce,u,.707,v,.057,.153);
 }
 box(g,0xaaa490,0,-.325,12,65,.61,46);
 paved(g,0,.004,12,65,46,.45,0xbbbab2,.5);
 // Asphalt and markings at the drop-off. A pedestrian path continues into the campus.
 box(g,0x656563,0,.016,28.4,64,.019,12.4);
 for(let i of [-1,1]){
 box(g,0xcebda1,0,.11,28.4+i*6.29,65,.22,.27);
 for(let j of [5.55,5.84])box(g,0xfac65b,0,.03,28.4+i*j,64,.026,.099);
 }
 for(let i=-10;i<=10;i++)box(g,0xe3dbbc,i*3,.035,28.4,1.39,.03,.1);
 for(let i=-4;i<=4;i++)box(g,0xffecd2,-10,.051,28.4+i*1.24,4.9,.013,.66);
 // Depth behind the entry, shopfront and walls
 box(g,0x313e40,0,2.45,-8.35,53,4.89,.27);
 for(let s of [-1,1]){
 box(g,0xb8c9c9,s*18,2.25,-3.87,16.8,4.48,8);
 for(let j=0;j<9;j++){
 let x=s*(10.6+1.82*j);
 box(g,white,x,2.3,.174,1.794,4.6,.23);
 for(let k=0;k<5;k++)box(g,0x879697,x,.79+k*.74,.296,1.79,.021,.027)
 }
 for(let j=0;j<4;j++)box(g,0x65757c,s*13.45,3.61+j*.16,.38,6.5,.072,.11);
 }
 box(g,0x8c978e,0,4.71,-2,53,.52,12);
 box(g,0x4a6667,0,5.81,-3.56,53,1.82,8);
 for(let j=0;j<32;j++){
 let x=-25.66+j*1.66;
 box(g,0xf3f3ea,x,5.82,.475,.085,1.83,.142);
 box(g,[0x547777,0x416169,0x6e9093,0x749099][j%4],x+.806,5.81,.447,1.58,1.79,.058);
 }
 for(let y of [5,5.67,6.69])box(g,white,0,y,.56,53,.098,.2);
 box(g,white,0,6.83,-3.57,53,.245,8.67);
 // Rear glass overpass and plant housings
 for(let s of [-1,1]){
 box(g,0xcdcecb,15.3*s,7.33,-4.8,4.7,1.1,4.35);
 for(let i=-4;i<=4;i++)box(g,0x737c81,15.3*s+i*.416,7.41,-2.58,.148,.65,.16)
 }
 box(g,0xdddcd5,2.16,7.35,-1.45,6.24,1.63,3.34);
 for(let k=0;k<6;k++){
 let x=.1+k*.79;rail([x,8,-1.32],[x,11.09,-1.32],.043);
 box(g,white,x+.123,10.12,-1.32,.247,1.31,.226,.54*k,0,.08*cos(k));
 }
 for(let j=0;j<9;j++){
 let x=-8.1+j*2;
 box(g,0x293638,x,1.49,-8.04,1.89,2.98,.263);
 box(g,0x8e8d77,x,1.83,-7.83,1.79,1.74,.078);
 for(let k=0;k<3;k++){
 box(g,0x644d39,x,.98+.55*k,-7.59,1.79,.053,.34);
 box(g,0xffc57c,x,1.11+.55*k,-7.68,1.61,.17,.077,0,0,0,lit)
 }}
 sign(g,0,3.21,-7.62,4.4,.54,'A-1 BAKERY','#fff5d8','#403c35');
 for(let x of [-9.15,-6.38,-3.1,0,3.1,6.38,9.15]){
 box(g,0xfffad8,x,4.407,-2.77,.16,.05,8.26,0,0,0,lit);
 if(abs(x)>6)post(x,-.782,4.69,.16)
 }
 gateRow(-8.64,-.55,17.28,18);
 for(let x of [-9.3,-3,3,9.3]){
  box(g,0x102335,x,2.85,-.55,2.33,.61,.067);
  for(let j=0;j<2;j++)box(g,steel,x-.78+j*1.56,3.806,-.55,.033,1.33,.039);
  sign(g,x,2.85,-.503,2.1,.344,x<0?'↑  入閘   Entry':'出閘   Exit  ↑','#fff','#132830');
 }
 panel(g,0,3.89,.482,18.92,1.15,(c,w,h)=>{
 c.fillStyle='#f2f3e9';c.fillRect(0,0,w,h);
 c.beginPath();c.arc(w*.275,h*.49,h*.406,0,TAU);c.fillStyle='#952336';c.fill();
 c.strokeStyle='#fff';c.lineWidth=h*.068;c.lineCap='round';
 let x=w*.275,y=h*.49;
 c.beginPath();c.moveTo(x,y-h*.274);c.lineTo(x,y+h*.274);
 for(let i of [-1,1]){c.moveTo(x+i*h*.20,y-.232*h);c.bezierCurveTo(x+.223*i*h,y+.085*h,x+.012*i*h,y-.098*h,x,y);c.bezierCurveTo(x+.012*i*h,y+.098*h,x+.223*i*h,y-.085*h,x+.20*i*h,y+.232*h)}c.stroke();
 c.fillStyle='#182736';c.textBaseline='middle';c.font='700 '+round(h*.651)+'px "Songti TC",serif';c.fillText('大學站',.308*w,h*.54);c.font='600 '+round(h*.53)+'px Arial';c.fillText('University Station',.434*w,h*.54)
 },.56);
 // Saw-tooth, translucent canopy. The diagonal compression struts carry each lip.
 const canopyGlass=matte(0x90b9bc,{transparent:true,opacity:.57,depthWrite:false,side:T.DoubleSide});
 function triangle(a,b,c){let m=mesh(geometry([...a,...b,...c],[0,1,2]),canopyGlass,g,false);m.renderOrder=4}
 for(let j=-6;j<6;j++){
 let x=j*4.35,x1=x+4.35;
 let a=[x,4.71,.61],b=[x1,4.71,.61],d=[x,4.91,6.97],e=[x1,4.91,6.97],f=[x+2.175,5.89,7.24];
 triangle(a,b,f);triangle(a,d,f);triangle(b,f,e);
 for(let [q,v] of [[a,d],[a,f],[b,f],[d,f],[e,f]])rail(q,v,.077,white);
 for(let k of [.32,.63]){
 let q=[x,4.71+.2*k,.61+k*6.36],r=[x1,4.71+.2*k,.61+k*6.36];
 let h=[x+2.175,4.71+1.18*k,.61+6.63*k];rail(q,h,.033);rail(h,r,.033)
 }
 let foot=[x,3.949,5.29];rail(foot,f,.093,white);rail([x1,3.949,5.29],f,.093,white);
 rail(foot,d,.1,white);rail(foot,[x,4.71,.57],.082);
 if(j%2)post(x,5.29,4.16,.148);
 box(g,0xf5fffc,x+2.175,4.166,3.21,3.29,.046,.13,0,0,0,bulb)
 }
 rail([-26.1,3.97,5.29],[26.1,3.97,5.29],.127,white);
 for(let x of [-12.8,12.8]){
 box(g,0x72a8b1,x,.401,6.41,5.61,.78,1.7);
 box(g,0xdfe0ca,x,.821,6.41,5.72,.114,1.77);
 for(let j=0;j<8;j++)bush(g,x+(.5-j/7)*4.78,.85,6.4,.75,0x39613a)
 }
 for(let x of [-7.58,-4.84,4.84,7.58]){
 for(let z of [1,4.3]){rail([x,0,z],[x,.91,z]);rail([x,.92,z],[x,.94,z+2.82]);rail([x,.92,z+2.82],[x,.04,z+2.82])}
 }
 for(let x of [-2.05,2.05]){stanchion(x,2.11,0xbe4333);stanchion(x,7.02,0xbe4333);sign(g,x,1.36,7,.8,.8,x<0?'↑  入':'出  ↓','#fff','#1b5780')}
 for(let x of [-1.75,1.75])for(let j=0;j<34;j++)box(g,0xb89b62,x,.024,.27+j*.382,.36,.031,.366)
 // External approach stairs at the south end.
 for(let k=0;k<30;k++)box(g,0xbfc8bc,19+.04*k,.14+.18*k,-4+k*.25,4,.27,.38);
 for(let h of [0,.42,1.22])for(let x of [17,21])rail([x,.12+h,-4],[x+1.2,5.55+h,3.62],.061);
 // Queue islands and CUHK shuttle stop
 let stop=group(-16,0,19,0,g);
 for(let k of [0,1]){
 let x=-5.1*k;
 cyl(stop,0x76406b,x,1.83,0,.061,3.71,12);
 box(stop,0x682f66,x,1.86,0,.73,1.55,.11);
 sign(stop,x,2.22,.071,.62,.47,k?'2':'1A','#fceaaa','#69336a');
 sign(stop,x,1.7,.071,.656,.439,k?'新亞書院':'大學本部','#333','#f7f2e6');
 let m=mesh(new T.CylinderGeometry(.473,.473,.125,36),matte(0x813b76),stop);m.rotation.x=PI/2;m.position.set(x,3.21,0);
 sign(stop,x,3.21,.077,.764,.306,'校　巴','#ffffff','#823575')
 }
 for(let i=-3;i<=2;i++)guide(i*5.14-1.1,21.5,3.56);
 function bus(x,z,k){
  const b=group(x,0,z,k?PI:0,g);const red=0xb42738;
  box(b,0xe2dfce,0,1.87,0,11.7,2.77,2.59);
  box(b,0x1f3541,0,2.42,0,11.84,1.52,2.67);
  box(b,red,0,.68,0,11.81,.49,2.665);
  box(b,red,0,3.19,0,11.81,.134,2.677);
  box(b,0x939897,.72,3.396,0,5.1,.19,1.8);
  for(let s of [-1,1]){
   for(let j=0;j<10;j++)box(b,0x6c7e80,j*1.07-5,2.42,s*1.354,.098,1.62,.085);
   for(let a of [-3.89,3.52]){
    let q=group(a,.516,1.28*s,0,b);q.rotation.x=PI/2;
    cyl(q,0x21232a,0,0,0,.54,.29,24);
    cyl(q,0x9e9f9c,0,.15*s,0,.305,.06,18)
   }
   let side=group(0,0,s*1.336,s>0?0:PI,b);
   sign(side,0,1.297,.043,5.3,.437,'香 港 中 文 大 學','#902631','#e2dfce');
   sign(side,0,.992,.042,5.24,.172,'THE CHINESE UNIVERSITY OF HONG KONG','#672532','#e2dfce');
   for(let u of [-1,1])box(b,0xfff6bc,5.907,1.137,s*.833+u*.13,.103,.212,.2,0,0,0,bulb)
  }
  let display=sign(b,5.937,2.941,0,1.92,.33,k?'2   新亞':'1A  本部','#ffcc76','#1c2323');display.rotation.y=PI/2
 }
 bus(-15.46,24.77,0);bus(19.79,31.41,1);
 for(let s of [-1,1]){
 for(let k=0;k<5;k++){let x=s*(18.05+rand()*7),z=4.46+k*3.5;tree(g,x,0,z,10+rand()*3.8,0x508247,.36)}
 for(let k=0;k<7;k++){let x=s*28.32;tree(g,x,0,-6.6+k*4.85,9+rand()*6,pick(foliagePalette),.37)}
 }
 seed=saved;fernSeed=savedF
}


// Grade-separated rail bed, retaining curbs and vegetation outside the platform.
function railEnvironment(){
 const prev=seed,was=fernSeed;seed=723;fernSeed=235;
 const strip=group(320,9.48,784,-.214);
 const ballast=0x635d56,steel=0x929890,ivy=0x417f4b;
 const clear=new Set(),hash=(x,z)=>round(x/3)*2048+round(z/3);
 for(let [n,points] of D.links.entries()){
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>V(x,9.67,z)));
  const line=curve.getSpacedPoints(Math.ceil(curve.getLength()/3.27));
  let last=[];
  for(let i=1;i<line.length;i++){
   let p=line[i-1],q=line[i],dx=q.x-p.x,dz=q.z-p.z,l=hypot(dx,dz),angle=atan2(dx,dz),x=p.x+dx*.5,z=p.z+dz*.5;
   function at(d,y,ds=0){return [x+(d*dz+ds*dx)/l,y,z+(-d*dx+ds*dz)/l]}
   box(scene,ballast,x,8.7,z,10.58,1.92,l+.31,angle);
   for(let k=-4;k<=4;k++){let [x,y,z]=at(k*3,0);clear.add(hash(x,z))}
   for(let s of [-1,1]){
    for(let k of [-1,1])box(scene,0xb9b8ab,...at(s*2.31+.73*k,9.85),.143,.17,l+.108,angle);
    for(let k=-2;k<=2;k++)box(scene,k%2===0?0x847669:0x8b7c6a,...at(s*2.31,9.71,k*l*.2),2.76,.112,.214,angle);
    box(scene,0x9f9a8e,...at(s*5.5,8.25),.59,4.1,l+.34,angle);
    box(scene,0xd2ccbc,...at(s*5.5,10.36),.73,.15,l+.27,angle);
    if(i%7===1){
     let a=at(s*6.04,17.17);
     box(scene,steel,...at(s*6.04,13.55),.25,8.52,.3,angle);
     if(s===1)box(scene,steel,...at(0,17.61),12.54,.25,.3,angle);
     let b=at(s*2.31,16.47);
     if(last[s])beam(scene,0x5a5854,b,last[s],.047);
     last[s]=b;beam(scene,steel,a,b,.14)
    }
   }
  }
 }
 let keep=0;
 for(let p of leafCards){
  const [x,y,z,r]=p;
  if(y<27&&clear.has(hash(x,z)))continue;
  leafCards[keep++]=p
 }
 leafCards.length=keep;
 // Retaining strips following the two platform backs.
 for(let s of [-1,1]){
  for(let i=-70;i<=70;i+=4){
   let a=Math.atan(i/440),x=railLineIII(i)+s*12.27;
   if(s<0&&i>-25&&i<35)continue;
   box(strip,0xb8b7a6,x,-.66,i,2.78,1.72,4.3,a);
   box(strip,0xdaceb5,x+s*1.31,.4,i,.18,.65,4.27,a);
   for(let j=0;j<3;j++)bush(strip,x+.58*s,.34,i+j*1.33-1.33,.95+rand()*.63,pick([0x539044,0x80a851,0x528452]))
   if((i+70)%12===0){
    let t=x+3.28*s;
    if(s>0&&i< -52)continue;
    tree(strip,t,-.78,i,5.3+rand()*3.5,pick([ivy,0x5b9047,0x7e9f49]),.36)
   }
  }
 }
 // Open pavements on the east and west sides, a shaded edge next to the bus stops.
 for(let i=-1;i<=1;i++){
  box(strip,0xc3c1b4,19.7,-.97,i*17,8.82,1.91,17.03);
  for(let j=0;j<5;j++)box(strip,0x928d82,19.7,-.01,i*17+j*3.4-6.8,8.77,.026,.071)
 }
 for(let i=0;i<9;i++){
  lamp(strip,23.2,-.1,i*11-48,4.45,true);
  if(i>1&&i<7)bench(strip,21.3,.01,i*11-48,PI/2);
 }
 for(let i=0;i<8;i++){
  let z=-74+5.9*i, x=-30+sin(i)*1.6;
  tree(strip,x,-.9,z,8+rand()*3.8,pick(foliagePalette),.4);
  for(let j=0;j<4;j++)bush(strip,x+rand()*4,-.4,z+rand()*4,1.6+rand(),pick(treeColors))
 }
 for(let i=0;i<7;i++){
  let x=-28+rand()*4,z=44+5.2*i;
  tree(strip,x,-1.1,z,7+rand()*3.8,pick(foliagePalette),.42)
 }
 seed=prev;fernSeed=was
}
