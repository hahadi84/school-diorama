import {T,Model,scene,pi,tau,sin,cos,abs,min,max,hypot,clamp,mix,pick,tint,random,r,v,cube,solid,sphere,lights,steel,trim,white,black,plain,caption,fenceMat} from './model.js'
import {UPPER,wonRise,gateRise,laneHeight,walk,coveredBays,lot,laneEdge,parallelBays,shopFloor,roadRise,curbParking,shuttle} from './levels.js'
import {state,period} from './weather.js'
import {walks,through,roadTrips,phaseAt,smooth,mod,loop} from './commute.js'
import {showSignals} from './town.js'
import {gateOpening} from './rear.js'
// Bake parts of all actors into a small number of instance buffers. Bones are
// real hinges in object space; only transforms need updating during playback.
class Cast {
 constructor(){this.rig=new T.Group();this.list=[];this.buckets=new Map()}
 bake(joint,build){
  const model=new Model()
  build(model)
  for(let [key,b] of model.batches){
    if(!this.buckets.has(key))this.buckets.set(key,{...b,links:[]})
    for(let i=0;i<b.ms.length;i++)this.buckets.get(key).links.push({joint,m:b.ms[i],color:b.cs[i]})
  }
 }
 pose(x,z,y=0,angle=0){
  const group=new T.Object3D()
  this.rig.add(group);group.position.set(x,y,z);group.rotation.y=angle;return group
 }
 hinge(p,x,y,z){let joint=new T.Object3D();p.add(joint);joint.position.set(x,y,z);return joint}
 finish(){
  for(let {links,geo,mat,cast} of this.buckets.values()){
   let mesh=new T.InstancedMesh(geo,mat,links.length)
   mesh.castShadow=cast;mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   for(let i=0;i<links.length;i++)mesh.setColorAt(i,links[i].color)
   scene.add(mesh);this.list.push([links,mesh])
  }
 }
 update(){
  this.rig.updateMatrixWorld()
  const work=new T.Matrix4()
  for(let [links,mesh] of this.list){
   for(let i=0;i<links.length;i++){
    const b=links[i];mesh.setMatrixAt(i,work.multiplyMatrices(b.joint.matrixWorld,b.m))
   }
   mesh.instanceMatrix.needsUpdate=true
  }
 }
}
const tire=new T.CylinderGeometry(.5,.5,1,14).rotateZ(pi*.5)
const paints=[0xf7f5e9,0xaaaeb1,0xf7f8f4,0x3b414b,0x345c76,0xf7f7f7,0x48545e,0xef723e,0x9aa3ab,0x273239,0x92babb]
const darkGlass=0x27404f
function car(m,c,{detail=true,moving=false,rolling=false}={}){
 m.blob(0,.013,0,3.36,6.5,2)
 m.box(0,.29,0,1.79,.57,4.25,c);m.box(0,.85,0,1.69,.13,4.08,c)
 m.box(0,.94,-.2,1.59,.51,2.19,darkGlass)
 m.box(0,1.43,-.22,1.63,.11,2.18,c)
 m.shape(cube,0,1.19,1.18,1.57,.094,.805,darkGlass,0,solid,true,.735)
 m.shape(cube,0,1.19,-1.47,1.56,.093,.67,darkGlass,0,solid,true,-.9)
 for(let k of [-1,1]){
  if(!rolling)for(let j of [-1,1]){
   m.shape(tire,k*.852,.323,j*1.39,.213,.637,.637,0x172128)
   if(detail)m.shape(tire,k*.967,.323,j*1.39,.031,.35,.35,0xb8c3ce)
  }
  for(let u of [-1.25,-.23,.847])m.box(k*.805,.91,u,.077,.54,.077,c)
  m.box(k*.57,.69,2.13,.51,.175,.047,0xfff4b1,0,moving?lights:solid)
  m.box(k*.64,.673,-2.141,.4,.204,.059,0xc83c2c)
  if(detail){m.box(k*.91,.946,.9,.19,.132,.196,c);m.box(k*.897,.59,0,.04,.067,2.69,tint(c,.72))}
 }
 if(detail){
  m.box(0,.46,2.137,1.22,.163,.051,black)
  m.box(0,.45,2.167,.42,.13,.031,trim)
  m.box(0,.43,-2.154,.42,.13,.028,trim)
 }
}
function coach(m){
 m.blob(0,.022,0,4.1,11,2)
 m.box(0,.39,0,2.46,2.55,9.81,0x3f9b9c)
 m.box(0,1.09,0,2.48,1.88,9.82,white)
 m.box(0,1.47,0,2.51,1.1,9.89,0x284451)
 m.box(0,2.97,-1,1.81,.28,4.52,0xd2dedb)
 m.plate(0,2.714,4.948,2.13,.43,caption('강 릉 시 내','#fff8c3','#234446',5))
 for(let k of [-1,1]){
  for(let i=-4;i<5;i++)m.box(k*1.258,1.46,i*1.08,.038,1.12,.093,black)
  for(let j of [-1,1]){
   m.shape(tire,k*1.15,.45,j*3,.261,.91,.91,0x212328)
   m.shape(tire,k*1.29,.45,j*3,.048,.53,.53,0xb9c1b9)
  }
  m.box(k*.93,.73,4.931,.42,.17,.051,0xffebb0,0,lights)
 }
}
// Vehicles passing both gates have steered front axles, rolling hub spokes,
// independent brake lamps and direction indicators.
const stopLamp=new T.MeshBasicMaterial({color:0xff351c}),indicator=new T.MeshBasicMaterial({color:0xffb11b})
function motor(pool,paint,bus=false,gates=false){
 const root=pool.pose(0,0),brakes=pool.hinge(root,0,0,0),wheels=[],signals=[]
 pool.bake(root,m=>bus?coach(m):car(m,paint,{moving:true,rolling:gates}))
 pool.bake(brakes,m=>{
  for(const k of [-1,1])m.box(k*(bus?.88:.64),bus?.79:.681,bus?-4.926:-2.18,.35,.172,.038,stopLamp)
  if(!bus)m.box(0,1.374,-1.31,.36,.052,.067,stopLamp)
 })
 if(gates)for(const k of [-1,1]){
  const lamp=pool.hinge(root,0,0,0)
  signals.push([k,lamp])
  pool.bake(lamp,m=>{
   for(const dir of [-1,1])m.box(k*.819,.68,dir*2.177,.128,.155,.064,indicator)
  })
  for(const front of [-1,1]){
   const axle=pool.hinge(root,k*.852,.323,front*1.39)
   const wheel=pool.hinge(axle,0,0,0)
   wheels.push([front,axle,wheel])
   pool.bake(wheel,m=>{
    m.shape(tire,0,0,0,.213,.637,.637,0x172128)
    m.shape(tire,k*.115,0,0,.031,.39,.39,0x55626e)
    for(let i=0;i<5;i++)m.bar(k*.136,0,0,k*.136,.169*cos(tau*i/5),.169*sin(tau*i/5),.036,0xd2d8d5,true)
    m.shape(tire,k*.14,0,0,.042,.13,.13,steel)
   })
  }
 }
 return sample=>{
  root.scale.setScalar(sample?1:0)
  if(!sample)return
  const {x,y,z,yaw,pitch=0,brake,blink,steering,s}=sample
  root.position.set(x,y,z)
  root.rotation.set(pitch,yaw,0,'YXZ')
  brakes.scale.setScalar(brake?1:0)
  for(const [k,lamp] of signals)lamp.scale.setScalar(blink===k?1:0)
  for(const [front,axle,wheel] of wheels){
   if(front>0)axle.rotation.y=steering*.61
   wheel.rotation.x=s/.3185
  }
 }
}
const shirts=[0x2197b0,0xffc138,0xe65e46,0x476bb4,0x72ad59,0xbee3f6,0xff9fa3,0x9776b8,0xf4efdb]
function person(pool,i,jersey=null,commuting=false){
 const actor=pool.pose(0,0),body=pool.hinge(actor,0,.62,0),skin=pick([0xebad7e,0xffcda5,0xf6c499,0xe8ae82]),hair=pick([0x2e211e,0x382622,0x1b1819]),shirt=jersey||pick(shirts)
 const trousers=pick([0x263952,0x2b3143,0x566076,0x526991]),h=r(.94,1.13)
 const head=pool.hinge(body,0,.44,0)
 let legs=[],arms=[],knees=[]
 pool.bake(actor,m=>m.blob(0,.003,0,.84,.56,1))
 pool.bake(body,m=>{
  m.ball(0,.208,0,.427,.586,.321,shirt);m.box(0,.021,0,.353,.299,.264,shirt)
  m.cyl(0,.433,0,.079,.117,skin)
 })
 pool.bake(head,m=>{
  m.ball(0,.247,0,.398,.424,.409,skin)
  m.ball(0,.33,-.04,.426,.335,.417,hair)
  m.ball(0,.265,-.13,.406,.312,.269,hair)
  if(i%4===1)m.ball(0,.189,-.221,.19,.35,.16,hair)
  if(!jersey&&i%3===2){m.ball(0,.411,0,.466,.21,.466,shirt);m.ball(0,.372,.165,.399,.054,.278,shirt)}
  for(let d of [-1,1])m.ball(.075*d,.233,.194,.026,.036,.021,0x39251d)
 })
 if(!jersey&&(commuting||i%4!==1))pool.bake(body,m=>{
  const pack=pick(shirts)
  m.box(0,.072,-.215,.306,.34,.146,pack)
  m.box(0,.094,-.3,.215,.157,.064,0x426584)
  if(commuting){
   for(const k of [-1,1])m.bar(k*.123,.389,.003,k*.145,.092,.13,.042,0x384761,true)
   m.box(0,.19,-.337,.178,.024,.015,0xffdb6c)
   m.box(0,.287,-.299,.107,.046,.019,white)
  }
 })
 for(let k of [-1,1]){
  const leg=pool.hinge(body,.098*k,-.018,0),arm=pool.hinge(body,.201*k,.38,0),knee=pool.hinge(leg,0,-.276,0)
  pool.bake(arm,m=>{m.ball(.031*k,-.101,0,.137,.286,.131,shirt);m.bar(k*.048,-.19,0,k*.067,-.39,.061,.1,skin);m.ball(.063*k,-.377,.059,.113,.123,.113,skin)})
  pool.bake(leg,m=>m.bar(0,.03,0,0,-.29,0,.152,trousers))
  pool.bake(knee,m=>{m.bar(0,0,0,0,-.261,0,.123,jersey?skin:trousers);m.ball(0,-.257,.041,.155,.136,.259,white);m.box(0,-.314,.048,.133,.045,.224,black)})
  legs.push(leg);arms.push(arm);knees.push(knee)
 }
 return function pose(on,x,y,z,rot,t,pace=1,jump=0,scale=1,look=0,stairs=false){
  actor.scale.setScalar(on?h*scale:0)
  if(!on)return
  actor.position.set(x,y,z);actor.rotation.y=rot
  head.rotation.y=look;head.rotation.x=stairs?.19:.035*cos(t)*pace
  body.rotation.y=sin(t)*.071*pace
  body.position.y=.635+abs(sin(t))*.043*pace+jump*.22;body.rotation.x=pace*.083
  for(let j=0;j<2;j++){
   let stride=sin(t+pi*j)*pace
   legs[j].rotation.x=stride*(stairs?.31:.47)-.09-(stairs?.16:0)
   knees[j].rotation.x=.11+max(0,-cos(t+pi*j))*(stairs?1.04:.58)*pace
   arms[j].rotation.x=-stride*.54-.12-jump*2.4
  }
 }
}
function court(){
 const group=new T.Group(),m=new Model(group)
 m.box(-17,.076,35.4,9.44,.024,16.9,0x59a698)
 m.box(-17,.1,35.4,8.59,.023,16.16,0xe1a578)
 for(let d of [-1,1]){
  m.box(-17+d*4.21,.124,35.4,.084,.01,16.17,white)
  m.box(-17,.124,35.4+d*8,8.53,.01,.083,white)
  m.cyl(-17+d*4.5,.115,35.4,.085,2.23,0x3c647e)
  m.cyl(-17+d*4.5,.115,35.4,.151,1.45,0x3384bd)
 }
 m.box(-17,2.183,35.4,9,.085,.053,white)
 m.plate(-17,1.79,35.4,9,.79,fenceMat(0x142434,false))
 m.end();group.position.y=UPPER-.04;scene.add(group);return group
}
// Two pairs pass on the upper walk during breaks. Turn around in the
// open areas at either end, away from the steps and the flag standards.
function walkPlaza(set,i,t,visible){
 const x=(walk.west+walk.east)/2,radius=i%2?1.16:.39
 const a=-20.9,b=4.46,len=b-a,half=len+pi*radius
 const u=(t*1.18+(i<2?-5.87-a:b+2.78+half)+(i%2)*.39)%(2*half)
 const dir=u<half?1:-1,d=u%half
 const theta=max(0,d-len)/radius
 const z=dir>0?a+min(d,len):b-min(d,len)
 set(visible,x+dir*radius*cos(theta),UPPER+.01,z+dir*radius*sin(theta),dir>0?-theta:pi-theta,t*5.91+i,.85)
}
export function activity(){
 const pool=new Cast(),parking=new Model()
 const motion=[],players=[],pedestrians=[],team=[]
 for(const {x,z,w,occupied,parallel} of lot.rows)for(const k of occupied){
  const heading=parallel?pi/2:k%2?0:pi
  parking.local(x+w*(k+.5),parallel?.029:.045,z,heading,()=>car(parking,parallel?0xf1f1e9:pick(paints)))
 }
 for(let k=coveredBays.count-1;k>=0;k--){
  const {x,edge,pitch}=coveredBays
  parking.local(x,.04,edge-(k+.5)*pitch,pi/2,()=>car(parking,pick(paints)))
 }
 for(let [x,z,w] of [[137,35,73],[130,92,59],[135,-63,69],[132,-144,63]]){
  for(let i=0;i<w/2.64-1;i++)for(let k of [-1,1])if(random()<.59)parking.local(x-w/2+1.3+2.6*i,.03,z+k*5.62,k===1?pi:0,()=>car(parking,pick(paints),{detail:false}))
 }
 // Place wheels normal to the sloping driveway.
 for(let [j,color] of [[3,0xfaf9f1],[2,0xa5acb3],[0,0xeeeeeb]]){
  const z=parallelBays.positions[j]
  parking.local(parallelBays.x,laneHeight(z)+.014,z,0,()=>{
   const angle=Math.atan((laneHeight(z+1)-laneHeight(z-1))*.5)
   parking.transform.multiply(new T.Matrix4().makeRotationX(-angle))
   car(parking,color)
  })
 }
 // Recessed forecourts keep the complete walking route and the
 // crossing visible. One car is under the wood-clad overhang.
 for(const [x,z,yaw,color] of curbParking)parking.local(x,shopFloor+(z>66?.055:.008),z,yaw,()=>car(parking,color))
 for(const [x,z,color] of [[-52.83,93.98,0x364550],[-50.39,93.98,0xbfbdbc],[-28.43,93.98,0xe1e2e1],[-26,93.98,0xefedeb],[20.44,93.98,0x343b42],[22.88,93.98,0xd2dbdf]]){
  parking.local(x,.049,z,pi,()=>car(parking,color,{detail:false}))
 }
 // The academy shuttle has a raised cabin and amber beacons.
 parking.local(shuttle.x,roadRise(shuttle.x)+.027,shuttle.z,shuttle.yaw,()=>{
  const yellow=0xffb924
  car(parking,yellow)
  parking.box(0,.93,-.345,1.76,1.12,3.47,yellow)
  parking.box(0,1.16,1.52,1.605,.71,.056,darkGlass)
  parking.box(0,1.09,1.47,1.73,.067,.127,yellow)
  parking.box(0,1.86,1.46,1.73,.11,.145,yellow)
  parking.box(0,1.11,-2.098,1.583,.651,.041,darkGlass)
  for(let k of [-1,1]){
   for(let j=0;j<3;j++)parking.box(k*.89,1.156,-1.49+j*1.134,.034,.717,1.048,darkGlass)
   for(let z of [-1.86,1.23])parking.ball(k*.714,2.074,z,.175,.173,.163,0xf07c17)
   parking.box(k*.724,.842,-2.14,.137,.63,.049,0xbc452e)
  }
  for(const s of [-1,1])parking.plate(0,1.954,s<0?-2.11:1.548,.85,.145,caption('어린이 보호','#ffffff','#39536d',5.8),s<0?pi:0)
 })
 parking.end()
 for(const trip of roadTrips){
  const drive=motor(pool,pick(paints),trip.bus)
  motion.push(t=>drive(trip.sample(t)))
 }
 const cars=through.map((sample,i)=>{
  const drive=motor(pool,[0xe8eff3,0x718895,0xe78143,0x94b7c4][i],false,true)
  return (t,on)=>drive(on&&sample(t))
 })
 const students=walks.map(({sample},i)=>{
  const set=person(pool,i+56,null,true)
  return (t,visible,out)=>{
   const a=visible&&sample(t,out)
   if(!a){set(false);return}
   const pace=clamp(a.speed/1.47,0,1.1)
   const look=a.wait?.47*sin(t*2.35+i):.075*sin(t*1.7+i)
   set(true,a.x,a.y,a.z,a.yaw,a.step+i*.51,pace,0,a.scale,look,a.stairs)
  }
 })
 for(let k=0;k<16;k++)players.push(person(pool,k))
 for(let k=0;k<12;k++)pedestrians.push(person(pool,k+18))
 for(let k=0;k<6;k++)team.push(person(pool,k,k%2?0x2484b7:0xec6348))
 const net=court(),ball=pool.pose(0,0),vb=pool.pose(0,0)
 pool.bake(ball,m=>m.ball(0,0,0,.344,.344,.344,0xffecd4))
 pool.bake(vb,m=>m.ball(0,0,0,.37,.37,.37,0xffcf40))
 pool.finish()
 let t=0,previous=''
 return dt=>{
  const phase=period(state.minute),day=state.minute>470&&state.minute<995
  const arrive=phase==='등교',leave=phase==='하교',busy=arrive||leave
  const gateDay=state.minute>=420&&state.minute<1120
  const stamp=[phase,state.volley,day,gateDay,state.minute>395,state.minute>=1240,state.trafficTime].join('/')
  if(!state.playing&&stamp===previous)return
  if(state.playing){
   t+=dt*state.rate
   state.trafficTime+=dt*state.rate
  }
  previous=[phase,state.volley,day,gateDay,state.minute>395,state.minute>=1240,state.trafficTime].join('/')
  const clock=state.trafficTime,s=mod(clock,loop)
  showSignals(phaseAt(clock))
  const open=smooth((s-65)/4)*smooth((93-s)/4)
  gateOpening(gateDay?open:0,gateDay?1:0)
  for(const fn of motion)fn(clock)
  for(const fn of cars)fn(clock,gateDay)
  for(const fn of students)fn(clock,busy,leave)
  const active=day&&['중간 놀이','쉬는 시간','점심시간','방과 후','등교'].includes(phase)
  const volley=state.volley||phase==='방과 후'&&day
  net.visible=volley
  const kick=(1-cos(t*1.31))*.5
  ball.position.set(21+kick*15,.249+.81*abs(sin(t*1.31)),17+kick*6);ball.scale.setScalar(active?1:0)
  players.forEach((set,i)=>{
   const a=t*.59+i*3.13
   if(i<2){set(active,20.45+i*16.1,.066,17+i*6,pi*.38+pi*i,t*5,.11+.84*max(0,(i?kick:1-kick)-.62)*2.55);return}
   if(i<11){
    let x=17+((i-2)%3)*10+2.9*sin(a),z=3.9+Math.floor((i-2)/3)*12.92+cos(a)*2.12
    if(i>=5&&i<=7)z+=11
    if(i>=8)z+=9
    set(active,x,.08,z,a+pi/2,t*6+i,.78)
   }else{
    const left=(t*2.6+i*10.3)%92
    set(active,8.27+(i-11)*1.07,.067,42.4-abs(46-left),left<46?0:pi,t*8+i,1.21)
   }
  })
  pedestrians.forEach((set,i)=>{
   if(i>=10){
    const v=mod(t*1.32+(i===10?12:60),94)
    const x=4+abs(47-v),z=-11.8+(i===10?.37:-.37)
    set(day&&!busy,x,gateRise(x,z)+.13,z,v<47?-pi/2:pi/2,t*6.26+i)
    return
   }
   if(i>=6){walkPlaza(set,i-6,t,active&&!busy);return}
   if(i<3){
    const a=t*.32+i*2.23
    set(active,-18.38+sin(a)*.98,UPPER+.02,14.76+cos(a)*5.1,Math.atan2(2*cos(a),-5.1*sin(a)),t*6+i,.74)
   }else{
    const l=(i*12+t*1.35)%64
    set(state.minute>395&&state.minute<1240,76+abs(l-32)-16,6.735+wonRise(-47.3),-47.17+(i%2-.5),l<32?-pi/2:pi/2,t*6+i,.87)
   }
  })
  let u=t/1.495,step=Math.floor(u),fraction=u-step
  const target=i=>[-19.87+2.88*(i%3),35.4+(i%2?4.38:-4.38)]
  let a=target(step),b=target(step+1)
  vb.scale.setScalar(volley?1:0)
  vb.position.set(mix(a[0],b[0],fraction),UPPER+1.826+10.876*fraction*(1-fraction),mix(a[1],b[1],fraction))
  team.forEach((set,i)=>{
   let [x,z]=target(i)
   let hit=max(0,1-Math.min((step+6-i)%6+fraction,(i+6-step%6)%6+1-fraction)*6)
   if(i===(step+1)%6)hit=max(hit,clamp(1-(1-fraction)*5))
   set(volley,x+.17*sin(pi*fraction+i),UPPER+.1,z+(i%2?.23:-.23),i%2?pi:0,u*8+i,.27,.37+hit*.65)
  })
  pool.update()
 }
}
