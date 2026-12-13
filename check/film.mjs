import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
let quick=process.env.QUICK, W=quick?960:1920,H=quick?540:1080
const fps=Number(process.env.FPS||60),samples=Number(process.env.SAMPLES||4);
const directory=process.env.FRAMES||'check/film';
const html=process.env.MOVIE_HTML||'index.html';
const range=process.env.CLIPS?.split(',').map(Number);
try{
const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1,offline:true});
p.on('pageerror',err=>console.log(err.message.slice(0,170)))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,105))})
await p.goto(pathToFileURL(resolve(html)).toString())
await p.waitForSelector('#loading',{state:'hidden'})
await p.evaluate(()=>{
 paused=true;moving=false;flight=null;
 const vid=document.createElement('canvas');vid.width=canvas.width;vid.height=canvas.height;
 let ctx=vid.getContext('2d',{alpha:false}),W=vid.width,H=vid.height;
 const backdrop=ctx.createLinearGradient(0,H*.71,0,H);backdrop.addColorStop(0,'#07112700');backdrop.addColorStop(.64,'#0c102651');backdrop.addColorStop(1,'#080b1b95');
 // Integrate true sub-frame poses only inside this shot. No historical frames
 // or motion estimates are mixed across occlusions, titles or hard cuts.
 const offsets=[[-.375,.125],[.125,.375],[.375,-.125],[-.125,-.375]];
 window.captureCU=(n,u,t,du,fps,samples,shutter)=>{
  let caption,number;
  for(let j=0;j<samples;j++){
   const phase=((j+.5)/samples-.5)*shutter;
   paintScene(n,clamp(u+phase*du),t+phase/fps,j)
  }
  function paintScene(n,u,t,j){
  let para=.35*u+.65*u*u*(3-2*u),zone='ground',i=0,k=0;
  let set=(j,c=0,zone='ground')=>{
   i=j;k=c;selected=i;viewMode=zone;
   if(mode!==c)lighting(c);
   if(zone==='walk'){
    if(!stroll.actor||n!==window.lastClip)cam=walkReady(i);
    stroll.show=false;stroll.actor.root.visible=false
   }else cam=viewPose();
   window.lastClip=n
  }
  let tween=(a,b)=>mix(a,b,para),label;
  if(n===0){set(0);cam.yaw=tween(15,32);cam.r=tween(1215,1010);cam.tilt=tween(15.7,13.2);label='香港中文大學'}
  if(n===1){set(4);cam.yaw=tween(-30,-22);cam.tilt=tween(-20.6,-17.85);cam.lens=tween(.87,1.07)}
  if(n===2){set(4,0,'walk');stroll.d=1.23+u*6;stroll.step=stroll.d;stroll.v=1.22;cam.tilt=3.6;cam.lens=.86}
  if(n===3){set(1,0,'platform');eastRailIII.arrival=t-1.3-u*7.1;eastRailIII.last=t;cam.yaw=tween(14.5,10.7);cam.lens=tween(1.06,.97);label='大學站 · 月台'}
  if(n===4){set(1);cam.yaw=tween(-111,-97);cam.lens=tween(.85,1.18);cam.tilt=-3.68;label='大學站 · A 出口'}
  if(n===5){set(2);cam.yaw=tween(64,83);cam.tilt=tween(.03,1.33);cam.lens=tween(.85,1.065)}
  if(n===6){set(3);cam.yaw=tween(75,85);cam.tilt=tween(-3.8,-4.55);cam.lens=tween(.86,.98)}
  if(n===7){set(5);cam.yaw=tween(-31,-12);cam.lens=tween(.83,1.105);cam.tilt=tween(-7.51,-5.7)}
  if(n===8){set(6,1,'walk');stroll.d=148+u*6.52;stroll.step=stroll.d;stroll.v=1.42;cam.tilt=tween(10.5,5.4);cam.lens=.862}
  if(n===9){set(7,1);cam.yaw=tween(76,94);cam.tilt=tween(5.4,1.1);cam.lens=tween(.842,1.02)}
  if(n===10){set(7,0,'garden');cam.yaw=tween(99.5,78.5);cam.tilt=tween(-4.25,-2.31);cam.lens=tween(.935,.884);label='惠園 · 圖書館新翼'}
  if(n===11){set(8);cam.yaw=tween(-9,19);cam.tilt=tween(13,17);cam.lens=.952}
  if(n===12){set(9);cam.yaw=tween(18,41);cam.tilt=tween(15,11);cam.lens=.97}
  if(n===13){set(10,0);cam.tilt=tween(4.13,1.8);cam.yaw=tween(-29,-16);cam.lens=tween(.875,1.06)}
  if(n===14){set(10,1);cam.tilt=tween(1.8,3.9);cam.yaw=tween(-16,-3);cam.lens=tween(1.06,.93)}
  if(n===15){set(0,2);cam.yaw=tween(43,27);cam.r=tween(949,1212);cam.tilt=tween(22.5,15.8);label='山城夜色'}
  const [sx,sy]=samples===1?[0,0]:offsets[j%4];
  cam.shiftX=sx*2/W;cam.shiftY=sy*2/H;
  clock.value=t;animateOverviewIII(t);animateWater(t);animateRailIII(t);dirty=true;render();
  ctx.globalAlpha=1/(j+1);ctx.drawImage(canvas,0,0);
  number=i;caption=label;
  }
  const i=number,label=caption;
  ctx.globalAlpha=1;
  ctx.fillStyle=backdrop;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.scale(W/1600,W/1600);
  ctx.shadowColor='#05071577';ctx.shadowBlur=7;
  ctx.fillStyle='#ffdf9c';ctx.fillRect(68,778,31,2);
  ctx.font='600 15px Arial';ctx.letterSpacing='2.4px';ctx.fillText('CUHK   /   '+(i?('0'+i).slice(-2):'CAMPUS'),112,784);
  ctx.fillStyle='#fff9ed';ctx.letterSpacing='3px';ctx.font='600 38px "Songti TC", serif';
  const cn=label||places[i].name;ctx.fillText(cn,67,836);
  let x=68+ctx.measureText(cn).width+14;
  ctx.font='italic 19px Georgia';ctx.letterSpacing='0px';ctx.fillStyle='#fff7e6';
  ctx.fillText(!i?'The Chinese University of Hong Kong':n===10?'University Library':places[i].en,x,834);
  ctx.restore();
  return vid.toDataURL('image/jpeg',.98).split(',')[1]
 }
})
let lengths=[3,3,2.5,4,2.5,3.5,2.5,3,3,2.5,3,2.5,2.5,3,3,3],m=0,start=Date.now()
fs.mkdirSync(directory,{recursive:true})
let out=0
for(let [i,n] of lengths.entries()){
 const f=quick?2:n*fps;
 if(range&&!range.includes(i)){m+=f;continue}
 const shutter=Number(process.env.SHUTTER??([0,11,12,15].includes(i)?.52:.41));
 for(let j=0;j<f;j++){
  const r=await p.evaluate(args=>window.captureCU(...args),[i,j/(f-1),m/fps,1/(f-1),fps,samples,shutter])
  fs.writeFileSync(directory+'/'+(quick?'look'+i+'-'+j:String(out).padStart(5,'0'))+'.jpg',Buffer.from(r,'base64'));m++;out++
 }
 console.log(i,out,Math.round((Date.now()-start)*.001)+'s')
}
}finally{await b.close()}
