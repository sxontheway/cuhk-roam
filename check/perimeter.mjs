import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
for(let mob of [false,true]){
 const p=await browser.newPage({viewport:mob?{width:390,height:844}:{width:1280,height:800},offline:true,isMobile:mob,hasTouch:mob});
 let errors=[];p.on('pageerror',e=>errors.push(e.message));p.on("console",m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
 await p.goto(pathToFileURL(resolve("index.html")).toString())
 await p.waitForSelector('#loading',{state:'hidden'})
 let shot=async n=>p.screenshot({path:'check/'+(mob?'mob':'pc')+n+'.jpg',quality:94})
 let result=await p.evaluate(mob=>{
  paused=true;let sheet=document.createElement('canvas'),w=mob?87:179,h=mob?180:112;
  sheet.width=w*7;sheet.height=h*11;let ctx=sheet.getContext('2d'),count=0,collisions=[];
  const walls=D.buildings.map(([i,b,h,ps])=>{let x=ps.map(a=>a[0]),z=ps.map(a=>a[1]);return [i,b+h,Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z),ps]})
  function inside(x,z,p){let ok=false;for(let i=0,j=p.length-1;i<p.length;j=i++){
   let [a,b]=p[i],[c,d]=p[j];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)ok=!ok}return ok}
  function check(a,b,u){
   let {x,y,z}=camera.position;
   let hits=walls.filter(([i,top,l,r,j,k,ps])=>x>l&&x<r&&z>j&&z<k&&y<top+2&&inside(x,z,ps));
   if(hits.length||y<H(x,z)+3)collisions.push([a,b,u,hits.map(s=>s[0])])
   count++
  }
  for(let i=1;i<=10;i++){
   selected=i;viewMode='air';cam=flyingView(i);
   for(let j=0;j<90;j++)for(let t=0;t<=11;t++){
    cam.yaw=j*4;cam.tilt=mix(35,83,t/11);position();check(i,j*4,cam.tilt)
   }
   for(let j=0;j<7;j++){
    cam=flyingView(i);
    if(j<6){cam.yaw=j*60;cam.tilt=39}
    dirty=true;render();ctx.drawImage(canvas,w*j,(i-1)*h,w,h)
   }
  }
  let error=0;selected=1;viewMode='platform';cam=fromPlatform();position();let eye=camera.position.clone();
  for(let j=0;j<360;j++){
   cam.yaw=j;cam.tilt=-30+50*Math.sin(j*.09);position();
   error=Math.max(error,camera.position.distanceTo(eye));
  }
  for(let j=0;j<7;j++){cam=fromPlatform();if(j<6)cam.yaw=j*60;dirty=true;render();ctx.drawImage(canvas,w*j,10*h,w,h)}
  viewMode='ground';cam=pose(0);selected=0;updateUI();dirty=true;paused=false;
  return [count,collisions,error,sheet.toDataURL('image/jpeg',.9)]
 },mob)
 console.log(mob,result[0],result[1].length,JSON.stringify(result[1].slice(0,10)),result[2],errors)
 fs.writeFileSync('check/'+(mob?'mob':'pc')+'air.jpg',Buffer.from(result[3].split(',')[1],'base64'))
 await p.close()
}
}finally{await browser.close()}
