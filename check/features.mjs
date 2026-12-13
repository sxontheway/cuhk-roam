import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const file=pathToFileURL(resolve("index.html")).toString()
try{
for(let mob of [false,true]){
 const p=await browser.newPage({viewport:mob?{width:390,height:844}:{width:1360,height:810},offline:true,isMobile:mob,hasTouch:mob,reducedMotion:mob?'reduce':'no-preference'});
 let errors=[];p.on('pageerror',e=>errors.push(e.message));p.on("console",m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
 p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())})
 let shot=async n=>p.screenshot({path:'check/'+(mob?'mob':'pc')+n+'.jpg',quality:92})
 let click=async x=>mob?p.tap(x):p.click(x)
 let settle=async i=>p.waitForFunction(i=>!flight&&selected===i&&$('#dissolve').hidden,i)
 p.setDefaultTimeout(7000)
 await p.goto(file);await p.waitForSelector('#loading',{state:'hidden'})
 for(let [n,k] of [['#secondary','harbour'],['#aerial','aerial'],['#primary','main']]){
   await click(n);await settle(0);await shot(k)
   console.log(k,await p.locator('.pin:visible').count())
 }
 await click('#openAlbum');await click('#nextPrint');await p.waitForFunction(()=>$('#print').naturalWidth>0)
 await shot('album');await click('#artScale');await p.waitForFunction(()=>$('#artScale').textContent==='200%')
 await click('#visit3d');await settle(1)
 assert.equal(await p.evaluate(()=>viewMode),'platform')
 let head=await p.evaluate(()=>eastRailIII.head)
 await p.waitForTimeout(550);await shot('platform')
 let now=await p.evaluate(()=>eastRailIII.head)
 console.log('train',head,now);assert.ok(mob?head===now:head<now)
 await click('#orbit');await p.waitForTimeout(700);await click('#orbit')
 await click('#reset');await settle(1)
 await click('#primary');await settle(1);await shot('station')
 await click('#secondary');await settle(1);await click('#aerial');await settle(1)
 assert.equal(await p.evaluate(()=>viewMode),'air')
 await shot('aboveStation');await click('#next');await settle(2)
 for(let i=0;i<3;i++)await click('#minus')
 assert.ok((await p.evaluate(()=>cam.lens))<.62)
 await shot('wide');await click('#aerial');await settle(2);await shot('aboveLake')
 await click('#hideUI');await shot('clean');await click('#view')
 assert.ok(await p.isVisible('#hideUI'))
 await click('#openAlbum')
 for(let k=0;k<5;k++){
   await p.waitForFunction(()=>$('#print').naturalWidth>0)
   console.log('art',await p.textContent('#painting'));await click('#nextPrint')
 }
 await click('#album [data-close]');await click('#overview');await settle(0)
 await p.goto(file+'#station-platform');await settle(1);assert.equal(await p.evaluate(()=>viewMode),'platform')
 await p.goto(file+'#entrance-air');await settle(5);assert.equal(await p.evaluate(()=>viewMode),'air')
 console.log('passed',mob,errors);assert.equal(errors.length,0)
 await p.close()
}
}finally{await browser.close()}
