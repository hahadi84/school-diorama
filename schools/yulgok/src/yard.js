import {T,pi,sin,tau,cos,rad,Model,solid,plain,texture,material,snowy,snow,trim,green,black,white,steel,fenceMat,paint,grit,ink,caption,disk,cube,asphalt,pave,brick,random,pick,tint,r} from './model.js'
import {UPPER, terrace, podium, grade, laneHeight, lot} from './levels.js'
import {terracedYard} from './stairs.js'
import {gateRise} from './levels.js'
import {schoolBoundary,vergeDetails} from './boundary.js'
import {rearApproach} from './rear.js'
const pole=0x28795c, net=fenceMat(),goalnet=fenceMat(0xf4f6e9,false),lemon=0xf9c232, ember=0xec4d26
export function fence(m,x,z,length,angle,h=4.6,base=.22,wire=net,postColor=pole){
 m.local(x,0,z,angle,()=>{
  const n=Math.ceil(length/3.2)
  m.box(0,0,0,length,base,.19,base>.55?lemon:green)
  m.plate(0,base+h/2,0,length,h,wire)
  for(let i=0;i<=n;i++)m.cyl(-length/2+i*length/n,base,0,.057,h+.16,postColor)
  for(const y of [base+.07,base+h-.02])m.box(0,y,0,length,.065,.072,postColor,0,plain)
 })
}
function fieldMap(){
 const tx=paint(1536,2048,(g,w,h)=>{
  g.scale(w/40,h/58);g.fillStyle='#428957';g.fillRect(0,0,40,58)
  for(let i=0;i<17;i++){g.fillStyle=i%2?'#adcf6435':'#a6c5640a';g.fillRect(0,i*3.412,40,3.412)}
  for(let j=0;j<58;j++)for(let i=0;i<40;i++){g.fillStyle='rgba(28,66,33,'+r(0,.056)+')';g.fillRect(i,j,1,1)}
  g.strokeStyle='#fffcec';g.lineWidth=.133;g.lineJoin='round'
  const line=(a,b,c,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}
  function circle(x,y,R,a=0,b=tau){g.beginPath();g.arc(x,y,R,a,b);g.stroke()}
  for(let i=0;i<5;i++)line(2+i*1.07,2.6,2+i*1.07,55.4)
  g.strokeRect(2,2.6,36,52.8)
  for(let i=0;i<11;i++)line(2,2.6+i*5.28,6.3,2.6+i*5.28)
  for(let i=0;i<4;i++)ink(g,String(i+1),2.52+i*1.07,54.78,.74,'#fffee8')
  g.translate(22.1,29)
  g.strokeRect(-15.8,-26.4,31.6,52.8);line(-15.8,0,15.8,0)
  circle(0,0,5.33);circle(0,0,.15)
  for(let j=0;j<2;j++){
   g.strokeRect(-10,-26.4,20,8.96);g.strokeRect(-5.5,-26.4,11,3.7)
   circle(0,-19.4,.14);circle(0,-19.4,5.4,.38,pi-.38)
   circle(-15.8,-26.4,.76,0,pi/2);circle(15.8,-26.4,.76,pi/2,pi)
   g.rotate(pi)
  }
  g.resetTransform()
  let data=g.getImageData(0,0,w,h)
  for(let i=0;i<data.data.length;i+=4){const shade=r(.82,1.18);for(let j=0;j<3;j++)data.data[i+j]*=shade}
  g.putImageData(data,0,0)
 })
 let mat=material(tx)
 mat.onBeforeCompile=s=>{
  s.uniforms.snow={value:0};mat.userData.snow=s.uniforms.snow
  s.fragmentShader='uniform float snow;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.99,1.),snow*(.84+.09*sin(55.*vMapUv.x)*sin(31.*vMapUv.y)));
  `)
 }
 return mat
}
const shelterPalette=[0xff6552,0xf5e7db,0x62bbe5,0x72c7a6,0xfbd666,0xdfdbe1,0x738ebe,0xe690bb,0xf5ede3,0x56b2c5]
const arched=new T.CylinderGeometry(.5,.5,1,22,1,true,-.9,1.8).rotateX(-pi/2).rotateY(pi/2)
const canopies=shelterPalette.map(c=>snow(new T.MeshLambertMaterial({side:T.DoubleSide,color:c}),.78))
const endRing=new T.TorusGeometry(.117,.014,6,22).rotateY(pi/2)
const rib=new T.MeshLambertMaterial({color:0xd3e0db,side:T.DoubleSide})
function shelter(m,x,z,length,a,accent=0,big=false,rise=0){
 m.local(x,0,z,a,()=>{
  const width=big?4.94:z>49?2.75:3.05,n=Math.round(length/2),step=length/n,diam=width/sin(.9),Y=big?3.83:2.94+rise
  m.box(0,.01,0,length,.24,width,0x929691)
  for(let i=0;i<3;i++){
   m.box(0,.23,1.1-i*.93,length,.18+i*.29,.91,0x956b58)
   m.box(0,.409+i*.29,1.06-i*.93,length,.08,.68,i===0?0xa86842:0xc58658)
  }
  for(let i=0;i<n;i++){
   const u=step*(i-n*.5+.5)
   m.shape(arched,u,Y-diam/2,0,step+.018,diam,diam,big?canopies[3]:canopies[(i+accent)%canopies.length])
  }
  for(let i=0;i<=n;i++){
   const u=step*(i-n*.5)
   m.shape(arched,u,Y-diam/2,0,.065,diam+.065,diam+.075,rib)
   if(i===0||i===n){
    const e=u+(i===0?-.027:.027),radius=diam/2
    // Both halves of the arch overhang the steel frame. At the open
    // ends the bowed lower chord and the two rings face the next path.
    for(let j=0;j<16;j++){
     const at=k=>[e,Y-.455-.223*(k/8-1)**2,(k/8-1)*width*.47]
     m.bar(...at(j),...at(j+1),.039,steel)
    }
    for(const k of [-1,1])m.shape(endRing,e,Y-.373,k*radius*.315,1,1,1,steel,0,plain)
   }
   if(i%2===0||i===n){
    for(let side of [-1,1])m.cyl(u,.21,side*width*.46,.058,Y-.84,x===49.34?0x755036:0x426567)
   }
  }
  for(let side of [-1,1])m.box(0,Y-diam*.19-.071,side*width*.494,length,.111,.09,0x4f7567)
 })
}
function goal(m,x,z,angle){
 m.local(x,.08,z,angle,()=>{
  m.plate(0,1.09,-1.25,5.39,2.18,goalnet)
  for(let i of [-1,1]){
   const edge=i*2.67
   m.cyl(edge,0,0,.07,2.21,white)
   m.bar(edge,2.23,0,edge,2.23,-1.25,.071,white)
   m.bar(edge,2.23,-1.25,edge,0,-1.25,.071,white)
   m.bar(edge,0,0,edge,0,-1.24,.071,white)
   m.plate(edge,1.065,-.625,1.28,2.13,goalnet,i*pi/2)
  }
  m.bar(-2.74,2.21,0,2.74,2.21,0,.14,white)
  m.bar(-2.74,2.21,-1.25,2.74,2.21,-1.25,.058,white)
  m.flat(0,2.19,-.62,5.32,1.28,goalnet)
 })
}
export function yard(m){
 const turf=fieldMap()
 m.box(27,0,19.5,41.3,.055,59.18,0x266744)
 m.flat(27,.06,19.5,40,58,turf)
 goal(m,29.1,-6.9,0);goal(m,29.1,45.9,pi)
 shelter(m,49.34,19.865,60,-pi/2)
 shelter(m,26.12,50.29,42.55,pi,9,false,.55)
 shelter(m,5.16,4,27.87,pi/2,2)
 shelter(m,podium.x,podium.z,podium.length,pi/2,0,true)
 shelter(m,5.16,40,18,pi/2,3)
 // The goal-end net meets the green return at the corner. The east
 // spectator side has no high catch net running over the canopy.
 fence(m,25.905,-10.43,43.15,0,5.4,.12)
 fence(m,29.1,48.79,33.4,0,5.4,.095,net,0x68b99d)
 schoolBoundary(m)
 vergeDetails(m)
 fence(m,3.24,2.12,25.4,pi/2,3.31)
 grade(m,'z',30.81,laneHeight(30.81),50.01,laneHeight(50.01),()=>fence(m,3.24,40.41,19.2,pi/2,2.36))
 for(let z of [1,37])m.box(3.4,.25,z,.27,1.15,13,0x247051)
 for(const [a,b] of [[3,43],[43,53]])grade(m,'x',a,gateRise(a,0),b,gateRise(b,0),(x,w)=>{
  m.box(x,-.16,-11.81,w,.26,2.17,0x5eae8b)
  for(let i=0;i<w;i+=.6)m.box(a+i,.102,-11.81,.026,.005,2.17,0xa2c8ae,0,plain)
  for(let i=1;i<4;i++)m.box(x,.102,-12.88+i*.54,w,.005,.025,0xa2c8ae,0,plain)
  m.box(x,.105,-10.83,w,.042,.18,lemon)
  m.box(x,.105,-12.82,w,.042,.12,white)
  m.box(x,-.07,-10.63,w,.17,.19,0xc7c7bc)
 })
 for(let x of [49.73,51.14])m.local(0,gateRise(x,-12.99),0,0,()=>{
  m.cyl(x,.04,-12.99,.104,.89,0xf2efe6)
  m.cyl(x,.7,-12.99,.11,.12,0xeab526)
  m.cyl(x,.89,-12.99,.109,.1,0x39534b)
 })
 // Retaining curb at the level north-east corner of the turf.
 m.box(45.24,-.66,-10.48,4.68,.71,.18,0xb6b1a6)
 rearApproach(m)
 forecourt(m)
 for(let x of [2.86,50.9])m.box(x,gateRise(x,-11.9)+.03,-11.9,.15,.12,2,lemon)
 upperCourt(m)
 m.box(-47.97,-.24,(-53+terrace.north)/2,1,.86,53+terrace.north,0xaf9989)
 m.box(-.74,-.19,-53.7,94.21,.79,1,0xbcb0a2)
 return turf
}
function forecourt(m){
 const {west,east,north,south,gateNorth,rows}=lot
 const x=(west+east)/2,w=east-west,mid=(gateNorth+south)/2
 // The aerial shows a compact court, bounded by the gym path on the east.
 // The thinner main-gate drive continues across the marked crossing.
 m.box(x,-.12,(south+gateNorth)/2,w,.14,south-gateNorth,asphalt)
 m.box(x,-.154,(gateNorth+north)/2,w,.19,gateNorth-north,asphalt)
 m.box(x,-.19,(north-34.6)/2,w,.25,north+34.6,pave)
 m.box((43+east)/2,-.12,mid,43-east,.14,south-gateNorth,asphalt)
 grade(m,'x',43,0,53,gateRise(53,mid),()=>m.box(48,-.17,mid,10,.19,south-gateNorth,asphalt))
 grade(m,'z',south,.02,terrace.north,laneHeight(terrace.north),(z,d)=>{
  m.box((west+3)/2,-.14,z,3-west,.14,d,asphalt)
  m.box(west+.45,.005,z,.103,.008,Math.hypot(d,.46),white,-Math.atan2(.46,d),plain)
 })
 // Path and planting between the parking and the gym. The curb starts
 // at the end of the crosswalk, leaving the full turning aisle open.
 const path=(a,b,c,d)=>m.box((a+b)/2,-.12,(c+d)/2,b-a,.239,d-c,pave)
 path(east,30.35,-34.6,-25.4)
 path(east,43,-25.4,gateNorth)
 path(43,53,-25.4,-19.36)
 grade(m,'x',43,0,53,gateRise(53,mid),()=>path(43,53,-19.36,gateNorth))
 m.box(48,-.71,-19.4,10,.825,.11,0xc1b7a3)
 m.box(53,-.78,-22.4,.12,.89,6,0xc1b7a3)
 m.box(51,-.79,-31.7,.11,.81,12.6,0xb6b1a6)
 m.box(east+.09,0,(-33+gateNorth)/2,.18,.176,33+gateNorth,0xd5cdbd)
 m.box((east+43)/2,0,gateNorth-.09,43-east,.176,.18,0xd5cdbd)
 grade(m,'x',43,0,53,gateRise(53,mid),()=>m.box(48,0,gateNorth-.09,10,.176,.18,0xd5cdbd))
 const bedL=east+1.92,bedR=28.64
 m.box((bedL+bedR)/2,.115,-26.62,bedR-bedL,.14,11.65,0xc6bfae)
 m.box((bedL+bedR)/2,.245,-26.62,bedR-bedL-.32,.036,11.32,snowy(0x809850))
 for(const {x:x0,z,n,w:b,d,parallel} of rows){
  const y=parallel?.032:.046
  for(let j=0;j<=n;j++)m.box(x0+j*b,y,z,.092,.009,d,white,0,plain)
  for(let side of [-1,1])m.box(x0+n*b/2,y,z+side*d/2,n*b+.09,.009,.097,white,0,plain)
 }
 // White edge at the foot of the flag deck, continuous with the lane.
 m.box(west+.68,.043,(north+gateNorth)/2,.10,.008,gateNorth-north,white,0,plain)
 m.box(west+.68,.025,mid,.10,.008,south-gateNorth,white,0,plain)
 for(let i=0;i<6;i++)m.box(east+1.55,.037,gateNorth+.34+i*.67,2.48,.01,.365,white,0,plain)
 for(let dir of [-1,1])for(let k of [-1,1])m.bar(33.86,.039,mid+dir*.68,33.86+k*2.28,.039,mid,.12,white,true,plain)
}
function upperCourt(m){
 const {west,east,north,south}=terrace
 const w=east-west,d=south-north,x=(west+east)/2,z=(north+south)/2
 terracedYard(m)
 m.box(-34.92,-.1,north-.15,25.8,UPPER+.098,.3,0xb7a48e)
 m.box(west+.23,UPPER,z,.46,.62,d,0xaf9989)
 m.box(-23.38,UPPER,15,16.16,.012,15.47,snowy(0xf1ca82))
 m.local(0,UPPER-.182,0,0,()=>play(m))
 for(let i=0;i<2;i++){
  const bx=-20+i*6.5,bz=40-i*5
  m.flat(bx,UPPER+.016,bz,5.47,5.47,texture(128,128,g=>{
   for(let rr of [14,29,45,60]){g.strokeStyle='#fffde0';g.lineWidth=2.8;g.beginPath();g.arc(64,64,rr,0,tau);g.stroke()}
  },{transparent:true,depthWrite:false}))
 }
}
function play(m){
 const tent=new T.ConeGeometry(1.93,1.73,4).rotateY(pi/4)
 for(let i=0;i<3;i++){
  let z=10+i*4.52,x=-23
  m.box(x,1.44,z,2.51,.25,2.41,0xcd7738)
  for(let s of [-1,1])for(let h of [-1,1])m.cyl(x+s*1.1,.21,z+h*1.05,.096,2.86,0xb27242)
  m.shape(tent,x,3.82,z,1,1,1,[0x31939e,ember,0x85b545][i])
  for(let side of [-1,1]){
   if(i===1&&side===-1||i!==1&&side===1)continue
   m.box(x+side*1.1,2.44,z,.115,.114,2.11,0xf8cc60)
   for(let j=-3;j<=3;j++)m.cyl(x+side*1.1,1.68,z+j*.269,.041,.79,0xf0ac44)
  }
  if(i!==1)m.box(x,1.74,z+(i===0?-1:1)*1.03,2.31,.54,.17,lemon)
  if(i<2){m.box(x,1.46,z+2.24,1.4,.15,2.21,0xeead60)
   for(let k of [-1,1]){
    m.bar(x+k*.68,2.38,z+1.17,x+k*.68,2.38,z+3.43,.076,green)
    for(let j=0;j<=6;j++)m.cyl(x+k*.68,1.58,z+1.17+j*.37,.042,.81,green)
   }}
  if(i!==1){
   m.shape(cube,x+2.56,1.03,z,3.58,.12,1.1,i?lemon:0x2da9c5,0,solid,true,0,-.39)
   for(let k of [-1,1])m.bar(x+1,1.93,z+k*.55,x+4.22,.51,z+k*.55,.17,ember)
  }
 }
 for(let i=0;i<6;i++)m.box(-24.5-i*.39,1.29-i*.2,14.5,.41,.17,1.3,lemon)
 for(let x of [-20.16,-16.62]){
  m.cyl(x,.16,13.9,.23,.4,green)
  m.box(x,.62,13.9,.45,.18,3.73,ember)
  for(let j of [-1,1]){
   m.box(x,.78,13.9+j*1.65,.75,.17,.63,0x3db3c1)
   m.cyl(x,.8,13.9+j*1.09,.046,.38,green)
   m.box(x,1.16,13.9+j*1.09,.57,.067,.067,green)
  }
 }
}
