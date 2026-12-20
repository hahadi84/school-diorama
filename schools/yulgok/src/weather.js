import {T,scene,v,tau,pi,rad,sin,cos,min,max,mix,clamp,mats,lights,pathLights,paint,Model,r,rand,random,solid,tint} from './model.js'
import {lamps} from './town.js'
import {p,cam,$,notify} from './camera.js'
const env=new T.HemisphereLight(0xfff9ee,0xe5e0df,1.75),sun=new T.DirectionalLight(0xfff3da,2.24)
const fill=new T.DirectionalLight(0xffeedd,.36)
export const state={season:0,minute:510,ticking:false,playing:true,trafficTime:8.5,rate:1,dayLength:120,sequence:false,volley:false}
const solarDays=[102,197,294,355]
export const names=['봄','여름','가을','겨울']
export const clockText=n=>[Math.floor(n/60)%24,Math.floor(n%60)].map(x=>String(x).padStart(2,'0')).join(':')
export const periods=[
 [0,'밤'],[440,'아침'],[500,'등교'],[540,'1교시'],[580,'쉬는 시간'],[590,'2교시'],[630,'중간 놀이'],[650,'3교시'],[690,'쉬는 시간'],[700,'4교시'],[740,'점심시간'],[800,'5교시'],[840,'쉬는 시간'],[850,'6교시'],[890,'하교'],[930,'방과 후'],[1020,'저녁'],[1200,'밤']
]
export function period(t){return periods.findLast(a=>t>=a[0])[1]}
function solar(){
 const day=solarDays[state.season],B=tau*(day-81)/364,lat=37.77*rad,decl=23.44*rad*sin(tau*(day-81)/365)
 const noon=720+4*(135-128.88)-(9.87*sin(2*B)-7.53*cos(B)-1.5*sin(B))
 const H=(state.minute-noon)*pi/720
 const s=sin(lat)*sin(decl)+cos(lat)*cos(decl)*cos(H)
 const x=-cos(decl)*sin(H),z=sin(lat)*cos(decl)*cos(H)-cos(lat)*sin(decl)
 const len=(720/pi)*Math.acos((sin(-.833*rad)-sin(lat)*sin(decl))/(cos(lat)*cos(decl)))
 return {dir:v(x,s,z).applyAxisAngle(v(0,1,0),9.7*rad),height:s,noon,len}
}
export function weather(renderer,leaves,turf){
 scene.add(sun,env,fill,sun.target,lamps)
 fill.position.set(-56,38,-45)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 sun.castShadow=true
 let sh=sun.shadow
 const res=Math.min(innerWidth<720?2048:3072,renderer.capabilities.maxTextureSize)
 sh.mapSize.set(res,res)
 Object.assign(sh.camera,{near:1,far:520,left:-109,right:109,top:109,bottom:-109})
 sh.camera.updateProjectionMatrix()
 sh.bias=-.000065;sh.normalBias=.047;sh.radius=2
 scene.background=new T.Color(0xdce6f5)
 scene.fog=new T.Fog(0xd4e7ed,420,670)
 const sky=new T.Mesh(new T.SphereGeometry(335,36,20),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,depthTest:false,uniforms:{top:{value:new T.Color()},base:{value:scene.background},sun:{value:v()}},
   vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 dir; uniform vec3 top; uniform vec3 base; uniform vec3 sun;
    void main(){vec3 n=normalize(dir); vec3 c=mix(base,top,clamp(n.y*2.,0.,1.));float halo=pow(max(dot(sun,n),0.),60.);
     gl_FragColor=vec4(c+vec3(1.,.85,.55)*(.29*halo+.76*pow(halo,55.)),1.);
     #include <colorspace_fragment>
    }`
 }))
 sky.renderOrder=-100;sky.frustumCulled=false;scene.add(sky)
 const petal=paint(64,64,g=>{g.fillStyle='#fff';g.beginPath();g.ellipse(32,32,28,24,0,0,tau);g.fill()})
 const geo=new T.PlaneGeometry(.125,.084)
 const m=new T.MeshBasicMaterial({map:petal,side:T.DoubleSide,alphaTest:.46})
 const air=new T.InstancedMesh(geo,m,1700),bits=Array.from({length:1700},()=>[r(-55,55),r(0,22),r(-58,60),r(0,20),r(.8,1.52)])
 scene.add(air);air.frustumCulled=false
 const temp=new T.Object3D()
 let old=-1,minute=-1,lum=1
 function updateSky(){
  const {dir,height,noon,len}=solar()
  const daylight=clamp((height+.13)/.4),dusk=clamp(1-Math.abs(height-.015)/.235)
  lum=daylight
  sun.position.copy(dir).setY(max(height,.13)).normalize().multiplyScalar(248)
  sun.intensity=(state.season===3?2.09:2.59)*Math.pow(clamp((height+.04)/.54),.53)
  sun.color.set(0xfff3dd).lerp(new T.Color(0xff9d69),dusk*.91)
  env.color.set(0x98b8fb).lerp(new T.Color(0xf8fbff),daylight)
  env.groundColor.set(0x8e99db).lerp(new T.Color(0xe9dfd5),daylight)
  env.intensity=.385+1.185*daylight
  fill.color.set(0xfff4e3).lerp(new T.Color(0xff9251),dusk)
  fill.intensity=.12+.27*daylight
  scene.background.set(0x1b3057).lerp(new T.Color(0xe1f1fa),daylight).lerp(new T.Color(0xffbb80),.74*dusk)
  sky.material.uniforms.top.value.set(0x101d3a).lerp(new T.Color(0x7dbbeb),daylight).lerp(new T.Color(0xb793b3),.5*dusk)
  sky.material.uniforms.sun.value.copy(dir)
  scene.fog.color.copy(scene.background)
  const night=clamp((.1-height)/.185)
  // The school is closed. Keep the pane texture and frame contrast in
  // ambient skylight, with no artificial light behind the glass.
  for(const mat of mats.schoolGlass)mat.color.setRGB(1-.34*night,1-.17*night,1-.04*night)
  mats.led.color.setScalar(1-.86*night)
  for(const [mat,power] of mats.townGlass)mat.emissive.set(0xffbc67).multiplyScalar(night*power)
  pathLights.emissive.set(0xffe2ae).multiplyScalar(night*.065)
  lights.emissive.set(0xffda93).multiplyScalar(night*2.4)
  lamps.visible=night>.05
  for(let o of lamps.children)if(o.material.transparent)o.material.opacity=night*.24
  $('time').value=clockText(state.minute);$('hours').value=Math.floor(state.minute)
  $('hours').title='강릉 시각 · 일출 약 '+clockText(noon-len)+' · 일몰 약 '+clockText(noon+len)
  $('hours').setAttribute('aria-valuetext',clockText(state.minute))
  $('period').textContent=period(state.minute)
  renderer.shadowMap.needsUpdate=true
 }
 return (sec,dist)=>{
  let S=state.season
  if(S!==old){
   leaves(S)
   for(let [mat,[color,power]] of mats.snow)mat.color.copy(color).lerp(new T.Color(0xf9fbff),S===3?power:0)
   if(turf.userData.snow)turf.userData.snow.value=S===3?1:0
   document.documentElement.dataset.s=S
   for(let b of document.querySelectorAll('[data-season]'))b.setAttribute('aria-pressed',String(+b.dataset.season===S))
   m.color.set([0xffbccd,0xffeeb9,0xe0842d,0xffffff][S])
   m.map=petal;minute=-1;old=S
  }
  if(Math.floor(state.minute)!==minute){minute=Math.floor(state.minute);updateSky()}
  scene.fog.near=max(45,dist+(p.span<160?37:158));scene.fog.far=dist+max(203,p.span*.96)
  sky.position.copy(cam.position)
  air.visible=S!==1&&p.span<205&&(lum>.07||S===3)&&!matchMedia('(prefers-reduced-motion:reduce)').matches
  if(!air.visible)return
  air.count=S===3?1700:S===0?390:340
  for(let i=0;i<air.count;i++){
   const [x,y,z,o,L]=bits[i],k=sec*L+o,g=S===3?1.71:1.08
   temp.position.set(x+sin(k)*.95+cos(k*.417)*3,22-((y+k*g)%22),z+sin(k*.62))
   temp.rotation.set(k*1.8,o,k*.6)
   temp.scale.setScalar(L*(S===2?1.53:1))
   temp.updateMatrix();air.setMatrixAt(i,temp.matrix)
  }
  air.instanceMatrix.needsUpdate=true
 }
}
