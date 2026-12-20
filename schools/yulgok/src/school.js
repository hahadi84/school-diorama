import {T,v,Model,pi,cos,sin,tau,material,texture,paint,caption,ink,solid,plain,brick,snowy,windows,mats,trim,black,green,steel,white,rand,random,pick,tint,r,clamp,disk,cube} from './model.js'
import {UPPER, RED_TOP, redFace, plaza, cafeteria, fascia, coveredBays, parkingWell,storeroom} from './levels.js'
import {parkingFlight} from './stairs.js'
const red=0xe23b24,lemon=0xffc331,rose=0xf1ad9b,clay=0xe9a393,light=0xffdfcc,plinth=0xb9a695,edge=0xf7f4e8,roof1=snowy(0x717677),roof2=snowy(0x699f86),roof3=snowy(0xc0c7c4),blueRoof=snowy(0x468cbb),seam=snowy(0x939897)
const steelBlue=0x506170
const windowMats=Array.from({length:6},(_,j)=>{
 let m=texture(128,128,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,0,128)
  grad.addColorStop(0,'#25343c');grad.addColorStop(.12,['#658190','#708995','#567586'][j%3]);grad.addColorStop(.66,'#3e5660');grad.addColorStop(1,'#243844')
  g.fillStyle=grad;g.fillRect(0,0,w,h)
  g.fillStyle='#c0d8ed22';g.beginPath();g.moveTo(62,0);g.lineTo(108,0);g.lineTo(23,128);g.lineTo(0,128);g.lineTo(0,96);g.fill()
  if(j===2||j===5){g.fillStyle='#dccca080';g.fillRect(0,0,128,j===2?54:98);g.fillStyle='#ffffff33';for(let y=0;y<(j===2?54:98);y+=5)g.fillRect(0,y,128,1)}
  g.fillStyle='#11192750';g.fillRect(0,0,5,h);g.fillRect(0,0,w,8)
 })
 mats.schoolGlass.push(m)
 return m
})
const fx=3.66,porthole=new T.CylinderGeometry(.5,.5,1,32).rotateX(pi/2)
const logo=texture(256,256,g=>{
 g.fillStyle='#fff7dd';g.beginPath();g.arc(128,128,120,0,tau);g.fill()
 g.strokeStyle='#1b634c';g.lineWidth=10;g.stroke()
 g.fillStyle='#f3ac22';for(let i=0;i<5;i++){g.beginPath();g.arc(128+cos(i*tau/5)*44,126+sin(i*tau/5)*44,34,0,tau);g.fill()}
 ink(g,'율',128,130,82,'#155e50')
},{transparent:true,alphaTest:.1})
const flag=texture(360,240,(g,w,h)=>{
 g.fillStyle='#fff';g.fillRect(0,0,w,h);g.translate(180,120);g.rotate(.588)
 for(let i=0;i<2;i++){g.fillStyle=i?'#114e94':'#cd243e';g.beginPath();g.arc(0,0,60,pi,tau);g.arc(30,0,30,0,pi,true);g.arc(-30,0,30,0,pi);g.fill();g.rotate(pi)}
 g.rotate(-.588);g.fillStyle='#17191d'
 for(let i=0;i<4;i++){g.save();const a=[.588,pi+.588,-.588,pi-.588][i];g.rotate(a);for(let j=0;j<3;j++){let x=91+15*j;if([[1,1,1],[0,0,0],[1,0,1],[0,1,0]][i][j]){g.fillRect(x,-30,10,27);g.fillRect(x,3,10,27)}else g.fillRect(x,-30,10,60)}g.restore()}
},{side:T.DoubleSide})
function facade(m,x,z,width,floors,count,angle,opt={}){
 const {start=0,step=fx,short=false,plainSide=false}=opt
 m.local(x,0,z,angle,()=>{
  for(let floor=start;floor<floors;floor++){
   const base=step*floor
   const border=opt.grey?0xf4f4ed:opt.court?(floor<2?0xc45947:0xf4cf59):floor===floors-1?0xffdc6c:floor===1?0xffcaad:0xf4dfa5
   let bay=(width-.95)/count
   for(let i=0;i<count;i++){
    let u=-width*.5+.475+(i+.5)*bay
    let ww=Math.min(4.1,bay*(short?.53:plainSide?.72:.81)),wh=short?1.26:1.88
    let y=base+1.01+(short?.36:0)
    glass(m,u,y,0,ww,wh,border,short?2:ww>2.44?4:3,plainSide)
   }
   if(!plainSide)m.box(0,base+step-.14,.026,width,.12,.087,0xffdec0)
  }
  m.box(0,.1,.052,width,.5,.12,plinth)
  if(!plainSide)for(const dx of [-width/2+.26,width/2-.28]){m.cyl(dx,0,.15,.08,step*floors,0xb5a59c);for(let i=0;i<floors;i++)m.cyl(dx,i*step+.6,.15,.105,.08,0x795c51)}
 })
}
function glass(m,x,y,z,w,h,c,count,far=false){
 m.box(x,y-.095,z+.014,w+.26,h+.2,.09,0x584944,0,plain)
 m.box(x,y-.053,z+.07,w+.145,h+.13,.085,c,0,plain)
 m.plate(x,y+h/2,z+.13,w,h,pick(windowMats))
 const frame=far?0xcdd0c5:c
 for(let i=1;i<count;i++)m.box(x-w*.5+w*i/count,y,z+.148,.042,h,.045,frame,0,plain)
 m.box(x,y+h*.72,z+.15,w,.052,.044,frame,0,plain)
 if(!far){
  m.box(x,y-.135,z+.10,w+.34,.115,.35,0xe4d7c3)
  m.box(x,y+h+.04,z+.11,w+.24,.067,.23,edge)
  m.box(x,y+.25,z+.18,w,.034,.04,0x9ea7a5,0,plain)
 }
}
function block(m,x,z,w,d,f,front,back,top=roof1,c=clay,step=fx){
 const H=f*step
 for(let i=0;i<f;i++)m.box(x,i*step,z,w,step,d,i===f-1?light:i===0?0xd68e7b:c,0,brick)
 m.box(x,H-.15,z,w+.5,.23,d+.48,edge)
 m.box(x,H+.06,z,w+.45,.22,d+.42,top)
 if(front)facade(m,x,z+d/2,w,f,front,0,{step,court:f===4})
 if(back)facade(m,x,z-d/2,w,f,back,pi,{short:true,plainSide:true,step})
 return H
}
function hip(m,x,y,z,w,d,h,mat,along=true){
 let a=w/2,b=d/2,ax=along?Math.max(.01,a-b*.74):.01,bz=along?.01:Math.max(.01,b-a*.74)
 let corners=[[-a,0,b],[a,0,b],[a,0,-b],[-a,0,-b]],up=[[-ax,h,bz],[ax,h,bz],[ax,h,-bz],[-ax,h,-bz]]
 let pos=[]
 for(let i=0;i<4;i++){
  let j=(i+1)%4
  for(let p of [corners[i],corners[j],up[i],up[i],corners[j],up[j]])pos.push(...p)
  m.bar(x+corners[i][0],y,z+corners[i][2],x+up[i][0],y+h,z+up[i][2],.13,mat,true)
 }
 m.bar(x-ax,y+h,z+bz,x+ax,y+h,z-bz,.22,mat,true)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals()
 m.mesh(g,mat,x,y,z)
 if(along)for(let t=-ax;t<=ax;t+=1.14)for(let k of [-1,1])m.bar(x+t,y,z+k*b,x+t,y+h,z,.04,seam,true)
 else for(let t=-bz;t<=bz;t+=1.14)for(let k of [-1,1])m.bar(x+k*a,y,z+t,x,y+h,z+t,.05,mat,true)
}
function roofGear(m,x,y,z,num,a=0){
 m.local(x,y,z,a,()=>{
  for(let i=0;i<num;i++){
   const u=i*1.47
   m.box(u,0,0,1.26,.16,.96,steelBlue)
   m.box(u,.16,0,1.2,.95,.8,0xe6e2d5)
   m.cyl(u,1.1,0,.315,.05,steelBlue)
   for(let j=0;j<5;j++)m.box(u,.32+j*.14,.406,.99,.071,.025,steelBlue,0,plain)
  }
 })
}
function flags(m,x,y,z){
 for(let i=-1;i<=1;i++){
  const a=x+i*2.45
  m.box(a,y,z,.86,.38,.86,0x949089)
  const hh=i===0?8.75:7.9
  m.cyl(a,y,z,.055,hh,0xd9dede);m.ball(a,y+hh,z,.22,.22,.22,0xf3ba4b)
  let geo=new T.PlaneGeometry(1.84,1.18,12,5)
  let p=geo.attributes.position
  for(let k=0;k<p.count;k++){let d=p.getX(k)+.92;p.setXYZ(k,d,p.getY(k)-.16*d,.17*sin(4.9*d)*d)}
  geo.computeVertexNormals()
  let mesh=m.mesh(geo,i===0?flag:new T.MeshLambertMaterial({side:T.DoubleSide,color:i===1?0x55a494:0x8eb4de}),a,y+hh-.88,z)
  mesh.rotateY(.32)
 }
}
// Small arched awning at the side entrance, to the right of the cafeteria.
function sideEntrance(m){
 const frame=0xc7ded2, width=2.38
 m.local(cafeteria.x,0,cafeteria.z-3.18,pi/2,()=>{
  m.box(0,.067,.11,width+.32,.088,.38,0xcbbfac)
  m.box(0,.15,.027,width,2.29,.07,0x387763)
  for(const d of [-1,1]){
   m.plate(.495*d,1.185,.072,.92,1.95,windowMats[0],0,0xa8d9c4)
   m.plate(.495*d,2.277,.072,.92,.155,windowMats[1])
   for(const x of [.025,1.01])m.box(d*x,.15,.085,.052,2.25,.06,frame)
   m.box(.495*d,1.15,.11,.99,.055,.055,frame)
   m.box(.495*d,.15,.11,.99,.16,.055,frame)
   m.cyl(.125*d,.88,.18,.023,.55,steel)
  }
  for(const y of [2.15,2.36])m.box(0,y,.092,2.05,.055,.045,frame)
  // Quarter cylinder in narrow strips, with ribs that follow the same arc.
  const arc=t=>[2.46+.52*cos(t),.1+1.19*sin(t)]
  for(let i=0;i<10;i++){
   const [y,z]=arc(pi*i/20),[Y,Z]=arc(pi*(i+1)/20)
   m.shape(cube,0,(y+Y)/2,(z+Z)/2,2.82,.036,Math.hypot(Y-y,Z-z)+.006,0x69b89f,0,solid,true,Math.atan2(y-Y,Z-z))
   for(let j=-2;j<=2;j++)m.bar(.70*j,y+.013,z+.012,.70*j,Y+.013,Z+.012,.041,frame,true)
  }
  m.box(0,2.427,1.30,2.87,.075,.067,frame)
  for(const d of [-1,1])m.bar(d*1.37,2.1,0,d*1.37,2.46,1.27,.043,frame)
 })
}
// Rasterize the lettering once. The board scrolls in whole LED columns,
// so there is no per-frame canvas upload and the diodes stay fixed.
const ledCols=384,ledRows=30
const ledPanel=paint(ledCols*8,ledRows*8,g=>{
 const mask=document.createElement('canvas')
 mask.width=ledCols;mask.height=ledRows
 const c=mask.getContext('2d')
 c.font='800 23px "Malgun Gothic","Apple SD Gothic Neo",sans-serif'
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff'
 c.fillText('함께 배우고 자라는 율곡초등학교',ledCols/2,ledRows/2,ledCols-22)
 const pixels=c.getImageData(0,0,ledCols,ledRows).data
 g.fillStyle='#080e11';g.fillRect(0,0,ledCols*8,ledRows*8)
 for(let j=0;j<ledRows;j++)for(let i=0;i<ledCols;i++){
  const a=pixels[(j*ledCols+i)*4+3],x=i*8+4,y=j*8+4
  const dot=(r,color)=>{g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=color;g.fill()}
  dot(2.96,'#1d282a')
  if(a<44)continue
  g.globalAlpha=Math.min(1,a/145)
  dot(4.23,'#ff940038');dot(3.24,'#ffac1c');dot(2.47,'#fff28b')
  g.globalAlpha=1
 }
})
ledPanel.wrapS=T.RepeatWrapping
// A self-lit panel, independent of the classroom glazing and street lights.
mats.led=new T.MeshBasicMaterial({map:ledPanel})
export function updateBoard(elapsed,reduceMotion){
 const phase=elapsed%22
 ledPanel.offset.x=reduceMotion?0:Math.floor(Math.max(0,phase-9)*ledCols/13)/ledCols
}
function schoolSign(m){
 m.local(fascia,3.54,-22.95,pi/2,()=>{
  m.box(0,-.435,.066,9.48,.87,.13,0x26343a)
  m.box(0,-.407,.136,9.42,.814,.029,0x10191c)
  m.plate(0,0,.153,9.24,9.24*ledRows/ledCols,mats.led)
  for(const d of [-1,1]){
   m.box(0,.402*d-.012,.151,9.40,.024,.016,0x45555b)
   for(const y of [-.32,0,.32])m.ball(d*4.667,y,.154,.039,.039,.018,steel)
  }
 })
}
function cafeteriaEntrance(m){
 const {x,z,width,recess,walk}=cafeteria
 const depth=x-plaza.west, length=plaza.south-plaza.north, side=(length-width)/2
 // The rear wall is split around a shallow recess. Local +Z faces the driveway.
 m.local(x,0,z,pi/2,()=>{
  for(const k of [-1,1]){
   const u=k*(width+side)/2
   m.box(u,0,-depth/2,side,3.61,depth,0xddd9c9)
   m.box(u,.05,.016,side,.78,.032,0x91aba6)
   m.box(u,.83,.022,side,.056,.044,0xe7e2d5)
   m.box(u,.04,.026,side,.135,.052,0x627574)
  }
  m.box(0,2.33,-depth/2,width,1.28,depth,trim)
  m.box(0,0,-(depth+recess)/2,width,2.33,depth-recess,0x213c44)
  m.box(0,.031,(walk-recess)/2,length,.036,walk+recess,0xbcbbaf)
  m.box(0,.067,.31,2.14,.012,.60,0x546365,0,plain)
  m.box(0,.067,-.14,width,.012,.28,steel)
  // Fixed side panes and paired glass doors with silver rails and pull handles.
  const frame=0xc6d1cf, front=-recess+.045
  for(const k of [-1,1]){
   for(const [u,span] of [[.545,1.01],[1.345,.43]]){
    m.plate(k*u,1.196,front,span,2.16,windowMats[1])
    m.box(k*u,1.19,front+.009,span,.075,.014,0xffdb75,0,plain)
   }
   for(const u of [.025,1.09,1.58])m.box(k*u,.067,front+.014,.07,2.263,.078,frame)
   m.box(k*.545,.08,front+.021,1.035,.185,.055,steel)
   m.cyl(k*.152,.77,front+.13,.027,.65,edge)
   for(const y of [.81,1.35])m.box(k*.152,y,front+.08,.043,.042,.105,frame)
  }
  for(const y of [.078,2.247])m.box(0,y,front+.02,width,.08,.075,frame)
  m.box(0,2.36,.048,2.13,.49,.096,0x22554e)
  m.plate(0,2.605,.101,1.66,.455,caption('급식소','#fffeee','',3.65))
  // Paired windows in the wall behind the parked cars.
  for(const u of [-8.35,-5.64,-2.93,6.74]){
   m.box(u,.96,.04,2.2,1.5,.085,0xc4c6bc)
   m.plate(u,1.71,.09,2.04,1.36,windowMats[1])
   m.box(u,1,.101,.054,1.4,.04,edge)
   m.box(u,1.91,.1,2.06,.04,.047,edge)
   m.box(u,.93,.09,2.27,.074,.19,trim)
  }
 })
 sideEntrance(m)
}
function parkingDeck(m){
 const {west,east,north,south}=plaza
 const {x0,x1,z0,z1,mouth,elbow}=parkingWell
 // Split both the concrete and the tiled surface. The open well is real
 // geometry, including the exposed edge of the slab and cut grout lines.
 function panel(a,b,c,d){
  const x=(a+b)/2,z=(c+d)/2,w=b-a,h=d-c
  m.box(x,3.59,z,w,UPPER-.12-3.59,h,0xf2d197)
  m.box(x,UPPER-.12,z,w,.12,h,0xe5d9c7)
  for(let u=east-.9;u>a;u-=.9)if(u<b)m.box(u,UPPER+.003,z,.02,.006,h,0xb7afa3,0,plain)
  for(let v=south-.9;v>c;v-=.9)if(v<d)m.box(x,UPPER+.003,v,w,.006,.02,0xb7afa3,0,plain)
 }
 panel(west,east,north,z0);panel(west,east,mouth,south)
 panel(west,x0,z0,z1);panel(west,elbow,z1,mouth)
 panel(x1,east,z0,mouth)
 for(let i=0;i<5;i++){
  const z=coveredBays.edge-i*2*coveredBays.pitch
  const beam=(a,b)=>m.box((a+b)/2,3.05,z,b-a,.56,.61,trim)
  if(z-.305<mouth&&z+.305>z0){
   beam(cafeteria.x,(z-.305<z1?x0:elbow)-.17)
  }else beam(cafeteria.x,east)
 }
 parkingFlight(m)
 // Plain metal door beside the stairs, set back from the yellow fascia.
 const {end,back,thickness}=storeroom
 m.local(x1,0,(end+back)/2,pi/2,()=>{
  m.box(0,0,thickness/2,end-back,3.595,thickness,0xffce69)
  m.box(0,.035,.151,end-back,.145,.038,0xafa28c)
  m.box(0,.04,.17,1.75,2.34,.075,0x736e64)
  m.box(0,.068,.19,1.64,2.24,.076,0xd8d2bf)
  m.box(.25,.073,.23,.022,2.23,.018,0x888276)
  m.box(.125,1.03,.264,.18,.038,.072,steel)
  m.box(.18,1.01,.251,.073,.087,.045,0x666960)
  for(let i=0;i<6;i++)m.box(-.274,.28+.042*i,.237,.69,.018,.022,0x988f7a)
  m.cyl((back-end)/2+.13,.04,.222,.046,3.55,0xb1b8b6)
 })
}
const garagePaving=texture(512,512,(g,w,h)=>{
 g.fillStyle='#af9380';g.fillRect(0,0,w,h)
 const R=rand(143)
 for(let j=0;j<40;j++)for(let i=-1;i<20;i++){
  g.fillStyle=['#bda290','#c3a795','#c6ac9b','#bea594'][Math.floor(R()*4)]
  g.fillRect((i+j%2*.5)*w/20,j*h/40,w/20-1.05,h/40-1.05)
 }
})
function coveredParking(m){
 const {east,north,south,bayDepth}=plaza
 const {pitch,count,edge:line}=coveredBays
 const x=east-bayDepth/2,z=(north+south)/2,d=south-north
 cafeteriaEntrance(m)
 m.box(x,0,z,bayDepth,.031,d,0xb69c88)
 const n=5
 for(let i=0;i<n;i++)m.flat(x,.033,north+(i+.5)*d/n,bayDepth,d/n,garagePaving)
 // A continuous threshold drain and three bays keep the entrance aisle free.
 m.box(east-.125,.032,z,.194,.009,d,0x625e57,0,plain)
 for(let i=.1;i<d;i+=.105)m.box(east-.125,.041,north+i,.17,.006,.024,0xaaa8a0,0,plain)
 for(let i=0;i<=count;i++){
  m.box(x+(cafeteria.walk-.35)/2,.042,line-i*pitch,bayDepth-cafeteria.walk-.35,.016,.08,white,0,plain)
 }
 m.box(x,0,south-.19,bayDepth,3.61,.38,0xcfc9b9)
 parkingDeck(m)
}
export function school(m){
 // Northern classroom wing and the separate green rooftop stair volumes
 const H=block(m,4.5,-41,51,13,5,11,12,roof1,rose)
 hip(m,4.5,H+.25,-41,51.45,13.42,1.28,roof1)
 for(const e of [-1,1])facade(m,4.5+25.5*e,-41,12.9,5,3,e*pi/2,{plainSide:true})
 for(let x of [-33,3.5]){
  m.box(x,H,-45.7,14,2.16,8.65,0xdeab96,0,brick)
  m.box(x,H+2.14,-45.7,14.36,.23,8.91,roof2)
  m.box(x,H+2.35,-45.7,13.86,.04,8.48,roof2)
  roofGear(m,x-4.8,H+2.4,-44.7,5)
  for(let u=-1;u<=1;u++)glass(m,x+u*3.2,H+.42,-41.37,2.26,1.15,edge,3,true)
 }
 m.box(4.5,0,-34.19,50.8,4.14,.8,0xf3bd36)
 for(let i=0;i<11;i++)glass(m,-18.55+i*4.61,1.14,-33.78,3.49,2.01,trim,4)
 // Recessed double doors where the gym-side walk meets the classroom wing.
 m.local(22.94,0,-33.49,0,()=>{
  m.box(0,.09,0,3.91,3.32,.25,edge)
  for(const side of [-1,1]){
   m.box(.91*side,.13,.14,1.76,3.09,.055,steelBlue,0,windows)
   m.box(.91*side,2.51,.176,1.8,.082,.04,edge)
   m.cyl(.15*side,.89,.236,.032,.77,steel)
  }
  m.box(0,3.36,.38,4.19,.13,1.24,trim)
 })
 // The three inverted triangles in the orange stair frame
 m.box(5,0,-33.36,5.2,11.46,1.3,red)
 for(let k=0;k<3;k++){
  let y=.4+3.64*k
  m.box(5,y,-32.65,4.34,3.11,.24,0x493738)
  for(let d of [-1,1]){m.bar(5,y,-32.43,5+d*2.25,y+3.26,-32.43,.29,0xff6242,true);m.box(5+d*2.35,y-.15,-32.44,.48,3.69,.43,red)}
  m.box(5,y+3.01,-32.51,5.15,.49,.54,red)
 }
 // Western arm extending to the south, roof joins at the corner
 m.local(-33,0,-31,pi/2,()=>{
  block(m,0,0,40,22,5,0,9,roof1,rose)
  facade(m,0,11,40,5,9,0)
  hip(m,0,H+.24,0,40.2,22.5,1.5,roof1)
  facade(m,-20,0,21.97,5,5,-pi/2,{plainSide:true})
  facade(m,20,0,21.97,5,5,pi/2,{short:true,plainSide:true})
 })
 m.box(-32.8,H+1.1,-37.4,20.6,1.03,5,0xc99e82,0,brick);m.box(-32.8,H+2.12,-37.4,21,.26,5.4,roof2)
 m.box(-21.84,0,-31.9,3.34,H+.78,4.1,0xa44738,0,brick)
 for(let k=0;k<4;k++){
  m.shape(porthole,-20.12,k*fx+2,-31.9,2.19,2.19,.18,0xfce4c5,pi/2)
  m.shape(porthole,-20.01,k*fx+2,-31.9,1.91,1.91,.18,steelBlue,pi/2,windows)
  m.box(-19.9,k*fx+1.96,-31.9,.045,.055,1.86,trim)
 }
 // Red name wall visible directly from Wondae-ro
 m.local(-20.5,0,-19.69,pi/2,()=>{
  m.box(0,0,0,15.8,19.62,3.32,0xd98573,0,brick)
  m.box(-5,0,1.69,5.69,19.86,.76,red)
  m.box(0,RED_TOP-.32,.28,16.12,.32,4.12,0xbc4128)
  for(let f=1;f<5;f++)m.box(2.86,.42+fx*f,1.73,10.11,.18,.25,0xce4b37)
  for(let i=1;i<19;i++)m.box(-5,i*1.038,2.08,5.65,.024,.022,0xb43124,0,plain)
  m.plate(-5,12.18,2.12,2.36,13.28,caption('율곡초등학교',['#fffbed','#ffeb8b','#fff3b4','#c2f3de','#fffaff','#ffefc7'],'',.21,1))
  m.plate(2.66,13.73,1.76,3.2,3.2,logo)
  m.box(2.76,7.2,1.82,8.44,2.48,.44,green)
  m.plate(2.76,8.46,2.06,7.74,1.51,caption('꿈이 자라는 율곡','#fff3c7','',5))
 })
 // Elevated plaza, open lower bays, curved glazed entrance and the three flags
 const {east,north,south}=plaza
 const z=(north+south)/2,d=south-north
 coveredParking(m)
 m.box(fascia-.27,2.93,z,.54,1.19,d,0xffce69)
 schoolSign(m)
 m.cyl(-21.68,4.1,-34,6.13,6.87,0xffe1d5,solid,disk)
 for(let i=0;i<6;i++)m.local(-21.68,4.13,-34,(i+.5)*pi/12,()=>{
  for(let j=0;j<2;j++){m.box(0,.22+j*3.2,6.11,1.45,2.72,.17,steelBlue,0,windows);m.box(0,.22+j*3.2,6.22,.05,2.72,.05,edge)}
 })
 m.cyl(-21.68,10.92,-34,6.44,.33,roof3,solid,disk)
 m.local(-16.8,4.2,-29.18,pi*.25,()=>{
   m.box(0,2.8,.17,6.75,.98,.34,trim)
   m.plate(0,3.27,.37,6.42,.92,caption('율곡초등학교','#225b89','',7))
   for(let k of [-1,1])m.bar(k*2.74,6.59,.31,0,4.02,.31,.38,trim,true)
 })
 m.local(east-1.5,UPPER,-19.12,pi/2,()=>flags(m,0,0,0))

 m.local(0,UPPER,0,0,()=>{
  // Near playground wing and its yellow vertical window surround
  // Close the short joint between the raised wing and the name wall.
  m.box(-31.32,0,-11.25,25.34,RED_TOP-UPPER-.48,1.1,0xb96657,0,brick)
  m.box(-31.32,RED_TOP-UPPER-.48,-11.25,25.34,.17,1.1,roof3)
  const step=(RED_TOP-UPPER-.58)/4
  // Keep the forest-side joint and the plaza fixed. The red end cap
  // stops short of the pedestrian strip alongside the recessed stairs.
  const west=-44.1,east=redFace-.64,width=east-west,cx=(west+east)/2
  const h2=block(m,cx,-4.05,width,13.32,4,7,0,roof3,0xf1b29d,step)
  facade(m,west,-4,13.35,4,3,-pi/2,{step,plainSide:true})
  m.box(redFace-.74,0,-4.05,1.48,h2+.58,13.45,red)
  m.local(redFace+.05,0,-4.05,pi/2,()=>{
   for(let i=0;i<4;i++)for(let j of [-1,1])glass(m,j*3.02,step*i+1,0,4.76,1.86,edge,4,true)
  })
  // The yellow stair surround faces the approach from the side gate.
  m.local(-33.5,0,9.12,pi/2,()=>{
   m.box(0,0,.29,5.46,h2+.25,.78,lemon)
   for(let i=0;i<4;i++){
    const y=i*step+.91
    glass(m,0,y,.693,3.12,1.98,i<2?0xa34935:0xe6b245,3)
    for(let d of [-1,1])m.bar(d*1.94,y+2.14,.91,d*1.05,y-.12,.91,.3,lemon,true)
   }
  })
  for(let d of [-1,1])m.box(cx,h2+.26,-4.05+d*6.58,width+.3,.32,.16,trim)
  roofGear(m,east-9.4,h2+.3,.23,5)
  m.box(-38.8,0,15.2,10.6,h2,25.2,0xefa599,0,brick)
  m.box(-38.8,h2-.18,15.2,11,.46,25.8,roof3)
  facade(m,-33.5,15.2,25.2,4,6,pi/2,{step,court:true})
  facade(m,-44.1,15.2,25.2,4,7,-pi/2,{step,short:true,plainSide:true})
  facade(m,-38.8,27.8,10.6,4,2,0,{step})
  roofGear(m,-35.39,h2+.3,24,4,pi/2)
 })
 // Blue hipped roof next to Wondae-ro
 m.box(38.8,0,-38.8,17.05,11.58,26.6,0xf1c7a5,0,brick)
 m.box(38.8,11.58,-38.8,17.34,.37,26.94,0xe5e9e4)
 m.box(38.8,11.93,-38.8,17.75,.24,27.41,blueRoof)
 hip(m,38.8,12.13,-38.8,17.73,27.39,2.69,blueRoof,false)
 m.cyl(39.16,0,-27.13,4.85,8.7,0xead2ba,solid,disk)
 m.cyl(39.16,8.69,-27.13,5,.32,roof2,solid,disk)
 m.box(45.9,0,-25.26,2.17,10.65,1.4,lemon)
 for(const side of [-1,1])m.local(38.8+side*8.55,0,-38.8,side*pi/2,()=>{
  for(let i=-2;i<=2;i++){
   for(let j=0;j<2;j++)glass(m,i*4.79,4.26+j*3.14,0,3.27,1.88,trim,3)
   m.box(i*4.79-2.39,.07,.01,.45,10.83,.42,0xe1bb94)
  }
  m.box(0,0,.29,26.64,.63,.44,0xb69e88)
 })
 m.local(0,UPPER,0,0,()=>{
  // Two-storey yellow & grey building on the south boundary
  m.box(-36.6,0,37.73,22.4,4.09,18.81,0x9da5ae)
  m.box(-36.6,4.09,37.73,22.4,3.69,18.81,0xffd652)
  m.box(-36.6,7.78,37.73,22.4,.83,18.81,0xaeb6bf)
  m.box(-36.6,8.6,37.73,22.66,.27,19.04,0x445260)
  m.box(-36.6,8.85,37.73,22.29,.14,18.62,roof2)
  m.box(-36.4,0,47.45,7.91,7.81,4.4,lemon)
  m.box(-36.4,7.81,47.45,7.91,.8,4.4,0xaeb6bf)
  m.box(-36.4,8.61,47.45,8.15,.28,4.67,0x445260)
  m.box(-36.4,8.86,47.45,7.84,.13,4.32,roof2)
  for(let s of [-1,1]){
    facade(m,-36.6+11.2*s,37.73,18.7,2,4,s*pi/2,{step:4.02,grey:true,plainSide:true})
    facade(m,-36.6+7.76*s,47.14,6.71,2,2,0,{step:4.02,grey:true,plainSide:true})
  }
  facade(m,-36.4,49.65,7.8,2,2,0,{step:4.02,grey:true})
  m.box(-25.28,3.13,34.95,2.65,.77,6.45,0x205eb4)
  m.local(-25.22,0,34.95,pi/2,()=>{
   m.box(0,0,.12,5.83,3.14,.23,0x293f4b)
   for(let j=-2;j<=2;j++)m.box(j*1.11,0,.26,.063,3.11,.087,steel)
   m.box(0,2.48,.26,5.66,.075,.083,steel)
   for(let j=-3;j<=3;j++)m.box(.84*j,3.15,1.277,.025,.73,.042,0x4379b5)
  })
  for(let i=-2;i<3;i++)m.box(-36.1,9,37.4+i*1.45,2.83,.5,1.3,0xc1d4cb)
 })
 // Gate shelter with arched metal canopy
 m.box(48.51,0,-22.31,4.32,2.68,3.08,0xe6e3d7)
 m.box(48.51,1.14,-22.31,4.39,1.3,3.15,0x28515e)
 glass(m,48.51,1.2,-20.69,2.85,.88,edge,2)
 const arch=new T.CylinderGeometry(3.98,3.98,4.26,16,1,true,-.78,1.56).rotateX(-pi/2)
 const cover=new T.MeshLambertMaterial({color:0xaf3c36,side:T.DoubleSide})
 m.mesh(arch,cover,48.51,-.51,-22.31)
 m.plate(48.51,2.64,-20.67,4.25,.52,caption('율곡초등학교','#faf5e5','#305062',8))
 for(let s of [-1,1])m.cyl(48.51+s*2.57,0,-20.26,.076,2.52,steel)
}
