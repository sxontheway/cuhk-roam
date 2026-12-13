// Illustrations are displayed in their own print viewer. The orbit camera always renders real geometry.
{
 const pages=__PAGES__;
 const album=$('#album'),print=$('#print'),paper=$('#paper'),fingers=new Map();
 let current=0,factor=1,px=0,py=0,press=null;
 function boundPrint(){
  if(!album.open||!print.naturalWidth)return;
  let w=paper.clientWidth,h=paper.clientHeight;
  let unit=min(w/print.naturalWidth,h/print.naturalHeight)*factor;
  let x=max(0,(unit*print.naturalWidth-w)/2),y=max(0,(unit*print.naturalHeight-h)/2);
  px=clamp(px,-x,x);py=clamp(py,-y,y);
  print.style.transform='translate('+px+'px,'+py+'px) scale('+factor+')';
  paper.style.cursor=factor>1?'grab':'zoom-in';
  $('#artScale').textContent=round(factor*100)+'%'
 }
 function scalePrint(n,x=innerWidth/2,y=innerHeight/2){
  let last=factor;factor=clamp(n,1,6);
  px-=(x-innerWidth/2-px)*(factor/last-1);py-=(y-innerHeight/2-py)*(factor/last-1);
  boundPrint()
 }
 function display(n){
  current=(n+pages.length)%pages.length;
  let [i,url]=pages[current];let spot=places[i];
  $('#painting').textContent=spot.name+(i===1?' · 月台':'');
  $('#plate').textContent=fmt(current+1)+' / '+fmt(pages.length)+'　AI 繪製 · 寬景原畫';
  print.alt=spot.name+'插畫';print.src=url;px=py=0;factor=1;
  fingers.clear();press=null;boundPrint()
 }
 print.onload=boundPrint;
 $('#openAlbum').onclick=()=>{
  if(tour||orbit||flight)interrupt();
  overPanel=true;album.showModal();display(max(0,pages.findIndex(q=>q[0]===selected)))
 };
 album.onclose=()=>{overPanel=false;dirty=true;fingers.clear();press=null};
 $('#album [data-close]').onclick=()=>album.close();
 $('#lastPrint').onclick=()=>display(current-1);$('#nextPrint').onclick=()=>display(current+1);
 $('#artScale').onclick=()=>scalePrint(factor>1?1:2);
 $('#visit3d').onclick=()=>{
  let [i]=pages[current];album.close();
  if(i===1){fly(1,false,fromPlatform(),false,'platform');atPreset=true}else fly(i)
 };
 album.onkeydown=e=>{
  if(e.key==='ArrowLeft')display(current-1);
  if(e.key==='ArrowRight')display(current+1);
  if(e.key==='+'||e.key==='=')scalePrint(factor*1.3);
  if(e.key==='-')scalePrint(factor/1.3)
 };
 paper.onwheel=e=>{e.preventDefault();scalePrint(factor*Math.exp(clamp(-e.deltaY*.0016,-.4,.4)),e.clientX,e.clientY)};
 paper.ondblclick=e=>scalePrint(factor>1?1:2,e.clientX,e.clientY);
 paper.onpointerdown=e=>{
  paper.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);
  press=fingers.size===1?[e.clientX,e.clientY]:null
 };
 const pinch=()=>{let [[a,b],[x,y]]=fingers.values();return [hypot(x-a,y-b),(a+x)/2,(b+y)/2]};
 paper.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return;
  let [a,b]=fingers.get(e.pointerId),x=e.clientX,y=e.clientY;
  let old=fingers.size>1&&pinch();fingers.set(e.pointerId,[x,y]);
  if(old){let [d,u,v]=pinch();scalePrint(factor*d/max(1,old[0]),u,v);px+=u-old[1];py+=v-old[2]}
  else{px+=x-a;py+=y-b}
  boundPrint()
 };
 paper.onpointerup=paper.onpointercancel=paper.onlostpointercapture=e=>{
  if(!fingers.delete(e.pointerId))return;
  if(press&&factor===1&&e.type==='pointerup'){
    let dx=e.clientX-press[0],dy=e.clientY-press[1];
    if(abs(dx)>60&&abs(dx)>abs(dy))display(current+(dx<0?1:-1));
    else if(hypot(dx,dy)<5&&e.pointerType==='mouse')scalePrint(2,e.clientX,e.clientY)
  }
  press=null
 };
 window.addEventListener('resize',boundPrint)
}

start();
