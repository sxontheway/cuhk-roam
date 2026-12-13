// Fine grain in the near field. All surfaces remain editable geometry.
function paved(g,x,y,z,w,d,size,base,offset=0){
 let nx=max(2,round(w/size)),nz=max(2,round(d/(size*.76)));
 let map=tileTexture(768,768,(c,W,H)=>{
 let color=C(base);
 c.fillStyle='#777771';c.fillRect(0,0,W,H);
 for(let j=0;j<12;j++)for(let i=-1;i<12;i++){
 let q=color.clone().multiplyScalar(.94+fern()*.098);
 c.fillStyle='#'+q.getHexString();c.fillRect((i+offset*(j%2))*64+.61,j*64+.62,63,63);
 c.fillStyle='#ffffff26';c.fillRect((i+offset*(j%2))*64,j*64+.53,64,1);
 }
 for(let k=0;k<67000;k++){c.fillStyle=k%2?'#fff2':'#1c261829';c.fillRect(fern()*W,fern()*H,1.7,1.7)}
 });
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(nx/12,nz/12);
 let m=mesh(new T.PlaneGeometry(w,d),matte(0xffffff,{map}),g,false);m.rotation.x=-PI/2;m.position.set(x,y,z);m.receiveShadow=true;return m
}
function bank(){
 let pts=D.lakes.find(q=>q[1][0][0]===204.7)[1];
 for(let k=0;k<pts.length;k++){
 let [x,z]=pts[k],[u,v]=pts[(k+1)%pts.length],a=atan2(v-z,u-x),n=Math.ceil(hypot(u-x,v-z)/.92);
 const dist=hypot(u-x,v-z);
 for(let j=0;j<n;j++){
 let t=(j+.5)/n,X=mix(x,u,t),Z=mix(z,v,t);
 let tint=[0x888578,0x999583,0x9e9982,0xa4a28b][floor(fern()*4)];
 box(scene,tint,X,6.58,Z,dist/n+.006,.68+fern()*.07,.56,-a);
 box(scene,0xb2b09a,X,6.96,Z,dist/n-.016,.134,.72,-a);
 // Soil rises immediately behind the waterline
 for(let w of [.62,1.65]){
 let ww=w<1?.91:1.3;
 box(scene,0x82a15c,X+sin(a)*w,6.68,Z-cos(a)*w,dist/n+.1,.54,ww,-a)
 }
 if(j%2===0&&X>207&&X<254&&Z>478&&Z<510&&abs(X-217)>3.1){
 let xx=X+sin(a)*1.13,zz=Z-cos(a)*1.13;
 for(let l=0;l<3;l++)addCard(scene,xx+fern()-.5,7.49,zz+fern()-.5,1.29,.64,[0x577634,0x7c983c,0x486d31][l],a,1,true)
 }
 }
 }
 // Three legs of the white, angular walkway
 let pts2=[[226,482],[226,477.2],[235.7,474.8],[235.7,468]];
 for(let j=0;j<3;j++){
 let [x,z]=pts2[j],[u,v]=pts2[j+1],angle=atan2(u-x,v-z),d=hypot(u-x,v-z),g=group((x+u)/2,6.59,(v+z)/2,angle);
 box(g,0x989584,0,.42,0,2.73,.42,d+1.17);paved(g,0,.65,0,2.65,d+.6,.66,0xd3cfc1);
 for(let s of [-1,1]){
 let n=Math.ceil(d/1.64);
 for(let i=0;i<=n;i++){
 let z=-d*.5+i*d/n;box(g,ivory,s*1.23,1.1,z,.26,1.33,.26);
 box(g,0xc6c1b1,s*1.23,1.79,z,.34,.1,.34);
 if(i%2===0)cyl(g,0x928d83,s*1.04,-.24,z,.16,1.46)
 }
 for(let h of [.89,1.47])box(g,0xeee9d7,s*1.23,h,0,.125,.17,d+.26)
 }
 }
}
function palm(g){
 const p=[],f=[],co=[];
 for(let i=0;i<34;i++){
 let a=i*2.4,l=3.5+fern()*1.11,elevation=1.85-3.47*i/34;
 let stem=t=>[l*sin(a)*t,7.92+elevation*t+1.19*sin(t*PI)-t*t*1.62,l*cos(a)*t];
 let leaf=C([0x6c913e,0x628333,0x477636,0x85a44b][i%4]);
 let prev=stem(0);
 for(let j=1;j<18;j++){
 let t=j/17,cur=stem(t);beam(g,0x789344,prev,cur,.045,.052);let length=.9*pow(sin(PI*t),.64);
 for(let d of [-1,1]){
 let b=a+d*(.86+.3*fern()),tail=[cur[0]+length*sin(b),cur[1]-.38*length,cur[2]+length*cos(b)],idx=p.length/3;
 p.push(...prev,...cur,...tail,tail[0]-.055*sin(a),tail[1]-.08,tail[2]-.055*cos(a));
 f.push(idx,idx+1,idx+2,idx,idx+2,idx+3);
 for(let k=0;k<4;k++)co.push(...leaf.clone().multiplyScalar(.8+fern()*.43).toArray());
 }prev=cur
 }}
 mesh(geometry(p,f,co),matte(0xffffff,{side:T.DoubleSide,vertexColors:true}),g)
}
function banyan(g){
 for(let s of [-1,1]){
 let x=8.7*s;
 for(let b=0;b<15;b++){
 let a=b*TAU/15;
 let c=[x+sin(a)*.53,2.78,cos(a)*.62],end=[x+sin(a)*1.64,.53,cos(a)*1.76];
 beam(g,0x67533e,c,end,.118,.129,true)
 }
 for(let i=0;i<40;i++){
 let off=fern(),end=[x*(1-.88*off),5.74+fern()*1.9,-.93+fern()*6.9];
 if(i<10)beam(g,0x594732,[x,3.4,0],end,.136,.15,true);
 addCard(g,...end,1.45+fern(),.78+fern()*.92,foliagePalette[i%9],0,1,true);
 }
 for(let i=0;i<65;i++){
 let x1=x*(.13+.79*fern()),z=2.1+fern()*3.3,y1=2.9+fern()*1.66,p=[x1,6.27,z];
 if(abs(x1)<2.6)y1+=.61;
 for(let j=1;j<=4;j++){
 let q=[x1+.06*sin(j*1.39+i),mix(6.27,y1,j*.25),z+.035*cos(j*1.2)];beam(g,0x604937,p,q,.009+fern()*.013,.013,true);p=q
 }}
 }
}
function stoneWalls(g){
 // Bowed roof edge is edged in white. Split limestone infill is laid in small pieces.
 for(let a of [-1,1]){
 let pos=[],idx=[],co=[];
 for(let j=0;j<42;j++)for(let k=0;k<14;k++){
 let x=4.67+k*.334+((j%2)*.16),y=.16+j*.261,h=.137+fern()*.028,w=.165+fern()*.046;
 if(x>9.21||y>12.6-x*.217)continue;
 let z=19.14+fern()*.057;
 let base=pos.length/3;
 let tone=C([0x998e78,0x798183,0xac9d86,0xd9ceac,0x7d725f,0xbdb398,0xb5b2a1][floor(fern()*7)]);
 pos.push(x*a,y,z+.034);co.push(...tone.toArray());
 for(let n=0;n<6;n++){
 let t=n*PI/3;
 pos.push((x+cos(t)*w)*a,y+sin(t)*h,z);
 co.push(...tone.clone().multiplyScalar(.78+fern()*.38).toArray());
 idx.push(base,base+1+n,base+1+(n+1)%6)
 }
 }
 mesh(geometry(pos,idx,co),matte(0xffffff,{vertexColors:true,side:T.DoubleSide}),g);
 for(let i=0;i<5;i++)for(let j=0;j<67;j++){
 let h=3.74+i*.52,z=j*.545-18.27;
 for(let dir of [-1,1])box(g,0xded3bc,a*9.923,h+.062,z+.133*dir,.162,.098,.368,0,-dir*.81);
 }
 for(let i=1;i<=8;i++){
 let h=1.38*i;box(g,0x5e746d,2.12*a,h,19.14,3.94,.046,.18);
 }
 }
}
function library(g){
 // Facade ribs, recessed portal and glazing, brass door runners and planter rail.
 for(let x of [-2.01,-1.01,0,1.01,2.01]){
 box(g,0x466073,x,1.61,-16.025,.941,3.18,.057);
 box(g,0x8e968e,x+.49,1.62,-15.98,.056,3.32,.1);
 box(g,0xdcc393,x+.32,1.37,-15.9,.046,.7,.065)
 }
 for(let y of [3.24,3.33,4.38,4.66])box(g,ivory,0,y,-15.93,5.54,.086,.134);
 for(let j=0;j<15;j++)box(g,0xbbbbb2,0,.18+j*.23,-16.34,5.75,.034,.083);
 for(let i=-13;i<=13;i++)if(abs(i)>3)box(g,0xbebcb3,i*1.18,3.72,-16.805,.027,7.12,.038);
 for(let i=0;i<4;i++)paved(g,0,.233+i*.16,0,13.97-i*.72,9.97-i*.74,1.36,0xe0d8c9);
 for(let i of [-1,1])for(let z of [15,44,80,110,147,182,211]){
 let x=i*9.83;
 for(let j=0;j<6;j++){box(g,0x87a85e,x,.41,z+j*.8,.76,.68,.85);bush(g,x,.56,z+j*.8,.51,0x8fa256)}
 }
}
function stationTrim(g){
 for(let j of [-1,1]){
 for(let n=0;n<9;n++){
 let z=17*j+1.06*(n-4);
 box(g,0xd6ddd9,30.495,2.56,z,.057,1.5,.073)
 }
 box(g,0xf7f0cf,30.496,1.64,17*j,.056,.094,9.9);
 for(let k of [-1,1]){
 box(g,0xc72725,30.5,.96,17*j+4.6*k,.078,.33,.27);
 box(g,0x667477,29,3.83,17*j,1.9,.38,4.2);
 box(g,ivory,29,4.03,17*j,1.95,.058,4.24)
 }
 }
 for(let z of [0,3,6,9,12])box(g,0xb1bdba,22.68,3.28,z-.51,.41,5.13,.32);
 for(let j=-44;j<=44;j++){
 for(let k of [-1,1])box(g,0x544f4d,k*2.73,.395,j*2,2.4,.156,.235);
 }
 for(let j of [-1,1])for(let k=0;k<5;k++){
 let z=j*(35+k*7);
 cyl(g,0x728087,19,4.11,z,.069,7.8);
 box(g,ivory,19.8,8,z,1.68,.094,.11)
 }
 paved(g,26.8,.292,0,13.2,50,.57,0xc4b29d,.5)
}


// Roof court on Lady Shaw Building, modelled separately to preserve the opening to the sky.
function roofCourt(){
 const g=group(-8,100.42,180,-.025);
 let stone=0xdeddd1;
 for(let k of [-1,1]){
 box(g,stone,k*24,-8,0,12,16,61);
 box(g,stone,0,-8,k*24,36,16,13);
 for(let j=0;j<4;j++){
 let y=-2.2-j*3.38;
 for(let dir of [-1,1]){
 box(g,0x52707b,k*24+dir*6.03,y,0,.16,2.07,58);
 box(g,0x52707b,0,y,k*24+dir*6.53,34,2.07,.16);
 }
 }
 for(let i=-10;i<=10;i++){
 box(g,stone,k*30,-7,i*2.84,.64,14,.38);
 box(g,stone,k*17.96,-7,i*2.84,.51,14,.38)
 }
 for(let i=-6;i<=6;i++){
 box(g,stone,i*2.8,-7,k*30.5,.57,14,.54);
 box(g,stone,i*2.8,-7,k*17.5,.43,14,.48)
 }
 box(g,0x90a650,k*24,.06,0,10.4,.15,59);
 box(g,0x90a650,0,.06,k*24,38,.15,11.49);
 for(let d of [18,30]){box(g,ivory,k*d,.54,0,.27,1.11,61);box(g,ivory,0,.54,k*d,d*2,1.11,.27)}
 for(let i=0;i<40;i++){
 let z=i*1.46-29;
 box(g,0xe6debd,k*(24+sin(i*.2)*2.03),.16,z,1.55,.12,1.73,sin(i*.21)*.11)
 box(g,0xe6debd,z,.16,k*(24+sin(i*.2)*2),1.73,.12,1.55)
 }
 }
 box(g,0x9a9582,0,-1.85,0,34.7,.34,34.7);
 for(let x of [-24,24])for(let z of [-24,24]){
 box(g,stone,x,1.4,z,7,2.84,6.6);box(g,ivory,x,2.91,z,8,.34,7.1);
 }
}
function rooftopDetail(x,top,z,w,d){
 let r=group(x,top,z,0);
 for(let i=0;i<2;i++){
 let u=(i-.5)*w*.64;
 for(let j=-1;j<=1;j++){let v=d*.3*j;
 box(r,0xc1c3bb,u,.46,v,2.11,.91,2.27);
 cyl(r,0x7c8586,u,.99,v,.84,.145,14);
 for(let t=-2;t<=2;t++)box(r,0xa4aba6,u+t*.29,1.08,v,.046,.066,1.36)
 }}
 for(let j=0;j<3;j++)box(r,0xa8b4b6,0,.27,d*(.17+.061*j),w,.14,.17)
}
