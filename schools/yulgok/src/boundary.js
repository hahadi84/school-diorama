import {T,pi,tau,rand,texture,ink,caption,plain,steel,trim} from './model.js'
import {boundary as edge,capY,bayZ,highCap,grade,vergeY,backWall,rearBayX,terrace,rampWest,GATE} from './levels.js'

// A welded rectangular grid with folded edges. The much taller diamond
// catch nets are on the two goal lines and are modelled in yard.js.
const lime=0xa2c862,green=0x378e69,cap=0x5eaa86,yellow=0xedc95b
const mesh=texture(512,384,(g,w,h)=>{
 g.fillStyle='#acd36b'
 for(let i=0;i<=40;i++)g.fillRect(w*i/40-.78,0,1.56,h)
 for(let i=0;i<=10;i++)g.fillRect(0,h*i/10-.83,w,1.66)
 for(const y of [10,19,h-19,h-10])g.fillRect(0,y,w,1.9)
},{side:T.DoubleSide,transparent:true,opacity:.93,depthWrite:false})
const joints=texture(512,320,(g,w,h)=>{
 const r=rand(1829)
 g.fillStyle='#fff';g.fillRect(0,0,w,h)
 const p=Array.from({length:6},(_,j)=>Array.from({length:9},(_,i)=>[
  i*64+(i===0||i===8?0:34*(r()-.5)),j*64+(j===0||j===5?0:39*(r()-.5))]))
 for(let j=0;j<5;j++)for(let i=0;i<8;i++){
  const pts=[p[j][i],p[j+1][i],p[j+1][i+1],p[j][i+1]]
  for(const d of [0,2]){
   g.beginPath();for(const [x,y] of pts)g.lineTo(x+d,y+d)
   g.closePath()
   if((i+j)%4===0)g.lineTo(...pts[2])
   g.strokeStyle=d?'#ffffff':'#aec5b8';g.lineWidth=d?1.4:3.9;g.stroke()
  }
 }
 for(let i=0;i<9600;i++){g.fillStyle='rgba(54,83,54,.1)';g.fillRect(w*r(),h*r(),1.35,1.6)}
})
const plaque=texture(192,192,(g,w,h)=>{
 g.fillStyle='#1d4983';g.beginPath();g.arc(96,96,94,0,tau);g.fill()
 g.fillStyle='#f7f4dd';g.beginPath();g.arc(96,96,83,0,tau);g.fill()
 g.fillStyle='#1d4983';g.fillRect(24,31,144,34)
 ink(g,'원대로',96,48,23,'#fff',700)
 ink(g,'129',96,105,69,'#183868',900)
 ink(g,'Wondae-ro',96,150,16,'#183868',700)
},{alphaTest:.45})
function post(m,x,y,z){
 const h=edge.mesh
 m.cyl(x,y,z,.032,h+.056,lime)
 m.cyl(x,y+h+.04,z,.039,.026,0x89b349)
 m.ball(x,y+h+.069,z,.073,.037,.073,0xbede81)
 m.box(x,y,z,.101,.022,.102,0x69985c,0,plain)
}
function panel(m,x,z,width,angle){
 m.plate(x,edge.mesh/2+.02,z,width,edge.mesh,mesh,angle)
 for(const y of [.03,.14,edge.mesh-.10,edge.mesh+.01])m.box(x,y,z,width,.012,.011,0x97bd59,angle,plain)
}
function returnFence(m,a,b,z,y,count){
 for(let i=0;i<count;i++){
  const x=a+(b-a)*i/count,w=(b-a)/count
  post(m,x,y,z)
  m.local(0,y,0,0,()=>panel(m,x+w/2,z,w,0))
 }
}
export function schoolBoundary(m){
 const {x,returnX,north,south,bays}=edge
 const front=capY(north),w=x-returnX,mid=(x+returnX)/2
 // Short return by the main gate. It caps the end of the bleachers,
 // and the sign sits on the face looking back towards the entrance.
 m.box(mid,-.68,north-.066,w+.28,front+.654,.415,green)
 m.box(mid,front-.046,north-.066,w+.33,.046,.455,cap)
 m.box(mid,front-.19,north-.278,w+.28,.014,.012,0x286e55,0,plain)
 m.plate(x-.14,front-.185,north-.284,.279,.279,plaque,pi)
 returnFence(m,returnX,x,north,front,2)
 // One post per bay, including a common corner with the southern fence.
 // Keep posts upright and cut the wall and grid along the cap line.
 for(let i=0;i<bays;i++){
  const a=bayZ(i),b=bayZ(i+1),y=capY(a),Y=i===bays-2?1.25:capY(b)
  const end=i===bays-1
  post(m,x,y,a)
  grade(m,'z',a,y,b,Y,(z,length)=>{
   m.box(x,-3.25,z,.28,3.24,length,end?yellow:green)
   m.box(x,-.047,z,.328,.047,length,end?0xfbd462:cap)
   m.box(x+.143,-.184,z,.012,.016,length,0x286e55,0,plain)
   if(!end)m.plate(x+.142,-.831,z,length,1.26,joints,pi/2,green)
   panel(m,x,z,length,pi/2)
  })
 }
 post(m,x,highCap,south)
 backBoundary(m)
}
const lemon=0xffd33d
const warning=texture(320,129,(g,w,h)=>{
 g.fillStyle='#fff3c2';g.fillRect(0,0,w,h)
 g.lineWidth=8;g.strokeStyle='#e34a33';g.strokeRect(3,4,w-6,h-8)
 for(let k=0;k<6;k++)for(const x of [2,w-29]){
  g.fillStyle='#dc4937';g.save();g.translate(x,25*k);g.transform(1,-.6,0,1,0,0);g.fillRect(0,0,27,10);g.restore()
 }
 ink(g,'위 험',w/2,43,52,'#c6371c')
 ink(g,'울타리에 매달리지 마세요',w/2,94,20,'#a83119')
})
// An angled return, viewed from the road. Leave the entrance clear and
// let the two straight runs own the posts where they meet the chamfer.
function corner(m,a,z,b,Z,top,depth){
 const d=Math.hypot(b-a,Z-z)
 m.local(a,top,z,-Math.atan2(Z-z,b-a),()=>{
  m.box(d/2,-depth,0,d,depth,.32,lemon)
  m.box(d/2,-.056,0,d,.056,.37,0xffdf55)
  if(depth>1)m.plate(d/2,-.836,.163,d-.12,1.27,joints,0,lemon)
  panel(m,d/2,0,d,0)
 })
}
function backBoundary(m){
 const {start,end,z,bays,westTop,westZ}=backWall
 const length=end-start,x=(start+end)/2
 // Only the top 16 cm are visible from the mint sidewalk. The inside
 // face continues right down to the slab behind the covered seats.
 m.box(x,-.28,z,length,highCap+.034,.31,0x689380)
 m.box(x,highCap-.25,z,length,.25,.338,lemon)
 m.box(x,highCap-.046,z,length,.046,.368,0xffdd50)
 returnFence(m,start,end,z,highCap,bays)
 for(let i=0;i<bays;i++){
  const X=rearBayX(i+.5)
  m.plate(X,1.15,z-.158,length/bays,2.28,joints,pi,0x75a38d)
  m.box(rearBayX(i),.05,z-.167,.027,2.26,.024,0x547869,0,plain)
  if(i%5===1)m.plate(X,highCap+1.14,z+.045,.68,.274,warning)
 }
 // Gate notices are fixed on the open mesh, between the stone
 // gatepost and the first pair of shelter columns.
 corner(m,1.46,51.53,start,z,highCap,.33)
 post(m,1.46,highCap,51.53)
 m.plate(2.30,highCap+.93,51.79,1.08,.69,caption('운동장 이용 안내','#25534b','#f8f7e8',2),-.243)
 m.plate(2.30,highCap+.44,51.79,1.08,.23,caption('율곡초등학교','#224c3f','#e4dfb3',4.7),-.243)
 m.plate(4.09,highCap+1.14,z+.048,1.37,.46,caption('어린이 식품안전보호구역','#225841','#daefd7',3.8))
 // The higher garden wall has a stone relief, narrow expansion
 // joints and weep holes. The pedestrian gate is set back from it.
 const a=terrace.west, b=rampWest, n=18
 m.box((a+b)/2,GATE-.16,52.22,b-a,westTop-GATE+.16,.53,lemon)
 m.box((a+b)/2,westTop-.115,westZ-.088,b-a,.115,.337,0xffd940)
 m.box((a+b)/2,GATE,westZ,b-a,.096,.083,0xa8a28f)
 for(let i=0;i<n;i++){
  const w=(b-a)/n,u=a+(i+.5)*w
  m.plate(u,GATE+.753,westZ+.009,w-.029,1.295,joints,0,lemon)
  m.box(u-w/2,GATE+.093,westZ+.012,.018,1.34,.018,0xd5a32b,0,plain)
  m.ball(u,GATE+.253,westZ+.015,.073,.069,.023,0x866928,0,plain)
 }
 returnFence(m,a,b,westZ-.085,westTop,n)
 post(m,b,westTop,westZ-.085)
 corner(m,b,westZ-.085,-10.65,52.01,westTop,1.64)
 post(m,-10.65,westTop,52.01)
}
export function vergeDetails(m){
 // Short staggered granite pavers along the crown of the planted bank.
 const random=rand(129)
 for(let i=0;i<85;i++)for(const side of [-1,1]){
  const z=-8.28+.69*i+.091*side,x=53.74+.18*Math.sin(z*.27)+side*.258+.075*random()
  grade(m,'z',z-.29,vergeY(x,z-.29),z+.29,vergeY(x,z+.29),()=>{
   m.box(x,-.11,z,.362+random()*.077,.141,.489+.096*random(),[0xb9b7a3,0xb1b1a1,0xd0cdb9][i%3],(random()-.5)*.24)
  })
 }
 // The small solar light on the planted side is distinct from the
 // street lights and from the camera pole at the back gate.
 const x=51.95,z=-4.58,y=vergeY(x,z)
 m.cyl(x,y-.14,z,.049,3.8,steel)
 m.box(x,y+3.66,z,1.07,.053,.66,trim,0,plain,true,-.25)
 m.box(x,y+3.708,z,.99,.025,.59,0x435769,0,plain,true,-.25)
 m.bar(x,y+2.77,z,x+.62,y+3.13,z,.059,steel)
 m.box(x+.64,y+3.07,z,.45,.09,.225,0xa5aca6)
 m.box(x+.64,y+3.045,z,.39,.03,.178,0xfff0cb)
}
