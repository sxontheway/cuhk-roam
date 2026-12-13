const places=[
 ['校園全景','Campus overview','沙田 · 馬料水','',105,155,340,1172,25,14.3,0,'overview'],
 ['大學站','University Station','東鐵綫','列車沿山腳駛入月台。走出車站，校巴把山腳和山上的書院連起來。',299,13.02,785.62,23.5,-104,-3.5,6,'station'],
 ['未圓湖','Lake Ad Excellentiam','崇基學院','沿着哲徑望向湖心，拱橋旁的紅柱綠瓦就是獅子亭。',232,9.55,500,43,78,.55,3,'lake'],
 ['崇基禮拜堂','Chung Chi College Chapel','崇基學院','山坡上，十字架嵌在整幅玻璃窗前。繞到側面可以看見通花磚牆。',3,38.6,503,51.5,82,-5,8,'chapel'],
 ['逸夫科學大樓','Run Run Shaw Science Building','中央校園','沿彎道抬頭，波浪形玻璃幕牆映着樹影。藍、綠、橘色的排列靈感來自化學元素周期表。',123.7,91.89,181,46.5,-27.5,-22.3,16,'shaw'],
 ['大學正門','University Main Entrance','中央校園','大埔道旁，四根華表伴着中英雙語校名，標記了山城的入口。',-395.25,103.15,274.5,14.4,-23,-7.8,3,'entrance'],
 ['百萬大道','University Mall','中央校園','林蔭大道連接科學館與大學圖書館。每逢畢業季，學袍和花束就會填滿這條中軸。',-45,104.7,112,74,88,11,1,'mall'],
 ['仲門','Gate of Wisdom','大學圖書館前','朱銘的《仲門》立於烽火台上。穿過雕塑望去，可以看見圖書館的入口。',-175,104.57,112,14,84,4,1,'gate'],
 ['聯合水塔','The Lady Tower','聯合書院','「淑女塔」的塔身在頂端向兩旁舒展，與新亞的「君子塔」隔山相望。',-190,161,-10,68,9,15,16,'lady'],
 ['新亞水塔','The Gentleman Tower','新亞書院','圓形廣場旁的「君子塔」高約 37 米。兩條直柱夾着深色凹槽，一直延伸到方形塔頂。',160,167,-12,67,34,12,16,'gentleman'],
 ['合一亭','Pavilion of Harmony','新亞書院','兩棵榕樹環抱新月形水池。放低視線，池沿便與吐露港連成一線。',299,141.67,-120,8.32,-20,2.5,.6,'harmony']
].map(([name,en,area,desc,x,y,z,r,yaw,tilt,marker,key],id)=>({name,en,area,desc,x,y,z,r,yaw,tilt,marker,key,id}));
let cam,selected=0,flight=null,orbit=false,tour=false,dirty=true,loopTime=0;
function pose(i){
 let {x,y,z,r,yaw,tilt}=places[i],ar=innerWidth/innerHeight;
 if(i===0){r*=max(.91,min(1.94,1.52/ar)**.74);if(ar<.85){yaw=8;tilt=23;z=300;r=1680*max(1,.449/ar)}}
 else if(ar<1.16){r*=min(1.57,1.14/ar);y-=r*.047;
 if(i===3){yaw=82;r=64;tilt=-3;y=38.3}
 if(i===5){x=-394.36;z=275;r=25.7;tilt=-2;y=102.7;yaw=-36}
 if(i===10){y=141.76;r=8.05;tilt=2.3;yaw=-19}
 if(i===8){yaw=11;r=82;tilt=16}
 if(i===6){r=66;y=104;tilt=11;yaw=90}
 if(i===9){r=83;y=163;tilt=17}
 if(i===4){x=122;y=91.1;r=49.5;yaw=-24;tilt=-20.6}
 if(i===2){r=57;y=9.18;tilt=1.9;yaw=85}
 if(i===1){yaw=-103;r=23;tilt=-2.4;y=12.96}}
 let fov=ar<.84?(i===10?63:59):(i===10?53:i===2?48:47);
 if(i===4)fov=ar<1?72:63;
 if(!i)fov=mobile?67:57;
 return {x,y,z,r,yaw,tilt,lens:1,shiftX:0,shiftY:0,fov}
}
let viewMode='ground',panorama=0;
function campusPose(which=panorama){
 let p=pose(0),ar=innerWidth/innerHeight;
 if(which===1){
   Object.assign(p,{yaw:68,tilt:14.5,x:105,z:310,r:p.r*.982});
   if(ar<.95)Object.assign(p,{yaw:48,tilt:21,r:Math.max(p.r*1.05,935/ar)})
 }
 if(which===2){
   Object.assign(p,{yaw:91,tilt:61,r:p.r*.894,x:85,y:99,z:330});
   if(ar<1.18)Object.assign(p,{yaw:2,tilt:65,r:Math.max(1260,754/ar)})
 }
 return p
}
const flyingView=i=>({
 ...pose(i),
 x:places[i].x,y:places[i].y,z:places[i].z,r:[0,156,119,126,137,109,135,84,107,103,109][i]*(mobile?1.16:1),tilt:i===4?50:45,
 fov:mobile?64:53,yaw:places[i].yaw
});
function fromPlatform(){
 let [x,y,z,r,yaw,tilt]=platformPose();
 return {...pose(1),x,y,z,r,yaw,tilt,fov:mobile?64:49}
}
function guardPlatform(){
 // Pivot about the observer's eye inside the shelter, without translating through pillars or track doors.
 const p=viewMode==='garden'?fromGarden():fromPlatform();
 cam.yaw=wrap(cam.yaw);cam.tilt=clamp(cam.tilt,-38,43);
 cam.lens=clamp(cam.lens,.61,3.8);
 cam.shiftX=clamp(cam.shiftX,-.43,.43);cam.shiftY=clamp(cam.shiftY,-.35,.35);
 const dx=a=>a.r*cos(a.tilt*rad)*sin(a.yaw*rad),dz=a=>a.r*cos(a.tilt*rad)*cos(a.yaw*rad);
 cam.x=p.x+dx(p)-dx(cam);cam.z=p.z+dz(p)-dz(cam);cam.y=p.y+p.r*sin(p.tilt*rad)-cam.r*sin(cam.tilt*rad)
}
function viewPose(i=selected){
 if(!i)return campusPose();
 if(walkMode())return {...cam,fov:mobile?59:55};
 if(viewMode==='garden')return fromGarden(i);
 if(viewMode==='platform'&&i===1)return fromPlatform();
 return viewMode==='air'?flyingView(i):pose(i)
}
function setView(next){
 if(!selected&&typeof next==='number'){
   panorama=next;fly(0,false,campusPose(),true);atPreset=true;return;
 }
 if(!selected||next==='platform'&&selected!==1)return;
 let mode=next===true?'air':next===false?'ground':next;
 fly(selected,false,mode==='air'?flyingView(selected):mode==='platform'?fromPlatform():mode==='garden'?fromGarden():pose(selected),true,mode);
 atPreset=true
}
function lensLimit(){return viewMode!=='ground'?.61:(selected===10?.56:.59)}
function guardAir(){
 cam.yaw=wrap(cam.yaw);
 cam.tilt=clamp(cam.tilt,selected===4?35:39,83);
 cam.lens=clamp(cam.lens,.61,3.5);
 cam.shiftX=clamp(cam.shiftX,-.58,.58);cam.shiftY=clamp(cam.shiftY,-.52,.52)
}
function resetView(){
 if(!selected)return setView(panorama);
 if(walkMode())return enterPath(selected);
 setView(viewMode)
}

// Azimuth, elevation and focal length limits for the actual approach to each site.
const limits=[
 [-180,180,13,69,1],
 [-139,-68,-4.3,32,3.35],
 [57,119,-1,22,3.9],
 [61,102,-6,35,3.2],
 [-34,20,-24,28,3.3],
 [-76,0,-7.9,33,3.45],
 [80,101,6.1,36,4],
 [41,136,.5,38,3.1],
 [-53,65,7,51,2.95],
 [-18,80,9,46,3.1],
 [-58,17,-.2,20,3.6]];
function yawSpan(i=selected){return limits[i].slice(0,2)}
function wrap(a){return (a%360+540)%360-180}
function constrain(){
 if(flight)return;
 if(walkMode()){placeStudent();return}
 if(viewMode==='platform'||viewMode==='garden'){guardPlatform();return}
 if(viewMode==='air'&&selected){guardAir();return}
 let [a,b,low,hi,magnify]=limits[selected];
 if(selected){
 cam.yaw=clamp(wrap(cam.yaw),a,b);
 if(selected===1)low=max(low,Math.asin(clamp((11.16-cam.y)/cam.r,-.99,.99))/rad);
 if(selected===3)low=max(low,(abs(wrap(cam.yaw)-82)-15)*1.5-5);
 if(selected===4)low=max(low,-23.15+max(0,wrap(cam.yaw)+28)*.18+max(0,-28-wrap(cam.yaw))*.94);
 if(selected===5)low=max(low,Math.asin(clamp((100.94-cam.y)/cam.r,-.99,.99))/rad);
  cam.lens=clamp(cam.lens,lensLimit(),magnify);
 cam.shiftX=clamp(cam.shiftX,-.43,.43);cam.shiftY=clamp(cam.shiftY,-.35,.35)
 }else{
 cam.r=clamp(cam.r,276,max(2230,campusPose().r*1.31));
 low=max(13,Math.asin(clamp((275-cam.y)/cam.r,0,.85))/rad);
 cam.x=clamp(cam.x,-420,510);cam.z=clamp(cam.z,-220,770);
 cam.y=clamp(cam.y,85,180)
 }
 cam.tilt=clamp(cam.tilt,low,hi);
}
function position(){
 constrain();
 let {x,y,z,r,yaw,tilt}=cam;
 let a=yaw*rad,e=(tilt+(walkMode()?stroll.offset:0))*rad;
 const dx=r*cos(e)*sin(a),dz=r*cos(e)*cos(a),my=y+r*sin(e);
 let cx=x+dx,cz=z+dz;
 camera.position.set(cx,max(my,H(cx,cz)+(!selected&&!flight?42:min(2,r*.08))),cz);
 camera.zoom=cam.lens;camera.near=clamp(r/125,.089,5);camera.aspect=innerWidth/innerHeight;camera.fov=cam.fov||47;
 camera.updateProjectionMatrix();
 camera.projectionMatrix.elements[8]=cam.shiftX;camera.projectionMatrix.elements[9]=cam.shiftY;
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();camera.lookAt(x,y,z);camera.updateMatrixWorld();
 updateShadow(x,y,z,r);if(walkMode()&&stroll.show)stroll.actor.projectWalker();mirrorDirty=true;
}
function render(){
 if(dirty)position();
 reflectWater(reflectingSurface());
 develop();
}
function resize(){
 mobile=innerWidth<740;
 renderer.setPixelRatio(Math.min(devicePixelRatio,smallGPU?1.45:1.6,2100/innerWidth));
 renderer.setSize(innerWidth,innerHeight,false);dirty=true;
}
function build(){
 resize();lighting(0);terrain();distant();blocks();roofCourt();localFoliage=true;sites();harbour();glimmers();localFoliage=false;if(typeof overviewIII==='function')overviewIII();railEnvironment();shawIII();buildCourts();flush();plantCrowns();
 cam=pose(0);render();
}
