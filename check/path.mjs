import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import fs from 'node:fs'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
let p=await browser.newPage({viewport:{width:1000,height:650},offline:true})
p.on('pageerror',console.log)
await p.goto(pathToFileURL(resolve("index.html")).toString())
await p.waitForSelector('#loading',{state:'hidden'})
let validation=await p.evaluate(()=>{
 paused=true;moving=false;let sheet=document.createElement('canvas'),w=179,h=111;
 sheet.width=7*w;sheet.height=10*h;let ctx=sheet.getContext('2d');
 let count=0,collisions=[];
 const walls=D.buildings.map(([i,b,h,ps])=>{let x=ps.map(a=>a[0]),z=ps.map(a=>a[1]);return [i,b+h,Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z),ps]})
 function inside(x,z,p){let ok=false;for(let i=0,j=p.length-1;i<p.length;j=i++){
 let [a,b]=p[i],[c,d]=p[j];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)ok=!ok}return ok}
 function check(a,b,u){
 let {x,y,z}=camera.position;
 let hits=walls.filter(([i,top,l,r,j,k,ps])=>x>l&&x<r&&z>j&&z<k&&y<top+.8&&inside(x,z,ps));
 if(hits.length||y<H(x,z)+.5)collisions.push([a,b,u,hits.map(s=>s[0])])
 count++
 }
 for(let a=0;a<=10;a++)for(let b=0;b<=10;b++){
 if(a===b)continue;
 flight=null;cam=pose(a);selected=a;fly(b);let f=flight;
 for(let n=0;n<=60;n++){cam=interpolateFlight(f,n/60);position();check(a,b,n)}
 if(a===0)for(let [i,u] of [.38,.55,.68,.74,.82,.91,1].entries()){
 cam=interpolateFlight(f,u);dirty=true;render();ctx.drawImage(canvas,w*i,(b-1)*h,w,h)
 }
 }
 for(let i=1;i<=10;i++){
 flight=null;selected=i;
 for(let k=0;k<=28;k++)for(let t=0;t<=9;t++){
 cam=pose(i);cam.yaw=mix(limits[i][0],limits[i][1],k/28);cam.tilt=mix(limits[i][2],limits[i][3],t/9);
 position();check(i,i,k*10+t)
 }}
 return [count,collisions,sheet.toDataURL('image/jpeg',.89)]
})
console.log(validation[0],validation[1].length,JSON.stringify(validation[1].slice(0,35)))
fs.writeFileSync('check/paths.jpg',Buffer.from(validation[2].split(',')[1],'base64'))
}finally{await browser.close()}
