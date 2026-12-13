import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const url=pathToFileURL(resolve('index.html')).toString()
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(let mob of [false,true]){
  const p=await b.newPage({viewport:mob?{width:390,height:844}:{width:1420,height:844},offline:true,isMobile:mob,hasTouch:mob,reducedMotion:mob?'reduce':'no-preference'})
  let errors=[];p.on('pageerror',err=>errors.push(err.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,130))})
  p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())})
  const click=async s=>mob?p.tap(s):p.click(s)
  const ready=async()=>p.waitForFunction(()=>!flight&&$('#dissolve').hidden)
  const shot=async n=>p.screenshot({path:'check/new'+(mob?'m':'d')+n+'.jpg',quality:91})
  await p.goto(url+'#chapel');await p.waitForSelector('#loading',{state:'hidden'})
  await ready();await shot('chapel')
  await click('#walk');await ready()
  assert.ok(await p.evaluate(()=>walkMode()&&Math.abs(stroll.len-10.01)<.001))
  await click('#primary');await ready();await click('#about');await p.waitForSelector('#info[open]')
  assert.equal(await p.locator('#export').count(),0)
  assert.doesNotMatch(await p.textContent('#info'),/建築、道路、水域|資料取自|PeterZh6|匯出本頁地圖資料|ODbL/)
  await click('#info [data-close]')
  for(let name of ['gate','mall']){
   await p.goto(url+'#'+name);await ready()
   assert.equal(await p.textContent('#secondary'),'惠園')
   await click('#secondary');await ready()
   await p.waitForFunction(()=>viewMode==='garden'&&$('#title').textContent==='惠園')
   await shot(name)
   assert.ok(p.url().endsWith(name+'-garden'))
   await click('[data-day="2"]');await click('#minus');await click('#orbit');await p.waitForTimeout(370);await click('#orbit')
   await click('#reset');await ready()
   await click('[data-day="0"]');await click('#primary');await ready()
   assert.equal(await p.textContent('#title'),name==='gate'?'仲門':'百萬大道')
  }
  await p.goto(url+'#gate-garden');await ready();await p.reload();await p.waitForSelector('#loading',{state:'hidden'})
  assert.equal(await p.evaluate(()=>viewMode),'garden')
  const checks=await p.evaluate(()=>{
   paused=true;let upper=0;let eye=camera.position.clone(),frames=0;
   for(let j=-180;j<180;j+=3)for(let a of [-30,0,41]){
    cam.yaw=j;cam.tilt=a;position();upper=Math.max(upper,eye.distanceTo(camera.position));frames++
   }
   return [frames,upper]
  })
  console.log('offline',mob,'shots/eye drift',checks,'errors',errors);assert.ok(checks[1]<1e-6);assert.equal(errors.length,0)
  await p.close()
 }
}finally{await b.close()}
