// All coordinates below follow the model's kerbs, gate openings and stair
// nosings. This is a repeating miniature choreography, not live traffic data.
import {UPPER,GATE,roadRise,alleyRise,roadHeight,wonRise,gateRise,gatePaving,rearWalkY,laneHeight,lot,straight,turn,steps,crossing} from './levels.js'
const {min,max,abs,hypot,atan2,sin,cos,PI}=Math
const clamp=x=>max(0,min(1,x)),lerp=(a,b,u)=>a+(b-a)*u
export const cycle=54,loop=cycle*2
export const mod=(t,n)=>t-n*Math.floor(t/n)
export const smooth=t=>clamp(t)**2*(3-2*clamp(t))
export function phaseAt(t){
 const s=mod(t,cycle)
 return {walk:s>=1&&s<22,flash:s>17&&s<22&&s%1<.36,signal:s<23||s>=52?0:s<49?2:1}
}
// Fillet each corner with a quadratic. Arc length, rather than spline
// parameter, drives wheels and footsteps through the turns.
function route(points){
 const nodes=[]
 let length=0
 function add(x,z){
  const p=nodes.at(-1)
  if(p){const d=hypot(x-p.x,z-p.z);if(d<.0001)return;length+=d}
  nodes.push({x,z,s:length})
 }
 add(...points[0])
 for(let i=1;i<points.length-1;i++){
  const [x,z,r=1.24]=points[i],a=points[i-1],b=points[i+1]
  const l0=hypot(x-a[0],z-a[1]),l1=hypot(x-b[0],z-b[1])
  const d=min(l0*.49,l1*.49,r)
  const n=max(4,Math.ceil(d*6))
  for(let k=0;k<=n;k++){
   const u=k/n,m=(1-u)**2*d/l0,f=u*u*d/l1
   add(x+(a[0]-x)*m+(b[0]-x)*f,z+(a[1]-z)*m+(b[1]-z)*f)
  }
 }
 add(...points.at(-1))
 function at(x,z){
  let s=0,dist=Infinity
  for(let i=1;i<nodes.length;i++){
   const a=nodes[i-1],b=nodes[i],u=clamp(((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/(b.s-a.s)**2)
   const d=hypot(lerp(a.x,b.x,u)-x,lerp(a.z,b.z,u)-z)
   if(d<dist){dist=d;s=lerp(a.s,b.s,u)}
  }
  return s
 }
 function point(s){
  let i=0,j=nodes.length-1
  while(j-i>1){const k=(i+j)>>1;if(nodes[k].s>s)j=k;else i=k}
  const a=nodes[i],b=nodes[j],u=clamp((s-a.s)/(b.s-a.s))
  return {x:lerp(a.x,b.x,u),z:lerp(a.z,b.z,u)}
 }
 function sample(s,span=.24){
  const a=point(s-span),b=point(s+span)
  return {...point(s),yaw:atan2(b.x-a.x,b.z-a.z)}
 }
 return {at,sample,length}
}
// Monotone distance curve. Repeated stations are real stops, and the
// neighbouring tangents bring each actor smoothly to and from rest.
function timetable(road,keys){
 const marks=keys.map(([t,x,z])=>({t,s:road.at(x,z)}))
 const speed=(a,b)=>(b.s-a.s)/(b.t-a.t)
 for(let i=0;i<marks.length;i++){
  const a=marks[i-1],b=marks[i],c=marks[i+1]
  if(a&&(a.s>b.s+.001||a.t>=b.t))throw Error('Travel marks out of order '+b.t)
  const v=a?speed(a,b):speed(b,c),w=c?speed(b,c):v
  b.v=v*w>0?2*v*w/(v+w):0
 }
 function distance(t){
  let i=1
  while(i<marks.length-1&&marks[i].t<t)i++
  const a=marks[i-1],b=marks[i],dt=b.t-a.t,u=clamp((t-a.t)/dt)
  return lerp(a.s,b.s,u*u*(3-2*u))+dt*u*(1-u)*((1-u)*a.v-u*b.v)
 }
 return {distance,start:marks[0].t,end:marks.at(-1).t}
}
const gateZ=(lot.gateNorth+lot.south)/2
// One pass through the parking aisle at a time. The two cars use opposite
// sides of the alley, then the same free strip beside the parked vehicles.
const lane=[
 [66.38,-249],[66.38,-33.45,5],[55.5,gateZ,5],[16.63,gateZ,5.4],
 [16.63,-25.02,5.4],[-1.85,-25.02,5.6],[-1.85,-6,4],[-1.32,4,4],
 [-1.32,45,3],[-2.08,51.5,3],[-2.08,57.34,4.75],[-69.4,57.34,6],[-69.4,249]
]
const reverseLane=[
 [-69.4,249],[-69.4,59.96,5.8],[-2.08,59.96,6.5],[-2.08,51.5,3],
 ...lane.slice(3,9).reverse(),[55.04,gateZ,4.4],[66.38,-1.85,6.5],[66.38,249]
]
function ground(x,z){
 if(z>51.55&&x<1){
  if(z<56)return lerp(GATE+.042,roadRise(x)+.132,smooth((z-52)/1.1))
  if(x< -65&&z>=64)return alleyRise(z)+.04
  return roadRise(x)+.025
 }
 if(x<1&&z>-12.93)return z>=-11.375?laneHeight(z):lerp(.02,.08,(z+12.93)/1.555)
 if(x>43)return x<64?gatePaving(x,z):wonRise(z)+.003
 return z<lot.gateNorth?.036:.022
}
function carPlan(points,keys,id){
 const road=route(points),{distance,start,end}=timetable(road,keys)
 return t=>{
  const u=mod(t-start,loop*2)+start
  if(u>end)return null
  const s=distance(u),{x,z,yaw}=road.sample(s,.95)
  const dx=sin(yaw),dz=cos(yaw),a=ground(x+dx*1.39,z+dz*1.39),b=ground(x-dx*1.39,z-dz*1.39)
  const speed=(distance(u+.06)-distance(u-.06))/.12
  const bend=sin(road.sample(s+3.8,.9).yaw-road.sample(s-.8,.9).yaw)
  const steering=sin(road.sample(s+1.4,.9).yaw-road.sample(s-1.4,.9).yaw)
  return {x,z,y:(a+b)*.5+.016,yaw,pitch:-Math.atan((a-b)/2.78),s,speed,steering,
   brake:speed<.12||speed>2.2&&(distance(u+.75)-s)/.75<speed-.38,
   blink:abs(bend)>.26&&mod(u,.79)<.405?Math.sign(bend):0,id}
 }
}
const routes=[
 carPlan(lane,[
  [-22,66,-249],[-3,66,-73],[0,66,-48.1],[3.5,66,-39.46],[23,66,-39.46],
  [26,65,-31],[29,57,-17],[31,50,-15],[39,22.75,-15],[42,16.6,-16.1],
  [45,15.6,-24],[49,-.5,-24],[51,-1.85,-20],[56,-1.8,.8],[61.6,-1.32,19.5],
  [65,-1.32,31.4],[70,-1.98,48.65],[72,-2.08,54],[74.2,-6.3,57.34],
  [77.6,-17,57.34],[86.8,-66,57.34],[89,-69,64],[112,-69,249]
 ],'front-in'),
 carPlan(reverseLane,[
  [31,-69,249],[54,-69,65],[56.6,-65,60],[68.1,-24,60],[71,-21.2,60],
  [76,-21.2,60],[78,-17,60],[81.4,-6.6,60],[84.2,-2,54.6],[86,-2,49],
  [91,-1.32,31.4],[94.5,-1.32,19.5],[100,-1.85,1],[105,-1.85,-20],
  [107,-.7,-24],[111,15.54,-24],[114,16.7,-16],[116.8,22.75,-15],
  [123,46,-15],[124.8,49.35,-15],[127,49.35,-15],[129.3,55.2,-14],
  [132.9,66.38,-1.6],[137,66,24],[163,66,249]
 ],'rear-in')
]
export const through=routes.flatMap(fn=>[fn,t=>fn(t+loop)])
// The two directions queue at opposite stop lines. The inside of the
// turning car's slot is left clear through the full signal cycle.
export const roadTrips=[]
for(const side of [-1,1])for(let lane=0;lane<3;lane++)for(let i=0;i<6;i++){
 const n=i%3,outer=side<0&&lane===2,bus=i===2&&lane===2
 if(outer&&i===0)continue
 const offset=i>=3?cycle:0,slow=lane*.4+(side>0?.7:0)
 const x=76+side*(1.95+lane*3.84),line=side>0?5.98:-39.46
 const front=line+side*(n===1?7.65:0)
 const depart=23.16+slow+n*1.65,reach=4.7+n*9+slow
 roadTrips.push({bus,sample(t){
  const u=mod(t-offset+26,loop)-26
  const v=9.86-lane*.32
  let z
  if(n===2)z=line-side*(u-40.2-slow)*v
  else if(u<reach){
   const left=reach-u
   z=front+side*v*(left<4?left*left/8:left-2)
  }else{
   const run=max(0,u-depart)
   z=front-side*v*(run<4?run*run/8:run-2)
  }
  if(abs(z)>(bus?244:248))return null
  const half=bus?3:1.39,a=wonRise(z-side*half),b=wonRise(z+side*half)
  return {x,z,y:(a+b)*.5+.022,pitch:-Math.atan((a-b)/(2*half)),yaw:side>0?PI:0,brake:n!==2&&u>=reach-4&&u<=depart}
 }})
}

// Each walk has a continuous route from the neighbourhood to a real
// entrance. Dismissal follows the same walk in reverse, including all waits.
const south=[
 [148,-9.4],[90.6,-9.4,2.1],[90.6,-.16,1.23],[63.91,-.16,1.27],[53.5,-11.81,2.8],
 [1.39,-11.81,2.14],[1.39,0],[.94,5.9]
]
const lobby=[[-10.28,-12.12,1.9],[-11.54,-20,3],[-16.48,-28.42]]
const corner=[...south.slice(0,6),[1.39,1.05,1.4],[turn.x,1.05,.86],[turn.x,-10.17,.94],[-10.7,-10.17,1.26],...lobby]
const stepsRoute=[...south,[.94,straight.z,1.41],[-15.42,straight.z,1.18],[-15.42,6.67,1.16],[-9.85,5.4,1.37],...lobby]
const north=[
 [144,-24.2],[89.36,-24.2,2],[89.36,-33.64,1.19],[62.58,-33.64,1.34],
 [53.88,-20.86,1.46],[54.03,-19.32,1.5],[54.03,-11.81,1.74],[22.75,-11.81,1.41],[22.75,-18.7,1],
 [22.03,-20.69],[22.03,-30.8],[22.94,-32.79]
]
const rear=[
 [-58,62.43],[-17.28,62.43,1.45],[-17.28,54.56,1.34],[-8.75,54.56,1.08],
 [-8.75,50.82,.35],[-11.4,50.83,.84],[-11.4,30.85,1.8],[-15.54,26.25,1.88],[-15.54,6.85,1.48],[-10.56,4.56,1.35],...lobby
]
const toGate=[[-51,148,-9],[-11,94,-9],[-5,89.5,-.16],[1.66,89.5,-.16],[3,88.1,-.16],[17.53,65,-.16],[18.66,63.19,-.92],[21.1,63.19,-.92],[22.66,62.66,-1.54],[31.2,53.4,-11.81],[62.1,3.2,-11.81]]
const plans=[
 [corner,[...toGate,[69.18,1.39,.76],[74.35,turn.x,1],[85.5,turn.x,-9.15],[89,-10.7,-10.17],[103,-16.48,-28.42]],'turn'],
 [stepsRoute,[...toGate,[69.18,1.39,.76],[82.7,.94,19.5],[87.3,-5.9,19.5],[97.3,-14.85,19.5],[106,-15.02,6.67],[109.6,-9.85,5.4],[133,-16.48,-28.42]],'steps'],
 [north,[[-45,144,-24.2],[-11,94,-24.2],[-3.9,89,-33.64],[1.68,89,-33.64],[3,87.7,-33.64],[17.5,65,-33.64],[18.66,62.38,-33.06],[20.4,62.38,-33.06],[22,61.64,-32.24],[26,56.94,-25.32],[29.5,54,-20.6],[33,54,-20.6],[39.8,53.5,-11.81],[63.1,22.75,-11.81],[69,22.75,-11.81],[74.6,22.75,-18.7],[85.2,22.94,-32.79]],'gym'],
 [rear,[[-26,-58,62.43],[.5,-18,62.3],[3,-17.25,61.56],[6.2,-17.25,61.56],[10.6,-17.25,54.85],[16.4,-8.75,54.5],[19.8,-8.75,51],[22,-11.4,50.95],[58.8,-10.56,4.56],[83.9,-16.48,-28.42]],'rear']
]
function stairTop(dist,foot){
 const run=steps.count*.5*steps.tread
 const rise=clamp((dist+steps.tread*.5)/run)+clamp((dist-run-steps.landing+steps.tread*.5)/run)
 return lerp(foot,UPPER,rise*.5)
}
function soleHeight(kind,x,z){
 if(kind==='rear'){
  if(z<51.87)return rearWalkY(z)+.01
  if(z<52.8)return GATE+.033
  return roadRise(x)+(z>61.16?.095:z>56?.043:.14)
 }
 if(x>=64)return roadHeight(x,z)+(x<=88.15?.084:.126)
 if(kind==='gym'&&x>53&&x<55.6&&z> -19.35&&z< -12.85)return gatePaving(x,z)+.029
 if(x>43)return gateRise(x,z)+(x>52.05?.164:.118)
 if(kind==='gym'&&x<24)return z>-12.95||z<-17?.136:.055
 if(x>2.6)return .118
 if(kind==='turn'&&x<-5.88){
  return stairTop(turn.z-z,steps.foot)
 }
 if(kind==='steps'&&x<-5.65){
  if(z<16.5)return UPPER
  return stairTop(straight.x-x,crossing.level)
 }
 if(z>-10.8&&x>.32&&z<19.03&&kind==='steps')return laneHeight(z)+.156
 if(z<-10.8)return .104
 return laneHeight(z)+.019
}
export const walks=[]
for(const [points,keys,kind] of plans){
 const path=route(points),{distance,start,end}=timetable(path,keys)
 const foot=kind==='turn'?path.at(turn.x,turn.z):kind==='steps'?path.at(straight.x,straight.z):Infinity
 const flight=steps.count*steps.tread*.5
 // Space the waiting rows along the footpath before each crossing.
 const cohorts=kind==='turn'?[0,2.48]:kind==='steps'?[1.28]:kind==='gym'?[.5,2.28]:[0,2.1,9.42]
 for(const [j,shift] of cohorts.entries())for(const side of [-1,1]){
  const delay=shift+(side<0?0:.32+j*.065)
  const copies=Math.ceil((end-start)/cycle)
  for(let k=0;k<copies;k++)walks.push({kind,sample(t,leave=false){
   const age=mod((leave?23.65-t:t)-delay-k*cycle-start,cycle*copies)+start
   if(age>end)return null
   let s=distance(age)
   const space=(stop)=>smooth(1-abs(distance(age)-distance(stop))/6.7)
   if(kind==='rear')s-=j*.99*space(4)
   else{
    s-=shift*.81*space(0)
    s+=(2.79-shift)*.8*space(19)
    if(kind==='gym')s-=j*(space(31)+space(66))
   }
   const p=path.sample(s),speed=(distance(age+.06)-distance(age-.06))/.12
   const lateral=side*(kind==='turn'?.316:.356)
   const x=p.x+lateral*cos(p.yaw),z=p.z-lateral*sin(p.yaw)
   const y=soleHeight(kind,x,z)+.012
   // Keep stride phase continuous through the landings in either direction.
   const climb=clamp((s-foot)/flight)+clamp((s-foot-flight-steps.landing)/flight)
   const stride=s/.665+climb*flight*(1/steps.tread-1/.665)
   const onStairs=climb>0&&climb<2&&climb!==1
   const edge=min(age-start,end-age)
   return {x,z,y,yaw:p.yaw+(leave?PI:0),speed,step:(leave?-stride:stride)*PI,
    stairs:onStairs,scale:smooth(edge/.57),wait:speed<.15,kind}
  }})
 }
}
