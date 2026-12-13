const icons={
 user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-3a8 6 0 0 1 16 0v3"/>',
 foot:'<circle cx="13" cy="4" r="1.8"/><path d="m6 13 1-4 5-2 3.5 5 3.5 1M12 8l-2 6 5 3 1 5M10 14l-2 5-4 2"/>',
 turn:'<path d="m9 5-5 5 5 5m-5-5h10a5 5 0 1 1 0 10h-2"/>',
 art:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 17 5-5 3 3 5-6 5 6"/><circle cx="8" cy="8.5" r="1.5"/>',
 eye:'<path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.6 1.6m10.8 10.8L19 19M5 19l1.6-1.6M17.4 6.6 19 5"/>',
 dusk:'<path d="M2 17h20M6 21h12M6 16a6 6 0 0 1 12 0M12 2v4M2.5 7.5l2.4 2M21.5 7.5l-2.4 2"/>',
 moon:'<path d="M20.9 14a9 9 0 0 1-11-11 9.1 9.1 0 1 0 11 11Z"/><path d="M17 3v5m-2.5-2.5h5"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
 full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 shrink:'<path d="M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5"/>',
 drag:'<path d="M7.8 12V4a1.7 1.7 0 0 1 3.4 0v6-2a1.7 1.7 0 0 1 3.4 0v3-1.5a1.7 1.7 0 0 1 3.4 0V12a1.7 1.7 0 0 1 3.4 0v4l-2.5 6h-8.5L3 14a2 2 0 0 1 3-2l1.8 2z"/>',
 wheel:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
 move:'<path d="M2 12h20M12 2v20M9 5l3-3 3 3m-6 14 3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3"/>',
 pointer:'<path d="m6 5 14 7-6 2-2 6zM3 2l1 1m7-2-1 2M2 10l2-1m11 6 6 6"/>',
 orbit:'<ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-25 12 12)"/><circle cx="12" cy="12" r="3"/><path d="m16 4 3 .7L18 8"/>',
 reset:'<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>',
 left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',close:'<path d="m6 6 12 12m0-12L6 18"/>',
 play:'<path d="M7 4v16l13-8z"/>',pause:'<path d="M8 5v14m8 0V5" stroke-width="3"/>',
 map:'<path d="M3 6 9 3l6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
 grid:'<rect x="3.5" y="3.5" width="6.4" height="6.4" rx="1"/><rect x="14" y="3.5" width="6.4" height="6.4" rx="1"/><rect x="3.5" y="14" width="6.4" height="6.4" rx="1"/><rect x="14" y="14" width="6.4" height="6.4" rx="1"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>'
};
const ico=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+icons[k]+'</svg>',fmt=i=>String(i).padStart(2,'0');
all('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',ico(e.dataset.icon)));
const pins=$('#markers'),leaders=$('#leaders'),chooser=$('#chooser'),info=$('#info');
let orbitDirection=1,atPreset=true,markers=true,paused=false,last=0,lastDraw=0,stopAt=0,overPanel=false,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
moving=!reduce;
const spots=places.slice(1);
for(let p of spots){
 let e=p.btn=document.createElement('button');e.className='pin';e.innerHTML='<span>'+fmt(p.id)+'</span>'+p.name;e.setAttribute('aria-label','前往'+p.name);e.onclick=()=>fly(p.id);pins.append(e);
 let line=p.line=document.createElementNS('http://www.w3.org/2000/svg','g');
 line.innerHTML='<path/><circle class="ring" r="8"/><circle r="4"/>';leaders.append(line);
 let item=p.item=document.createElement('button');
 item.innerHTML='<img alt="" src="'+thumbs[p.id]+'"><em>'+fmt(p.id)+'</em><b>'+p.name+'</b><small>'+p.area+'</small>';
 item.onclick=()=>{chooser.close();fly(p.id)};$('.grid').append(item);
}
function movePins(){
 $('#compass svg').style.transform='rotate('+(cam.yaw)+'deg)';
 let show=markers&&!selected&&(!flight||cam.r>pose(0).r*.75);
 if(pins.hidden===show)pins.hidden=!show;
 if(!show)return;
 let W=innerWidth,Hh=innerHeight,rows=[],narrow=mobile||Hh<540;
 const preferred=[[0,0],[55,-40],[54,-60],[-51,-46],[42,-51],[-40,-53],[13,-64],[-43,-50],[-15,-102],[15,-105],[60,-67]];
 for(let p of spots){
 let v=V(p.x,p.y+p.marker,p.z).project(camera),x=round((v.x+1)*.5*W),y=round((1-v.y)*.5*Hh);
 let e=p.btn,l=p.line,t=v.z>=1||v.z<0||x<-3||x>W+3||y<0||y>Hh+6;
 if(e.hidden!==t){e.hidden=t;l.style.display=t?'none':''}
 if(t)continue;
 if(p.narrow!==narrow||!p.w){p.w=e.offsetWidth;p.h=e.offsetHeight;p.narrow=narrow}
 let w=p.w,h=p.h;
 let [dx,dy]=preferred[p.id];
 if(narrow){dx*=.36;dy*=.75}
 let best=Infinity,bx=x,by=y;
 for(let j=0;j<14;j++)for(let k=0;k<11;k++){
 let sx=k===0?0:Math.ceil(k/2)*(k%2?1:-1),sy=j===0?0:Math.ceil(j/2)*(j%2?1:-1);
 let tx=clamp(round(x+dx+sx*(w*.59+3)),w/2+7,W-w/2-7),ty=clamp(round(y+dy+sy*(h+9)),narrow?(mobile&&W<615||mobile&&Hh>540?124:83):112,Hh-(narrow?100:125));
 let cost=hypot(tx-x-dx,ty-y-dy)+abs(tx-x)*.23+(ty>y?19:0)+(abs(tx-x)<w/2+5&&abs(ty-y)<h/2+12?140:0);
 if(tx>W-w*.5-71&&ty>Hh-357)cost+=160;
 if(tx<w*.5+76&&ty>Hh-186)cost+=90;
 if(cost>=best)continue;
 for(let r of rows){
 if(abs(tx-r[0])<(w+r[2])/2+8&&abs(ty-r[1])<h+7)cost+=10000;
 if(abs(tx-r[3])<w*.5&&abs(ty-r[4])<h*.5+5)cost+=120;
 }
 if(cost<best){bx=tx;by=ty;best=cost}
 }
 rows.push([bx,by,w,x,y]);
 e.style.transform='translate('+round(bx-w/2)+'px,'+round(by-h/2)+'px)';
 let sx=clamp(x,bx-w/2+12,bx+w/2-12);
 l.firstChild.setAttribute('d','M'+sx+' '+by+' L'+x+' '+y);
 for(let dot of [l.children[1],l.children[2]]){dot.setAttribute('cx',x);dot.setAttribute('cy',y)}
 }
}
function updateUI(){
 let p=places[selected];$('#compass').title=selected?'回到地標視角':'朝向正北';$('#compass').setAttribute('aria-label',$('#compass').title);
 $('#orbit').title=selected?'自動左右觀景':'自動環繞';
 document.body.classList.toggle('local',!!selected);
 $('#overview').setAttribute('aria-pressed',selected===0);
 $('#detail').hidden=$('.switcher').hidden=!selected;
 $('#labels').hidden=!!selected;$('#labels').setAttribute('aria-pressed',markers);$('#labels').title=markers?'隱藏地標':'顯示地標';
 $('#tour').setAttribute('aria-pressed',tour);$('#tour').setAttribute('title',tour?'暫停漫遊':'自動漫遊');
 $('#tour').innerHTML=ico(tour?'pause':'play')+'<span>'+(tour?'暫停漫遊':'自動漫遊')+'</span>';
 $('#orbit').setAttribute('aria-pressed',orbit);
 $('#motion').innerHTML=ico(moving?'pause':'play')+(moving?'暫停環境動畫':'開啟環境動畫');
 $('#ord').textContent=fmt(selected);$('#area').textContent=p.area;$('#title').textContent=p.name;$('#eng').textContent=p.en;$('#desc').textContent=p.desc;
 $('#pageNum').textContent=fmt(selected)+' / 10';
 spots.forEach(a=>a.item.setAttribute('aria-current',a===p));
 dirty=true;
 setPovUI();
}
function setPovUI(){
 const library=selected===6||selected===7;
 const names=selected===0?['山海全景','臨海回望','鳥瞰']:selected===1?['A 出口','月台','360° 環瞰']:['近景',library?'惠園':'','360° 環瞰'];
 const values=['ground',library?'garden':'platform','air'];
 for(let [i,e] of all('#pov button:not(#walk)').entries()){
  e.textContent=names[i];e.hidden=!names[i];
  e.setAttribute('aria-pressed',selected?values[i]===viewMode:i===panorama);
  e.onclick=()=>setView(selected?values[i]:i)
 }
 if(viewMode==='garden'){$('#title').textContent='惠園';$('#eng').textContent='University Library';$('#area').textContent='圖書館新翼'}
 const note=viewMode==='garden'?'水池下方是進學園。沿池畔往右看，石牆旁有一排弧形坐階。':selected===1&&viewMode==='platform'?'站在月台看東鐵綫列車沿彎軌進站。再按「月台」可重播。':places[selected].desc;
 $('#desc').textContent=note;
 $('#orbit').title=selected&&viewMode==='ground'?'自動左右觀景':'自動環繞';
 $('#orbit').setAttribute('aria-label',$('#orbit').title);syncFoot()
}
let fadeAnim;
function dissolve(){
 if(reduce)return;
 const c=$('#dissolve');fadeAnim?.cancel();
 dirty=true;render();
 c.width=canvas.width;c.height=canvas.height;
 c.getContext('2d').drawImage(canvas,0,0);c.hidden=false;
 fadeAnim=c.animate([{opacity:1},{opacity:1,offset:.14},{opacity:0}],{duration:460,easing:'ease-in-out'});
 fadeAnim.onfinish=()=>{c.hidden=true;c.width=c.height=1}
}
function arrive(replay){
 if(!replay)return;
 eastRailIII.arrival=loopTime-(moving?0:9);eastRailIII.last=loopTime;animateRailIII(loopTime)
}
function fly(i,auto=false,target=null,preserve=false,nextMode=null){
 const newMode=nextMode||(preserve?viewMode:'ground');
 const cut=viewMode==='garden'||newMode==='garden'||viewMode==='walk'||newMode==='walk'||viewMode==='platform'||newMode==='platform'||((viewMode==='air'||newMode==='air')&&i===selected&&viewMode!==newMode);
 if(cut)dissolve();
 viewMode=newMode;
 if(!preserve)panorama=0;
 atPreset=!target;if(!auto)tour=false;orbit=false;
 let to=target||pose(i),now=performance.now(),from={...cam};
 to.yaw=from.yaw+wrap(to.yaw-from.yaw);
 let dist=hypot(from.x-to.x,from.z-to.z);
 if(cut){flight=null;cam=to}
 else flight={from,to,start:now,duration:reduce?1:clamp(850+dist*.93+abs(from.r-to.r)*.55,760,1930),lift:dist<12?0:clamp(115+dist*.37,146,340)};
 selected=i;arrive(viewMode==='platform');updateUI();movePins();stopAt=0;shadowKey='';
 let key=i?'#'+places[i].key+(viewMode==='garden'?'-garden':viewMode==='walk'?'-walk':viewMode==='air'?'-air':viewMode==='platform'?'-platform':''):panorama?['','#harbour','#aerial'][panorama]:'';
 if(location.hash!==key)try{history.replaceState(null,'',location.href.split('#')[0]+key)}catch{}
}

function interrupt(){
 atPreset=false;
 if(flight)cam={...flight.to};
 if(flight||tour||orbit){tour=orbit=false;flight=null;updateUI()}
 dirty=true
}
function drift(dt,speed){
 if(walkMode()&&!stroll.show){cam.yaw=wrap(cam.yaw+dt*speed);return}
 if(walkMode()){let a=(stroll.prevAz??footpaths[selected][3])/rad+(stroll.direction<0?180:0);let d=wrap(cam.yaw-a),m=footpaths[selected][6];if(abs(d)>=m-.03&&m<180)orbitDirection=d>0?-1:1;cam.yaw+=dt*speed*orbitDirection;return}
 if(!selected||viewMode!=='ground'){cam.yaw=wrap(cam.yaw+dt*speed);return}
 let [a,b]=yawSpan();
 let t=wrap(cam.yaw);
 if(t>=b-.01)orbitDirection=-1;
 if(t<=a+.01)orbitDirection=1;
 let k=clamp(min(t-a,b-t)/((b-a)*.17),.16,1);
 cam.yaw=clamp(t+dt*min(speed,(b-a)/8)*k*orbitDirection,a,b)
}
function interpolateFlight(f,u){
 let {from,to,lift}=f,t=u*u*(3-2*u),s=t*t*(3-2*t);
 let arc=4*t*(1-t);
 let state={};for(let k in from)state[k]=mix(from[k],to[k],s);
 // Elevation changes before lateral motion. Keep the camera outside the canopy during approach.
 if(lift>0){
 const forward=state.r*cos(state.tilt*rad)+6*arc;
 const height=state.r*sin(state.tilt*rad)+arc*lift*.66;
 state.r=hypot(forward,height);state.tilt=atan2(height,forward)/rad;
 }
 return state
}
function step(t,dt){
 if(walkMode())footStep(dt);
 if(flight){
 let u=clamp((t-flight.start)/flight.duration);cam=interpolateFlight(flight,u);
 if(u===1){flight=null;stopAt=t+7200}
 dirty=true;
 }else if(tour){
 if(!stopAt)stopAt=t+7200;
 if(t>stopAt){if(selected===10)fly(0);else fly(selected+1,true)}
 else if(!reduce){drift(dt,selected===10?.66:1.19);dirty=true}
 }else if(orbit){drift(dt,5.7);dirty=true}
}
function zoom(f){
 interrupt();if(selected)cam.lens=clamp(cam.lens/f,lensLimit(),viewMode==='air'?3.5:limits[selected][4]);else cam.r*=f;constrain()
}
function pan(x,y){
 if(selected){cam.shiftX=clamp(cam.shiftX-x*1.7/innerWidth,-.43,.43);cam.shiftY=clamp(cam.shiftY+y*1.7/innerHeight,-.35,.35);return}
 let a=cam.yaw*rad,dist=cam.r/innerHeight*.92;
 cam.x=clamp(cam.x-dist*(x*cos(a)+y*sin(a)),-1000,1160);
 cam.z=clamp(cam.z+dist*(x*sin(a)-y*cos(a)),-1250,1380)
}
const hands=new Map();
let pt=null;
function touches(){
 let [a,b]=hands.values();return [hypot(a.x-b.x,a.y-b.y),(a.x+b.x)/2,(a.y+b.y)/2]
}
canvas.onpointerdown=e=>{
 if(e.button!==0&&e.button!==2&&e.button!==1)return;
 canvas.setPointerCapture(e.pointerId);hands.set(e.pointerId,{x:e.clientX,y:e.clientY,p:e.button!==0||e.shiftKey});
 pt={x:e.clientX,y:e.clientY,click:e.button===0&&hands.size===1};
 canvas.classList.add('drag');interrupt()
};
canvas.onpointermove=e=>{
 let a=hands.get(e.pointerId);if(!a)return;
 let x=e.clientX,y=e.clientY,dx=x-a.x,dy=y-a.y;
 if(pt&&hypot(x-pt.x,y-pt.y)>5)pt.click=false;
 if(hands.size>1){
 let [d,u,v]=touches();a.x=x;a.y=y;let [dd,uu,vv]=touches();
 zoom(clamp(d/max(1,dd),.7,1.45));pan(uu-u,vv-v)
 }else{
 if(a.p)pan(dx,dy);
 else{cam.yaw-=dx*(mobile?.29:.22)*(selected&&viewMode!=='air'?clamp((limits[selected][1]-limits[selected][0])/73,.62,1):1);cam.tilt=clamp(cam.tilt+dy*.17,walkMode()&&!stroll.show?-43:(viewMode==='platform'||viewMode==='garden')?-38:selected===4?-28:-8,85)}
 a.x=x;a.y=y
 }
 dirty=true
};
function release(e){
 if(!hands.delete(e.pointerId))return;
 if(!hands.size){
 canvas.classList.remove('drag');
 if(e.type==='pointerup'&&pt?.click&&document.body.classList.contains('clean')){document.body.classList.remove('clean');pt=null;return}
 if(e.type==='pointerup'&&pt?.click&&!selected){
 let best=32,id=null;
 for(let p of spots){
 let v=V(p.x,p.y+p.marker,p.z).project(camera),dist=hypot(e.clientX-(v.x+1)*.5*innerWidth,e.clientY-(1-v.y)*.5*innerHeight);
 if(v.z>0&&v.z<1&&dist<best){best=dist;id=p.id}
 }
 if(id)fly(id)
 }
 }
 pt=null;
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
for (let surface of [canvas,pins])surface.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.036:.00136),-.46,.46)))},{passive:false});
canvas.oncontextmenu=e=>e.preventDefault();
canvas.ondblclick=()=>{if(!flight)zoom(.68)};
$('#plus').onclick=()=>zoom(.76);$('#minus').onclick=()=>zoom(1.3158);
$('#reset').onclick=resetView;
$('#overview').onclick=$('#brand').onclick=()=>fly(0);
$('#compass').onclick=()=>selected?resetView():fly(0,false,{...cam,yaw:0});
$('#labels').onclick=()=>{markers=!markers;updateUI()};
$('#orbit').onclick=()=>{orbit=!orbit;tour=false;if(flight)cam={...flight.to};flight=null;atPreset=false;updateUI()};
$('#tour').onclick=()=>{if(walkMode()){fly(selected,true);tour=true;updateUI();return}tour=!tour;orbit=false;stopAt=0;if(tour&&!selected)fly(1,true);else updateUI()};
$('#next').onclick=()=>fly(selected%10+1);$('#prev').onclick=()=>fly(selected>1?selected-1:10);
$('#motion').onclick=()=>{moving=!moving;updateUI()};
all('[data-day]').forEach((el,i)=>el.onclick=()=>{lighting(i);dirty=true});
for(let [trigger,d] of [['#atlas',chooser],['#about',info]]){
 $(trigger).onclick=()=>{if(tour||orbit)interrupt();d.showModal();overPanel=true;d.scrollTop=0};
 d.addEventListener('close',()=>{overPanel=false;dirty=true});
 d.onclick=e=>{if(e.target.closest('[data-close]'))d.close();
 else if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}
}
if(!document.fullscreenEnabled)$('#full').hidden=true;
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};
document.addEventListener('fullscreenchange',()=>{$('#full').innerHTML=ico(document.fullscreenElement?'shrink':'full')});
window.addEventListener('keydown',e=>{
 if(overPanel||e.ctrlKey||e.altKey||e.metaKey||!cam)return;
 if(e.target.tagName==='INPUT'&&e.key.startsWith('Arrow'))return;
 switch(e.key.toLowerCase()){
 case 'h':$('#hideUI').click();break;
 case 'escape':if(document.body.classList.contains('clean'))document.body.classList.remove('clean');else if(!document.fullscreenElement)fly(0);break;
 case 'r':resetView();break;
 case 'arrowright':$('#next').click();break;case 'arrowleft':$('#prev').click();break;
 case '+':case '=':zoom(.84);break;case '-':zoom(1.2);break;
 default:if(/^\d$/.test(e.key))fly(+e.key||10);
 }});
window.addEventListener('resize',()=>{let prev=mobile;resize();
 if(!!selected||prev!==mobile||(!flight&&!orbit&&!tour&&atPreset)){flight=null;cam=viewPose()}});
function fromHash(start=false){
 let key=location.hash.slice(1),i=max(0,places.findIndex(p=>p.key===key.replace(/-(air|platform|garden|walk)$/,'')));
 let next=(i===6||i===7)&&key.endsWith('-garden')?'garden':footpaths[i]&&key.endsWith('-walk')?'walk':key==='station-platform'?'platform':i&&key.endsWith('-air')?'air':'ground';
 panorama=key==='harbour'?1:key==='aerial'?2:0;
 if(start){viewMode=next;selected=i;cam=next==='walk'?walkReady(i):viewPose();arrive(next==='platform'||!moving)}
 else{fly(i,false,next==='walk'?walkReady(i):next==='air'?flyingView(i):next==='platform'?fromPlatform():next==='garden'?fromGarden(i):i?pose(i):campusPose(),true,next);atPreset=true}
}
window.onhashchange=()=>fromHash();
$('#hideUI').onclick=()=>{document.body.classList.toggle('clean');canvas.focus()};
function loop(t){
 requestAnimationFrame(loop);let dt=min(.077,(t-last)*.001);last=t;
 if(paused||overPanel||document.hidden)return;
 step(t,dt);
 if(moving)loopTime+=dt;
 if(!dirty&&(!moving||t-lastDraw<(smallGPU?61:36)))return;
 lastDraw=t;clock.value=loopTime;animateWater(loopTime);
 if(typeof animateOverviewIII==="function")animateOverviewIII(loopTime);
 if(typeof animateRailIII==="function")animateRailIII(loopTime);
 trains.forEach((m,i)=>{m.position.z=sin(loopTime*.139+i*2.8)*19.8});
 render();if(dirty)movePins();dirty=false
}
async function start(){
 try{
 await Promise.all([leafImage.decode(),ambientImage.decode(),skyImage.decode()]);skymap.needsUpdate=true;
 build();fromHash(true);updateUI();render();movePins();
 requestAnimationFrame(()=>{$('#loading').style.opacity='0';setTimeout(()=>$('#loading').hidden=true,480);requestAnimationFrame(loop)})
 }catch(err){$('#status').textContent='三維場景載入失敗。請使用開啟 WebGL 的瀏覽器。';console.error(err)}
}
