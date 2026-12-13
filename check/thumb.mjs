import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import fs from 'node:fs'
const browser=await chromium.launch({channel:"chrome",args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
const page=await browser.newPage({viewport:{width:1120,height:760}})
page.on('pageerror',err=>console.log(err.toString()))
await page.goto(pathToFileURL(resolve("index.html")).toString())
await page.waitForFunction(()=>typeof cam==='object'&&!!cam)
let pics=await page.evaluate(()=>{let pics=[''];for(let i=1;i<=10;i++){
 selected=i;cam=pose(i);dirty=true;lighting([1,0,0,0,1,0,0,1,0,1,1][i]);render();
 let cv=document.createElement('canvas');cv.width=350;cv.height=238;let c=cv.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(canvas,0,0,350,238);pics.push(cv.toDataURL('image/jpeg',.85))
}return pics})
fs.writeFileSync('src/thumbs.js','const thumbs='+JSON.stringify(pics)+';')
}finally{await browser.close()}
