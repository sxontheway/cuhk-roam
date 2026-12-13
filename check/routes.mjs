import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const file=pathToFileURL(resolve('index.html')).toString()
try{
for(let mob of [false,true]){
 const p=await b.newPage({viewport:mob?{width:390,height:844}:{width:1360,height:810},isMobile:mob,hasTouch:mob,offline:true,reducedMotion:mob?'reduce':'no-preference'})
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())})
 const click=async s=>mob?p.tap(s):p.click(s)
 const shot=async n=>p.screenshot({path:'check/'+(mob?'m':'d')+n+'.jpg',quality:91})
 p.setDefaultTimeout(9900)
 await p.goto(file+'#shaw');await p.waitForSelector('#loading',{state:'hidden'});await shot('Shaw')
 await click('#walk');await p.waitForFunction(()=>walkMode()&&!flight&&$('#dissolve').hidden)
 if(mob)await click('#legs')
 await p.waitForFunction(()=>stroll.d>.24);await click('#legs');await shot('stroll')
 await p.keyboard.down('w');await p.waitForTimeout(420);await p.keyboard.up('w')
 assert.ok(await p.evaluate(()=>!stroll.show&&stroll.d>.45))
 await click('#avatar');await shot('person');await click('#turnWalk');await click('#legs')
 await p.waitForFunction(()=>stroll.direction===-1);await click('#avatar');await click('#next');await p.waitForFunction(()=>!flight&&selected===5)
 assert.equal(await p.evaluate(()=>stroll.actor.root.visible),false)
 await click('#overview');await p.waitForFunction(()=>!flight&&!selected)
 await click('#atlas');assert.equal(await p.locator('.grid button:nth-child(4) b').textContent(),'逸夫科學大樓')
 await click('.grid button:nth-child(4)');await p.waitForFunction(()=>!flight&&selected===4)
 for(let i=1;i<=7;i++){
  await p.goto(file+'#'+['','station','lake','chapel','shaw','entrance','mall','gate'][i]+'-walk')
  await p.waitForFunction(i=>walkMode()&&selected===i&&$('#dissolve').hidden,i)
  assert.equal(await p.isVisible('#avatar'),true)
  if(i===1||i===6)await shot('stroll'+i)
  console.log('OK',mob,i)
 }
 let summary=await p.evaluate(mob=>{
   paused=true;moving=false;lighting(0);flight=null;
   let w=mob?100:178,h=mob?172:104,sheet=document.createElement('canvas');sheet.width=w*8;sheet.height=7*h;
   let ctx=sheet.getContext('2d'),err=[],clearance=30,tests=0,clash=[];
   let walls=D.buildings.map(([i,b,h,ps])=>{let x=ps.map(a=>a[0]),z=ps.map(a=>a[1]);return [i,b+h,Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z),ps]})
   function inside(x,z,p){let ok=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [a,b]=p[i],[c,d]=p[j];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)ok=!ok}return ok}
   for(let i=1;i<=7;i++){
    selected=i;viewMode='walk';cam=walkReady(i);updateUI();
    for(let v of [false,true]){
     stroll.show=v;syncFoot();let p=footpaths[i];
     for(let dir of [1,-1])for(let j=0;j<23;j++)for(let side of [-1,0,1])for(let ang of [-1,0,1]){
      stroll.d=stroll.len*j/22;stroll.side=side*p[7];stroll.direction=dir;
      let a=i===4?shawSpline.getTangentAt((stroll.d+14)/shawSpline.getLength()):null;
      stroll.prevAz=a?atan2(-a.x,-a.z):p[3];
      cam.yaw=stroll.prevAz/rad+(dir===1?0:180)+ang*p[6];cam.tilt=-5.6;
      position();tests++;
      const {x,y,z}=camera.position;
      let hits=walls.filter(([id,h,l,r,b,t,ps])=>x>l&&x<r&&z>b&&z<t&&y<h&&inside(x,z,ps));
      if(hits.length)clash.push([i,dir,v,j,side,ang,hits[0][0]])
      if(!Number.isFinite(x+y+z))err.push(i)
      clearance=Math.min(clearance,y-H(x,z));
     }
    }
    for(let j=0;j<8;j++){
     cam=walkReady(i);stroll.show=j>=5;stroll.d=stroll.len*[0,.22,.53,.82,.97,0,.34,.78][j];stroll.step=.61;stroll.v=1.26;stroll.phase=4;
     if(j===6)cam.yaw-=footpaths[i][6]*.75;
     syncFoot();dirty=true;render();ctx.drawImage(canvas,w*j,h*(i-1),w,h)
    }
   }
   return [err,tests,clearance,clash.length,clash.slice(0,10),sheet.toDataURL('image/jpeg',.94)]
 },mob)
 fs.writeFileSync('check/'+(mob?'pm':'pd')+'routes.jpg',Buffer.from(summary.pop().split(',')[1],'base64'))
 console.log({mob,summary:JSON.stringify(summary),errors})
 assert.equal(errors.length,0);assert.equal(summary[0].length,0)
 await p.close()
}
}finally{await b.close()}
