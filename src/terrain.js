const treeColors=[0x3b7753,0x61924a,0x618f46,0x82a54f,0x97ac45,0x417353,0x356c54,0x659447,0x38795d,0x5c894d],flowers=[0xdc6e65,0xe99580,0xf0a2ac,0xe1a84e];
const canopy=new T.DodecahedronGeometry(1,0);
function tintLeaves(geo){
 let a=geo.getAttribute('position'),co=[],n=geo.getAttribute('normal');
 for(let i=0;i<a.count;i++){let t=clamp(a.getY(i)*.54+.51);co.push(.24+t*.96,.36+t*.8,.43+t*.6)}
 geo.setAttribute('color',new T.Float32BufferAttribute(co,3));return geo
}
const foliage=matte(0xffffff,{vertexColors:true,colorWrite:false,depthWrite:false,transparent:true,opacity:0});
tintLeaves(canopy);
const tiny=tintLeaves(new T.IcosahedronGeometry(1,0));
function crown(g,x,y,z,r,v,c,a=0,s=1,geo=canopy){
 let a1=randn()*.19,a2=randn()*.15;
 addCard(g,x,y,z,r*1.41,v*1.21,c,a,s,r<2.2);
 if(localFoliage||r>5.7)put(g,geo,C(c).multiplyScalar(.53),x,y,z,r*.75,v*.65,r*.68*s,a1,a,a2,foliage);
 if(localFoliage&&r>1.35)for(let j=0;j<4;j++){
 let t=j*1.57+a;
 addCard(g,x+sin(t)*r*.71,y+v*(fern()-.4)*.68,z+cos(t)*r*.7,r*.78,v*.69,c,t,s,true)
 }
}
function tree(g,x,y,z,h=8,c=pick(treeColors),wide=.4,type=''){
 let r=h*wide;
 beam(g,0x66503d,[x,y-.35,z],[x+.15,y+h*.67,z],h*.027,h*.025,true);
 if(type==='pine'){
 for(let i=0;i<10;i++){let ry=r*(1.-.087*i),t=i*1.76;addCard(g,x,y+h*(.27+i*.073),z,ry*1.13,h*.19,c,t,1,true);
 for(let k=0;k<3;k++){let a=t+k*2.1;addCard(g,x+ry*.51*sin(a),y+h*(.26+i*.073),z+ry*.51*cos(a),ry*.54,h*.127,c,a,1,true)}}
 return}
 let top=y+.75*h; branchStructure(g,x,y,z,h,r,c);
 crown(g,x,top,z,r*.92,r*.86,c,rand()*TAU);
 for(let k=0;k<5;k++){
 let a=TAU*k/5+rand()*.65,u=x+r*.68*sin(a),v=z+r*.68*cos(a),s=top+(rand()-.7)*r;
 if(wide>.28) beam(g,0x695341,[x,y+h*.32,z],[u,s,v],h*.015,h*.016,true);
 crown(g,u,s,v,r*(.44+rand()*.26),r*.57,C(c).multiplyScalar(.8+rand()*.4),a);
 }
}
function bush(g,x,y,z,r=.9,c=pick(treeColors)){crown(g,x,y+r*.42,z,r,r*(.58+rand()*.38),c,TAU*rand())}
function terrain(){
 let N=4096,x0=-1600,z0=-2048;
 let texture=tileTexture(N,N,(c)=>{
 c.fillStyle='#699458';c.fillRect(0,0,N,N);
 c.translate(-x0,-z0);
 function line(ps){c.beginPath();c.moveTo(...ps[0]);for(let i=1;i<ps.length;i++)c.lineTo(...ps[i])}
 function stroke(p,col,w){line(p);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 function fill(p,col){line(p);c.fillStyle=col;c.fill()}
 c.lineJoin=c.lineCap='round';
 for(let [k,w,p] of D.areas){
 if(k==='wood')fill(p,'#528153');
 else if(k==='grass')fill(p,'#8eb850');
 else if(k==='asphalt'||k==='plaza'||k==='pier')fill(p,'#c7c7b4');
 else if(k==='pitch'){
 let [x,z]=p[0];if(x>110&&x<420&&z>445&&z<750)continue;
 fill(p,'#539c85');c.strokeStyle='#e8e4c6';c.lineWidth=1.4;c.closePath();c.stroke()
 }}
 c.fillStyle='#e4d9b9';c.fillRect(-217,70,390,100);
 c.fillStyle='#80af59';c.fillRect(179,529,126,150);
 c.fillStyle='#cdb389';c.fillRect(-414,257,42,34);
 c.fillStyle='#86a954';c.fillRect(451,105,112,194);
 for(let [h,p] of D.lakes){line(p);c.lineWidth=3;c.strokeStyle='#cab89c';c.stroke();fill(p,'#448492');if(p[0][0]===204.7)lake=water(6.53,p,1)}
 for(let [id,b,h,p] of D.buildings){stroke([...p,p[0]],'#b4bd9f',4);fill(p,'#999883')}
 for(let pass=0;pass<2;pass++)for(let [k,w,p] of D.roads){
 if(k==='rail'){stroke(p,pass?'#6b6767':'#cfccb1',pass?3:6);continue}
 if(k==='foot'||k==='steps'||k==='cycle'){
 if(pass)continue;stroke(p,k==='cycle'?'#cd8864':'#d6c8a8',w*1.39);continue}
 let wide=k==='highway';
 stroke(p,pass?(k==='ped'?'#c5b594':wide?'#737e88':'#8b8e89'):'#d7d3be',max(w,wide?10:4.7)+(pass?0:2.3));
 if(pass&&w>5&&k!=='ped'){c.setLineDash([4,6]);stroke(p,'#f4e2b3',.84);c.setLineDash([])}
 }
 c.fillStyle='#ccbea8';c.fillRect(-196,96,268,32);
 c.fillStyle="#93ad5b";c.fillRect(179,459,156,139);
 for(let [h,p] of D.lakes)if(p[0][0]===204.7){line(p);c.lineWidth=2;c.strokeStyle='#cab89c';c.stroke();fill(p,'#598d7b')}
 let map=c.getImageData(0,0,N,N).data;
 const drop=c.createRadialGradient(0,0,.01,0,0,1);drop.addColorStop(0,'rgba(9,34,43,.67)');drop.addColorStop(.53,'rgba(9,40,48,.49)');drop.addColorStop(1,'rgba(9,40,42,0)');
 function shadow(x,z,r){c.save();c.translate(x,z);c.scale(r,r);c.fillStyle=drop;c.fillRect(-1,-1,2,2);c.restore()}
 for(let [id,b,h,p] of D.buildings){let path=[...p,p[0]];for(let k=1;k<5;k++)stroke(path,'rgba(22,32,40,.114)',k*4.4)}
 for(let z=-1908;z<1810;z+=7.2)for(let x=-1325;x<1385;x+=7.2){
 let u=x+randn()*3.45,v=z+randn()*3.45,y=H(u,v);if(y<3)continue;
 let i=(floor(v-z0)*N+floor(u-x0))*4,red=map[i],green=map[i+1],blue=map[i+2];
 if(green-red<36||blue>105||rand()<.146)continue;
 let dst=hypot(u,v-150),near=dst<840;
 if(!near&&rand()<.51)continue;
 if((abs(u-160)<24&&abs(v+12)<28)||(abs(u+190)<29&&abs(v+10)<31)||(abs(u-327)<51&&abs(v-779)<90)||(abs(u-275)<70&&abs(v-510)<61)||(abs(u-232)<74&&abs(v-611)<80)||(abs(u-509)<67&&abs(v-207)<112)||(u>-210&&u<100&&abs(v-112)<40)||(abs(u-300)<37&&abs(v+121)<27)||(abs(u+397)<46&&abs(v-274)<48)||(abs(u-327)<20&&abs(v-788)<59)||(abs(u-2)<45&&abs(v-503)<33))continue;
 let r=(near?3.7:5.1)*(1.+rand()*.95),h=r*(1+rand()*.6),c1=pick(rand()<.017?flowers:treeColors);
 if(near&&rand()<.4){crown(scene,u,y+h*.48,v,r,h*.84,c1,rand()*6,.9);crown(scene,u+r*.6,y+h*.41,v-r*.5,r*.66,h*.75,pick(treeColors),u,1,tiny)}
 else crown(scene,u,y+h*.4,v,r,h*.94,c1,rand()*6,1,tiny);
 shadow(u,v,r*1.5)
 }
 c.save();c.beginPath();c.rect(-1600,-2048,4096,4096);
 c.moveTo(279,686);c.lineTo(375,686);c.lineTo(361,839);c.lineTo(254,866);c.closePath();c.clip('evenodd');
 c.globalCompositeOperation='multiply';c.globalAlpha=.78;c.drawImage(ambientImage,-1024,-888,2112,2112);c.restore();
 for(let i=0;i<160000;i++){
 let x=rand()*3300-1450,z=rand()*3900-1960;
 c.fillStyle=rand()>.4?'#edcc8b0d':'#15284712';c.fillRect(x,z,rand()*8,rand()*8)
 }
 });
 texture.anisotropy=8;
 let pos=[],idx=[],uv=[],co=[];
 function reduce(n,a,b){let r=[];for(let i=0;i<n;i++)if(!(i%3)||i>a&&i<b||i===n-1)r.push(i);return r}
 let xs=reduce(619,115,458),ys=reduce(758,145,493);
 for(let j of ys)for(let i of xs){
 let x=-1337.76+i*5,z=1836.77-j*5,y=grid[j*619+i]*.1;
 if(x>436&&x<453&&z>168&&z<246)y=min(y,24.2+.39*(455-x));
 if(x>456&&x<543&&z>65&&z<106)y=min(y,24.2);
 if(i===0||i===618||j===757||j===0)y=-5;
 let v=pos.length/3,n=xs.length;pos.push(x,y,z);uv.push((x-x0)/N,1-(z-z0)/N);
 let tone=.97+.038*sin(x*.031)*cos(z*.045)+randn()*.04;co.push(tone,tone,tone);
 if(i&&j)idx.push(v-n-1,v-n,v,v-n-1,v,v-1)
 }
 let m=mesh(geometry(pos,idx,co,uv),matte(0xffffff,{map:texture,vertexColors:true}));m.castShadow=false;
 if(!lake)throw Error('lake missing')
}
