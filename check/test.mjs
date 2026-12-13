import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-sandbox']})
let errors=[],external=[]
const file=pathToFileURL(resolve("index.html")).toString()
const mobile=!!process.env.MOB
const ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:900},offline:true,reducedMotion:process.env.RED?'reduce':'no-preference',isMobile:mobile,hasTouch:mobile})
const p=await ctx.newPage()
p.on('pageerror',e=>errors.push(e.stack))
p.on('request',r=>{if(r.url().startsWith('http'))external.push(r.url())})
p.on('console',msg=>{if(msg.type()==='error'||msg.text().includes('GL_INVALID'))errors.push(msg.text().slice(0,512))})
let dest=mobile?'m':'d'
p.setDefaultTimeout(6500)
try{
 const shot=async name=>p.screenshot({path:'check/'+dest+name+'.jpg',quality:92})
 const settle=async i=>p.waitForFunction(i=>!flight&&selected===i&&document.querySelector('#detail').hidden===!i,i)
 const click=async selector=>mobile?p.tap(selector):p.click(selector)
 await p.goto(file)
 await p.waitForSelector('#loading',{state:'hidden'})
 await shot('Home')
 await click('#atlas');await p.waitForSelector('#chooser[open]');await shot('Atlas')
 await click('[data-close]');await click('#about');await p.waitForSelector('#info[open]');await click('#info [data-close]')
 await click('#labels');await p.waitForSelector('#markers',{state:'hidden'});await click('#labels');await p.waitForSelector('#markers')
 assert.equal(await p.locator('.pin:visible').count(),10)
 for(let k of [2,0,1]){await click('[data-day="'+k+'"]');await p.waitForFunction(k=>mode===k,k)}
 let a=await p.evaluate(()=>cam.r);await click('#plus');await p.waitForFunction(a=>cam.r<a,a);await click('#minus')
 await click('#reset');await settle(0);
 for(let i of (process.env.SKIP?[]:[10,1,2,3,4,5,6,7,8,9])){
  await (mobile?p.locator('.pin').nth(i-1).tap():p.locator('.pin').nth(i-1).click())
  await settle(i);await shot(i)
  assert.equal(await p.textContent('#title'),await p.evaluate(i=>places[i].name,i))
  console.log('pass',dest,i,await p.textContent('#title'))
  await click('#overview');await settle(0)
 }
 await click('#atlas');await p.locator('.grid button').nth(5).click();await settle(6);
 await click('#next');await settle(7);await click('#prev');await settle(6);await p.keyboard.press('Escape');await settle(0);
 await click('#orbit');await p.waitForFunction(()=>orbit&&cam.yaw!==10);await click('#orbit')
 await click('#tour');await settle(1);await p.waitForFunction(()=>tour&&selected===2&&flight===null,undefined,{timeout:13000});
 await click('#tour');await p.waitForFunction(()=>!tour);await click('#overview');await settle(0)
 if(!mobile){
 await p.mouse.move(370,350);await p.mouse.down();await p.mouse.move(445,390,{steps:8});await p.mouse.up();assert.notEqual(await p.evaluate(()=>cam.yaw),10)
 await p.mouse.wheel(0,-105);await p.waitForFunction(()=>cam.r<1100);
 await click('#compass');await settle(0)
 }
 await p.goto(file+'#harmony');await settle(10);
 console.log({errors,external})
 assert.equal(external.length,0);assert.equal(errors.length,0)
} catch(e){console.log(e.stack,errors,await p.evaluate(()=>({c:cam,s:selected})));await p.screenshot({path:'check/error'+dest+'.jpg'});process.exitCode=1}finally{await browser.close()}
