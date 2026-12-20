import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Script} from 'node:vm'
const html=readFileSync('dist/index.html','utf8')
assert.ok(html.includes('<title>율곡초의 사계'))
assert.doesNotMatch(html,/<(?:script|img|audio|video)\b[^>]*\bsrc=|<link[^>]+stylesheet/i)
const inline=html.match(/<script>([\s\S]*?)<\/script>/)
assert.ok(inline); new Script(inline[1])
const ids=Array.from(html.split('<script>')[0].matchAll(/ id="([^"]+)"/g),m=>m[1])
assert.equal(new Set(ids).size,ids.length)
const stops=Array.from(html.matchAll(/data-view="([^"]+)"/g),m=>m[1])
assert.equal(stops.length,12)
assert.ok(stops.includes('rear')&&stops.includes('courtLevel'))
// Exercise the actual scene graph and camera without a GPU. Browser QA covers rasterization.
const pixels=(w,h)=>({data:new Uint8ClampedArray(w*h*4)})
const noop=()=>{},gradient=()=>({addColorStop:noop})
const context=new Proxy({getImageData:(x,y,w,h)=>pixels(w,h),createImageData:pixels,createRadialGradient:gradient,createLinearGradient:gradient},{get:(o,k)=>o[k]??noop})
const stub=()=>({children:[],style:{},firstElementChild:{},nextElementSibling:{style:{}},setAttribute:noop,getContext:()=>context})
const dom=new Map(ids.map(id=>[id,stub()]))
globalThis.document={createElement:stub,getElementById:id=>dom.get(id),documentElement:{dataset:{}},querySelectorAll:()=>[]}
globalThis.matchMedia=()=>({matches:false})
globalThis.innerWidth=1280;globalThis.innerHeight=720
const {T,Model,scene,skyline,cylinder,oct,asphalt,mats,lights,pathLights,sphere}=await import('./src/model.js')
const {school,updateBoard}=await import('./src/school.js'),{yard}=await import('./src/yard.js'),{town}=await import('./src/town.js')
const {landscape}=await import('./src/green.js')
const {state,weather,period,clockText}=await import('./src/weather.js')
const {activity}=await import('./src/life.js')
const {resizeCamera,fly,cam,stepCamera}=await import('./src/camera.js')
const m=new Model(); school(m);const turf=yard(m);town(m);const leaves=landscape(m);m.end()
// Probe the rendered box instances, including local transforms. Check both
// sides of the joint, the path, steps, street-level court and red parapets.
const {UPPER,RED_TOP,terrace,steps,GATE,laneHeight,fieldDatum,roadRise,wonRise,gateRise,gatePaving,rearWalkY,boundary,capY,vergeY,bayZ,turn,straight,wells,wallEnd,wallSegments,podium,redFace,walk,plaza,cafeteria,fascia,lot,travel,laneWidth,laneEdge,parallelBays,crossing}=await import('./src/levels.js')
const {coveredBays,parkingStair:ps,parkingWell:well,storeroom}=await import('./src/levels.js')
const boxes=scene.children.filter(obj=>obj.isInstancedMesh&&obj.geometry instanceof T.BoxGeometry)
scene.updateMatrixWorld(true)
const checkHeight=(x,z,expected,from=4.4)=>{
 const probe=new T.Raycaster(new T.Vector3(x,from,z),new T.Vector3(0,-1,0))
 const hit=probe.intersectObjects(boxes,false)[0]
 assert.ok(hit&&Math.abs(hit.point.y-expected)<.014,'Height at '+[x,z]+' was '+hit?.point.y+', expected '+expected)
}
for(const [x,z] of [[-13,14],[-10.95,5],[-7.8,-9.62],[-7.8,-11.37],[-7.8,-11.38],[-9,-19],[-15,35]])checkHeight(x,z,UPPER)
// Probe the actual window frames, handrail, underside of the red face
// and the slabs. Five parallel paths must stay open from plaza to play area.
const solidParts=scene.children.filter(o=>o.isInstancedMesh&&(o.geometry instanceof T.BoxGeometry||[cylinder,oct].includes(o.geometry)))
// Sample the deck and rail in 3D on both sides of the joint.
assert.equal(plaza.east,terrace.east)
assert.equal(plaza.south,terrace.north)
function faceAt(z,y,x,paint){
 const probe=new T.Raycaster(new T.Vector3(.6,y,z),new T.Vector3(-1,0,0))
 const hit=probe.intersectObjects(solidParts,false)[0],face=hit?.point.x
 assert.ok(Math.abs(face-x)<.006,'Front at '+[y,z]+' was '+face+', expected '+x)
 if(paint!==undefined){
  const color=new T.Color()
  hit.object.getColorAt(hit.instanceId,color)
  assert.equal(color.getHex(),paint)
 }
}
for(const z of [-30,-24.8,-13.5,terrace.north-.03,terrace.north+.03,-7.6,-2,6,14]){
 faceAt(z,3.99,fascia,z<terrace.north?0xffce69:undefined)
 faceAt(z,UPPER+1.065,terrace.east-.15+.0345)
}
// The two rows of old posts stay clear. Beyond them are the window frames,
// the new stair and its yellow return, never a pillar in the aisle.
assert.ok(Math.abs(cafeteria.z-(plaza.north+plaza.south)/2)<1e-6)
assert.equal(cafeteria.x,plaza.east-plaza.bayDepth)
assert.ok(cafeteria.walk>1.4 && cafeteria.walk<plaza.bayDepth-2.86-2.18)
assert.ok(html.includes('급식소'))
for(let i=0;i<5;i++){
 const z=-12.11-5.26*i
 if(i!==2)faceAt(z,2,[cafeteria.x,cafeteria.x+.0825,null,cafeteria.x,storeroom.front][i])
 const surface=i<2?.058:ps.foot
 // The fifth rear bay now contains the return flight, probed tread by tread below.
 const aisle=Math.max(z,ps.z+.52)
 checkHeight(plaza.east-5.1,aisle,surface,2.9)
 checkHeight(cafeteria.x+1,aisle,.067,2.9)
 checkHeight(plaza.east-.5,z,surface,2.9)
}
assert.equal(coveredBays.count,3)
assert.ok(coveredBays.edge-coveredBays.count*coveredBays.pitch>cafeteria.z+cafeteria.width/2+.8)
for(let i=0;i<=coveredBays.count;i++)checkHeight(coveredBays.x,coveredBays.edge-i*coveredBays.pitch,.058,2.9)
// Check both leaves, the glazed side panels and the unobstructed central approach.
for(const dz of [-1.35,-.5,0,.5,1.35]){
 const z=cafeteria.z+dz
 faceAt(z,2,cafeteria.x-cafeteria.recess+(dz===0?.098:0))
 checkHeight(cafeteria.x+.85,z,.067,2.9)
}
faceAt(cafeteria.z,2.62,cafeteria.x+.096)
// Sight the end of the yellow storeroom wall and the actual face of the
// first riser from the same approach. Neither may project into the aisle.
assert.equal(ps.z,storeroom.end)
assert.ok(ps.z<cafeteria.z-cafeteria.width/2 && well.z0<well.z1 && well.x1<plaza.east-1)
assert.ok(well.z0>-33.63 && well.x0>cafeteria.x && ps.width>=2)
assert.equal(ps.first+ps.second,22)
const dh=(UPPER-ps.foot)/(ps.first+ps.second),cz=(well.z0+well.z1)/2
function frontZ(x,y){
 return new T.Raycaster(new T.Vector3(x,y,ps.z+1),new T.Vector3(0,0,-1)).intersectObjects(boxes,false)[0]?.point.z
}
const jamb=frontZ(storeroom.front-.07,1.1)
assert.ok(Math.abs(jamb-storeroom.end)<.002)
for(const x of [well.elbow+.33,ps.x,well.x1-.33]){
 assert.ok(Math.abs(frontZ(x,ps.foot+dh*.5)-jamb)<.002,'First riser not flush with the jamb')
 checkHeight(x,ps.z+.52,ps.foot,2.8)
 for(let i=0;i<ps.first;i++){
  const z=ps.z-(i+.5)*ps.tread,top=ps.foot+dh*(i+1)
  checkHeight(x,z,top,z>well.mouth?top+2.18:UPPER+2.18)
 }
 for(const z of [well.z0+.33,cz,well.z1-.33])checkHeight(x,z,well.level,UPPER+2.18)
}
// On the landing the heading changes from -Z to -X. Test the turned
// flight independently, including the exit outside the edge of the opening.
for(const z of [well.z0+.33,cz,well.z1-.33]){
 for(let i=0;i<ps.second;i++){
  const x=well.elbow-(i+.5)*ps.tread,top=well.level+dh*(i+1)
  checkHeight(x,z,top,UPPER+2.18)
 }
 checkHeight(well.x0-.78,z,UPPER,UPPER+2.18)
}
for(const [x,z] of [[ps.x,ps.z+.46],[well.elbow-.74,ps.z-1],[well.x1+.55,cz]])checkHeight(x,z,UPPER,UPPER+2.1)
console.log('OK • 창고 벽과 첫 단 일치, 우측 10단과 정사각 계단참, 좌측 90° 회전 후 안쪽 12단과 윗마당 연결')
assert.ok(html.includes('함께 배우고 자라는 율곡초등학교')&&mats.led.isMeshBasicMaterial)
assert.equal(mats.led.map.wrapS,T.RepeatWrapping)
for(const [sec,x] of [[0,0],[8,0],[15.5,.5],[22,0]]){
 updateBoard(sec,false);assert.equal(mats.led.map.offset.x,x)
}
updateBoard(15.5,true);assert.equal(mats.led.map.offset.x,0)
for(const x of [-5.07,-4,-2.05,.82]){
 for(const z of [-15.12,-12.935,-12.925,-12.14,-11.41,-11.38,-11.37,-10.8]){
  checkHeight(x,z,.02+.06*Math.max(0,Math.min(1,(z+12.93)/(terrace.north+12.93))),5.5)
 }
}
console.log('OK • 앞마당부터 옹벽까지 동일한 전면, 일자 난간, 기둥 없는 주차장과 뒤편 중앙 급식소 출입구, 주차선 및 차도 연결')
const span=walk.east-walk.west,mid=(walk.east+walk.west)/2
assert.ok(span>=3.5-1e-8)
for(let j=0;j<5;j++){
 const offset=(j+.5)*span/5
 for(const z of [-12,-10.2,-8,-5.5,-3,-.3,1.9,3.4,5.96])checkHeight(walk.west+offset,z,UPPER,UPPER+2.15)
 for(const x of [-12.4,-13.95])checkHeight(x,walk.corner+offset,UPPER,UPPER+2.15)
}
let narrow=Infinity
for(const z of [-8,-7.07,-4.05,-1.03,1.6]){
 const width=[-1,1].map(d=>new T.Raycaster(new T.Vector3(mid,UPPER+1.06,z),new T.Vector3(d,0,0),0,3).intersectObjects(solidParts,false)[0]?.distance)
 assert.ok(width.every(d=>d>=span/2),'Sidewalk obstructed at '+z+' '+width)
 narrow=Math.min(narrow,width[0]+width[1])
}
console.log('OK • 본관 앞마당에서 놀이터까지 보도 5열, 창틀과 난간 사이 최소',narrow.toFixed(2),'m')
// A person coming from the lane heads west. One landing turns north,
// while the second flight continues west on the original heading.
for(const z of [1,straight.z]){
 for(const x of [-3.62,-5.1,-5.76])checkHeight(x,z,laneHeight(z))
}
for(const z of [-8,-6,-4,-2,0,9.8,10.6])checkHeight(-3.62,z,laneHeight(z))
checkHeight(turn.x,1.2,steps.foot)
for(let j=0;j<steps.count;j++){
 const d=(j+.5)*steps.tread+(j>=steps.count/2?steps.landing:0)
 const y=steps.foot+(j+1)*(UPPER-steps.foot)/steps.count
 checkHeight(turn.x,turn.z-d,y)
 const top=crossing.level+(j+1)*(UPPER-crossing.level)/steps.count
 for(const offset of [-2.48,0,2.48])checkHeight(straight.x-d,straight.z+offset,top)
}
checkHeight(turn.x,wells[0].z0-.42,UPPER)
assert.equal(straight.z,19.5)
assert.equal(straight.z,crossing.z)
assert.equal(straight.width,2*2.6)
const flight=wells[2]
for(const dz of [-2.54,0,2.54]){
 const z=crossing.z+dz
 checkHeight(flight.x0-.42,z,UPPER)
 checkHeight(terrace.east-.37,z,laneHeight(z))
 checkHeight(terrace.east+.15,z,laneHeight(z))
}
checkHeight(-11.12,10.3,UPPER)
const stripe=boxes.filter(o=>o.material!==asphalt)
const paint=new T.Raycaster(new T.Vector3(-2.5,1.35,19.5),new T.Vector3(0,-1,0)).intersectObjects(stripe,false)[0]
assert.ok(paint&&Math.abs(paint.point.y-crossing.level-.008)<.001)
console.log('OK • 횡단보도 중심과 직선 계단 일치, 폭 5.20 m, 좌우 끝과 중앙의 24단 및 위아래 연결')
assert.equal(wallSegments[2][1],podium.z+podium.length/2)
assert.equal(wallEnd,wallSegments[2][1])
// A horizontal ray hits each wall, but neither entrance or any section past the stand.
const blocksAt=z=>new T.Raycaster(new T.Vector3(-4.94,3.54,z),new T.Vector3(-1,0,0),0,.66).intersectObjects(boxes,false).length
for(let z of [-7,5,10.3,flight.z0-.08,flight.z1+.08,wallEnd-.24])assert.ok(blocksAt(z))
for(let z of [1,flight.z0+.04,straight.z,flight.z1-.04,wallEnd+.54,31.3])assert.equal(blocksAt(z),0)
console.log('OK • 옹벽 안쪽 계단 2곳, 오른쪽 회전과 직진, 조회대 끝과 옹벽 경계')
// Measure the actual asphalt, including the flared strip between the
// plaza and playing field, instead of only checking its input dimensions.
const asphaltPieces=boxes.filter(o=>o.material===asphalt)
function paved(x,z,h){
 const hit=new T.Raycaster(new T.Vector3(x,h+.12,z),new T.Vector3(0,-1,0),0,.16).intersectObjects(asphaltPieces,false)[0]
 return hit&&Math.abs(hit.point.y-h)<.006
}
for(const z of [-31,-23.2,-18.4]){
 for(let i=0;i<=20;i++)assert.ok(paved(lot.west+.02+(lot.east-lot.west-.04)*i/20,z,.036))
 assert.ok(!paved(lot.east+.02,z,.036)&&!paved(lot.west-.02,z,.036))
}
for(const [z,expected] of [[-10.5,6.5],[-4.9,6.5],[.2,5.95],[5.3,5.4],[10,5.4],[22,5.4],[39,5.4],[51.9,5.4]]){
 const h=laneHeight(z),x=laneEdge(z)
 assert.ok(Math.abs(laneWidth(z)-expected)<.001)
 for(let i=0;i<=10;i++)assert.ok(paved(travel.west+.02+(expected-.04)*i/10,z,h),'Paving gap '+[i,z])
 assert.ok(!paved(x+.02,z,h)&&!paved(travel.west-.02,z,h))
 checkHeight(x+.105,z,h+.185,h+.5)
}
for(const row of lot.rows)assert.ok(row.x>lot.west&&row.x+row.n*row.w<lot.east&&row.z-row.d*.5>lot.north&&row.z+row.d*.5<lot.south)
for(const z of parallelBays.positions){
 assert.ok(parallelBays.x+parallelBays.w/2+2.6<laneEdge(z))
 for(const w of wells.slice(1))assert.ok(z+parallelBays.d/2<w.z0||z-parallelBays.d/2>w.z1)
}
assert.equal(lot.east-lot.west,26.4)
console.log('OK • 주차장 가로폭 26.4m, 차도 6.5 → 5.4m, 연석과 계단 앞 주차선')
let previous=Infinity
for(const z of [51,46,40,34,28,23,19.5,16,9]){
 const h=laneHeight(z);assert.ok(h<previous)
 checkHeight(-.22,z,h,6);previous=h
}
checkHeight(-1.7,54.2,GATE,6)
checkHeight(27,19,.055);checkHeight(19,-25,.036)
checkHeight(redFace-.53,-4,RED_TOP,24);checkHeight(-20.45,-16,RED_TOP,24)
console.log('OK • 놀이터와 본관 마당',UPPER,'m, 두 붉은 외벽 상단',RED_TOP,'m, 계단과 운동장 높이')
// Probe real surfaces, including the soil and approach meshes, so a
// below-datum section covered by a flat base cannot slip through.
const groundMeshes=scene.children.filter(o=>o.isMesh&&(o.geometry instanceof T.BoxGeometry||o.geometry.attributes.position.count>40))
const probeSurface=(x,z,y,material)=>{
 const hit=new T.Raycaster(new T.Vector3(x,y+.29,z),new T.Vector3(0,-1,0)).intersectObjects(groundMeshes,false)[0]
 if(material)assert.equal(hit?.object.material?.uuid,material.uuid,'Surface hidden at '+[x,z])
 assert.ok(hit&&Math.abs(hit.point.y-y)<.016,'Surface at '+[x,z]+' was '+hit?.point.y+', expected '+y)
}
assert.equal(fieldDatum,27)
for(const x of [-46,-33,-8,5,14,27,44,50]){
 assert.equal(roadRise(x),roadRise(0))
 probeSurface(x,58.65,roadRise(0)+.018)
}
for(const x of [14,29,43])for(const z of [0,19.5,41])probeSurface(x,z,.055)
for(const [z,alt] of [[-92,23],[-47.3,24],[-16.84,26],[58.65,28]])assert.equal(Math.round(fieldDatum+wonRise(z)),alt)
for(const z of [-92,-75,-47.3,-16.84,15,39,58.65])probeSurface(74.13,z,wonRise(z)+.003,asphalt)
for(const z of [31,36,41,48,50.6])probeSurface(-11.4,z,rearWalkY(z))
for(const x of [39,44,47,50.5,51.3,52.5])probeSurface(x,-15,gateRise(x,-15)+.02,asphalt)
checkHeight(-8.74,52.041,GATE+.046,GATE+2.3)
for(const [x,z] of [[56,-15],[60,-22.85],[62,-26]])probeSurface(x,z,gatePaving(x,z))
assert.ok(roadRise(0)>wonRise(58.65)&&wonRise(58.65)>.055&&wonRise(-16)<0)
console.log('OK • 수평 후문길과 운동장, 원대로 남쪽·정문·육교·북쪽 표고, 양쪽 진입로와 보행로')
// The east-side barrier is a low, open mesh on masonry, not a second
// goal net. Check the built faces and top edge of every panel and the
// return that is visible from the entrance.
const screens=scene.children.filter(o=>o.isInstancedMesh&&o.geometry instanceof T.PlaneGeometry&&o.material.side===T.DoubleSide)
const sideMesh=(z,y)=>new T.Raycaster(new T.Vector3(boundary.x+.46,y,z),new T.Vector3(-1,0,0),0,.68).intersectObjects(screens,false).length>0
for(let i=0;i<boundary.bays;i++){
 const z=(bayZ(i)+bayZ(i+1))*.5,cap=capY(z)
 checkHeight(boundary.x+.08,z,cap,cap+.18)
 assert.ok(sideMesh(z,cap+.12)&&sideMesh(z,cap+1.48),'Gap in mesh panel '+i)
 assert.ok(!sideMesh(z,cap+1.56),'Mesh too high at '+i)
 assert.ok(vergeY(51.2,z)<cap,'Bank extends through cap at '+i)
 if(i<boundary.bays-1)assert.ok(cap+boundary.mesh+.09<2.94)
}
const frontCap=capY(boundary.north),gateFoot=gateRise(50.99,-10.83)+.147
checkHeight(50.99,-10.83,gateFoot,.31)
checkHeight(50.99,-10.38,frontCap,frontCap+.15)
assert.ok(Math.abs(frontCap-gateFoot-1.10)<.03)
assert.equal(boundary.mesh,1.5)
assert.ok(vergeY(51.2,19)-vergeY(51.2,-10.4)>.95)
console.log('OK • 원대로 옹벽 31구간, 정문 보도 기준 약 1.1m, 철망 1.5m와 차양 높이 및 녹지 단차')
// Probe the actual geometry from both sides. The school-zone handrail,
// perimeter wire and goal net are three independent runs.
const {backWall,highCap,rearBayX,shopFloor,sideLane}=await import('./src/levels.js')
const {frontage}=await import('./src/neighborhood.js')
function screenAt(x,y,z){
 return new T.Raycaster(new T.Vector3(x,y,z+.237),new T.Vector3(0,0,-1),0,.43).intersectObjects(screens,false).length>0
}
for(let i=0;i<backWall.bays;i++){
 const x=rearBayX(i+.41)
 checkHeight(x,backWall.z+.09,highCap,highCap+.68)
 checkHeight(x,53.43,GATE,GATE+.619)
 assert.ok(screenAt(x,highCap+.074,backWall.z)&&screenAt(x,highCap+1.49,backWall.z))
 assert.ok(!screenAt(x,highCap+1.58,backWall.z))
}
assert.equal(highCap,capY(boundary.south))
assert.ok(Math.abs(highCap-GATE-.16)<.001&&Math.abs(highCap-.055-2.505)<.001)
for(const x of [-45.2,-31.06,-18.3,-13.45]){
 checkHeight(x,backWall.westZ-.077,backWall.westTop,backWall.westTop+.206)
 assert.ok(screenAt(x,backWall.westTop+1.45,backWall.westZ-.085))
}
assert.ok(screenAt(16.25,GATE+.62,backWall.walkEdge-.146))
assert.ok(!screenAt(16.25,GATE+1.33,backWall.walkEdge-.146))
assert.ok(screenAt(23.5,5.4,48.79))
for(const x of [-17.3,-8.75,-2.12])assert.ok(!screenAt(x,GATE+.5,55.91))
for(const [i,[x,z,w,d]] of frontage.entries()){
 assert.ok(Math.abs(x-sideLane.x)>w/2+sideLane.w/2)
 assert.ok(z>64.5&&z+d<=77.5)
 if(i)assert.ok(x-frontage[i-1][0]>(w+frontage[i-1][2])/2)
 probeSurface(x,62.18,shopFloor)
 checkHeight(x, z+1.11,shopFloor+10.2,shopFloor+10.39)
}
console.log('OK • 후문길 옹벽과 철망 24구간, 서측 화단과 차도 난간, 방구망, 맞은편 7동과 골목')
const animate=activity(),sun=weather({shadowMap:{},capabilities:{maxTextureSize:4096}},leaves,turf)
assert.equal(period(630),'중간 놀이');assert.equal(clockText(1439),'23:59')
// Students and passing vehicles share the play/pause control. Check
// motion on the rendered instances without tying playback to the clock.
const moving=scene.children.filter(o=>o.isInstancedMesh&&o.instanceMatrix.usage===T.DynamicDrawUsage)
const pupils=moving.find(o=>o.geometry===sphere),traffic=moving.find(o=>o.material===lights)
assert.ok(pupils&&traffic)
const positions=mesh=>mesh.instanceMatrix.array.filter((_,i)=>i%16===12||i%16===14)
assert.equal(state.playing,true)
assert.equal(state.ticking,false)
assert.equal(period(state.minute),'등교')
const startTime=state.trafficTime
animate(.1)
assert.ok(state.trafficTime>startTime)
state.playing=false;animate(.1)
const still=[pupils,traffic].map(positions)
animate(.1)
assert.deepEqual([pupils,traffic].map(positions),still)
state.playing=true;animate(.1)
assert.notDeepEqual(positions(pupils),still[0])
assert.notDeepEqual(positions(traffic),still[1])
assert.equal(state.minute,510)
const {through,roadTrips}=await import('./src/commute.js')
assert.equal(traffic.count,2*(through.length+roadTrips.length))
console.log('OK • 학생과 원대로 차량의 재생 및 정지, 모형 시간은 고정')
for(const [width,height] of [[1280,720],[375,812]]){
 globalThis.innerWidth=width;globalThis.innerHeight=height;resizeCamera()
 for(const stop of [...stops,'gradeView','fenceView','vergeView','backWallView','backStreet','houses','backInside','crosswalk','frontTraffic','backTraffic','backCross','gymCross','wells','turnSteps','straightSteps','parking','parkingEntrance','parkingStairs','parkingLanding','parkingLED','lanePlan','downhill','court','gateEye','line','plaza','all']){
  fly(stop,0);stepCamera(performance.now(),.03)
  assert.equal(skyline.visible,stop!=='gradeView')
  if(stop==='gradeView'){
   const at=z=>new T.Vector3(76,wonRise(z),z).project(cam)
   const a=at(56),b=at(-47)
   assert.ok(a.x<0&&b.x>0&&a.y>b.y&&a.x>-.9&&b.x<.9)
  }
  if(stop==='parkingEntrance'){
   assert.ok(html.includes('#parking-entrance'))
   for(const z of [plaza.north,plaza.south]){
    const point=new T.Vector3(fascia,1.5,z).project(cam)
    assert.ok(Math.abs(point.x)<.99 && Math.abs(point.y)<.5,'Parking entrance cropped at '+width)
   }
  }
if(stop==='parkingStairs'){
   assert.ok(html.includes('#parking-stairs')&&html.includes('주차장 안쪽 계단'))
   for(const [x,y,z] of [[ps.x,ps.foot,ps.z],[ps.x,well.level,well.z1+ps.tread],...(width>height?[[cafeteria.x,1.4,cafeteria.z]]:[])]){
    const p=new T.Vector3(x,y+.045,z),screen=p.clone().project(cam)
    assert.ok(Math.abs(screen.x)<.89&&Math.abs(screen.y)<.67,'Stair view cropped '+[width,x,y,z])
    const ray=new T.Raycaster(cam.position,p.clone().sub(cam.position).normalize(),0,p.distanceTo(cam.position)-.15)
    assert.ok(!ray.intersectObjects(solidParts,false).length,'View of parking stair blocked '+[x,y,z])
   }
  }
  if(stop==='parkingLanding'){
   assert.ok(html.includes('#parking-landing'))
   for(const point of [[ps.x,ps.foot,ps.z],[ps.x,well.level,cz],[well.x0,UPPER,cz]]){
    const p=new T.Vector3(...point).project(cam)
    assert.ok(Math.abs(p.x)<.78&&Math.abs(p.y)<.67,'Landing outside frame '+[width,p.x,p.y])
   }
  }
  if(stop==='parkingLED'){
   assert.ok(html.includes('#parking-led'))
   for(const z of [-22.95-4.74,-22.95+4.74]){
    const p=new T.Vector3(fascia+.15,3.54,z).project(cam)
    assert.ok(Math.abs(p.x)<.98&&Math.abs(p.y)<.44,'LED panel cropped '+[width,p.x,p.y])
   }
  }
  if(stop==='lanePlan'){
   for(const [x,z] of [[travel.west,52],[laneEdge(52),52],[lot.west,lot.north],[lot.east,lot.south],[lot.east,lot.north]]){
    const pt=new T.Vector3(x,0,z).project(cam)
    assert.ok(Math.abs(pt.x)<.92&&Math.abs(pt.y)<.73,'Plan endpoint outside crop '+[x,z,width,pt.x,pt.y])
   }
  }
  assert.ok(cam.position.toArray().every(Number.isFinite),stop)
  assert.ok(cam.projectionMatrix.elements.every(Number.isFinite),stop)
 }
}
for(let s=0;s<4;s++){
 state.season=s
 for(const t of [0,480,515,630,752,895,950,1120,1240,1439]){
  state.minute=t;animate(.04);sun(10,112)
  assert.equal(dom.get('time').value,clockText(t))
  assert.equal(mats.schoolGlass.length,7)
  for(const mat of mats.schoolGlass){
   assert.equal(mat.emissive.getHex(),0)
   if(t===0||t===1439)assert.ok(mat.color.b>mat.color.r)
   if(t===752)assert.equal(mat.color.getHex(),0xffffff)
  }
  if(t===0||t===1439){
   assert.ok(mats.led.color.r>0&&mats.led.color.r<.16)
   assert.ok(pathLights.emissive.r>0&&pathLights.emissive.r<.08)
   assert.ok(lights.emissive.r>2)
   assert.ok([...mats.townGlass.keys()].every(mat=>mat.emissive.r>.3))
  }
  if(t===752){
   assert.equal(lights.emissive.r+pathLights.emissive.r,0)
   assert.equal(mats.led.color.r,1)
  }
 }
}
console.log('OK • 사계절 야간 교실·원형 창·현관 무점등, 교내 보행등 감광, 주변 조명과 낮 색상 유지')
let count=0
scene.traverse(obj=>{
 if(obj.isInstancedMesh){
  assert.ok(obj.instanceMatrix.array.every(Number.isFinite),'invalid instance')
  count+=obj.count
 }
})
assert.ok(count>1500)
console.log('OK • 단일 HTML, 2개 화면 비율, 사계절, 40개 시각 조합, 3D 인스턴스',count)
await import('./verify-commute.mjs')
