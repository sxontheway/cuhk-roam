import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
const p=await browser.newPage({viewport:{width:1440,height:900},isMobile:false,reducedMotion:'reduce'})
p.on('pageerror',e=>console.log(e.stack))
await p.goto(pathToFileURL(resolve("index.html")).toString())
await p.waitForSelector('#loading',{state:'hidden'})
for(let wh of ['1920x1080','1440x900','1280x720','1280x600','1024x768','768x1024','854x393','390x844','360x660','320x560']){
 let [width,height]=wh.split('x').map(Number);await p.setViewportSize({width,height})
 await p.waitForTimeout(250)
 console.log(wh,await p.evaluate(()=>{
 let a=[...document.querySelectorAll('.pin:not([hidden]), nav, header,.zoom')].map(e=>({r:e.getBoundingClientRect(),k:e.id||e.className||e.textContent.slice(0,10)}));
 let overlap=[];
 for(let [i,{r,k}] of a.entries()){for(let {r:g,k:h} of a.slice(i+1)){
 if(r.right>g.left&&r.bottom>g.top&&r.left<g.right&&r.top<g.bottom)overlap.push(k+'/'+h)
 }}
 return [document.querySelectorAll('.pin:not([hidden])').length,overlap]
 }))
 if(width===768||width===854||width===320||width===1024)await p.screenshot({path:'check/s'+width+'.jpg'})
}
}finally{await browser.close()}
