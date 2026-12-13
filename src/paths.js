// A bounded walking surface for each site. Camera and walker are independent.
const footpaths={
 1:[299.18,9.697,785.61,-PI/2-.214,16.34,5.85,49,1.02],
 2:[217.7,6.85,515,0,8.33,-7.41,58,.73],
 3:[1,30.16,503,PI/2-.133,chapelEntry.end-.38,20.21,50,1.32],
 4:[103,72.5,211,0,62,0,48,.53],
 5:[-394.245,99.921,274.93,-.89,21.65,5.93,65,2.25],
 6:[-175,102.15,112,PI/2,198,15.85,180,3.32],
 7:[-175,102.15,112,PI/2,53,10.85,178,3.32]
};
const stroll={actor:null,show:false,d:0,side:0,direction:1,walking:true,step:0,v:0,keys:new Set(),p:0,phase:0};
const walkMode=()=>viewMode==='walk'&&!!footpaths[selected];
function walkReady(i){
 const st=stroll,p=footpaths[i];
 if(!st.actor)st.actor=makeWalker();
 Object.assign(st,{d:0,v:0,prevAz:footpaths[i][3],side:0,direction:1,walking:!reduce,step:0,phase:0,len:p[4]-p[5]});
 st.keys.clear();
 return {...pose(i),r:i===2?4.21:5.28,tilt:i===2?11.4:3.8,yaw:p[3]/rad,fov:mobile?59:55,lens:1}
}
function placeStudent(){
 if(!walkMode())return;
 let s=stroll,p=footpaths[selected],a=p[3],dist=p[4]-s.d;
 let y=p[1],offset=0;
 if(selected===2){y+=2.61*(1-(dist/9)**2);offset=-Math.atan(dist*.0644)/rad*s.direction*.63}
 if(selected===1&&s.d<11&&abs(s.side)>.84)y+=.009;
 let x=p[0]+sin(a)*dist+cos(a)*s.side,z=p[2]+cos(a)*dist-sin(a)*s.side;
 if(selected===4){
  let t=(s.d+14)/shawSpline.getLength(),b=shawSpline.getPointAt(t),heading=shawSpline.getTangentAt(t);
  a=atan2(-heading.x,-heading.z);
  if(s.prevAz===undefined)cam.yaw=a/rad;
  if(s.prevAz!==undefined)cam.yaw+=wrap((a-s.prevAz)/rad);
  s.prevAz=a;
  x=b.x+cos(a)*(4.38+s.side);z=b.z-sin(a)*(4.38+s.side);
  y=b.y+.167;offset=-9.25*s.direction
 }
 let heading=a+(s.direction<0?PI:0);
 if(selected===1||selected===3||selected===5){
  let gap=selected===1?2.6:selected===3?17.36:1.1;
  cam.r=s.direction<0?clamp(dist-gap,2.55,5.28):5.28;
 }
 s.actor.root.position.set(x,y+.005,z);s.actor.root.rotation.y=heading;
 s.actor.gait(s.step,s.phase,clamp(abs(s.v)/1.26));
 const limit=heading/rad;
 cam.yaw=limit+(s.show?clamp(wrap(cam.yaw-limit),-p[6],p[6]):wrap(cam.yaw-limit));
 cam.tilt=clamp(cam.tilt,s.show?-5.6:-43,s.show?36:51);
 if(s.show&&selected===3){let lateral=abs(s.side+cam.r*sin(cam.yaw*rad-a));cam.tilt=max(cam.tilt,mix(-5.6,6.75,clamp((lateral-2.4)/1.08)))}
 if(s.show&&selected===4)cam.tilt=max(cam.tilt,2.45);
 cam.lens=clamp(cam.lens,.68,1.91);cam.shiftX=clamp(cam.shiftX,-.34,.34);cam.shiftY=clamp(cam.shiftY,-.33,.33);
 if(!s.show){
   const h=[0,-6,-4,-13,-9,-4,-3,-4];
   offset=h[selected]+(selected===4?-6.5*s.direction-sin(clamp(s.d/42)*PI)*5.2:selected===2?offset:0);
 }
 let tilt=(cam.tilt+offset)*rad,arm=cam.r*cos(tilt);
 cam.x=x;cam.y=y+1.406;cam.z=z;
 if(!s.show){
   offset=clamp(offset,-52-cam.tilt,54-cam.tilt);
   const pitch=cam.tilt+offset,alpha=pitch*rad;
   const yaw=cam.yaw*rad;
   let bob=reduce?0:sin(s.step*TAU/.71)*.014*min(1,abs(s.v));
   cam.x=x-cam.r*cos(alpha)*sin(yaw);cam.z=z-cam.r*cos(alpha)*cos(yaw);cam.y=y+1.65+bob-cam.r*sin(alpha);
   s.offset=offset;return
 }
 s.offset=offset;
 // Stay above the crest and the rail when walking back down the bridge.
 if(selected===2){
  let behind=dist+cos(cam.yaw*rad)*arm;
  let floor=6.85+2.61*max(0,1-(behind/9)**2)+1.44;
  s.offset=max(offset,Math.asin(clamp((floor-cam.y)/cam.r,-1,1))/rad-cam.tilt)
 }
}
function syncFoot(){
 const s=stroll;let run=walkMode();
 $('#walk').hidden=!footpaths[selected];$('#walk').setAttribute('aria-pressed',run);
 $('#trackbar').hidden=!run;
 if(s.actor)s.actor.root.visible=run&&s.show;
 $('#avatar').setAttribute('aria-pressed',s.show);$('#avatar').title=s.show?'第一人稱':'顯示人物';
 document.body.classList.toggle('walking',run);
 if(!run)return;
 $('#legs').innerHTML=ico(s.walking?'pause':'play')+(s.walking?'停步':'走路');
 $('#legs').setAttribute('aria-pressed',s.walking);
 $('#trackbar input').value=1000*s.d/s.len;
 $('#desc').textContent='W / S 前後走，A / D 左右移動，拖動環看。'
}
function footStep(dt){
 const s=stroll,p=footpaths[selected];
 let move=+s.keys.has('w')-s.keys.has('s'),lat=+s.keys.has('d')-s.keys.has('a');
 let goal=(move||(!lat&&s.walking?1:0))*1.5*(s.keys.has('shift')?1.38:1);
 let v=s.v+(goal-s.v)*(1-Math.exp(-dt*12));
 if(abs(v)<.002)v=0;
 let next=clamp(s.d+v*dt*s.direction,0,s.len);
 const edge=(next===0&&s.direction*v<0)||(next===s.len&&s.direction*v>0);
 if(edge){v=0;if(s.walking){s.walking=false;syncFoot()}}
 let dx=clamp(s.side+lat*dt*.93*s.direction,-p[7],p[7]);
 if(next!==s.d||dx!==s.side||s.v!==v||(!reduce&&moving)){
  s.phase+=dt;s.step+=(next-s.d)*s.direction+(dx-s.side)*.68;s.side=dx;s.d=next;s.v=v;
  $('#trackbar input').value=1000*s.d/s.len;
  dirty=true
 }
}
function turnWalk(){
 if(!walkMode())return;
 const s=stroll;

 s.direction*=-1;cam.yaw+=180;s.v=0;
 if(s.direction<0&&s.d<.01||s.direction>0&&s.d>s.len-.01)s.walking=false;
 dirty=true;syncFoot()
}
$('#avatar').onclick=()=>{
 const s=stroll;
 if(!walkMode())return;
 s.show=!s.show;cam.lens=1;cam.tilt=selected===2?11.4:3.8;cam.shiftX=cam.shiftY=0;dirty=true;syncFoot()
};
$('#walk').onclick=()=>enterPath(selected);
function enterPath(i){
 const p=walkReady(i);fly(i,false,p,false,'walk');atPreset=true
}
$('#legs').onclick=()=>{
 const s=stroll;
 if(!s.walking&&((s.direction<0&&s.d<.08)||(s.direction>0&&s.d>s.len-.08)))turnWalk();
 s.walking=!s.walking;syncFoot()
};
$('#turnWalk').onclick=turnWalk;
$('#trackbar input').oninput=e=>{
 const s=stroll;s.d=s.len*e.target.value/1000;s.v=0;s.walking=false;s.step=0;dirty=true;syncFoot()
};
window.addEventListener('keydown',e=>{
 if(overPanel||e.ctrlKey||e.metaKey||e.altKey||!walkMode())return;
 let k=e.key.toLowerCase();
 if(k===' '&&e.target.tagName!=='INPUT'){e.preventDefault();if(!e.repeat)$('#legs').click();return}
 if(!['shift','w','s','a','d'].includes(k))return;
 e.preventDefault();stroll.keys.add(k);if(k!=='shift'&&stroll.walking){stroll.walking=false;syncFoot()}
});
window.addEventListener('keyup',e=>stroll.keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>stroll.keys.clear());
