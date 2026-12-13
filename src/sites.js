const ivory=0xf4f0df,stone=0xc3beb0,dark=0x324751,teal=0x467484,bronze=0x433a36;
function lamp(g,x,y,z,h=4,dbl=false){
 cyl(g,0x3c4546,x,y+h*.5,z,.073,h,8,.74);cyl(g,0x475057,x,y+.25,z,.154,.62);
 for(let a of dbl?[-.52,.52]:[0]){
 if(dbl)beam(g,0x3c4546,[x,h+y-.7,z],[x+a,h+y,z],.063);
 cyl(g,0x4a5053,x+a,h+y,z,.14,.13);
 put(g,rounder,0xfff1c7,x+a,h+y+.23,z,.24,.26,.24,0,0,0,bulb)
 }
}
function bench(g,x,y,z,r=0){
 let b=group(x,y,z,r,g);for(let i of [-1,1])box(b,0x686759,i*.83,.23,0,.15,.45,.55);
 for(let i=-1;i<2;i++)box(b,0xa5764b,0,.48,.175*i,2.29,.08,.152);
 for(let h of [.68,.86])box(b,0xae794a,0,h,-.235,2.29,.15,.072)
}
function mall(){
 let g=group(-175,102,112,PI/2);
 box(g,0xcac6b8,0,-.38,106,29,.8,227);
 for(let x of [-12.5,12.5]){
 box(g,0xf4e6cf,x,.041,107,1.2,.04,225);
 box(g,0xbeb39e,x*.75,.05,110,.19,.03,213);
 for(let i=0;i<16;i++){
 let z=i*12+25;box(g,stone,x,.205,z,4.8,.37,8.4);box(g,0x86a354,x,.41,z,4.55,.13,8.15);
 tree(g,x,.44,z,7+rand()*2,pick(treeColors),.37);
 }
 }
 for(let i=0;i<34;i++){
 let z=11+6.24*i;
 for(let x of [-6.8,6.8])box(g,ivory,x,.066,z,1.44,.034,1.46);
 if(i%5===0)for(let j=-6;j<=6;j++){
 box(g,ivory,j*1.04,.077,z,.94,.04,1.37);
 box(g,0x948f82,j*1.04,.10,z,.44,.021,.77)
 }
 }
 for(let i=0;i<4;i++)box(g,i%2?0xeee5d4:0xd4cbbd,0,.13+i*.16,0,14-i*.72,.19,10-i*.74);
 bakedModel(g,2);library(g);paved(g,0,.045,107,28.75,225,1.69,0xafaDA2);
 // Library at the west end
 box(g,0xd8d2c4,0,6.2,-38.8,36.7,15.6,40);
 box(g,0xe1ded3,0,5.02,-18.9,33,9.9,4);
 box(g,0xd2cdbe,0,8.49,-16.8,35,2.47,2);
 box(g,0x364456,0,2.36,-16.64,5.5,4.53,.6);
 for(let i=-2;i<=2;i++)box(g,0xb6bdbd,i*.95,2.4,-16.235,.08,4.8,.27);
 box(g,ivory,0,5,-15.86,7,.42,2.3);
 for(let i of [-14,-12,-8,-4.7,4.7,8,12,14])for(let h of [1.8,5.62])box(g,0x344751,i,h,-16.82,.56,3.24,.28);
 box(g,0x506370,0,13.3,-27,35.9,7.81,22);

 for(let h of [9.56,13.82,17.53])box(g,ivory,0,h,-16.29,36.1,.34,.87);
 sign(g,-8.8,3.63,-16.45,4,.72,'大 學 圖 書 館','#782a4b');
 sign(g,-8.8,3.01,-16.44,4,.43,'UNIVERSITY LIBRARY','#782a4b');
 for(let i of [-1,1]){
 for(let j=0;j<12;j++)bush(g,i*(5+j*.87),0,-14.2,1+rand()*.28);
 tree(g,i>0?40:18*i,i>0?.43:0,-9.5,8.7,pick(treeColors),.4)
 }
 // Science Centre, east end
 box(g,0xe4ddcd,0,8,277,27,19,24);for(let i=0;i<5;i++)box(g,0x556877,0,1.6+i*3.47,264.87,24.5,2,.36)
 for(let i=-7;i<=7;i++)box(g,0xe8ecdf,i*1.7,8,264.4,.35,18,.72);
 box(g,0xabb39e,0,.4,241,6,1,4);
 for(let i of [-1,1]){
 box(g,0xa59a82,i*1.4,2,241,1.3,4,1.2,0,0,i*.16);
 tree(g,i*11,0,235,8)
 }
}
function mainGate(){
 let g=group(-395,99.86,274,-.89);
 box(g,0xc4bea9,0,-.44,0,35,1,24);
 paved(g,1,.023,15.7,45,13.4,.69,0xaeaa99,.5);
 for(let k of [-1,1]){
  box(g,0x868272,12*k,.132,8,9,.19,.31);
  for(let j=0;j<13;j++)bush(g,12*k+(j-6)*.62,.29,7.53,.82,0x557637)
 }
 box(g,0x8caa58,-4,.08,0,19,.25,8);
 bakedModel(g,3);
 paved(g,0,.066,0,34.96,23.96,.72,0xb3ada1,.5);
 let fore=paved(g,-1.5,.242,2.03,9.06,5.48,.375,0x9b9785,.5);
 fore.rotation.x=-PI/2+.059;
 for(let i=-11;i<=11;i++)for(let j=0;j<4;j++){
 let q=i*.64-1.34;
 if(q>-6.23&&q<3.24)continue;
 bush(g,q,.32,j*.78+1.09,.62,0x6b8738)}
 for(let i=0;i<4;i++){
 let v=sign(g,-1.5,2.72,.41+i*.019,8.6,.91,'香 港 中 文 大 學',i===3?'#715023':'#2e2721',null,800,'serif');
 v.material.emissiveIntensity=.145;
 sign(g,-1.5,1.82,.412+i*.02,9.06,.45,'THE CHINESE UNIVERSITY OF HONG KONG',i===3?'#604225':'#332414',null,700,'serif');
 }


 for(let j=0;j<18;j++){
 let v=rand()>.5?1:-1;
 bush(g,randn()*1.9+7.1+4.5*v,.1,-2.78+randn()*1.6,1.12)
 }
 for(let j=0;j<24;j++)bush(g,j*.9-13,.1,-4.7,1.1);
 for(let i=0;i<28;i++){let a=rand()*PI+.07;tree(g,cos(a)*19,-2,-sin(a)*12-4,8+rand()*8)}
 for(let i=0;i<3;i++)box(g,0x69853f,-9,.48,i*1.15-2,4,.93,1.3)
}
function tower(x,y,z,lady){
 let g=group(x,y,z,lady?-.4:.18);
 let h=lady?33:36.6,cement=lady?0xd4d2c6:0xbcb7ac;
 box(g,stone,0,-.24,0,16,1.14,14);
 bakedModel(g,lady?4:5);
 const saved=seed,fseed=fernSeed;
 seed=lady?2291:3282;
 // A stepped granite plinth and a small shaded landing around the tower base.
 box(g,0xa8a497,0,-1.285,0,16.61,2.76,14.58);
 for(let s of [-1,1]){
  box(g,0xd9d1b6,7.48*s,.47,0,.72,.46,14);
  for(let k=-6;k<=6;k++)bush(g,s*7.46,.69,k,.642,0x5c833f);
  lamp(g,s*5.3,.34,6.21,3.36,true);bench(g,5.84*s,.34,1.4,s*PI*.5)
 }
 for(let k=0;k<107;k++){
  let a=rand()*TAU,r=15+rand()*19;
  let X=x+cos(a)*r,Z=z+sin(a)*r,y0=H(X,Z);
  if(abs(X-x)<4.8&&Z>z||lady&&X<x-13&&Z>z-7||!lady&&X<x-10&&Z<z-6)continue;
  if(k%3===0)tree(scene,X,y0-.71,Z,5+rand()*6,pick(foliagePalette),.37);
  else bush(scene,X,y0-.23,Z,1.16+rand()*2.42,pick(foliagePalette))
 }
 seed=saved;fernSeed=fseed;
 for(let i=0;i<6;i++)box(g,0xd0c9b4,0,.17-i*.33,7+i*.5,8,.37,1.02);
 for(let i=0;i<14;i++){
 let a=rand()*TAU;tree(g,cos(a)*12,-3,sin(a)*11,7+rand()*6,pick(treeColors),.32,i%4?'':'pine')
 }
 if(!lady){
 let q=group(-35,-4.9,-39,0,g);
 cyl(q,0xaf9881,0,.05,0,17,.23,56);
 for(let k=0;k<8;k++)for(let i=0;i<24;i++){
 let a=-1.56+(i+.5)*.13,r=10+.9*k;box(q,0xc2ac98,r*sin(a),.24+k*.39,-r*cos(a),r*.135,.4,1.1,-a)
 }
 sign(q,0,3.99,-15.25,15,1.18,'NEW ASIA COLLEGE','#fff2d9','#938878');
 }
}
function chapel(){
 let g=group(1,30.04,503,PI/2-.133);
 for(let i=0;i<27;i++){
 let x=fern()*47-23;tree(g,x,-1,-22-fern()*9,9+fern()*6,pick(treeColors),.32)
 }
 box(g,0xd0cabe,0,-.6,0,29,1,50);
 paved(g,0,-.092,22,26,7.2,.99,0xc6c3b1,.5);
 for(let j=0;j<23;j++)for(let side of [-1,1]){
 let x=side*17,z=-19+j*1.72;
 if(j%2===0)tree(g,x,-1.5,z,7.8+fern()*5,foliagePalette[j%10],.28);
 else bush(g,x,-.28,z,1.4)
 }
 box(g,0xc6c0a9,0,3.98,0,18.5,10.21,37);
 box(g,0xe5dfc5,0,9.25,0,14.55,4.6,37);
 for(let a of [-1,1]){
 box(g,ivory,a*5.26,11.69,0,11.5,.54,41,0,0,-a*.245);
 for(let j=0;j<10;j++){
 box(g,0x526d78,9.3*a,8.05,j*3.73-16.74,.49,4.5,2.97);
 box(g,ivory,9.66*a,7.49,j*3.73-18.48,.56,6.11,.61);
 }
 box(g,ivory,9.62*a,3.27,0,1.02,.57,38);
 box(g,0xe0d7bb,9.51*a,4.89,0,.51,2.93,38);
 for(let j=0;j<68;j++)for(let t=0;t<5;t++)box(g,0x827257,9.776*a,3.74+t*.52,j*.545-18.32,.12,.29,.29,0,.78);
 box(g,0xcec897,a*6.82,5.42,18.75,4.89,10.88,.756);
 box(g,ivory,a*4.43,5.92,19.03,.6,12.33,.65);
 }
 stoneWalls(g);box(g,0x75999b,0,5.9,18.84,8.14,12.17,.31);
 for(let k=-4;k<=4;k++)box(g,0x8ba1a1,k*.96,6,19.1,.079,12,.11);
 for(let k=0;k<8;k++)box(g,0x879c9b,0,1+1.52*k,19.1,8.1,.085,.12);
 box(g,ivory,0,6.5,19.31,.32,9.71,.37);box(g,ivory,0,8.71,19.31,5.05,.34,.38);
 for(let i=0;i<5;i++)box(g,ivory,0,.17-i*.21,19.5+i*.48,17,.34,1.01);
 for(let i of [-1,1])for(let k=0;k<4;k++)tree(g,i*(10+rand()*2),-1.1,11+k*4.7,5+rand()*6,pick(treeColors),.216,'pine');
 for(let j=0;j<15;j++) bush(g,randn()*6+11*(j%2===0?1:-1),0,23.3+rand(),1.02);
 for(let k=0;k<6;k++){
 tree(g,-15.5,-1,10*k-34,7+rand()*3);tree(g,17,-1,8*k-33,7+rand()*3)
 }
}

function pavilion(){
 let g=group(299,141.18,-120,-.39);
 // The retaining wall and the long curved edge of the pool
 box(g,0x888f87,0,-3.04,4.33,21.1,5.99,13.08);box(g,0xb1b4a4,0,-.07,4.51,21.31,.34,13.26);
 banyan(g);paved(g,0,.109,4.51,21.27,13.2,1.1,0x898d89);let ps=[];for(let j=0;j<=64;j++){let a=PI*(.02+.96*j/64);let x=9.37*cos(a),z=7.7*sin(a)-2.96;ps.push([x,z])}
 pool=water(.19,ps,2);g.add(pool);
 for(let j=1;j<ps.length;j++)beam(g,0x7e8883,[ps[j-1][0],.19,ps[j-1][1]],[ps[j][0],.19,ps[j][1]],.23,.23);
 for(let k of [-1,1]){
 let x=k*8.7,z=.41;
 cyl(g,0x8b8781,x,.31,z,2.28,.56,36);cyl(g,0xa6bc78,x,.61,z,2.08,.12,36);
 for(let i=0;i<6;i++){
 let dx=randn()*1.5;
 beam(g,0x625143,[x+randn()*.8,.4,z+randn()*.6],[x+dx,4,z],.31,.29,true);
 beam(g,0x625143,[x+dx,3.86,z],[x+randn()*5,7.68,z+randn()*2.7],.19,.19,true)
 }
 for(let i=0;i<36;i++){
 let u=x+randn()*5.52,v=z+randn()*3.22;
 crown(g,u,7.1+rand()*3.1,v,1.7+rand(),1.5,pick(treeColors),u);
 if(i%2===0)for(let j=0;j<5;j++){
 let yy=3.3+rand()*2.55;
 beam(g,0x776344,[u+j*.097,7.6,v],[u+j*.096+.13,yy,v+.23],.018,.018)
 }}
 for(let j=0;j<17;j++){
 let xx=x*.74+randn()*3.55,zz=z+2+randn()*1.52;
 crown(g,xx,5.67+rand()*1.5,zz,1.49,1.41,pick(treeColors),j);
 if(j%3===0)beam(g,0x4e4936,[x,.71,z],[xx,5.84,zz],.16,.19,true)
 }
 for(let i=0;i<12;i++)bush(g,x+randn()*1.55,.67,z+randn()*1.5,.67)
 }
 for(let j=0;j<5;j++){
 box(g,ivory,-11+j*1.75,3.65,4.3,.135,.24,8.1);
 box(g,0xb4e3dd,-10.15+j*1.75,3.83,4.3,1.65,.084,8,0,0,0,glass)
 }
 for(let j of [1,7.6])cyl(g,0x949f96,-10.16,1.89,j,.11,3.72);
 for(let i=0;i<3;i++)bench(g,-9.4+i*1.9,.1,7.2,PI)
}
function lakeSite(){
 let g=group(238.71,6.54,495.9);
 bakedModel(g,0);
 bank();
 bakedModel(group(217.7,6.51,515,PI*.5),1);
 for(let j=0;j<34;j++){
 let a=j*TAU/34;
 bush(g,9.6*cos(a)-1.29,.03,sin(a)*7.9,.85+rand()*.48,pick(treeColors));
}
for(let i=0;i<94;i++){
 let x=174+rand()*29,z=465+rand()*65;
 tree(scene,x,6.26,z,6+rand()*7,pick(i%11?treeColors:flowers),.37)
}
for(let j=0;j<22;j++){let a=TAU*j/22;bush(g,5.69*cos(a),0,5.12*sin(a),.76)}
for(let i=0;i<52;i++){
 let x=rand()*52+204,z=rand()>.43?463:530;
 tree(scene,x,H(x,z)-.33,z,6+rand()*6,pick(i%6?treeColors:flowers),.32)
 }
 for(let i=0;i<30;i++)bush(g,randn()*9,-.16,randn()*2.3+7.3,1.05);
 for(let j=0;j<3;j++){
 let k=group(-4-j*2.15,0,-.91+randn()*1.59,0,g);
 cyl(k,0x72553f,0,4,0,.23,8,9,.6);
 palm(k)}
 let fountain=group(285,6.6,501);
 for(let i=0;i<12;i++){
 let a=i*TAU/12;
 for(let j=0;j<10;j++){
 let r=j*.32,h=r*(3.25-r)*.67;
 put(fountain,rounder,0xdaf7ff,r*sin(a),h,r*cos(a),.064,.14,.064)
 }}
 cyl(fountain,0xceecf2,0,2.45,0,.21,5,8,.44);
}
function field(x,z,h,scale,rot){
 let g=group(x,h,z,rot);g.scale.setScalar(scale);
 const map=tileTexture(768,1408,(c,w,h)=>{
 c.scale(w/120,h/204);c.fillStyle='#75a75d';c.fillRect(0,0,120,204);
 function track(r){c.beginPath();c.arc(60,58,r,PI,2*PI);c.arc(60,146,r,0,PI);c.closePath()}
 track(52);c.fillStyle='#c26049';c.fill();c.strokeStyle='#ffe4c5';c.lineWidth=.19;
 for(let n=0;n<=8;n++){track(41+n*1.36);c.stroke()}
 track(41);c.fillStyle='#619748';c.fill();
 for(let i=0;i<8;i++){c.fillStyle='#74a754';c.fillRect(25,49+i*13.25,70,6.65)}
 c.strokeStyle='#fff4de';c.lineWidth=.32;c.strokeRect(25,49,70,106);c.strokeRect(25,49,70,53);
 for(let i of [1,-1]){c.strokeRect(39,102-i*53,42,16*i);c.strokeRect(50,102-i*53,20,5*i)}
 c.beginPath();c.arc(60,102,9.14,0,2*PI);c.stroke()
 });
 let m=mesh(new T.PlaneGeometry(113,198),matte(0xffffff,{map}),g,false);m.rotation.x=-PI/2;m.receiveShadow=true;
 box(g,0x7b9b66,0,-1.32,0,113,2.6,198);
 for(let s of [-1,1]){
 for(let k of [-3.66,3.66])cyl(g,ivory,k,1.22,s*51.4,.084,2.44);
 box(g,ivory,0,2.44,s*51.4,7.48,.154,.16);
 for(let i of [-1,1]){
 cyl(g,0xbcbab3,s*49.5,12,i*65,.36,24,10,.67);
 box(g,dark,s*49.5,24,i*65,1,2.73,6.2);
 for(let r=0;r<5;r++)for(let l=0;l<2;l++)put(g,unit,0xfffadd,s*48.96,23.4+l*1.23,i*65-2.4+r*1.21,.18,1,1,0,0,0,bulb)
 }}
 for(let i=0;i<11;i++){
 box(g,stone,-51-i*.88,.3+i*.52,0,1.01,.6,67);
 for(let j=-2;j<=2;j++)box(g,j%2?0x3284a2:0x64b8b9,-50.81-i*.88,.7+i*.52,j*13,.56,.42,11.4)
 }
 for(let i=-3;i<=3;i++)beam(g,ivory,[-61,.3,i*11],[-61,11.48,i*11],.51);
 box(g,ivory,-57.3,11,0,12.3,.44,69,0,0,.115)
}
const trains=[];
function station(){
 let g=group(320,9.48,784,-.214);stationTrim(g);
 paved(g,33,.252,3,21,58,.7,0xafaa9b,.5);
 for(let l of [-1,1])for(let k=0;k<4;k++)bush(g,36,.34,l*(15+k*2),1.52);

 box(g,0x97998f,0,-.28,0,35,.75,144);
 for(let j of [-1,1]){
 box(g,stone,j*9,1.1,0,8,2.21,139);
 for(let i=0;i<18;i++)box(g,ivory,j*10,4,i*8-68,.53,6,.52);
 box(g,0xabbebd,j*9,7,0,9,.67,140,0,0,j*.13);
 for(let t=-16;t<=16;t++)box(g,0xd6d6c6,j*9,7.36,4.14*t,9,.12,.16,0,0,j*.13);
 for(let t=-6;t<=6;t++)box(g,0xffefb6,j*4.67,6.05,10.68*t,.13,.23,8.5,0,0,0,bulb);
 box(g,0xfbd55c,j*5.18,2.22,0,.35,.064,135);
 for(let k of [-.74,.74]) box(g,0x56646a,j*2.73+k,.48,0,.16,.26,230)
 }
 box(g,0xc8d5ca,11,4.64,0,13,9,65);
 box(g,teal,15,6.47,0,6,3.53,60);box(g,ivory,10,9.28,0,17,.64,67);
 box(g,0xe9e1d1,11,4.7,6,22,7.9,17);
 for(let k=0;k<4;k++)box(g,dark,22,3.45,k*3+1,1,5,2.79);
 let e=group(22.4,5.83,6,PI/2,g);box(e,0x206789,0,.82,0,16,2.32,.44);
 sign(e,0,.81,.232,14.7,1.5,'大 學 站    University Station','#fff');
 box(g,0xc5c5b3,29,-.72,0,22,1.98,53);
 for(let i=-4;i<=4;i++)box(g,0xf9ecce,31,.32,i*1.06,7,.05,.46);
 for(let i of [-1,1]){
 let train=group(2.8*i,1.95,0,0,g);trains.push(train);
 for(let j=0;j<5;j++){
 let z=(j-2)*19;
 box(train,0xd8e2e1,0,.05,z,3.09,3.22,18.51);
 box(train,0x273844,0,.55,z,3.15,1.37,18.65);box(train,0xc72633,0,-.34,z,3.18,.37,18.65);
 box(train,0xabbabe,0,1.78,z,2.36,.44,14);
 for(let k=0;k<9;k++)box(train,0xa8b5b9,0,.42,z+k*2-8,3.19,1.64,.22)
 }}
 for(let j of [-1,1])for(let i=0;i<5;i++){
 let z=j*(29+i*6);
 lamp(g,21,1,z);
 bush(g,23,1,z+1);
 if(i%2===0)tree(g,27,0,z,6+rand()*4)
 }
 for(let n=-6;n<=6;n++)if(abs(n)>1){
 let z=n*4.36;
 box(g,0x557583,17.92,3.6,z,.33,5.9,3.86);
 box(g,ivory,18.41,4.36,z-1.94,.7,8,.54)
 }
 box(g,0x8c9a9e,18.1,6,0,3,.31,63);
 for(let i=0;i<7;i++)box(g,ivory,8,9.7,-14.1+i*4.5,18,.27,.41);
 for(let j of [-1,1]){let bus=group(29, .42,17*j,0,g);box(bus,ivory,0,1.8,0,2.9,2.91,10);
 box(bus,0x243d51,0,2.14,0,2.94,1.36,10.04);box(bus,0x80468b,0,.89,0,2.97,.78,10.06);
 for(let a of [-1,1])for(let b of [-1,1]) put(bus,rounder,0x252f37,1.22*a,.52,3*b,.32,.57,.57)
 }
}
function sites(){
 mall();if(typeof boulevardIII==='function')boulevardIII();(typeof gateIII==='function'?gateIII:mainGate)();tower(-190,143.7,-10,true);tower(160,147.2,-12,false);
 (typeof chapelIII==='function'?chapelIII:chapel)();(typeof harmonyIII==='function'?harmonyIII:pavilion)();(typeof lakeIII==='function'?lakeIII:lakeSite)();if(typeof athleticsIII==='function')athleticsIII();else field(508,206,24.38,1,0);field(247,619,7.88,.895,.031);chungChiCourts();makeStation()
}

function chungChiCourts(){
 const g=group(168,7.79,574,.033);
 box(g,0xa9b9a2,0,-.51,0,38,1,69);
 for(let x of [-8.7,8.7])for(let z of [-16.42,16.42]){
  box(g,0x609876,x,.032,z,17,.07,32);
  box(g,0x418091,x,.073,z,10.97,.034,23.77);
  for(let i of [0,-1,1]){
   box(g,ivory,x+i*5.47,.095,z,.125,.01,i?23.77:12.8)
   if(i){
    box(g,ivory,x+i*4.11,.095,z,.103,.01,23.77);
    box(g,ivory,x,.095,z+i*6.4,8.2,.01,.115);
    box(g,ivory,x,.095,z+i*11.85,11,.01,.119)
   }
  }
  box(g,0x45505a,x,.53,z,12,.95,.04);
  box(g,ivory,x,1.02,z,12,.08,.047)
 }
 for(let s of [-1,1])for(let k=0;k<=10;k++){
  cyl(g,0x346449,s*18,2.23,k*6.76-33.8,.069,4.5,6)
 }
 for(let i=0;i<3;i++){
  let z=543+i*24;
  for(let j=0;j<7;j++)tree(scene,307+Math.sin(i*2+j)*1.6,H(307,z+j*3.4),z+j*3.4,5+j%3,0x578347,.33)
 }
 for(let j=0;j<14;j++)tree(scene,141+sin(j*3)*1.1,H(141,553+j*4.7),553+j*4.7,7+j%4,0x548142,.34)
}
