// Original student, in metres. Each articulated part is a single coloured mesh.
// The two-bone leg solution locks the soles to the ground during the stance phase.
function makeWalker(){
 const root=group(),body=group(0,0,0,0,root),hips=group(0,0,0,0,body),chest=group(0,0,0,0,body),head=group(0,.607,0,0,chest);
 root.name='Hill walk · student';root.visible=false;
 const hair=0x2c2224,skin=0xdba17d,neck=0xbb805c,canvas=0x26585d,edge=0x162e32,trousers=0x344055,denim=0x293649,shirt=0xeadcb9,cream=0xf5edd8,leather=0xa3592b,trim=0x683524,brass=0xeab466,shoe=0xf0eeeb;
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.74,side:T.DoubleSide});
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 WE;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nWE=position;');
  s.fragmentShader='varying vec3 WE;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat fleck=fract(sin(dot(floor(WE*925.),vec3(15.781,9.33,67.71)))*7851.112);diffuseColor.rgb*=.93+.129*fleck;')
 };
 const store=new Map();
 function add(g,geo,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  let {p,idx,co}=store.get(g)||{p:[],idx:[],co:[]};store.set(g,{p,idx,co});
  let attr=geo.attributes.position,l=p.length/3;
  let rot=new T.Euler(rx,ry,rz),color=C(c);
  for(let i=0;i<attr.count;i++){
   let a=V().fromBufferAttribute(attr,i).applyEuler(rot);p.push(a.x+x,a.y+y,a.z+z);co.push(color.r,color.g,color.b)
  }
  if(geo.index){for(let j of geo.index.array)idx.push(l+j)}else for(let i=0;i<attr.count;i++)idx.push(l+i)
 }
 function oval(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,n=14){
  add(g,new T.SphereGeometry(1,n,max(7,n>>1)).scale(w,h,d),c,x,y,z,rx,ry,rz)
 }
 function line(g,c,r,ps,closed=false){
  let path=new T.CatmullRomCurve3(ps.map(p=>V(...p)),closed);
  add(g,new T.TubeGeometry(path,ps.length*3,r,6,closed),c)
 }
 function roundBox(g,c,x,y,z,w,h,d,r=.01){
  let a=new T.BoxGeometry(w,h,d,6,6,5),p=a.attributes.position;
  r=min(r,w*.49,h*.49,d*.49);
  for(let i=0;i<p.count;i++){
   let u=V().fromBufferAttribute(p,i),v=u.clone().clamp(V(-w/2+r,-h/2+r,-d/2+r),V(w/2-r,h/2-r,d/2-r));
   u.sub(v).normalize().multiplyScalar(r).add(v);p.setXYZ(i,u.x,u.y,u.z)
  }
  add(g,a,c,x,y,z)
 }
 function loft(g,c,rows,n=24,exp=.92,fold=0){
   const P=[],F=[],ss=x=>Math.sign(x)*pow(abs(x),exp);
   for(let [k,[y,w,d,z=0,x=0]] of rows.entries())for(let j=0;j<n;j++){
    let a=j*TAU/n,l=P.length/3,u=k*n+(j+1)%n;
    let t=1+fold*(.5*sin(a*7+k*.7)+.3*sin(9*a-k*.17)+.38*cos(a*3+k*1.1));
    P.push(x+ss(sin(a))*w*t,y+fold*.038*cos(3*a+k),z+ss(cos(a))*d*t);
    if(k)F.push(l-n,u-n,l,l,u-n,u)
   }
   let a=P.length/3-n;for(let j=1;j<n-1;j++)F.push(0,j+1,j,a,a+j,a+j+1)
   add(g,geometry(P,F),c)
 }
 loft(hips,trousers,[[-.108,.117,.067],[-.075,.152,.096,.008],[-.028,.159,.109,.008],[.048,.145,.097],[.107,.135,.091]],26);
 loft(chest,shirt,[[-.035,.157,.114],[.004,.164,.123],[.026,.167,.123],[.064,.15,.109],[.093,.153,.116],[.16,.147,.116],[.237,.153,.12,-.006],[.337,.179,.129,-.008],[.405,.193,.128,-.012],[.47,.208,.106,-.015],[.513,.174,.082,-.02],[.556,.067,.068,-.022]],32,.91,.056);
 loft(chest,cream,[[-.036,.158,.117],[-.02,.163,.119]],24);
 loft(chest,neck,[[.507,.067,.07,-.015],[.545,.058,.058,-.022],[.648,.054,.056,-.027]],18);
 loft(chest,0xc8b58d,[[.504,.103,.09,-.015],[.536,.09,.083,-.022],[.557,.076,.074,-.017]],26);
 loft(chest,cream,[[.517,.107,.096,-.012],[.553,.086,.083,-.016],[.56,.079,.076,-.015]],26);
 loft(head,skin,[[-.047,.018,.032,-.083],[-.032,.055,.062,-.064],[-.003,.074,.086,-.046],[.044,.082,.09,-.038],[.096,.083,.095,-.036],[.142,.073,.074,-.035],[.174,.051,.053,-.028]],28);
 oval(head,skin,0,.035,-.125,.015,.024,.014,-.24);
 line(head,0x8b4c3f,.0021,[[-.02,.009,-.128],[0,.006,-.13],[.02,.009,-.128]]);
 oval(head,hair,0,.098,-.025,.097,.118,.107,0,0,0,24);
 for(let k=0;k<46;k++){
  let a=k*TAU/46,f=sin(a)*.088,h=cos(a)*.102;
  let length=.047+.039*(.5+.5*cos(a))+.013*sin(k*6.71);
  oval(head,[0x2b2020,0x372421,0x312325,0x44312a,0x382724][k%5],f,.121+sin(k)*.009,h-.027,.020,length,.017,.39*cos(a),-a,-.37*sin(a),9)
 }
 for(let k=0;k<14;k++)oval(head,k%2?0x372725:0x291e22,.035*sin(k*.81),.187+.004*sin(k),.061*cos(k*.8)-.03,.042,.028,.054,.24*sin(k),k*.41,-.33,10);
 const parts=[];
 for(let s of [-1,1]){
  oval(head,skin,s*.082,.039,-.023,.014,.029,.014,.15);
  oval(head,0x54332a,s*.034,.054,-.122,.009,.005,.003);
  line(head,hair,.0035,[[.014*s,.075,-.126],[.035*s,.078,-.122],[.051*s,.074,-.113]]);
  let thigh=group(.087*s,0,0,0,hips),shin=group(0,-.45,0,0,thigh),foot=group(0,-.439,0,0,shin);
  let arm=group(.196*s,.46,-.009,0,chest),fore=group(.017*s,-.302,0,0,arm);
  parts.push({s,thigh,shin,foot,arm,fore});
  loft(thigh,trousers,[[-.476,.047,.052],[-.44,.06,.064],[-.40,.061,.066],[-.37,.058,.065],[-.343,.064,.068],[-.327,.061,.069],[-.29,.065,.075],[-.23,.074,.078],[-.13,.086,.094],[-.071,.087,.095],[.044,.067,.074]],22,.91,.033);
  loft(shin,trousers,[[-.436,.044,.048],[-.389,.052,.061],[-.372,.046,.055],[-.34,.051,.056],[-.303,.049,.05],[-.21,.054,.067,.006],[-.125,.058,.073,.012],[-.075,.06,.063],[-.045,.058,.066],[-.025,.062,.067],[.014,.057,.062],[.04,.049,.053]],22,.97,.048);
  loft(shin,denim,[[-.421,.055,.065],[-.405,.054,.062],[-.386,.055,.061]],20);
  line(shin,denim,.0019,[[s*.051,-.405,.003],[s*.05,-.31,.001],[s*.057,-.128,.012],[s*.061,0,0]]);
  loft(foot,0x493f38,[[-.111,.052,.135,-.072],[-.105,.055,.145,-.073],[-.095,.056,.145,-.072]],22,.63);
  loft(foot,shoe,[[-.103,.055,.147,-.072],[-.079,.056,.148,-.071],[-.048,.052,.13,-.06],[-.028,.051,.092,-.02],[.008,.046,.061,.002]],24,.64);
  loft(foot,0x995737,[[-.074,.057,.046,.025],[-.028,.055,.045,.023],[-.002,.05,.043,.02]],20,.73);
  for(let j=0;j<4;j++)line(foot,cream,.0035,[[-.033,-.008-j*.009,-.059-j*.022],[0,.005-j*.011,-.059-j*.022],[.033,-.008-j*.009,-.059-j*.022]]);
  loft(arm,shirt,[[-.317,.048,.046,0,s*.017],[-.289,.053,.054,0,s*.017],[-.254,.059,.054,0,s*.015],[-.237,.055,.058,0,s*.018],[-.195,.062,.061,0,s*.019],[-.082,.063,.065,0,s*.007],[-.018,.066,.071],[.023,.058,.057],[.047,.035,.044],[.061,.006,.011]],21,.92,.05);
  loft(fore,skin,[[-.267,.026,.024],[-.226,.028,.027],[-.16,.036,.034],[-.09,.046,.046],[.022,.041,.039]],18);
  loft(fore,0xe1cfab,[[-.084,.051,.052],[-.052,.055,.054],[-.018,.057,.059],[.009,.049,.047]],18,.96,.046);
  loft(fore,cream,[[-.074,.057,.055],[-.046,.059,.056],[-.032,.057,.06]],18);
  if(s<0){loft(fore,edge,[[-.246,.033,.03],[-.218,.034,.033]]);oval(fore,0x232223,s*.032,-.232,0,.009,.022,.022)}
  oval(fore,skin,0,-.291,0,.028,.057,.04,-.16);
  for(let j=0;j<4;j++)oval(fore,skin,-s*.006,-.342+.006*j,.024-j*.016,.009,.043-.003*j,.009,.03,0,-s*.17,9);
  oval(fore,skin,-s*.018,-.306,-.037,.013,.032,.014,.38)
 }

 const bag=group(0,.055,.095,0,chest);
 for(let s of [-1,1]){
  line(chest,edge,.023,[[s*.103,.392,.139],[s*.13,.493,.071],[s*.141,.532,-.031],[s*.13,.451,-.128],[s*.127,.293,-.115],[s*.16,.176,-.05],[s*.162,.12,.055],[s*.119,.115,.15]]);
 }
 line(bag,leather,.009,[[-.054,.402,.09],[-.04,.453,.066],[0,.459,.064],[.04,.453,.066],[.054,.402,.09]]);
 loft(bag,canvas,[[0,.116,.056,.093],[.011,.144,.091,.093],[.045,.156,.101,.089],[.16,.155,.096,.089],[.298,.147,.093,.085],[.36,.134,.086,.081],[.402,.103,.068,.074],[.416,.065,.047,.069]],30,.51,.02);
 loft(bag,trim,[[-.007,.124,.078,.089],[.001,.141,.093,.089],[.026,.158,.101,.089],[.064,.158,.104,.087]],30,.51);
 loft(bag,leather,[[.058,.159,.105,.087],[.069,.159,.104,.087]],30,.51);
 roundBox(bag,edge,0,.134,.199,.248,.133,.077,.03);
 roundBox(bag,0x3b6969,0,.13,.209,.241,.122,.071,.031);
 roundBox(bag,leather,0,.183,.237,.227,.012,.014);
 line(bag,edge,.006,[[-.145,.271,.139],[-.139,.392,.118],[0,.425,.111],[.139,.392,.118],[.145,.271,.139]]);
 loft(bag,0x2d6466,[[.243,.109,.011,.191],[.255,.133,.017,.187],[.299,.146,.024,.173],[.349,.139,.037,.154],[.392,.117,.045,.113],[.42,.077,.02,.078]],26,.57);
 roundBox(bag,0xdebc84,0,.312,.207,.083,.048,.005);
 line(bag,canvas,.0027,[[-.03,.303,.212],[-.012,.325,.212],[.004,.308,.212],[.016,.32,.212],[.032,.303,.212]]);
 oval(bag,leather,.007,.326,.211,.006,.006,.002);
 for(let s of [-1,1]){
  roundBox(bag,leather,.093*s,.261,.207,.026,.169,.016,.007);
  roundBox(bag,brass,.093*s,.239,.22,.035,.035,.012,.003);
  roundBox(bag,trim,.093*s,.24,.226,.025,.024,.008,.003);
  for(let i=0;i<3;i++)oval(bag,brass,.093*s,.201+.033*i,.22,.003,.003,.003,0,0,0,7);
  for(let k=0;k<17;k++)oval(bag,0xc8a878,.106*s,.212+k*.007,.216,.0009,.002,.001,0,0,0,6)
 }
 loft(bag,0xa7b3ab,[[.075,.029,.028,.11,.173],[.24,.031,.03,.109,.173],[.246,.027,.026,.11,.173]],14);
 loft(bag,0x253f47,[[.245,.028,.028,.11,.173],[.268,.027,.027,.11,.173]],16);
 roundBox(bag,canvas,.161,.129,.102,.077,.12,.105,.023);
 const charm=group(-.088,.176,.255,0,bag);
 line(charm,trim,.0032,[[0,0,0],[0,-.044,0]]);
 roundBox(charm,0xd25c32,0,-.058,.002,.028,.05,.009);
 oval(charm,cream,0,-.045,.008,.004,.004,.002);
 const nodes=[];
 for(let [g,{p,idx,co}] of store){
  const geo=geometry(p,idx,co);
  let m=mesh(geo,mat,g,false);m.receiveShadow=true;m.name='Walker';nodes.push(m)
 }
 const shade=group(0,0,0,0,root),shadowParts=[];
 const shadeMat=new T.MeshBasicMaterial({color:0x151326,transparent:true,opacity:.39,depthWrite:true,depthFunc:T.LessDepth,side:T.DoubleSide,forceSinglePass:true});
 for(let part of nodes){
  const m=mesh(part.geometry,shadeMat,shade,false);m.matrixAutoUpdate=false;m.frustumCulled=false;m.renderOrder=6;shadowParts.push(m)
 }
 const projection=new T.Matrix4(),local=new T.Matrix4(),sunDir=V();
 function projectWalker(){
   shade.visible=selected!==2;
   if(!shade.visible)return;
   shadeMat.opacity=[.37,.26,.106][mode];root.updateMatrixWorld(true);local.copy(root.matrixWorld).invert();
   sunDir.copy(sun.position).sub(sunTarget.position).normalize().applyAxisAngle(V(0,1,0),-root.rotation.y);
   let p=max(sunDir.y,.39);
   projection.set(1,-sunDir.x/p,0,0, 0,0,0,.008, 0,-sunDir.z/p,1,0, 0,0,0,1);
   for(let j=0;j<nodes.length;j++){
     let m=shadowParts[j];m.matrix.multiplyMatrices(local,nodes[j].matrixWorld).premultiply(projection);m.matrixWorldNeedsUpdate=true
   }
 }
 const shad=tileTexture(128,128,(c,w,h)=>{
  let a=c.createRadialGradient(64,64,1,64,64,62);a.addColorStop(0,'#060816ca');a.addColorStop(.46,'#11142667');a.addColorStop(1,'#0b112100');c.fillStyle=a;c.fillRect(0,0,w,h)
 });
 const blob=mesh(new T.PlaneGeometry(.94,.77),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:shad,polygonOffset:true,polygonOffsetFactor:-2}),root,false);blob.rotation.x=-PI/2;blob.position.y=.012;
 function gait(distance,time,weight=1){
  let u=distance/1.42,c=sin(u*TAU),l=cos(u*TAU),w=weight;
  let rise=.947-.021*cos(u*TAU*2-.55)*w;
  body.position.set(.029*c*w,rise,0);hips.rotation.y=-.091*l*w;
  chest.rotation.set(-.056-.033*w+.015*sin(time*2),.101*l*w,-.027*w*c);
  head.rotation.set(.048+.019*sin(u*TAU*2)*w,-.052*l*w+.088*sin(time*.98),.017*c*w);
  bag.rotation.x=.054+.026*w*cos(u*TAU*2);charm.rotation.z=.29*w*c;
  for(let {s,thigh,shin,foot,arm,fore} of parts){
   let f=(u+(s>0?.5:0)+10000)%1,contact=f<.56,t=(f-.56)/.44;
   let z=(contact?(f-.28)*1.42:.398*cos(t*PI))*w;
   let up=(contact?max(0.,f-.446)*.37:.042*(1.-t)+.121*sin(PI*t))*w;
   let h=rise-.112-up,d=min(.88899,hypot(z,h)),A=atan2(-z,h);
   let bend=Math.acos(clamp((d*d+.45**2-.439**2)/(.9*d),-1,1));
   thigh.rotation.x=A+bend;
   shin.rotation.x=-bend-Math.acos(clamp((d*d+.439**2-.45**2)/(.878*d),-1,1));
   foot.rotation.x=-(thigh.rotation.x+shin.rotation.x)+(contact?-max(0.,f-.446)*1.65:-.176*(1.-t)-.288*sin(t*PI*1.57))*w;
   arm.rotation.set(s*.37*l*w-.087,0,s*(.125+.021*c*w));fore.rotation.set(.239+.115*w+.096*s*c*w,.033*s,-s*.09)
  }
 }
 gait(0,0,0);
 return {root,gait,nodes,blob,projectWalker}
}
