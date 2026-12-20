import {T,pi,tau,sin,cos,texture,rand,plain,pave,snowy,steel} from './model.js'
import {terrace,steps,wells,turn,straight,wallSegments,wallEnd,UPPER,bank,bankHeight,gradedRuns,grade,rearWalk,rampWest,walk,redFace,plaza,fascia,laneHeight,backWall,parkingStair,parkingWell} from './levels.js'

// The relief and miniature ceramic drawings are generated locally. The photo
// supplies the colour and scale of these details, never the texture itself.
const relief=texture(1024,384,(g,w,h)=>{
 const R=rand(731),nx=23,ny=10
 const points=Array.from({length:ny+1},(_,j)=>Array.from({length:nx+1},(_,i)=>[
   (i+(i&&i<nx?(R()-.5)*.68:0))*w/nx,(j+(j&&j<ny?(R()-.5)*.63:0))*h/ny
 ]))
 g.fillStyle='#968c78';g.fillRect(0,0,w,h)
 const face=pts=>{
  g.beginPath();for(let p of pts)g.lineTo(...p);g.closePath()
  const l=91+8*R()
  g.fillStyle='hsl(42,10%,'+l+'%)';g.fill()
  g.strokeStyle='#a39378';g.lineWidth=2.35;g.stroke()
  g.strokeStyle='#fffef8';g.lineWidth=1;g.translate(.81,1.33);g.stroke();g.translate(-.81,-1.33)
 }
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const a=points[j][i],b=points[j][i+1],c=points[j+1][i+1],d=points[j+1][i]
  if(R()<.22){face([a,b,d]);face([b,c,d])}else face([a,b,c,d])
 }
 g.fillStyle='rgba(60,50,40,.14)'
 for(let i=0;i<35000;i++)g.fillRect(w*R(),h*R(),1.2,1.7)
})
const tiles=texture(1920,160,(g,w,h)=>{
 const R=rand(2409),inks=['#316bb9','#ef8260','#ffbe26','#379778','#9377a6','#3d6375']
 const color=()=>inks[Math.floor(R()*inks.length)]
 function dot(x,y,r,c){g.beginPath();g.fillStyle=c;g.arc(x,y,r,0,tau);g.fill()}
 g.fillStyle='#b7ae9b';g.fillRect(0,0,w,h)
 for(let j=0;j<5;j++)for(let i=0;i<60;i++){
  g.save();g.translate(16+i*32,16+32*j)
  g.fillStyle=R()<.22?'#e0eaf1':'#fdf8e9';g.fillRect(-15.5,-15.5,31,31)
  g.rotate(R()*.4-.2);g.globalAlpha=.51+.39*R()
  const type=Math.floor(5*R()),c=color()
  if(type===0){
   for(let a=0;a<tau;a+=tau/6)dot(7*sin(a),7*cos(a),4,c)
   dot(0,0,4,'#ffca47')
  }else if(type===1){
   g.fillStyle=c;g.fillRect(-9,-2,18,12);g.fillStyle=color()
   g.beginPath();g.moveTo(-13,-2);g.lineTo(0,-12);g.lineTo(13,-2);g.fill()
   g.fillStyle='#fffeea';g.fillRect(-2,3,5,7)
  }else if(type===2){
   for(let a=0;a<4;a++){g.lineWidth=2.7;g.strokeStyle=color();g.beginPath();g.arc(0,6,12-a*3,pi,tau);g.stroke()}
  }else if(type===3){
   g.fillStyle='#995a34';g.fillRect(-2,-1,4,12);dot(0,-4,9,'#45965f');dot(8,-8,4,'#ffc035')
  }else{
   g.strokeStyle=c;g.lineWidth=2;g.beginPath()
   for(let k=0;k<10;k++)g.lineTo((R()-.5)*22,(R()-.5)*22)
   g.stroke()
  }
  g.restore()
 }
})
const mat=0xc3bdae,cap=0xe4dfd2
const {west,east,north,south}=terrace
function floor(m,x0,x1,z0,z1){
 if(x1-x0<.001||z1-z0<.001)return
 const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0
 m.box(x,-.21,z,w,UPPER+.09,d,mat)
 m.box(x,UPPER-.12,z,w,.12,d,pave)
}
function rail(m,x,z,X,Z){
 const length=Math.hypot(X-x,Z-z),n=Math.ceil(length/.235)
 for(let j=0;j<=n;j++){
  m.cyl(x+(X-x)*j/n,UPPER,z+(Z-z)*j/n,(j===0||j===n||j%6===0)?.036:.015,1.07,steel)
 }
 for(let y of [.13,1.065])m.bar(x,UPPER+y,z,X,UPPER+y,Z,y>1?.069:.042,steel)
}
// Each local run climbs towards -Z. Only the second indoor run rotates.
function flight(m,w,tread,n,foot,base,dh,indoor=false){
 const len=n*tread
 for(let i=0;i<n;i++){
  const z=-i*tread,top=base+dh*(i+1)
  m.box(0,foot-.06,z-tread/2,w,top-foot+.016,tread,indoor?0x8c8279:0x9f9e96)
  m.box(0,top-.044,z-tread/2,w,.044,indoor?tread:tread+.012,indoor?0xc6b8aa:cap)
  m.box(0,top+.001,z-.044,w-.025,.004,.025,0x948875,0,plain)
 }
 for(let d of [-1,1]){
  const x=d*(w/2-.107),wall=indoor&&base===foot
  for(let i=0;i<=n;i++){
   if(i%3&&i!==n)continue
   const y=base+dh*i,z=-i*tread
   if(wall)m.bar(d*w/2,y+.93,z,x,y+.93,z,.039,steel)
   else m.cyl(x,y-.01,z,.03,.96,steel)
  }
  for(const y of wall?[.95]:[.65,.95])m.bar(x,base+y,0,x,base+dh*n+y,-len,.062,steel)
 }
}
function warningStrip(m,w,y,z,sign){
 for(let j=0;j<3;j++)m.box(0,y+.004,z+sign*(.11+j*.094),w-.36,.008,.065,0xe3b839,0,plain)
}
function ascend(m,s,rotation){
 const {tread,landing,count}=steps,foot=laneHeight(s.z),dh=(UPPER-foot)/count
 const half=count/2,len=tread*half,w=s.width
 m.local(s.x,0,s.z,rotation,()=>{
  for(let k=0;k<2;k++)m.local(0,0,-k*(len+landing),0,()=>flight(m,w,tread,half,foot,foot+k*half*dh,dh))
  for(const d of [-1,1])for(const h of [.65,.95]){
   const x=d*(w/2-.107),y=foot+half*dh+h
   m.bar(x,y,-len,x,y,-len-landing,.062,steel)
  }
  m.box(0,foot-.035,-len-landing/2,w,half*dh+.035,landing,0xd7d2c5)
  warningStrip(m,w,foot,0,1);warningStrip(m,w,UPPER,-2*len-landing,-1)
 })
}
export function parkingFlight(m){
 const {x0,x1,z0,z1,mouth,elbow,level}=parkingWell
 const {x,z,width:w,first,second,tread,foot}=parkingStair
 const dh=(UPPER-foot)/(first+second),mid=(z0+z1)/2
 // Peach wall stops at the inside corner, leaving the turn unobstructed.
 m.box(elbow-.085,0,(z+z1)/2,.17,UPPER-.12,z-z1,0xf0b896)
 m.box(elbow-.085,0,z+.007,.17,.19,.014,0x947e70)
 // Close the undercroft and the gap to the classroom wall at the return.
 const side=(x0+elbow)/2
 m.box(side,0,z1+.065,elbow-x0,UPPER-.12,.13,0xefd0b0)
 m.box(side,0,z1+.139,elbow-x0,.19,.018,0x947e70)
 m.box((x0+x1)/2,0,z0-.115,x1-x0,UPPER-.12,.23,0xf0b896)
 m.local(x,0,z,0,()=>{
  flight(m,w,tread,first,foot,foot,dh,true)
  warningStrip(m,w,foot,0,1)
 })
 m.box(x,0,mid,w,level-.044,w,0x8c8279)
 m.box(x,level-.044,mid,w,.044,w,0xc6b8aa)
 m.local(elbow,0,mid,pi/2,()=>{
  flight(m,w,tread,second,foot,level,dh,true)
  warningStrip(m,w,UPPER,-second*tread,-1)
 })
 // Handrails follow the two edges of the square landing, never its diagonal.
 const hand=level+.95,r=.107
 m.bar(x1-r,hand,z1,x1-r,hand,z0+r,.062,steel)
 m.bar(x1-r,hand,z0+r,elbow,hand,z0+r,.062,steel)
 m.cyl(x1-r,level,z0+r,.031,.95,steel)
 m.bar(elbow+r,hand,z1,elbow+r,hand,z1-r,.062,steel)
 m.bar(elbow+r,hand,z1-r,elbow,hand,z1-r,.062,steel)
 // The guard follows the L-shaped opening, with the exit clear to the west.
 const a=.075,outline=[[x0,z0-a],[x1+a,z0-a],[x1+a,mouth+a],[elbow-a,mouth+a],[elbow-a,z1+a],[x0,z1+a]]
 for(let i=1;i<outline.length;i++)rail(m,...outline[i-1],...outline[i])
 for(const [Z,E] of [[z0+r,z0-a],[z1-r,z1+a]])m.bar(x0,UPPER+.95,Z,x0,UPPER+.95,E,.062,steel)
}
function plantedBank(m){
 // Past the end of the assembly stand the exposed wall gives way to a sloped bed.
 const strips=[bank.z0,30.5,47.5,bank.z1]
 const xyz=[]
 const pt=(x,z)=>[x,bankHeight(x,z),z]
 for(let i=0;i<strips.length-1;i++){
  const a=strips[i],b=strips[i+1]
  const p=pt(bank.x0,a),q=pt(bank.x1,a),r=pt(bank.x1,b),s=pt(bank.x0,b)
  xyz.push(...p,...s,...q,...q,...s,...r)
  m.bar(bank.x1,q[1]-.093,a,bank.x1,r[1]-.093,b,.19,0xaeaaa0,true)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.computeVertexNormals();m.mesh(geo,snowy(0x98b563),0,0,0,false)
}
// The plaza paving continues past the stair landing and turns towards
// the play area. Keep the entire strip level with the upper court.
function promenade(m){
 const {west:x0,east:x1,corner,end,exit}=walk,landing=wells[0].z0
 const R=rand(84),slabs=[0xe5d9c7,0xe1d6c4,0xe6dbc9,0xe4d8c6]
 function lay(a,b,c,d,n,k){
  const dx=(b-a)/n,dz=(d-c)/k
  m.box((a+b)/2,UPPER,(c+d)/2,b-a,.003,d-c,0xb6ada0,0,plain)
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){
   m.box(a+dx*(i+.5),UPPER+.003,c+dz*(j+.5),dx-.017,.005,dz-.017,slabs[Math.floor(4*R())],0,plain)
  }
 }
 lay(x0,x1,north,landing,4,3)
 lay(x1,east,north,landing,3,3)
 lay(x0,x1,landing,corner,4,13)
 lay(x0,x1,corner,end,4,4)
 lay(exit,x0,corner,end,4,4)
 // Flush edging under the windows and around the end of the rail.
 m.box((redFace+x0)/2,UPPER,-4.05,x0-redFace,.01,13.45,0xbcb3a5,0,plain)
 m.box((wells[0].x0+x1)/2,UPPER,(landing+turn.entry)/2,wells[0].x0-x1,.012,turn.entry-landing,cap,0,plain)
}
export function terracedYard(m){
 // Level paving ends exactly at each opening. No horizontal slab covers a flight.
 let z=north
 for(const w of [...wells,{x0:rampWest,x1:east,z0:bank.z0,z1:south}]){
  floor(m,west,east,z,w.z0)
  if(w.x0===rampWest){
   floor(m,west,w.x0,w.z0,south-1.06)
   m.box((west+rampWest)/2,-.21,south-.53,rampWest-west,backWall.westTop+.14,1.06,0x798b4b)
  }else floor(m,west,w.x0,w.z0,w.z1)
  floor(m,w.x1,east,w.z0,w.z1)
  z=w.z1
 }
 floor(m,west,east,z,south)
 // A sloping footpath beside the planting joins the lower pedestrian gate.
 gradedRuns(m,'z',rearWalk,(z,d)=>{
  const stop=z<bank.z1?bank.x0:east
  m.box((rampWest+stop)/2,-4.5,z,stop-rampWest,4.4,d,mat)
  m.box((rampWest+stop)/2,-.1,z,stop-rampWest,.1,d,pave)
  if(z<bank.z1){
   // The existing railing helper measures from the upper terrace.
   m.local(0,-UPPER,0,0,()=>rail(m,bank.x0-.055,z-d/2,bank.x0-.055,z+d/2))
  }else m.box(east-.17,0,z,.17,.26,d,cap)
 })
 rail(m,rampWest-.065,30.5,rampWest-.065,south-.24)
 plantedBank(m)
 for(const w of [wells[1],wells[2]]){
  const x0=w===wells[1]?w.x0:straight.x,mid=(w.z0+w.z1)/2
  m.box((x0+east)/2,-.08,mid,east-x0,laneHeight(mid)+.08,w.z1-w.z0,pave)
 }
 ascend(m,turn,0);ascend(m,straight,pi/2)
 for(const [a,b,color] of wallSegments){
  const mid=(a+b)/2,d=b-a
  m.box(fascia-.051,0,mid,.102,UPPER-.04,d,color)
  m.plate(fascia+.007,(UPPER-.1)*.5,mid,d,UPPER-.1,relief,pi/2,color)
  // One straight parapet and rail run from the plaza to the first opening.
  const start=a===north?plaza.north:a
  m.box(east-.05,UPPER-.114,(start+b)/2,.209,.114,b-start,cap)
  m.box(east+.016,.064,mid,.065,.13,d,0x817d74)
  rail(m,east-.15,start+.036,east-.15,b-.036)
 }
 const front=wells[0],elbow=wells[1],second=wells[2]
 m.plate(east+.061,1.95,(north+turn.z)/2,turn.z-north-.12,.94,tiles,pi/2)
 rail(m,front.x0-.057,front.z0,front.x0-.057,elbow.z1+.09)
 rail(m,front.x0-.057,elbow.z1+.09,east-.15,elbow.z1+.09)
 for(let d of [-1,1]){
  const edge=straight.z+d*(straight.width/2+.12)
  rail(m,second.x0,edge,east-.15,edge)
 }
 rail(m,east-.15,wallEnd-.06,bank.x0-.06,wallEnd-.06)
 m.local(0,rearWalk.at(-1)[1]-UPPER,0,0,()=>rail(m,bank.x0-.06,bank.z1,bank.x1-.16,bank.z1))
 promenade(m)
}
