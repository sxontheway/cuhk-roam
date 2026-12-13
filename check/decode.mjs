import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({offline:true,viewport:{width:1536,height:864}})
 const file=pathToFileURL(resolve(process.env.MP4||"CUHK-Digital-Twin-1080p60.mp4")).toString()
 await p.goto(file);await p.waitForFunction(()=>document.querySelector('video')?.readyState>=2)
 const data=await p.evaluate(async()=>{
  const v=document.querySelector('video');v.pause()
  let c=document.createElement('canvas');c.width=1536;c.height=864;let ctx=c.getContext('2d')
  let t=[.1,4.55,7.24,11.71,14.12,16.24,19.55,22.01,25.47,27.9,30.31,33.86,36.2,37.81,42.19,46.4]
  for(let j=0;j<t.length;j++){
   await new Promise((res,rej)=>{v.onseeked=res;v.onerror=rej;v.currentTime=t[j]})
   ctx.drawImage(v,(j%4)*384,Math.floor(j/4)*216,384,216)
  }
  document.body.appendChild(c);c.style.cssText='position:fixed;inset:0;z-index:100';return [v.videoWidth,v.videoHeight,v.duration]
 })
 await p.screenshot({path:'check/filmtest.jpg',quality:94});console.log(data);assert.deepEqual(data,[1920,1080,46.5])
}finally{await b.close()}
