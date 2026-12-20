import {T,Model,pi,cos,sin,texture,caption,ink,plain,trim,steel,white,asphalt,pathLights,rand,tau,solid,black} from './model.js'
import {GATE,UPPER,driveway,laneHeight,gradedRuns,grade,wells,crossing,bankHeight,travel,laneWidth,laneEdge,laneCenter,parallelBays} from './levels.js'

const iron=0xadb7b5,dark=0x59696a
const granite=texture(256,256,g=>{
 const R=rand(322)
 g.fillStyle='#c7c5b6';g.fillRect(0,0,256,256)
 for(let i=0;i<8200;i++){
  g.fillStyle=R()>.5?'#4b535428':'#faf9eb5c'
  g.fillRect(R()*256,R()*256,1+R()*5,1+R()*4)
 }
})
const noPark=texture(160,160,g=>{
 g.beginPath();g.arc(80,80,77,0,tau);g.fillStyle='#f7f4dd';g.fill()
 g.lineWidth=13;g.strokeStyle='#e03719';g.stroke()
 ink(g,'주차금지',80,73,30,'#303732')
 ink(g,'율곡초등학교',80,106,14,'#303732')
},{alphaTest:.45})
function pier(m,x,wide,sign){
 const w=wide?1.28:1.03
 m.box(x,0,0,w-.08,2.62,.94,0x737979)
 for(let i=0;i<5;i++){
  const dx=w+.026*cos(i*4+x)
  m.box(x,.015+i*.526,0,dx,.517,1.02,granite)
  for(let k of [-1,1])m.box(x+k*(dx*.5-.104),.016+i*.526,.508,.185,.516,.081,granite)
 }
 m.box(x,2.62,0,w+.06,.091,1.07,dark)
 m.box(x,2.71,0,w-.05,.105,.96,granite)
 m.ball(x,2.8,0,w+.16,.41,1.18,granite)
 if(sign){
  m.box(x,1.19,.557,.23,.94,.046,0xb49c62)
  m.plate(x,1.66,.582,.203,.914,caption('율곡초등학교','#ffdf81','#28654f',.22,1))
 }
}
// Stainless folding gate with repeated rounded uprights and crossed links.
function folding(m,a,b,n){
 const s=(b-a)/n
 for(let i=0;i<n;i++){
  const x=a+s*i
  for(let k of [.11,.89])m.cyl(x+s*k,.061,.21,.023,1.19,iron)
  for(let j=0;j<7;j++){
   const p=pi*j/7,q=p+pi/7
   m.bar(x+s*(.5+.39*cos(p)),1.25+.19*sin(p),.21,x+s*(.5+.39*cos(q)),1.25+.19*sin(q),.21,.039,iron)
  }
  for(let k of [0,1])m.bar(x,.32+.82*k,.24,x+s,1.14-.82*k,.24,.044,iron,true)
  m.ball(x+s*.5,.73,.28,.085,.085,.071,dark)
  if(i%3===0)m.cyl(x+s*.5,.006,.21,.071,.14,black)
 }
 m.box((a+b)/2,.11,.21,b-a,.047,.053,iron)
}
const doors=[]
function gateLeaf(m,a,b,n){
 const hinge=new T.Group()
 hinge.applyMatrix4(m.transform)
 hinge.position.x+=a
 const leaf=new Model(hinge)
 folding(leaf,0,b-a,n)
 leaf.end()
 m.root.add(hinge)
 return hinge
}
export function gateOpening(vehicles,walkers){
 if(!doors.length)return
 doors[0].scale.x=1-.91*walkers
 doors[1].scale.x=1-.89*vehicles
}
function gateway(m){
 m.local(0,GATE,51.97,0,()=>{
  const edge=laneEdge(52)
  m.box((edge+1-9.9)/2,-.028,.1,edge+10.9,.074,1.5,0xded9c6)
  pier(m,-10.29,false,false);pier(m,-7.19,false,true)
  pier(m,-5.85,true,true);pier(m,edge+.68,true,false)
  doors[0]=gateLeaf(m,-9.78,-7.66,6)
  doors[1]=gateLeaf(m,travel.west+.01,edge+.02,Math.round(travel.throat/.36))
  for(let x of [-6.4,edge+1.23]){
   m.cyl(x,.02,1.14,.24,.081,0xe45728)
   m.shape(new T.CylinderGeometry(.062,.185,.73,12),x,.44,1.14,1,1,1,0xf16229)
   m.plate(x,.764,1.27,.487,.487,noPark)
  }
  m.cyl(2.94,0,.25,.051,4.2,steel)
  m.box(2.94,3.6,.32,.34,.46,.23,0xe1e4de)
  m.box(2.94,3.13,.46,.51,.52,.065,0x354458,0,solid,true,-.3)
  m.box(2.94,4.18,.25,.63,.056,.52,0x657981,0,solid,true,.13)
  m.cyl(5.14,0,.27,.054,4.49,steel)
  m.box(5.14,1.74,.337,1.17,.93,.05,0xfaf9ed)
  m.plate(5.14,2.39,.368,1.03,.225,caption('출입 차량 서행','#b03d29','#faf9ed',5))
  m.plate(5.14,2.04,.369,.97,.183,caption('어린이 보호구역','#304965','#faf9ed',5))
  m.bar(5.14,3.82,.27,5.83,3.82,.27,.068,steel)
  m.box(5.84,3.71,.27,.28,.17,.13,0xbfbfb2)
  for(const x of [4.74,5.54]){
   m.box(x,4.39,.27,.779,.05,.58,trim,0,solid,true,.47)
   m.box(x,4.43,.29,.733,.028,.56,0x375369,0,solid,true,.47)
   for(const k of [-1,0,1])m.box(x+k*.18,4.45,.30,.01,.011,.55,steel,0,plain,false,.47)
  }
  m.box((edge+1.32-9.72)/2,.007,1,edge+11.04,.018,.24,0x52565b)
  for(let j=0;-9.65+.095*j<edge+1.32;j++)m.box(-9.65+.095*j,.026,1,.03,.006,.22,steel,0,plain)
 })
}
export function rearApproach(m){
 // The pedestrian landing and vehicle threshold share the high sidewalk.
 m.box(-8.72,GATE+.016,52.48,1.88,.035,.34,0xe8bf54)
 gradedRuns(m,'z',driveway,(z,d)=>{
  const a=laneEdge(z-d/2),b=laneEdge(z+d/2),west=travel.west
  // Use shared vertices on both sides of the taper, including the painted
  // edge and curb. The bank and wall remain fixed on the opposite side.
  function band(l0,l1,r0,r1,y,h,col,mat){
   if(l0===l1&&r0===r1){
    m.box((l0+r0)/2,y,z,r0-l0,h,d,col,0,mat)
    return
   }
   const strip=new T.BoxGeometry(1,1,1),p=strip.attributes.position
   for(let i=0;i<p.count;i++){
    const first=p.getZ(i)<0
    p.setX(i,p.getX(i)<0?(first?l0:l1):(first?r0:r1))
   }
   strip.computeVertexNormals()
   m.shape(strip,0,y+h/2,z,1,h,d,col,0,mat)
  }
  band(west,west,a,b,-.14,.14,asphalt)
  band(west,west,a,b,-4.37,4.234,0x878b84)
  band(a-.273,b-.273,a-.167,b-.167,.005,.008,white,plain)
  // Split the edge paint at each entrance, following the graded road.
  let start=z-d/2
  const end=z+d/2
  for(const gap of [wells[1],wells[2],{z0:end,z1:end}]){
   if(gap.z1<=start)continue
   const stop=Math.min(end,gap.z0)
   if(stop-start>.001)m.box(west+.22,.005,(start+stop)/2,.106,.008,stop-start,white,0,plain)
   start=Math.max(start,gap.z1)
   if(start>=end)break
  }
  band(a,b,3.18,3.18,-4.27,4.39,0x799453)
  band(a,b,a+.19,b+.19,0,.185,0xceccba)
  // Keep the walk on the playing-field side clear of the parking bays.
  if(z<=wells[2].z1)band(a+.19,b+.19,2.13,2.13,.119,.033,0xd5c8af)
  m.box(3.1,-4.26,z,.14,4.54,d,0x669173)
  if(z>16){
   m.box(2.99,1.08,z,.082,.081,d,steel)
   m.box(2.99,.59,z,.048,.048,d,steel)
  }
 })
 for(let z=16;z<52;z+=1.46)m.cyl(2.99,laneHeight(z)+.13,z,.037,1,steel)
 for(let z of [crossing.z,31.4]){
  grade(m,'z',z-1,laneHeight(z-1),z+1,laneHeight(z+1),()=>{
   const width=laneWidth(z)-.33,x=laneCenter(z),n=6,h=z===crossing.z?.008:.062
   m.box(x,.001,z,width,h-.001,1.08,0xf4c344,0,plain)
   for(let j=0;j<n;j++)m.box(x+(j+.5-n/2)*width/n,h,z,width/(n*2),.004,1.06,white,0,plain)
  })
 }
 const {x,w,d,positions}=parallelBays
 for(let z of positions){
  grade(m,'z',z-d/2,laneHeight(z-d/2),z+d/2,laneHeight(z+d/2),()=>{
   m.box(x+w/2,.009,z,.073,.009,d,trim,0,plain)
   for(let i of [-1,1])m.box(x,.01,z+d*.5*i,w,.009,.069,trim,0,plain)
  })
 }
 for(let z of [34.3,45.4]){
  const x=-7.6,y=bankHeight(x,z)
  m.cyl(x,y-.08,z,.091,3.27,0x724b37)
  for(let h of [0,2.62,2.92])m.cyl(x,y+h,z,.152,.17,0x9a7451)
  m.ball(x,y+3.25,z,.51,.52,.51,0xffe2a1,0,pathLights)
 }
 gateway(m)
}
