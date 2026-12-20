// Model coordinates in metres, with the field and parking at local zero.
// The flag terrace and playground share a higher, level court.
export const UPPER = 4.17
export const RED_TOP = 19.97
export const terrace = {west:-48.12, east:-5.2, north:-11.375, south:52.04}
// Shared edge along the driveway. The open parking bays sit fully under
// the flag plaza, flush with the retaining wall and the stair-side railing.
export const plaza={west:-22,north:-34.135,south:terrace.north,east:terrace.east,bayDepth:7.03}
// The cafeteria is reached along a clear walk behind the parked cars.
export const cafeteria={
 x:plaza.east-plaza.bayDepth, z:(plaza.north+plaza.south)/2,
 width:3.24, recess:.38, walk:1.65
}
// From the drive the three covered spaces are on the left. The right
// side is a pedestrian approach, with its own flight up to the flag plaza.
export const coveredBays={edge:-12.11,pitch:2.63,count:3,x:plaza.east-2.86}
// The storeroom jamb and the first riser share a plane. From the driveway
// the first flight goes right (-Z), then turns left into the building (-X).
export const storeroom={front:plaza.east-1.04,thickness:.14,end:-28.48,back:plaza.north+.56}
const innerFace=storeroom.front-storeroom.thickness, stairWidth=2.2
export const parkingStair={
 x:innerFace-stairWidth/2,z:storeroom.end,width:stairWidth,foot:.031,
 first:10,second:12,tread:.275
}
const ps=parkingStair,landingEdge=ps.z-ps.first*ps.tread
export const parkingWell={
 x0:innerFace-ps.width-ps.second*ps.tread,x1:innerFace,
 z0:landingEdge-ps.width,z1:landingEdge,
 elbow:innerFace-ps.width,mouth:ps.z-ps.tread,
 level:ps.foot+(UPPER-ps.foot)*ps.first/(ps.first+ps.second)
}
export const fascia=terrace.east+.027

// Scale from the supplied aerial: five central bays span about 145 px,
// from plaza face to the gym-side curb about 306 px, on the same axis.
// A 2.5 m bay is the reference estimate. Keep the plaza edge fixed.
export const lot={
 west:terrace.east, east:terrace.east+26.4,
 north:-32.95, south:-12.93, gateNorth:-17.01,
 rows:[
  {x:terrace.east+5.8,z:-20.38,n:5,w:2.5,d:5,occupied:[0,3]},
  {x:terrace.east+2.25,z:-29.68,n:8,w:2.5,d:4.84,occupied:[0,1,4,6,7]},
  {x:terrace.east+6.6,z:-15.21,n:2,w:5.65,d:2.38,occupied:[0],parallel:true}
 ]
}
export const travel={west:terrace.east, mouth:6.5, throat:5.4, start:-4.8, end:5.2}
export const laneWidth=z=>travel.mouth+(travel.throat-travel.mouth)*Math.max(0,Math.min(1,(z-travel.start)/(travel.end-travel.start)))
export const laneEdge=z=>travel.west+laneWidth(z)
export const laneCenter=z=>travel.west+laneWidth(z)/2
export const parallelBays={x:travel.west+1.44,w:2.38,d:5.12,positions:[5.68,25.4,37.3,43.8]}

// Looking in from the driveway faces -X. A right turn then points to -Z.
export const steps = {foot:.08,count:24,tread:.30,landing:1.16}
const run=steps.count*steps.tread+steps.landing
const turnWidth=2.24
export const turn={x:terrace.east-.36-turnWidth/2,z:-.30,width:turnWidth,entry:2.30}
// The centre of the original yellow/white crossing is fixed. The wider
// flight and both breaks in the planting and railing follow this one axis.
export const crossing={z:19.5,level:.94}
export const straight={x:terrace.east-.87,z:crossing.z,width:5.20}
export const wells=[
 {x0:turn.x-turn.width/2,x1:turn.x+turn.width/2,z0:turn.z-run,z1:turn.z},
 {x0:turn.x-turn.width/2,x1:terrace.east,z0:turn.z,z1:turn.entry},
 {x0:straight.x-run,x1:terrace.east,z0:straight.z-straight.width/2,z1:straight.z+straight.width/2}
]
// In the overhead view, paving runs between the red end wall and the
// inner stair rail. Reserve 3.5 m of clear path, excluding frames and posts.
const walkEdge=wells[0].x0-.10
export const walk={west:walkEdge-3.5,east:walkEdge,corner:2.76,end:6.36,exit:-14.55}
export const redFace=walk.west-.26
export const podium={x:4.37,z:22,length:8}
export const wallEnd=podium.z+podium.length/2
export const bank={x0:terrace.east-5.14,x1:terrace.east,z0:wallEnd,z1:49.97}
export const wallSegments=[
 [terrace.north,turn.z,0xf3ce51],
 [turn.entry,wells[2].z0,0x468aca],
 [wells[2].z1,wallEnd,0x4ab18a]
]
export const onTerrace = (x,z)=>x>=terrace.west && x<=terrace.east &&
 z>=terrace.north && z<=terrace.south && !wells.some(w=>x>w.x0&&x<w.x1&&z>w.z0&&z<w.z1)


// VWorld terrain profiles, Yulgok Elementary (NGII DEM 2025). The field
// is our local zero, about 27 m. Won-daero falls from about 28 m south
// through 26 m at the entrance and 24 m by the bridge to 23 m north.
// Use the fitted grade, not the integer steps in the chart tooltips.
export const fieldDatum=27
export const boulevard=[[-250,-4.32],[-93,-4.32],[56,1.23],[250,1.23]]
export const GATE=2.4
const highRoad=GATE-.13
// Hold the full red school-zone section level. Only the grey junction
// apron meets the lower avenue. The western exit rounds the block.
export const sideStreet=[[-72.05,highRoad],[51,highRoad],[64,1.23]]
export const alley=[ [56,highRoad],[64,highRoad],[84.675,0],[250,0] ]
const toe=2.33,low=wells[2].z0
export const driveway=[
 [terrace.north,.08],[travel.start,.08],[toe,.08],
 [travel.end,.08+(crossing.level-.08)*(travel.end-toe)/(low-toe)],
 [low,crossing.level],[wells[2].z1,crossing.level],
 [47.5,2.25],[51.5,GATE],[52.06,GATE]
]
export const rearWalk=[ [bank.z0,UPPER],[30.5,UPPER],[bank.z1,GATE],[terrace.south,GATE] ]
export const rampWest=-12.72
const profile=(a,t)=>{
 for(let j=1;j<a.length;j++)if(t<=a[j][0]){
  const [x,y]=a[j-1], [X,Y]=a[j]
  return y+(Y-y)*Math.max(0,t-x)/(X-x)
 }
 return a.at(-1)[1]
}
export const roadRise=x=>profile(sideStreet,x)
export const alleyRise=z=>profile(alley,z)
export const rearWalkY=z=>profile(rearWalk,z)
export const wonRise=z=>profile(boulevard,z)
const fraction=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a)))
// The driveway leaves the 27 m parking pad and fans into two inclined
// arms. At both kerbs the slope along the street also matches Won-daero.
export function gateRise(x,z){
 if(x<=43)return 0
 if(x<=53)return -.065*(x-43)
 return -.65+(wonRise(z)+.65)*fraction(x,53,64)
}
// The surface of the asphalt is 2 cm above the parking datum and
// meets the avenue flush. Raised paths have a separate kerb height.
export const gatePaving=(x,z)=>gateRise(x,z)+.02-.017*fraction(x,53,64)
export const eastRise=(x,z)=>wonRise(z)*(1-fraction(x,94,122))
// East (Won-daero) boundary, in field coordinates. At the gate a
// corner plinth returns across the end of the spectator shelter.
// Cap heights and 2 m fence bays are photographic estimates, not DEM points.
export const boundary={x:51,north:-10.30,south:51.94,returnX:47.69,bays:31,mesh:1.50}
export const bayZ=i=>boundary.north+(boundary.south-boundary.north)*i/boundary.bays
// The 39beon-gil crossing is level. Its retaining wall presents a
// tall face to the playing field but only a painted toe to the footway.
export const backWall={
 start:3.12, end:boundary.x, z:boundary.south, bays:24, curb:.16,
 westTop:GATE+1.55, westZ:52.48, walkEdge:54.22
}
export const highCap=GATE+backWall.curb
export const rearBayX=i=>backWall.start+(backWall.end-backWall.start)*i/backWall.bays
export const sideLane={x:24.45,w:6.12}
export const shopFloor=roadRise(0)+.09
// Centre, heading and paint of the vehicles seen across the street.
// The perpendicular bays stop short of the student route on the sidewalk.
export const curbParking=[
 [-54.69,65.42,0,0x374451],[-49.81,65.42,Math.PI,0x232d38],
 [-40.75,65.42,0,0xf9f4e6],[-38.31,65.42,0,0x49535a],[-33.43,65.42,Math.PI,0x313941],
 [-30.99,65.42,Math.PI,0xdee2e5],[-26.11,65.42,0,0x314048],
 [-11.59,63.43,Math.PI/2,0xfaf6ed],[-3.43,67.17,Math.PI,0x303240],
 [31.59,64.98,0,0xfaf7ef],[38.91,64.98,Math.PI,0x525763],[41.35,64.98,0,0xf7f5eb],
 [17.21,62.2,-Math.PI/2,0xecece1]
]
export const shuttle={x:6.24,z:60.037,yaw:-Math.PI/2}
const capLevels=[[bayZ(0),.72],[bayZ(12),.90],[bayZ(25),1.13],[bayZ(30),1.25]]
export const capY=z=>z>=bayZ(30)?highCap:profile(capLevels,z)
const ease=t=>t*t*(3-2*t)
export function vergeY(x,z){
 if(z>=-10.56&&z<=52.04){
  // The strip behind the wall is a raised, grassed path. Seen from
  // the avenue it conceals most of the masonry, except at the gate.
  const start=-10.56+1.13*Math.max(0,x-52.12)
  const ridge=profile(capLevels,z)-.125+.033*Math.sin(.31*z)
  const curb=wonRise(z)+.035
  const toe=gateRise(x,z)-.041
  const shoulder=ridge+(curb-ridge)*ease(fraction(x,54.3,58))
  const entry=ease(fraction(z,start,start+7.2))
  const y=toe+(shoulder-toe)*entry
  const junction=ease(fraction(z,bayZ(30)-3*fraction(x,51.2,56),52.04))
  return y+(roadRise(x)+.078-y)*junction
 }
 const u=fraction(x,51,58)
 const grade=wonRise(z)*u
 const opening=fraction(z,-38,-34.7)
 const y=grade+(gateRise(x,z)-grade)*opening
 return y+(.62+.32*Math.sin(z*.15))*Math.sin(Math.PI*u)*(1-opening)*fraction(z,-84,-39)*(1-fraction(z,47,52))
}
export const roadHeight=(x,z)=>x>=94?eastRise(x,z):x>=64?wonRise(z):gateRise(x,z)
export const laneHeight=z=>profile(driveway,z)
export function bankHeight(x,z){
 const u=Math.max(0,Math.min(1,(x-bank.x0)/(bank.x1-bank.x0)))
 const top=rearWalkY(z)+.025
 return top-(top-laneHeight(z)-.14)*u
}
export const blockRise=(x,z)=>roadRise(x)*Math.max(0,Math.min(1,(85-z)/21))
// A vertical shear keeps road edges, paint and retaining walls flush along each
// run without tilting the adjoining buildings, trees or fence posts.
export function grade(m,axis,a,y,b,Y,fn){
 const slope=(Y-y)/(b-a)
 m.local(0,y-a*slope,0,0,()=>{
  m.transform.elements[axis==='x'?1:9]=slope
  fn((a+b)/2,b-a)
 })
}
export function gradedRuns(m,axis,profile,fn){
 for(let i=1;i<profile.length;i++)grade(m,axis,...profile[i-1],...profile[i],fn)
}
