import assert from 'node:assert/strict'
import {through,roadTrips,walks,phaseAt,loop} from './src/commute.js'
import {lot,parallelBays,UPPER,GATE,wonRise,rearWalkY,curbParking,shuttle} from './src/levels.js'
const {abs,cos,sin,hypot,PI}=Math
const parked=lot.rows.flatMap(({x,z,w,occupied,parallel})=>occupied.map(i=>({
 x:x+w*(i+.5),z,yaw:parallel?PI/2:0,id:'parking bay'
})))
for(const i of [0,2,3])parked.push({x:parallelBays.x,z:parallelBays.positions[i],yaw:0,id:'incline bay'})
for(const [x,z,yaw] of curbParking)parked.push({x,z,yaw,id:'39beon-gil parking '+x})
parked.push({...shuttle,id:'shuttle'})
// Separating axes of the two actual headings, including the bus body.
function overlap(a,b){
 const dx=a.x-b.x,dz=a.z-b.z,diff=a.yaw-b.yaw
 if(abs(dx)>11||abs(dz)>11)return false
 const s=abs(sin(diff)),c=abs(cos(diff))
 for(const p of [a,b]){
  const l=p.bus?4.95:2.17,w=p.bus?1.3:.96,other=p===a?b:a
  const o=other.bus?4.95:2.17,j=other.bus?1.3:.96
  if(abs(dx*cos(p.yaw)-dz*sin(p.yaw))>w+o*s+j*c||abs(dx*sin(p.yaw)+dz*cos(p.yaw))>l+o*c+j*s)return false
 }
 return true
}
const gates=new Set(),crossings=[new Set(),new Set()]
// The next pair of drivers swaps paint colours but follows this same timetable.
for(let frame=0;frame<loop*20;frame++){
 const t=frame/20,phase=phaseAt(t)
 const cars=through.map(sample=>sample(t)).filter(Boolean)
 for(const a of cars){
  for(const b of parked)if(overlap(a,b))assert.fail(a.id+' touched '+b.id+' at '+t)
  if(abs(a.x-52)<.29&&abs(a.z+15)<1)gates.add(sin(a.yaw)<0?'front entry':'front exit')
  if(abs(a.z-52)<.29&&abs(a.x+2)<1){
   gates.add(cos(a.yaw)<0?'rear entry':'rear exit')
   assert.ok(abs(a.y-GATE)<.12)
  }
 }
 for(const [i,trip] of roadTrips.entries()){
  const point=trip.sample(t)
  if(point){
   const {z,y,yaw,pitch}=point,half=trip.bus?3:1.39
   for(const k of [-1,1]){
    const wheel=y-k*half*Math.tan(pitch)-.022
    assert.ok(abs(wheel-wonRise(z+k*half*cos(yaw)))<.001)
   }
   cars.push({...point,id:'road '+i,bus:trip.bus})
  }
 }
 for(const [i,a] of cars.entries()){
  for(let j=i+1;j<cars.length;j++)if(overlap(a,cars[j]))assert.fail(a.id+' touched '+cars[j].id+' at '+t)
  if(phase.walk&&a.x>64&&a.x<88){
   const fromZebra=Math.min(abs(a.z+.16),abs(a.z+33.64))
   assert.ok(fromZebra>2.28+(a.bus?4.95:2.17),'Blocked zebra '+a.id+' at '+t)
  }
 }
 for(const leave of [false,true]){
  const pupils=walks.map(w=>w.sample(t,leave)).filter(Boolean),seen=crossings[+leave]
  for(const [idx,b] of pupils.entries()){
   assert.ok(Number.isFinite(b.x+b.z+b.y+b.step+b.yaw)&&b.y> -4.45&&b.y<UPPER+.12)
   if(b.kind==='rear'&&b.z>31&&b.z<49)assert.ok(abs(b.y-rearWalkY(b.z)-.022)<.001)
   if(b.x>64&&b.x<88){
    assert.ok(abs(b.y-wonRise(b.z)-.096)<.001)
    assert.ok(phase.walk,'Crossing on red at '+t)
    assert.ok(abs(b.z+.16)<2.28||abs(b.z+33.64)<2.28)
    assert.ok((leave?1:-1)*sin(b.yaw)>.5)
    if(abs(b.x-76)<.25)seen.add(b.kind)
   }
   if(b.kind==='rear'&&abs(b.z-58.65)<.2){
    assert.ok(abs(b.x+17.28)<1.8)
    seen.add('rear')
   }
   if(b.stairs)seen.add(b.kind+' steps')
   for(const a of [...cars,...parked]){
    const dx=b.x-a.x,dz=b.z-a.z
    if(abs(dx)>8||abs(dz)>8)continue
    if(abs(dx*cos(a.yaw)-dz*sin(a.yaw))<(a.bus?1.67:1.38)&&abs(dx*sin(a.yaw)+dz*cos(a.yaw))<(a.bus?5.36:2.6))
     assert.fail(b.kind+' reached '+a.id+' at '+t)
   }
   for(let j=idx+1;j<pupils.length;j++){
    const c=pupils[j]
    if(abs(b.y-c.y)<.5&&hypot(b.x-c.x,b.z-c.z)<.53)assert.fail('Pupils overlap at '+t)
   }
  }
 }
}
assert.deepEqual(gates,new Set(['front entry','front exit','rear entry','rear exit']))
for(const routes of crossings)assert.deepEqual(routes,new Set(['turn','steps','gym','rear','turn steps','steps steps']))
console.log('OK • 등하교 양방향 108초, 0.05초 간격으로 학생과 차량 간격, 신호, 계단 두 곳과 정·후문 출입 검사')
