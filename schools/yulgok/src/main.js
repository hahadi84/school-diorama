import {T,scene,Model,v,min,max,clamp} from './model.js'
import {school,updateBoard} from './school.js'
import {yard} from './yard.js'
import {town} from './town.js'
import {landscape} from './green.js'
import {weather,state,names,clockText} from './weather.js'
import {cam,$,notify,resizeCamera,stepCamera,fly,pathMode} from './camera.js'
import {ui,tick,pins} from './ui.js'
import {activity} from './life.js'
const nextFrame=()=>new Promise(done=>requestAnimationFrame(done))
async function start(){
 const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,powerPreference:'high-performance',alpha:false})
 renderer.outputColorSpace=T.SRGBColorSpace
 let reduced=false
 const size=()=>{
  const density=reduced?min(1.25,devicePixelRatio):min(2,max(1.5,devicePixelRatio))
  renderer.setPixelRatio(min(density,Math.sqrt((reduced?1720000:3770000)/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight,false);resizeCamera()
 }
 size()
 const load=async n=>{document.querySelector('progress').value=n;await nextFrame()}
 await load(.14)
 const m=new Model()
 school(m);const turf=yard(m);await load(.31)
 town(m);await load(.44)
 const leaves=landscape(m);m.end();await load(.64)
 const life=activity(),light=weather(renderer,leaves,turf)
 ui(save);window.addEventListener('resize',size)
 const initialView=()=>({
  '#parking-entrance':'parkingEntrance',
  '#parking-stairs':'parkingStairs',
  '#parking-landing':'parkingLanding','#parking-led':'parkingLED',
  '#terrain':'gradeView','#fence':'fenceView','#verge':'vergeView','#back-wall':'backWallView',
  '#back-street':'backStreet','#houses':'houses','#field-side':'backInside'
 })[location.hash]||'wide'
 fly(initialView(),0)
 window.addEventListener('hashchange',()=>fly(initialView()))
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
 let prev=performance.now(),sec=0,shadow=-1,slow=0,boardTime=0
 document.addEventListener('visibilitychange',()=>{prev=performance.now()})
 function draw(n){
  const dt=clamp((n-prev)/1000,.001,.32)
  // Adapt after sustained slow frames, ignoring the initial shader compilation.
  // Photo export keeps its own resolution regardless of the animation budget.
  if(!reduced&&state.playing&&sec>.5){
   slow=dt>.063?slow+1:max(0,slow-1)
   if(slow>=8){reduced=true;size()}
  }
  prev=n;sec+=dt;tick(dt)
  let dist=stepCamera(n,dt)
  light(sec,dist);life(dt);pins()
  if(state.playing)boardTime+=dt*state.rate
  updateBoard(boardTime,reducedMotion.matches)
  if(state.playing&&n-shadow>(reduced?108:58)){renderer.shadowMap.needsUpdate=true;shadow=n}
  renderer.render(scene,cam)
 }
 function save(){
  const dim=renderer.getDrawingBufferSize(new T.Vector2())
  const scale=clamp(2688/dim.x,1,reduced?3:2)
  const ratio=renderer.getPixelRatio()
  try{
   renderer.setPixelRatio(min(ratio*scale,Math.sqrt(8080000/(innerWidth*innerHeight))))
   renderer.render(scene,cam)
   renderer.domElement.toBlob(blob=>{
    if(!blob){notify('장면 저장을 다시 시도해 주세요');return}
    const a=document.createElement('a'),url=URL.createObjectURL(blob)
    a.download='율곡초_'+names[state.season]+'_'+clockText(state.minute).replace(':','')+'.png'
    a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
    notify('PNG 사진을 만들었습니다')
   },'image/png')
  }finally{renderer.setPixelRatio(ratio);renderer.render(scene,cam)}
 }
 await load(.81)
 draw(performance.now())
 await load(1)
 $('loader').hidden=true
 prev=performance.now()
 let interactive=0
 const boost=()=>interactive=performance.now()+1350
 for(const event of ['pointerdown','pointerup','wheel','keydown','input','resize','click'])window.addEventListener(event,boost,{passive:true})
 window.addEventListener('pointermove',e=>{if(e.buttons)boost()},{passive:true})
 const render=n=>{
  const delay=(n<interactive||pathMode)?0:state.playing||state.ticking?30:46
  if(!document.hidden&&n-prev>=delay)draw(n)
  requestAnimationFrame(render)
 }
 requestAnimationFrame(render)
}
start().catch(e=>{
 console.error(e);$('loader').querySelector('p').textContent='3D 화면을 열 수 없습니다. WebGL 2를 지원하는 브라우저로 열어 주세요.'
 document.querySelector('progress').hidden=true
})
