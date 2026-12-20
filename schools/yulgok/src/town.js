import {T,skyline,pi,tau,rad,cos,sin,Model,texture,material,caption,ink,grit,asphalt,pave,pathLights,brick,solid,plain,lights,steel,trim,green,black,white,random,pick,r,tint,snowy,paint,clamp,mats,mix,disk} from './model.js'
import {neighborhood} from './neighborhood.js'
import {apron,strip,margins} from './terrain.js'
import {wonRise,boulevard,gateRise,gatePaving,eastRise,roadHeight,alley} from './levels.js'
import {UPPER, onTerrace, roadRise, sideStreet, gradedRuns, grade, blockRise, wells, backWall,sideLane} from './levels.js'
const yellow=0xffcd3b,grey=0xb8b9b7,peach=0xffdda7,rail=0x4c5959,treebed=snowy(0x819457),lime=0x87b247
const roadPaint=texture(256,512,(g,w,h)=>{
 g.save();g.fillStyle='#bc4943';g.beginPath();g.arc(128,159,105,0,tau);g.fill()
 g.fillStyle='#f8f5dd';g.beginPath();g.arc(128,159,85,0,tau);g.fill()
 ink(g,'30',127,166,115,'#433e3b',900);ink(g,'어린이',128,350,75,'#fffbda');ink(g,'보호구역',128,441,60,'#fffbda');g.restore()
},{transparent:true,depthWrite:false})
const circle=new T.CylinderGeometry(.5,.5,1,14).rotateX(pi/2)
const glow=new T.MeshBasicMaterial({map:paint(128,128,g=>{let a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#fff7bd');a.addColorStop(1,'#ffb35200');g.fillStyle=a;g.fillRect(0,0,128,128)}),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
export const lamps=new T.Group()
const lampModel=new Model(lamps)
const sign30=texture(128,128,g=>{g.fillStyle='#d93125';g.beginPath();g.arc(64,64,62,0,tau);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(64,64,51,0,tau);g.fill();ink(g,'30',64,67,65,'#292c2e',900)},{alphaTest:.5})
function bridge(m){
 const z=-47.3,col=0x84ad4b,steel2=0xe8ebe0
 m.box(76,5.5,z,32.94,1.03,3.82,col)
 m.box(76,6.53,z,32.94,.18,3.89,grey)
 for(let k of [-1,1]){
  m.box(76,7.78,z+k*1.84,33,.13,.1,steel2)
  for(let i=0;i<77;i++)m.box(59.7+i*.43,6.7,z+k*1.84,.062,1.13,.064,steel2,0,plain)
  m.plate(76,6.79,z+k*1.975,13,.98,caption('원 대 로    ·    율 곡 초 등 학 교','#fcfcff','#31788a',13),k===1?0:pi)
  const x=76+15.24*k
  m.box(x,0,z,1.49,5.49,2.44,0xc1745b)
  for(let s of [-1,1]){
   const foot=wonRise(z+s*13.43)-wonRise(z),rise=(6.62-foot)/36
   for(let i=0;i<36;i++){
    const u=z+s*(2+i*.32),y=6.7-i*rise
    m.box(x,y-.27,u,2.74,.28,.343,grey)
   }
   for(let i of [-1,1]){
    const X=x+i*1.365
    m.bar(X,6.47,z+s*1.88,X,foot+.07,z+s*13.43,.41,col,true)
    m.bar(X,7.78,z+s*1.91,X,foot+1.24,z+s*13.43,.102,steel2)
    for(let j=0;j<=18;j++)m.cyl(X,6.41-j*2*rise,z+s*(1.91+j*.64),.042,1.36,steel2)
   }
   const bottom=wonRise(z+s*7)-wonRise(z)
   m.box(x,bottom,z+s*7,1.12,6.56-18*rise-bottom,1.32,0xb16c55)
  }
 }
}
function lamp(m,x,z,side,kind='street'){
 const high=kind==='high',campus=kind==='campus'
 const H=high?8.15:4.76,L=high?2.55:.66,base=high?wonRise(z):onTerrace(x,z)?UPPER:z===55.5?roadRise(x):0
 m.cyl(x,base,z,.145,.89,rail);m.cyl(x,base,z,.081,H,rail)
 m.bar(x,base+H-.6,z,x+side*L,base+H,z,.114,rail)
 m.ball(x+side*L,base+H,z,1,.33,.48,rail)
 m.box(x+side*L,base+H-.18,z,.67,.08,.4,0xfff2bb,0,campus?pathLights:lights)
 if(campus)return
 if(!high)lampModel.flat(x+side*L,base+.182,z,5.1,11,glow)
 if(high)grade(lampModel,'z',z-7.5,wonRise(z-7.5),z+7.5,wonRise(z+7.5),()=>lampModel.flat(x+side*(L+4),.04,z,14,15,glow))
 lampModel.ball(x+side*L,base+H-.11,z,.8,.28,.5,0xffefaf,0,lights,false)
}
// The two zebra crossings share a protected pedestrian phase. Their
// lit lenses and walking icons use the same clock as the vehicle queues.
const lenses=[0xff4436,0xffbc24,0x3aef97].map(()=>new T.MeshBasicMaterial())
function personLens(walking){
 const map=paint(128,128,g=>{
  g.fillStyle='#101e24';g.fillRect(0,0,128,128)
  g.fillStyle=g.strokeStyle='#ffffff';g.lineCap='round';g.lineWidth=11
  g.beginPath();g.arc(walking?71:64,21,12,0,tau);g.fill()
  const line=(...points)=>{g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.stroke()}
  if(walking){
   line([69,42],[57,74],[37,107]);line([58,72],[77,84],[87,108])
   line([35,67],[47,45],[67,40],[76,57],[98,63])
  }else{
   line([64,41],[64,74]);line([45,76],[45,45],[83,45],[83,76])
   for(const x of [56,72])line([x,70],[x,108])
  }
 })
 return new T.MeshBasicMaterial({map})
}
const stopSign=personLens(false),walkSign=personLens(true)
export function showSignals({signal,walk,flash}){
 for(let j=0;j<3;j++)lenses[j].color.set(j===signal?[0xff3823,0xffbf28,0x32f693][j]:0x17272a)
 stopSign.color.set(walk?0x293132:0xff4533)
 walkSign.color.set(walk&&!flash?0x37fa90:0x263231)
}
function pedestrianSignal(m,x,z,side){
 m.local(x,0,z,side*pi/2,()=>{
  m.cyl(0,0,0,.093,2.8,rail)
  m.box(0,1.6,0,.67,1.31,.3,black)
  for(let j=0;j<2;j++){
   m.plate(0,2.55-.6*j,.161,.554,.554,j?walkSign:stopSign)
   m.box(0,2.827-.6*j,.222,.67,.045,.23,rail)
  }
 })
}
function signal(m,x,z,angle){
 m.local(x,0,z,angle,()=>{
  m.cyl(0,0,0,.145,6.8,0x505860);m.cyl(0,0,0,.19,1.12,rail)
  m.box(6.79,6.36,0,13.75,.159,.16,0xe3ae3b)
  m.bar(0,6.64,0,9,6.4,0,.049,steel)
  for(let k of [6.68,11.73]){
   m.box(k,5.65,0,1.99,.71,.29,0x383e43)
   for(let i=-1;i<=1;i++){
    for(const dir of [-1,1])m.shape(circle,k+i*.51,5.99,dir*.17,.379,.379,.16,lenses[i+1],0,plain,false)
    m.box(k+i*.51,6.19,.23,.399,.045,.42,rail)
   }
  }
  m.plate(1.91,6,.09,2.09,.75,caption('원대로','#fff','#306596',3))
  m.plate(0,3.8,.22,1.01,1.01,sign30)
 })
}
// Low stainless pedestrian barrier at the kerb, in front of the bank.
// It follows the road grade independently of the field-side fence.
function guardPanel(j){
 return texture(640,300,(g,w,h)=>{
  g.strokeStyle='#888780';g.lineWidth=8
  const stroke=(x,y,X,Y)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
  const disc=(x,y,r,fill)=>{g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=fill;g.fill();g.stroke()}
  g.fillStyle='#efbb3e';g.fillRect(0,0,w,60)
  ink(g,j?'어린이는 미래의 꿈나무':'어린이는 움직이는 신호등',320,32,36,'#285244')
  for(const y of [6,61,164,276])stroke(0,y,w,y)
  for(const x of [160,480]){
   g.beginPath();g.moveTo(x,74)
   for(let k=0;k<4;k++){
    const a=k*pi*.5
    g.quadraticCurveTo(x+130*sin(a+pi/4),174-130*cos(a+pi/4),x+100*sin(a+pi/2),174-100*cos(a+pi/2))
   }
   g.stroke()
   disc(x,168,50,x===160?'#1752a2':'#fffdf6')
   if(x===160){
    g.strokeStyle='#fff';g.lineWidth=5
    stroke(x-29,139,x+29,197);stroke(x-29,197,x+29,139)
    g.strokeStyle='#888780';g.lineWidth=8
   }else ink(g,'30',x,170,54,'#3d403d')
  }
  g.fillStyle='#e8e6df';g.fillRect(276,59,88,214);g.strokeRect(276,59,88,214)
  g.lineWidth=2
  for(let i=0;i<3;i++)disc(320,103+i*61,22,['#c54a35','#f3bd2d','#178868'][i])
 },{side:T.DoubleSide,alphaTest:.4})
}
const guardPanels=[guardPanel(0),guardPanel(1)]
// Both streets use the same low school-zone rail, with a return at
// the crosswalk and breaks at the gates and drains. +Z faces traffic.
function schoolRail(m,length,n){
 const w=length/n
 for(let i=0;i<=n;i++){
  const x=i*w
  m.cyl(x,0,0,.037,1.036,steel)
  m.ball(x,1.044,0,.091,.091,.091,0xc8cfcb)
  m.cyl(x,0,0,.057,.124,0x778483)
  if(i===n)break
  m.plate(x+w/2,.51,0,w-.055,.875,guardPanels[i%2])
  for(const y of [.14,.95])m.box(x+w/2,y,0,w,.033,.04,steel)
  for(let k=0;k<8;k++)m.bar(x+k*w/8,.95+.18*sin(k*pi/8),0,x+(k+1)*w/8,.95+.18*sin((k+1)*pi/8),0,.033,steel)
  m.cyl(x+w/2,.95,0,.027,.18,steel)
  m.ball(x+w/2,1.035,0,.153,.148,.036,0xebe5c4)
 }
}
function street(m){
 // The avenue, lane paint, kerbs and crossings follow one profile.
 // Each landing and the buildings retain their own horizontal floor.
 gradedRuns(m,'z',boulevard,(z,d)=>{
  const lo=z-d/2,hi=z+d/2
  m.box(76,-.29,z,24,.293,d,asphalt)
  for(const x of [61,91]){
   // The fork and the connecting apron are built separately below.
   const runs=x===61?[[-250,-34.65],[1.6,52.04],[64,250]]:[[-250,250]]
   for(const [a,b] of runs){
    const l=Math.max(lo,a),h=Math.min(hi,b)
    if(h>l)m.box(x,-.24,(l+h)/2,6,.35,h-l,pave)
   }
  }
  for(const [a,b] of [[-250,-38.64],[3.68,250]]){
   const l=Math.max(a,lo),h=Math.min(b,hi)
   if(l>=h)continue
   for(const k of [-1,1]){
    m.box(76+k*.175,.009,(l+h)/2,.14,.015,h-l,yellow,0,plain)
    m.box(76+k*11.51,.009,(l+h)/2,.19,.016,h-l,yellow,0,plain)
    for(const j of [1,2])for(let u=a;u<b;u+=8){
     const s=Math.max(u,l),e=Math.min(u+3.79,h)
     if(e>s)m.box(76+k*3.9*j,.008,(s+e)/2,.13,.014,e-s,white,0,plain)
    }
   }
  }
  for(const [x,runs] of [[63.93,[[-250,-36.04],[2.24,55.98],[61.22,250]]],[88.07,[[-250,-36.04],[-31.22,-22.74],[-10.94,-2.56],[2.24,250]]]]){
   for(const [a,b] of runs){
    const l=Math.max(lo,a),h=Math.min(hi,b)
    if(h>l)m.box(x,0,(l+h)/2,.22,.162,h-l,grey)
   }
  }
 })
 margins(m,treebed)
 gradedRuns(m,'x',sideStreet,(x,w)=>{
  const far=x+w/2,near=x-w/2,curb=backWall.walkEdge
  // Keep a broad green apron at the two gates. The path alongside the
  // field is narrower, freeing the strip beside the bus and parking.
  const pavement=(a,b,c,d,col)=>m.box((a+b)/2,-4.1,(c+d)/2,b-a,4.23,d-c,col)
  if(near<3.6){
   pavement(near,3.6,52.04,56.08,0x48b781)
   pavement(1.5,3.6,51.53,52.04,0x48b781)
  }
  pavement(Math.max(near,3.6),far,52.04,curb,0x6ab8ac)
  m.box(x,-4.1,(curb+61.22)/2,w,4.118,61.22-curb,x<51?0x994f4b:asphalt)
  m.box(x,-4.1,62.61,w,4.19,2.78,pave)
  for(const [a,b] of [[near,Math.min(far,sideLane.x-sideLane.w/2)],[Math.max(near,sideLane.x+sideLane.w/2),far]]){
   if(b>a)m.box((a+b)/2,.03,61.055,b-a,.017,.112,yellow,0,plain)
  }
  for(const [a,b,c] of [[near,Math.min(3.6,far),56.08],[Math.max(near,5.36),far,curb]])if(b>a){
   m.box((a+b)/2,.08,c-.095,b-a,.055,.19,0xc3bfb4)
   m.box((a+b)/2,.024,c+.124,b-a,.012,.091,yellow,0,plain)
  }
 })
 // Chamfer the corner of the footway at the gate.
 const curb=backWall.walkEdge
 const bevel=[[3.59,56.08],[5.36,curb],[3.59,curb]]
 for(const y of [.03,.13])m.ground(bevel,roadRise(0)+y,0x48b781)
 m.bar(3.6,roadRise(0)+.065,56.01,5.36,roadRise(0)+.065,curb-.07,.132,0xc3bfb4,true)
 m.box(4.48,roadRise(0)+.024,55.27,2.57,.012,.094,yellow,.813,plain)
 for(const z of [88,139,202])m.box(-91,-.31,z,313,.34,z===202?16:6.65,asphalt)
 for(const x of [-209,-150,1.4,45])m.box(x,-.302,168.74,6.17,.33,157.52,asphalt)
 for(const x of [-69.39,sideLane.x])gradedRuns(m,'z',alley,(z,d)=>{
  if(x>0&&z>84.68)return
  if(z>=64)m.box(x,-3.1,z,x<0?5.32:sideLane.w,3.14,d,x<0?asphalt:0x98554d)
 })
 m.box(sideLane.x,roadRise(sideLane.x)+.018,62.61,sideLane.w,.085,2.8,0x975854)
 for(const x of [9.8,40.7])m.box(x,roadRise(x)+.019,57.74,1.6,.005,6.92,0x847773,0,plain)
 m.box(-69.39,roadRise(-69)+.019,62.61,5.32,.09,2.79,asphalt)
 // Won-daero 128beon-gil and its zebra join at exactly the same crossfall.
 strip(m,94,250,-22.74,-10.94,eastRise,.02,asphalt,3,2)
 for(let k of [-1,1]){
  const stripe=(z,d,y,col)=>strip(m,94,250,z-d/2,z+d/2,eastRise,y,col,2.8,2)
  stripe(-16.84+k*7.43,3.23,.112,pave)
  stripe(-16.84+k*5.55,.134,.042,yellow)
  stripe(-16.84+k*.15,.11,.043,yellow)
  for(let i=0;i<19;i++){
   const x=99.3+i*8,z=-16.84+k*2.91
   strip(m,x-1.8,x+1.8,z-.06,z+.06,eastRise,.05,white)
  }
 }
 // The lowered grade begins before the gate. Carry the footpaths down
 // beside the two turning lanes, including the small triangular island.
 strip(m,58,64,-34.7,1.72,gateRise,-.028,0xd5cbb8)
 apron(m,[[53,-12.93],[54,-12.1],[64,0],[64,-33.6],[62,-34.6],[54,-20.1],[53,-17.01]],0,0x50525c,gatePaving)
 apron(m,[[60.94,-34.7],[63.97,-34.7],[63.97,-33.85],[55.03,-20.54],[55.05,-19.51],[52.64,-19.51],[52.72,-21.03]],.162,0xd5cbb8)
 apron(m,[[52.07,-10.68],[52.12,-12.88],[54,-12.88],[63.98,-1.62],[63.98,1.69],[62.23,.82]],.162,0xd5cbb8)
 apron(m,[[57.76,-15.7],[63.35,-24.3],[63.35,-9.18]],.174,0xc3c5be)
 apron(m,[[58.33,-15.73],[62.96,-22.96],[62.96,-10.2]],.204,0x899c4c)
 for(const k of [-1,1]){
  const z=-16.9+k*16.74
  grade(m,'z',z-4,wonRise(z-4),z+4,wonRise(z+4),()=>{
   for(let i=0;i<17;i++)m.box(65.05+i*1.374,.055,z,.72,.019,4.56,yellow,0,plain)
   m.box(76+k*5.9,.045,z+k*3.4,11.36,.023,.4,white,0,plain)
  })
  for(let i=0;i<3;i++)for(const gap of [18,76]){
   const x=76+k*(i*3.9+2.05),at=z+k*gap
   grade(m,'z',at-3.71,wonRise(at-3.71),at+3.71,wonRise(at+3.71),()=>m.flat(x,.036,at,3.05,7.42,roadPaint,k===1?0:pi))
  }
  const pole=76-k*16.22
  m.local(0,roadHeight(pole,z-k*3),0,0,()=>signal(m,pole,z-k*3,k===1?0:pi))
  for(const side of [-1,1]){
   const x=76-side*13.02,u=z+k*2.39
   m.local(0,wonRise(u),0,0,()=>pedestrianSignal(m,x,u,side))
  }
 }
 for(let i=0;i<5;i++)strip(m,53.035,55.585,-19.305+i*1.41,-18.655+i*1.41,gatePaving,.023,yellow)
 for(let i=0;i<4;i++)m.box(-18.93+i*1.11,roadRise(-18.93)+.038,58.64,.68,.017,5.32,yellow,0,plain)
 grade(m,'z',-23,wonRise(-23),-10,wonRise(-10),()=>{
  m.box(91,.11,-16.84,6,.028,11.8,asphalt)
  for(let j=0;j<8;j++)m.box(91,.15,-21.62+1.32*j,3.9,.018,.69,yellow,0,plain)
 })
 for(let x of [-40,21])grade(m,'x',x-4,roadRise(x-4),x+4,roadRise(x+4),()=>m.flat(x,.052,58.7,2.42,6.73,roadPaint,pi/2))
 grade(m,'z',6,wonRise(6),55.2,wonRise(55.2),()=>{
  m.local(63.38,.11,55.2,pi/2,()=>schoolRail(m,49.2,24))
 })
 for(const [a,b,n] of [[-61,-20.7,20],[-15,-10.96,2],[5.7,25.75,10],[28.14,50.66,11]]){
  const z=a<0?55.91:backWall.walkEdge-.146
  m.local(a,roadRise(a)+.134,z,0,()=>schoolRail(m,b-a,n))
 }
 for(const x of [6.2,23,31,49.7]){
  const z=backWall.walkEdge+.375,y=roadRise(x)
  m.box(x,y+.02,z,.54,.017,.43,0x393f42)
  for(let i=-5;i<=5;i++)m.box(x+i*.049,y+.037,z,.018,.008,.395,steel,0,plain)
 }
 for(let x of [61.8,89.4])for(let z=-222;z<=225;z+=27){if(z<-62||z>2)lamp(m,x,z,x<76?1:-1,'high')}
 for(let x of [-61,-40,-22])lamp(m,x,55.5,1)
 for(let z of [5.18,wells[2].z0-1.25])lamp(m,-5.72,z,-1,'campus')
 for(let z of [-39,-22,2,30])lamp(m,-46,z,-1,'campus')
 m.local(0,wonRise(-47.3),0,0,()=>bridge(m))
 for(let x of [61.95,90.4])m.local(x,wonRise(x>70?66:78),x>70?66:78,x>70?-pi/2:pi/2,()=>{
   m.box(0,.17,-.76,6.27,2.24,.12,0x78a4ac)
   m.box(0,2.4,0,6.39,.22,2.09,0x196b73)
   m.plate(0,2.31,1.06,5.51,.48,caption('율곡초등학교','#fff','#317780',11))
   for(let x of [-3,3])m.cyl(x,0,.79,.06,2.54,rail)
   m.box(0,.35,0,4,.22,.53,0xb47b46)
 })
}
function facadeTex(apt,seed){
 let tex=paint(512,256,(g,w,h)=>{
  g.fillStyle='#f6f5f2';g.fillRect(0,0,w,h);g.fillStyle='#b7b4af';g.fillRect(0,0,w,7)
  let n=apt?3:4
  for(let i=0;i<n;i++){
   const X=i*w/n+16,W=w/n-32
   g.fillStyle='#59585b';g.fillRect(X-4,45,W+8,152)
   g.fillStyle=pick(['#5d7482','#7f959b','#4c5d67','#607780']);g.fillRect(X,48,W,147)
   if(apt&&i===1){g.fillStyle='#cdbca699';g.fillRect(X,48,W*.38,147)}
   g.fillStyle='#f4ecde';g.fillRect(X+W*.49,46,5,150);g.fillRect(X,91,W,4)
   if(apt){g.fillStyle='#dcdbe0';g.fillRect(X,150,W,5);for(let k=0;k<10;k++)g.fillRect(X+k*W/10,151,2,44)}
   g.fillStyle='#fff';g.fillRect(X-6,197,W+12,6)
  }
 },true)
 let mat=material(tex)
 mat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
 vMapUv=uv*max(vec2(1.),floor(vec2(length(instanceMatrix[0].xyz)/8.3,length(instanceMatrix[1].xyz)/3.04)+.5));`)
  s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   vec2 pane=floor(vMapUv*vec2(3.,1.));
   float lit=step(.55,fract(sin(dot(pane,vec2(37.11,79.79)))*2135.39));
   float glassMask=1.-smoothstep(.22,.55,texture2D(map,vMapUv).r);
   totalEmissiveRadiance*=glassMask*lit;`)
 }
 mats.townGlass.set(mat,.51)
 return mat
}
const condos=facadeTex(true),panes=facadeTex(false),storefront=new T.MeshLambertMaterial()
mats.townGlass.set(storefront,.32)
const palette=[0xd7b399,0xb79585,0xeacdb5,0xc2bbb1,0xe8dcca,0xe4d6be,0xd9b4a2,0xab7566,0x9d8c86]
const tops=[0x75917f,0x81a397,0xc0c9bb,0xa0a8aa,0xb17054,0x6e7975,0x529685,0x83a18e].map(x=>snowy(x))
function house(m,x,z,w,d,yaw,stories){
 const color=pick(palette),h=stories*3.08,top=pick(tops)
 m.local(x,0,z,yaw,()=>{
  m.box(0,-.23,0,w,h+.23,d,color)
  m.box(0,h,0,w+.19,.23,d+.27,top)
  m.box(-.22*w,h+.22,-.13*d,w*.34,1.84,3.1,color)
  m.box(-.22*w,h+2.05,-.13*d,w*.35,.16,3.44,top)
  m.box(.29*w,h+.22,.19*d,1.8,.76,1.01,0xe3e1d3)
  for(let a of [-1,1]){
   m.plate(0,h*.5,(d/2+.03)*a,w-.42,h-.28,panes,a===1?0:pi,color)
   m.plate((w/2+.03)*a,h*.55,0,d*.48,h*.76,panes,a*pi/2,color)
   if(Math.abs(x)<114&&z<105){
    m.box(0,2.67,(d*.5+.07)*a,w*.89,.59,.47,pick([white,0xf6cd6a,0x6a968c,0x47889b,0xb85e4c]))
    for(let i=-1;i<=1;i++)m.box(w*.28*i,.12,(d*.5+.11)*a,w*.252,2.47,.16,0x34434d,0,storefront)
   }
  }
  m.blob(0,0,0,w*1.5,d*1.53,1)
 })
}
function apartment(m,x,z,id,n,length=52,yaw=0){
 m.local(x,0,z,yaw,()=>{
  const w=length,h=3.04*n,c=pick([0xfff2de,0xe0e4e4,0xf8f4ee,0xf5ecdf]),accent=pick([0x79a1ac,0x7496af,0xb78d77])
  m.box(0,-.27,0,w,h+.27,11.41,c)
  for(let k of [-1,1]){
   m.plate(0,h*.5,5.735*k,w-.66,h-.33,condos,k===1?0:pi,c)
   m.box(k*w*.5,h*.54,0,.17,h*.4,5.01,accent)
   m.plate(k*(w*.5+.14),h*.79,0,4.87,2.98,caption(String(id),'#fff','',1.8),k*pi/2)
   m.plate(-w*.33,h*.85,k*5.973,3.02,1.73,caption(String(id),'#425a65','#fffaf3',1.9),k===1?0:pi)
  }
  m.box(0,h,0,w+.49,.56,12.11,tops[2])
  for(let i=-1;i<=1;i++){
   m.box(w*.33*i,h+.44,-.22,5.15,2.79,6.44,white)
   m.box(w*.33*i,h+3.14,-.22,5.57,.25,6.84,tops[2])
   m.box(w*.33*i,0,-5.94,3.5,h+.96,2.81,0xe7ddd1)
   m.box(w*.33*i,0,5.93,.65,h+.28,.61,accent)
  }
  m.blob(0,0,0,w*1.6,23,1)
 })
}
export function town(m){
 street(m)
 for(const [a,b] of [[-250,-28.5],[-5.2,250]])m.box(171.5,-.37,(a+b)/2,143,.25,b-a,0xabb398)
 const towers=new Model(skyline);m.root.add(skyline)
 for(let v of [[151,11,101,15,95],[143,68,102,15,84],[130,122,103,12,64],[135,-42,107,12,49],[139,-118,108,15,51],[137,-190,110,14,49],[219,-186,105,15,51],[211,-128,106,12,40,pi/2],[146,189,203,14,56,-.35]])apartment(towers,...v)
 towers.end()
 for(let [x,z,w,d] of [[137,35,73,17],[130,92,59,17],[135,-63,69,17],[132,-144,63,17]]){
  m.box(x,-.25,z,w,.26,d,asphalt)
  for(let i=0;i<w/2.64;i++)for(let k of [-1,1])m.box(x-w/2+2.6*i,.018,z+k*5.62,.091,.018,5,white,0,plain)
 }
 for(let z of [70,81,100,119,131,152,174,191,216,237]){
  for(let [start,stop] of [[-241,-214],[-203,-154],[-145,-75],[-64,-4],[6,39],[50,60]]){
   if(z<94&&start!==-145||z===100&&start>=-64)continue
   let x=start
   while(x<stop-6){
    const w=Math.min(stop-x,r(8.86,15.26)),d=z===70?10.25:z<140?9.87:13.55
    const base=blockRise(x+w/2,z-d/2)
    if(base>0)m.box(x+w/2,-.21,z,w,base+.21,d+1.12,0xaaa596)
    m.local(0,base,0,0,()=>house(m,x+w/2,z,w-1.16,d,Math.PI,Math.floor(r(2,z===70?3.9:5.21))))
    x+=w+1.13
   }
  }
 }
 for(let x of [-232,-212,-188,-169,-150,-130]){
  if(x===-212||x===-150)continue
  for(let z=-237;z<48;z+=16.83){
   if(x>-140&&z>-77)break
   house(m,x,z,14.91,14.13,pi/2,Math.floor(r(2,5)))
  }
 }
 for(let x of [-11,-28])for(let z of [-236,-219,-198])house(m,x,z,14,14,0,3)
 neighborhood(m)
 house(m,-81.3,39.3,11,14.3,.081,2)
 lampModel.end()
}
