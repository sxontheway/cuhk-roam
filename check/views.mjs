import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const browser=await chromium.launch({channel:"chrome",args:['--enable-unsafe-swiftshader']})
const test=async mobile=>{
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:768},offline:true})
 p.on('pageerror',e=>console.log('Error:',e.message))
 p.on('console',m=>{if(m.type()==='error')console.log('WebGL:',m.text().slice(0,550))})
 await p.goto(pathToFileURL(resolve("index.html")).toString())
 await p.waitForFunction(()=>typeof cam==='object'&&!!cam)
 const data=await p.evaluate(mob=>{
  paused=true;moving=false;lighting(0)
  let sheet=document.createElement('canvas'),w=mob?113:234,h=mob?184:123;
  sheet.width=w*5;sheet.height=h*10
  const ctx=sheet.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
  for(let i=1;i<=10;i++){
   selected=i
   for(let j=0;j<5;j++){
    let b=pose(i);cam={...b};if(j<4){cam.yaw=j%2?180-1:-170;cam.tilt=j<2?-10:89;cam.lens=lensLimit()}
    dirty=true;render();ctx.drawImage(canvas,w*j,(i-1)*h,w,h)
   }
  }
  return sheet.toDataURL('image/jpeg',.91)
 },mobile)
 const fs=await import('node:fs');fs.writeFileSync('check/'+(mobile?'phone':'wide')+'-rail.jpg',Buffer.from(data.split(',')[1],'base64'))
 await p.close()
}
try{await test(false);await test(true)}finally{await browser.close()}
