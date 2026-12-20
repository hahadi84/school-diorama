import {T,skyline,v,tau,pi,rad,cos,sin,clamp,hypot,mix,abs,max,min} from './model.js'
import {UPPER,GATE,wonRise,gateRise,laneHeight,laneEdge,laneCenter,lot,straight,parkingStair} from './levels.js'
export const $=id=>document.getElementById(id)
export const north=9.7,cam=new T.PerspectiveCamera(10,1,.2,2000)
// x, y, z, bearing, elevation, design width, design height, optional viewing angle
const scenes={
 wide:[1,6.3,0,22.5,27.8,151,94],
 gradeView:[36,4.1,-1.5,90,16.5,157,77,9],
 // Eye positions for the two views of the retaining wall.
 fenceView:[53.13,1.87,-14.59,159,7.6,0,0,53],
 vergeView:[70.5,wonRise(18)+2.48,18,87,6.1,0,0,52],
 backWallView:[44.6,GATE+2.72,57.55,19,14,0,0,66],
 backStreet:[-14.67,GATE+2.11,58.4,-84,-2,0,0,65],
 houses:[-9,6.6,65.43,179,33,134,49,28],
 backInside:[19.3,2.35,39.76,208,1.3,0,0,55],
 crosswalk:[75.5,1.16+wonRise(-1.5),-1.5,14,32,44,23.5,29],
 frontTraffic:[52.1,1.66+gateRise(52.1,-17.22),-17.22,22,43,47.5,30,24],
 backTraffic:[-6.5,GATE+.79,53.28,12,59,39.4,27.8,24],
 backCross:[-14.02,GATE+.52,56.5,14,57,33,22.5,25],
 gymCross:[22.5,1.35,-15.85,22,36,31,18,25],
 school:[-11,9.7,-23,70,15,66,37,25],
 pitch:[26,2,18,28,41,75,57],
 gym:[36,6,-37,29,24,48,40,32],
 courtLevel:[-17,10.3,-3.6,84,24,83,47],
 wells:[-6.1,2.65,7.3,90,54,49,35,18],
 turnSteps:[-8.58,3.21,-3.24,103,55,21.5,15.5,24],
 straightSteps:[-8.55,2.04,straight.z,90,55,22,21.4,24],
 play:[-19,UPPER+2.2,15,28,31,36,26,29],
 parkingEntrance:[-7,1.48,-22.755,90,2.8,28,10,37],
 parkingStairs:[-5.55,1.61,parkingStair.z+6.95,43,-1.5,0,0,91],
 parkingLanding:[-9.20,2.76,-31.33,70,74,12.5,12.35,32],
 parkingLED:[-5.08,3.26,-22.95,75,5,13.5,6.8,35],
 parking:[8.8,1.35,-21.5,9.7,82,56,39,14],
 lanePlan:[2.4,1.84,9,90,89.98,102,58,10],
 rear:[laneCenter(52)-.77,GATE+2.96-30*sin(9.1*rad),60.02-30*cos(9.1*rad),0,9.1,66,42,70],
 downhill:[laneEdge(49.34)-1.07,laneHeight(49.34)+1.8-30*sin(11*rad),49.34-30*cos(11*rad),0,11,59,36,62],
 gate:[24,6,-16,91,8,61,34,38],
 bridge:[73,4+wonRise(-47.3),-42,163,19,76,46,39],
 top:[2,1,0,north,89.98,161,139],
 entry:[-16,9,-25,75,10,36,22,31],
 gateEye:[-16,5.8,-16,90,-3.4,98,65,53],
 line:[27,5,-22,2,-2.55,95,64,48],
 detail:[3,9,-33,14,18,66,33,24],
 canopy:[35,2,39,36,27,46,29],
 south:[-32,UPPER+4,33,57,22,48,28],
 wood:[-25,11,-26,56,28,166,109],
 jasmine:[-18,UPPER+2.8,19,51,13,35,19],
 back:[-14,UPPER+2,47,-8,13,48,26],
 street:[42,6,-18,122,7,68,40,34],
 plaza:[-6.74,3.33,-9.33,116,55,30.8,21.9,22],
 all:[0,2,0,north,89.99,589,589],
 court:[-17,UPPER+1.7,35,31,38,30,21,26],
}
export let current='wide',pathMode='',aspect=1
export const p={x:0,y:4,z:0,theta:37,pitch:30,span:92,fov:10}
const target={...p}
let flight,tracking=0,routeTime=0,snap=0
export function notify(s,d=2100){
 const el=$('notice');el.textContent=s;el.hidden=false;clearTimeout(snap)
 snap=setTimeout(()=>{el.hidden=true},d)
}
const short=(a,b)=>a+(((b-a)%360+540)%360)-180
function pose(key){
 const [x,y,z,theta,pitch,w,h,fov=10]=scenes[key]
 const tall=innerHeight>innerWidth*1.16
 if(key==='parkingStairs'){
  // Look along the first flight from just inside the yellow fascia.
  const R=8.55,bearing=tall?20:theta,lens=clamp(2/rad*Math.atan(Math.tan(fov*rad/2)/aspect),45,86)
  return {x:x-R*sin(bearing*rad)*cos(pitch*rad),y:y-R*sin(pitch*rad),z:z-R*cos(bearing*rad)*cos(pitch*rad),
    theta:bearing,pitch,span:2*R*Math.tan(lens*rad*.5),fov:lens}
 }
 if(key==='fenceView'||key==='vergeView'||key==='backWallView'||key==='backStreet'||key==='backInside'){
  const R=key==='fenceView'?9:17
  const lens=clamp(2/rad*Math.atan(Math.tan(fov*rad/2)*1.64/aspect),42,83)
  return {x:x-R*sin(theta*rad)*cos(pitch*rad),y:y-R*sin(pitch*rad),z:z-R*cos(theta*rad)*cos(pitch*rad),
    theta,pitch,span:2*R*Math.tan(lens*rad*.5),fov:lens}
 }
 if(key==='lanePlan'&&innerHeight>innerWidth){
  // Match the north-up attachment in portrait; keep both ends clear of the toolbar.
  return {x:5.95,y,z:9.85,theta:north,pitch,span:max(142,57/aspect),fov}
 }
 if(key==='gradeView'){
  if(innerWidth<=650)return {x,y,z:-11.5,theta,pitch:26,span:max(h,174/aspect),fov}
  return {x,y,z,theta,pitch,span:max(h,w/aspect),fov}
 }
 const span=max(h*(tall?1.42:1),w/aspect*(tall?.885:1))
 if(key==='rear'||key==='downhill'){
  const span=min(52,max(30,(key==='rear'?61.5:51)/aspect))
  return {x,y,z,theta,pitch,span,fov:2/rad*Math.atan(span/60)}
 }
 if(key==='gateEye'||key==='line')return {x,y,z,theta,pitch,span:h,fov}
 // Widen the lens on a portrait screen so near buildings stay behind the camera.
 const plan=max(h,w/1.77)
 const lens=fov>14?min(79,2/rad*Math.atan(Math.tan(fov*rad/2)*max(1,span/(1.09*plan)))):fov
 return {x,y,z,theta,pitch,span,fov:lens}
}
function setUI(key){
 skyline.visible=key!=='gradeView'
 current=key;for(let b of $('views').children)b.setAttribute('aria-pressed',String(b.dataset.view===key))
}
function orbitTo(dest,ms=975){
 clearInterval(tracking)
 const start={...p};dest.theta=short(p.theta,dest.theta)
 Object.assign(target,dest)
 if(ms===0){flight=null;Object.assign(p,target);return}
 flight={from:start,to:dest,ms:matchMedia('(prefers-reduced-motion:reduce)').matches?80:ms,t0:performance.now()}
}
export function lastView(){return {...p}}
function restore(a){fly('');orbitTo(a)}
function stop(){
 pathMode='';$('mode').hidden=true;flight=null;setUI('');Object.assign(target,p)
}
export function fly(key,ms=975){
 stop()
 if(!key)return
 setUI(key)
 if(key==='walk'||key==='drone'){
  pathMode=key;routeTime=0;$('mode').hidden=false
  $('mode').firstElementChild.textContent=key==='walk'?'교정 산책':'드론 비행'
  $('stopRoute').setAttribute('aria-label',key==='walk'?'산책 종료':'드론 비행 종료')
  orbitTo(tourPose(0),ms);return
 }
 orbitTo(pose(key),ms)
}
// Eye-level spline along the broad clear apron between the fence and planting.
const gateZ=(lot.gateNorth+lot.south)/2
const alongLane=z=>v(laneEdge(z)-1.05,1.74,z)
const walkCurve=new T.CatmullRomCurve3([v(49,1.7,gateZ),v(37,1.73,gateZ),v(23,1.74,gateZ),v(16.5,1.73,-13.54),v(7,1.76,-13.44),v(.33,1.74,-12.35),alongLane(-4.8),alongLane(5.2),alongLane(15),alongLane(24),alongLane(35),alongLane(46)])
function tourPose(t){
 if(pathMode==='drone')return {...pose('wide'),theta:22.5+t*360,pitch:37+18*sin(t*tau),y:5,span:max(117+11*sin(t*tau),148/aspect)}
 const phase=t*2,tt=phase<1?phase:2-phase,eye=walkCurve.getPointAt(tt)
 eye.y+=laneHeight(eye.z)-.08+gateRise(eye.x,eye.z)
 const th=90+90*clamp((tt-.37)*6)-20*sin(tt*pi)*cos(tt*3*pi)-55*clamp((tt-.83)*6)+180*clamp((phase-.96)*12.5)-180*clamp((phase-1.94)*17)
 const theta=phase<.05?mix(90,th,phase*20):th
 const gradeLook=clamp((eye.z-15)/6)*clamp((48-eye.z)/4)
 const width=2*20*Math.tan(27*rad),pitch=-5.6-2.1*sin(t*tau*3)+gradeLook*(phase<1?-5.4:8.9)
 return {x:eye.x-20*cos(pitch*rad)*sin(theta*rad),y:eye.y-20*sin(pitch*rad),z:eye.z-20*cos(pitch*rad)*cos(theta*rad),theta,pitch,span:width,fov:54}
}
export function stepCamera(now,dt){
 if(flight){
  const t=clamp((now-flight.t0)/flight.ms),s=t*t*(3-2*t)
  for(let k in p)p[k]=mix(flight.from[k],flight.to[k],s)
  if(t===1)flight=null
 }else if(pathMode){
  routeTime+=dt
  Object.assign(p,tourPose((routeTime/(pathMode==='walk'?81:60))%1))
 }else {for(let k in target)p[k]=mix(p[k],target[k],1-Math.exp(-dt*15))}
 let a=p.theta*rad,b=p.pitch*rad,R=p.span/2/Math.tan(p.fov*rad*.5)
 cam.fov=p.fov;cam.aspect=aspect;cam.near=max(.075,R-430,(R-45)*.061);cam.far=R+590
 cam.position.set(p.x+sin(a)*cos(b)*R,max(1.43,p.y+sin(b)*R),p.z+cos(a)*cos(b)*R)
 cam.lookAt(p.x,p.y,p.z);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 $('needle').style.transform='rotate('+(p.theta-north)+'deg)'
 let best=1,u=innerHeight/p.span
 for(let n of [1,2,5,10,20,50,100,200])if(u*n<94)best=n
 $('ruler').textContent=best+' m';$('ruler').nextElementSibling.style.width=u*best+'px'
 return R
}
function interrupted(){if(flight||pathMode||current)stop()}
function zoom(f){
 if(current!=='gradeView'||flight)interrupted()
 target.span=clamp(target.span*f,6,max(650,590/aspect))
}
function pan(dx,dy){
 const angle=target.theta*rad
 const u=p.span/innerHeight,dz=dy/max(.28,sin(p.pitch*rad))
 target.x=clamp(target.x-u*(dx*cos(angle)-dz*sin(angle)),-247,247)
 target.z=clamp(target.z+u*(dx*sin(angle)+dz*cos(angle)),-247,247)
}
function rotate(x,y){
 target.theta-=x*.26
 target.pitch=clamp(target.pitch+y*.21,2.7,89.98)
}
function focal(x,y){
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),cam)
 const pt=ray.ray.intersectPlane(new T.Plane(v(0,1,0),-p.y),v())
 if(!pt)return
 stop();orbitTo({...p,x:clamp(pt.x,-245,245),z:clamp(pt.z,-245,245),span:max(6,p.span*.48)},580)
}
export function resizeCamera(){
 aspect=innerWidth/innerHeight
 if(current&&!pathMode)fly(current,0)
}
export function controls(){
 const el=$('world'),points=new Map()
 let last=0,lastx=0,lasty=0,drag=0,start,prior={...p}
 for(const b of $('views').children)b.onclick=()=>{if(pathMode===b.dataset.view){restore(prior);return}if(!pathMode)prior={...p};fly(b.dataset.view)}
 $('stopRoute').onclick=()=>restore(prior)
 $('plus').onclick=()=>zoom(.73);$('minus').onclick=()=>zoom(1/.73)
 $('north').onclick=()=>{stop();orbitTo({...p,theta:north},550)}
 el.oncontextmenu=e=>e.preventDefault()
 el.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.045:.00116),-.51,.51)))},{passive:false})
 el.onpointerdown=e=>{
  el.setPointerCapture(e.pointerId);el.classList.add('drag')
  start=performance.now();points.set(e.pointerId,[e.clientX,e.clientY]);drag=points.size>1?75:0
 }
 el.onpointermove=e=>{
  if(!points.has(e.pointerId))return
  const [x,y]=points.get(e.pointerId),dx=e.clientX-x,dy=e.clientY-y
  drag+=hypot(dx,dy);points.set(e.pointerId,[e.clientX,e.clientY])
  if(drag<1.4)return
  if(current!=='gradeView'||flight||points.size!==2)interrupted()
  if(points.size===2){
   let [a,b]=[...points.entries()].find(t=>t[0]!==e.pointerId)[1]
   let d=hypot(a-x,b-y);if(d>6)zoom(clamp(d/max(5,hypot(a-e.clientX,b-e.clientY)),.67,1.5))
   pan(dx*.5,dy*.5)
  }else if(e.buttons&6||e.shiftKey)pan(dx,dy)
  else rotate(dx,dy)
 }
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{
  if(!points.has(e.pointerId))return
  points.delete(e.pointerId);if(!points.size)el.classList.remove('drag')
  let t=performance.now()
  if(drag<6&&t-start<400&&e.type==='pointerup'){
   if(t-last<340&&hypot(lastx-e.clientX,lasty-e.clientY)<29){focal(e.clientX,e.clientY);last=0}
   else {last=t;lastx=e.clientX;lasty=e.clientY}
  }
 }
 window.addEventListener('keydown',e=>{
  if($('sheet').open||e.altKey||e.metaKey||e.ctrlKey||e.target.tagName==='INPUT')return
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('move').click()}
  if(e.code==='KeyT')$('timelapse').click()
  if(e.key==='Escape'&&pathMode)restore(prior)
  if(e.key==='+'||e.key==='=')zoom(.83)
  if(e.key==='-')zoom(1.21)
  if(e.key==='Home')fly('wide')
  if(e.key.startsWith('Arrow')){
   interrupted();const dx=({ArrowLeft:-1,ArrowRight:1})[e.key]||0,dy=({ArrowUp:1,ArrowDown:-1})[e.key]||0
   if(e.shiftKey)pan(dx*32,dy*32);else rotate(-dx*24,dy*20)
  }
 })
}
