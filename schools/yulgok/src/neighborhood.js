import {T,pi,tau,sin,cos,brick,mats,plain,trim,steel,solid,caption,texture,snowy,asphalt} from './model.js'
import {sideLane,alleyRise,roadRise,shopFloor} from './levels.js'
import {strip} from './terrain.js'

// Street fronts in west-to-east order. x is the centre of the lot and
// z the face of the shop. Recessed entrances and parking are within it.
// The second row and hidden roof plant are representative.
export const frontage=[
 // x     z      width depth style         wall      trim
 [-61.62,65.19, 8.58,11.7,'math',    0xffdcc5,0xc5b6a5],
 [-51.44,67.79,10.1,  9.2,'study',   0xffe9b6,0xb87151],
 [-31.82,67.72,21.6,  9.3,'arches',  0xc08070,0x985343],
 [-12.28,64.99,11.7, 11.9,'music',   0xe5c4bb,0x94aea4],
 [   .42,66.57,11.68,10.4,'lime',    0xb4c66d,0x714035],
 [ 14.26,66.3, 11.95,10.6,'corner',  0xd2cfc7,0x93959a],
 [ 36.81,67.53,14.06, 9.4,'piano',   0xffe6b9,0xf3e9d4]
]
const charcoal=0x39434a,frame=0xeae9dc,plinth=0xb0a9a0
const roofPaint=[0x91b6a2,0x699786,0xc4c8bc,0x96b6ae,0x799e87].map(c=>snowy(c))
function glazing(blinds=false){
 return texture(128,192,(g,w,h)=>{
  const ramp=g.createLinearGradient(0,0,0,h)
  for(const [k,t] of [[0,'#c9d6de'],[.11,'#fffefd'],[.49,'#c9e1ed'],[.56,'#a4b8bf'],[1,'#778a96']])ramp.addColorStop(k,t)
  g.fillStyle=ramp;g.fillRect(0,0,w,h)
  g.fillStyle='#f5fbff28';g.beginPath();g.moveTo(31,0);g.lineTo(89,0);g.lineTo(0,176);g.lineTo(0,59);g.fill()
  if(blinds){
   g.fillStyle='#efe6ce99';g.fillRect(0,0,w,103)
   g.fillStyle='#fff6ea77';for(let i=0;i<103;i+=6)g.fillRect(0,i,w,2)
  }
 })
}
const glass=glazing(),dayGlass=glazing(),shade=glazing(true)
mats.townGlass.set(glass,.39)
const shadow=0x4f4947
const colors=[0x839da8,0x7699ab,0x77909d,0xadc3c7,0x546a76,0x8da8af]
const ventilator=texture(96,96,g=>{
 g.fillStyle='#dedbd1';g.fillRect(0,0,96,96)
 g.fillStyle='#535e62';g.beginPath();g.arc(48,48,42,0,tau);g.fill()
 g.strokeStyle='#abb5b1';g.lineWidth=2.4
 for(let i=0;i<12;i++){
  g.beginPath();g.moveTo(48,48);g.lineTo(48+42*cos(i*tau/12),48+42*sin(i*tau/12));g.stroke()
 }
 for(let j=6;j<=42;j+=6){g.beginPath();g.arc(48,48,j,0,tau);g.stroke()}
})
const arch=texture(180,336,(g,w,h)=>{
 g.beginPath();g.arc(90,90,90,pi,2*pi);g.lineTo(w,h);g.lineTo(0,h);g.fillStyle='#7a493b';g.fill()
 for(let i=0;i<15;i++){
  g.beginPath();g.arc(90,90,82,pi+i*pi/15,pi+(i+.91)*pi/15);g.lineWidth=15
  g.strokeStyle='#b97259';g.stroke()
 }
 g.beginPath();g.arc(90,90,69,pi,2*pi);g.lineTo(159,326);g.lineTo(21,326);g.closePath()
 g.fillStyle='#669099';g.fill();g.lineWidth=7;g.strokeStyle='#fff5df';g.stroke()
 g.fillStyle='#3d5863';g.fillRect(24,242,131,81)
 g.fillStyle='#efe4cf';g.fillRect(22,87,136,8);g.fillRect(22,232,136,8);g.fillRect(86,240,8,88)
 for(let i=1;i<=3;i++){
  g.beginPath();g.moveTo(90,90);g.lineTo(90+67*cos(i*pi/4),90-67*sin(i*pi/4));g.lineWidth=3;g.stroke()
 }
},{alphaTest:.45})
function windowBay(m,x,y,w,h,index,rail=false,sections=3,sash=frame){
 m.box(x,y-.045,.027,w+.094,h+.1,.075,shadow,0,plain)
 m.box(x,y,.082,w,h,.052,sash)
 for(let j=0;j<sections;j++){
  const dx=x+w*((j+.5)/sections-.5)
  m.box(dx,y+.058,.11,w/sections-.062,h-.114,.025,colors[(index+j*(index%2))%colors.length],0,index%5===0?glass:(index+j)%7===0?shade:dayGlass,false)
 }
 m.box(x,y-.08,.103,w+.12,.082,.158,sash)
 if(rail){
  for(const t of [.13,.52])m.box(x,y+t,.319,w+.1,.038,.043,steel)
  for(let j=0;j<=6;j++)m.box(x+w*(j/6-.5),y+.027,.32,.022,.49,.029,steel,0,plain)
  for(const t of [-.5,.5])m.box(x+w*t,y+.49,.212,.031,.033,.25,steel)
 }
}
function condenser(m,x,y,z){
 m.box(x,y,z,.89,.56,.42,0xe2dfd6)
 m.plate(x-.094,y+.281,z+.214,.50,.50,ventilator)
 for(let k of [-1,1])m.box(x+.31*k,y-.072,z,.057,.075,.48,steel)
}
function roof(m,w,d,h,seed,col){
 const top=roofPaint[seed%roofPaint.length]
 m.box(0,h,-d/2,w+.16,.14,d+.15,top)
 for(const s of [-1,1]){
  m.box(s*(w-.1)/2,h+.14,-d/2,.136,.31,d,plinth)
  m.box(0,h+.14,-d/2+s*(d-.1)/2,w,.31,.14,plinth)
 }
 const dx=(seed%2?1:-1)*w*.209,dz=-d*.59
 m.box(dx,h+.14,dz,3.35,1.88,2.91,col)
 m.box(dx,h+2.015,dz,3.65,.18,3.21,top)
 m.box(dx+.6,h+.16,dz+1.466,1.07,1.67,.053,0x535f5c)
 for(let i=0;i<2;i++){
  const x=-dx+i*1.11,z=-d*.49
  m.box(x,h+.14,z,.82,.78,.81,0xd2d6d1)
  m.flat(x,h+.933,z,.75,.75,ventilator)
 }
 if(seed%3===1){
  for(let i=0;i<4;i++){
   m.box(-1.68+1.12*i,h+.67,-1.62,1.1,.083,1.92,steel,0,solid,true,.319)
   m.box(-1.68+1.12*i,h+.72,-1.60,1.025,.037,1.86,0x485f72,0,plain,false,.319)
  }
  for(let s of [-1.57,0,1.57])m.cyl(s,h+.14,-1.92,.036,.615,steel)
 }
}
function sign(m,x,y,z,w,h,text,fg,bg,vertical=false){
 m.box(x,y-h/2,z,w+.087,h+.069,.174,charcoal)
 const ratio=vertical?h/w:w/h
 m.plate(x,y,z+.091,w,h,caption(text,fg,bg,vertical?1/ratio:ratio,vertical?1:0))
}
function shop(m,x,w,tint,finish=frame){
 m.local(x,0,0,0,()=>{
  m.box(0,.029,.08,w,.12,.66,plinth)
  m.box(0,.14,.009,w,2.52,.088,finish)
  const cols=Math.max(3,Math.round(w/1.44)),dx=w/cols
  for(let i=0;i<cols;i++){
   const p=(i+.5-cols/2)*dx
   m.box(p,.196,.067,dx-.071,2.34,.03,i===1?0x466b78:tint,0,glass,false)
   if(i!==1){
    m.box(p,.243,.091,dx-.099,.774,.014,tint,0,plain)
    m.box(p,1.062,.089,dx-.079,.047,.017,finish,0,plain)
   }else{
    m.cyl(p+dx*.32,.89,.136,.022,.46,steel)
    m.box(p,1.45,.101,.39,.159,.012,trim,0,plain)
   }
  }
  m.box(0,2.18,.092,w,.05,.037,finish,0,plain)
  m.box(0,2.66,.166,w+.14,.095,.52,finish)
 })
}
const shopSigns={
 math:['최강수학','#674127','#f3b337'],study:['주니어랩스쿨','#fbf1c6','#3a665c'],
 music:['어 센 틱 음 악 학 원','#faf4df','#293e4c'],lime:['오 르 다','#fff7e7','#633b32'],
 corner:['씨네틱 창의수학','#365388','#f5f7f1'],piano:['♬   더 피 아 노','#292a37','#fff8eb']
}
function schoolStreetHouse(m,record,i){
 const [x,z,w,d,kind,col,accent]=record
 const arched=kind==='arches', stone=kind==='corner',music=kind==='music'
 const lime=kind==='lime',piano=kind==='piano',math=kind==='math'
 const cladding=music||lime||stone?solid:brick
 const level=3.24,h=level*3+.34
 const garage=lime?3.22:0
 m.local(x,shopFloor,z,pi,()=>{
  m.box(0,-2.39,-d/2,w,2.42,d,plinth)
  m.box(-garage/2,0,-d/2,w-garage,level,d,col,0,cladding)
  if(garage){
   m.box(w*.5-.142,0,-d*.5,.29,level,d,plinth)
   m.box((w-garage)/2,0,-5.99,garage,level,d-5.95,0x876f61)
   m.box(w*.5-garage/2,0,-2.87,garage,.055,5.84,0x706a63)
  }
  m.box(0,level,-d/2,w,h-level,d,col,0,cladding)
  m.box(0,h-.111,-d/2,w+.076,.147,d+.08,accent)
  roof(m,w,d,h,i,col)
  for(const s of [-1,1]){
   m.local(s*w/2,0,-d/2,s*pi/2,()=>{
    for(let k=0;k<3;k++)for(let j=0;j<3;j++){
     if(k===0&&s===1&&garage)continue
     windowBay(m,(j-1)*d*.29,k*level+1.05,j===1?1.04:1.54,1.31,i+k+j,j===2,2)
    }
    if(s<0)condenser(m,-1.82,3.49,.23)
    m.cyl(-d/2+.249,.08,.09,.054,h,steel)
    for(let k=0;k<4;k++)m.cyl(-d/2+.249,.37+k*2.73,.09,.078,.08,0xa6988d)
   })
  }
  if(arched){
   // Closely paired arch windows on the dark red brick frontage.
   for(let k=0;k<2;k++)for(let j=0;j<5;j++)for(const side of [-1,1]){
    const u=(j-2)*3.86+side*.788
    m.plate(u,k*level+1.83,.012,1.05,1.93,arch)
    m.box(u,k*level+.842,.067,.986,.086,.177,trim)
   }
   for(let j=0;j<6;j++)windowBay(m,(j-2.5)*3.13,7.52,1.17,1.34,j+1,false,2)
   m.local(-w*.5+.71,0,0,0,()=>{
    m.box(0,.01,.25,1.55,h+.43,.84,col,0,brick)
    for(let k=0;k<3;k++)windowBay(m,0,k*level+.5,1.21,2.39,k+1,false,2,steel)
    m.box(0,.43,.64,1.29,h-.71,.145,0x496575)
    for(let side of [-1,1])m.box(.64*side,.43,.742,.066,h-.71,.056,trim)
    for(let j=0;j<6;j++)m.box(0,.43+1.57*j,.747,1.28,.043,.08,trim)
   })
   return
  }
  const text=shopSigns[kind]
  const wShop=w-garage-.82
  shop(m,-garage/2,wShop,math?0xf0b138:piano?0xa284bb:lime?0x345663:music?0x99aaa6:0x647d91,stone||music?plinth:accent)
  if(!piano)sign(m,-garage/2,3.03,.24,math?w*.61:wShop*.956,.72,...text)
  for(let k=0;k<2;k++){
   const y=level*(k+1)+1.025
   if(piano&&!k){
    for(let j=0;j<5;j++)windowBay(m,(j-2)*2.49,y+.08,.94,1.09,i+j,false,2)
   }else{
    for(const s of [-1,1])windowBay(m,w*.239*s,y,w*(stone?.299:math?.279:.355),1.64,3+i+k+s,piano||math||kind==='study',lime||music?4:3)
   }
   if(stone||music)m.box(0,y-.26,.043,w,.095,.13,accent)
  }
  if(lime){
   for(let j=0;j<3;j++)m.box((j-1)*(w-.6)/2,3.44,.059,.57,h-3.44,.26,accent)
   m.box(0,2.58,.096,w,1.12,.164,accent)
   for(let j=0;j<=6;j++)m.box((j/6-.5)*w,h+.68,-.86,.083,.102,1.89,trim)
   m.box(0,h+.67,.046,w,.137,.121,trim)
   for(const k of [-1,1])m.bar(0,h-.57,.26,.64*k,h+.81,.151,.088,0xce6057,true)
  }else if(piano){
   sign(m,-2.16,5.81,.141,3.76,.85,...text)
   sign(m,2.16,4.02,.26,1.44,1.39,'음악교실','#fff7da','#684e82')
   m.box(0,3.26,.15,w*.91,.16,.78,trim)
  }else if(music){
   for(let j=0;j<3;j++)m.box((j-1)*(w-.5)/2,3.44,.053,j===1?.49:.61,h-3.44,.33,0xd09274,0,brick)
   m.box(0,3.45,.08,.57,h-3.45,.25,0xc98069,0,brick)
  }else if(stone){
   m.box(-w/2+.48,.06,.17,1.09,h+.59,.42,0xb3b6b5)
   for(let j=0;j<7;j++)m.box(-w/2+.47,3.3+j,.396,.186,.185,.028,0x545e66)
   sign(m,-w/2+.52,5.94,.54,.64,2.97,'창의수학','#315486','#f7f9ed',true)
   m.local(-w/2,.005,-d*.47,-pi/2,()=>shop(m,0,d*.7,0x69869b))
  }else{
   if(math){
    m.box(-w*.435,3.43,.119,.887,h-3.39,.4,0x31526a)
    condenser(m,1.36,3.55,.29)
   }else sign(m,-w*.417,5.14,.235,.75,3.28,'주니어랩','#384054','#f4d457',true)
  }
 })
}

const villaSigns=['미술교습소','음악교실','문구점','책방']
function villa(m,x,front,w,d,i,floors,top=.096,dir=0){
 const h=floors*3.12
 const col=[0xccccbf,0xd79074,0xe9dfd4,0xa0a3a5,0xffd6b3][i%5]
 m.local(x,top,front,dir,()=>{
  m.box(0,-.27,-d*.5,w,h+.27,d,col,0,i%3?brick:solid)
  m.box(0,h-.22,-d*.5,w+.12,.23,d+.066,0xb6aca2)
  roof(m,w,d,h,i,col)
  shop(m,0,w-.75,0x566b77)
  if(i%3!==1)sign(m,-w*.11,2.85,.264,w*.56,.62,villaSigns[i%4],i%2?'#faf7ef':'#313e51',i%2?'#344051':'#ebe0e3')
  const bays=w>9.5?3:2
  for(let j=1;j<floors;j++){
   const y=j*3.12
   if(i%2===0)m.box(0,y+.13,.026,w,.156,.12,0x8d8785)
   for(let k=0;k<bays;k++){
    const p=(k+.5-bays/2)*w/bays
    windowBay(m,p,y+.88,w*.675/bays,1.47,i+k+j,true,3)
    if((j+i*3+k)%3===0)condenser(m,p+.36,y+.19,.254)
   }
   for(let s of [-1,1])m.local(s*w*.5,0,-d*.5,s*pi/2,()=>{
    for(let k of [-1,1])windowBay(m,k*d*.214,y+1.06,1.47,1.31,i+j,false,2)
   })
  }
  m.local(0,0,-d,pi,()=>{
   for(let j=1;j<floors;j++)for(let side of [-1,1])windowBay(m,side*w*.234,3.12*j+.9,1.89,1.37,i+j,false,2)
  })
  m.box(w*.41,3.12,.098,.28,h-3.12,.32,0xa8a098)
  m.cyl(-w*.5+.184,.02,.092,.056,h-.14,steel)
  m.blob(0,0,-d*.4,w*1.3,d*1.7)
 })
}
function parking(m,x,z,n,width=2.44,depth=4.85,y=shopFloor){
 for(let j=0;j<=n;j++)m.box(x+width*j,y+.008,z,.078,.014,depth,trim,0,plain)
 for(let k=0;k<n;k++){
  for(let u of [.21,.79])m.box(x+width*(k+u),y+.013,z+depth*.335,.51,.108,.133,0x4b5150)
 }
}
export function neighborhood(m){
 const left=sideLane.x-sideLane.w/2,right=sideLane.x+sideLane.w/2
 const grayWalk=0xb4afa8
 // The service lanes descend behind the courtyard of each building.
 // Front floors stay at pavement level and the block behind faces south.
 for(const [a,b] of [[-66.73,left],[right,58]]){
  const w=b-a,x=(a+b)/2
  strip(m,a,b,64,84.675,(X,z)=>alleyRise(z)*roadRise(X)/roadRise(0),.019,grayWalk,.85,.67)
  strip(m,a,b,64,67.92,X=>roadRise(X),.09,grayWalk,1,.8)
  m.box(x,-.25,81.03,w,.332,7.29,grayWalk)
 }
 for(const [x,w] of [[-60.1,11.9],[-31.64,22.26],[.22,12.01],[36.9,16.58]]){
  m.box(x,shopFloor-.24,65.75,w,.244,3.51,0x928d87)
 }
 for(const [i,record] of frontage.entries())schoolStreetHouse(m,record,i)
 for(const [x,z,w,d,kind] of frontage)m.local(x,shopFloor,z+d,0,()=>{
  const count=kind==='arches'?6:3
  for(let j=0;j<count;j++)for(let k=1;k<3;k++){
   const dx=(j+.5-count/2)*w/count
   windowBay(m,dx,k*3.24+1.09,1.38,1.36,k+j,false,2)
   if(k===2&&j===0)condenser(m,dx,6.74,.218)
  }
 })
 // Tarmac between the shops is left open, including the carport of
 // the wood-clad building and the southern mouth of the side lane.
 for(const [x,w] of [[-44.3,2.7],[-19.52,2.52],[6.95,1.4]]){
  m.box(x,.04,71.4,w,shopFloor-.045,14.8,grayWalk)
 }
 for(const x of [-44.5,-19.37,6.91,29.1]){
  m.cyl(x,shopFloor,65.65,.4,.38,0x996451)
  m.cyl(x,shopFloor+.343,65.65,.44,.095,0xb08066)
  m.cyl(x,shopFloor+.425,65.65,.39,.037,0x453d2e)
 }
 for(const [x,z,n] of [[-41.97,65.12,8],[-55.91,65.1,3],[30.37,64.89,5]])parking(m,x,z,n)
 for(let i=0;i<4;i++){
  const x=34.58+i*2.28
  m.box(x,.04,86.17,.095,.012,2.87,trim,0,plain)
 }
 // A narrower second row with individual glazed shops, balcony rails,
 // air-conditioning units, rooftop stairwells and a shared lane.
 for(const [i,[x,w,n]] of [[-61.4,9.51,3],[-50.35,10.29,3],[-37.2,12.4,3],[-24.1,11.4,2],[-12.87,9.1,3],[-1.9,10.76,3],[9,8.12,3],[17.35,6.41,3],[34.5,11.84,3],[46.07,9.8,2]].entries()){
  villa(m,x,84.06,w,6.36,i,n)
 }
 // The block on the other side of the residential lane steps down
 // towards a low, gabled shop, as seen from the side street.
 for(const [a,b] of [[-66.73,-1.69],[4.49,41.9],[48.1,58]]){
  m.box((a+b)/2,-.21,101,b-a,.251,19.34,grayWalk)
 }
 for(const [i,[x,w,n]] of [[-60.95,10,3],[-48.4,12.11,3],[-36.39,9.9,2],[-24.57,11.2,3],[-10.8,13.6,3],[11.56,12.37,3],[22.88,8.36,2],[53.56,8.45,3]].entries()){
  villa(m,x,96.68,w,11.83,15+i,n,.043,pi)
 }
 parking(m,-54.05,93.98,4,2.44,4.85,.041)
 parking(m,-29.65,93.98,3,2.44,4.85,.041)
 parking(m,19.22,93.98,3,2.44,4.85,.041)
 m.local(34.45,.041,94.12,pi,()=>{
  m.box(0,0,-5.68,11.45,3.6,11.36,0xeae4d3)
  shop(m,0,9.72,0x61828b)
  for(const s of [-1,1]){
   m.box(3.03*s,4.25,-5.68,6.45,.168,12.41,roofPaint[1],0,solid,true,0,-s*.286)
   m.box(3.03*s,4.2,.54,6.45,.162,.1,trim,0,plain,false,0,-s*.286)
  }
  const gable=new T.Shape()
  gable.moveTo(-5.72,3.6);gable.lineTo(5.72,3.6);gable.lineTo(0,5.22);gable.closePath()
  const face=new T.ShapeGeometry(gable)
  for(const angle of [0,pi])m.shape(face,0,0,angle?-11.36:0,1,1,1,trim,angle)
  for(let j=0;j<10;j++)m.box(0,3.67+j*.14,.016,10.44-j*1.02,.02,.024,0xb0ada0,0,plain)
 })
 // The planted corner facing Won-daero and the last house by the woods.
 strip(m,47.7,57.1,64.02,70.36,x=>roadRise(x),.146,snowy(0x83994d))
 m.box(-59.12,-.23,43.5,19.36,2.62,17.15,grayWalk)
 villa(m,-58.2,49.69,13.53,11.01,11,3,2.39)
 m.box(-49.79,0,48.47,3.2,2.39,7.14,0x88984a)
 m.box(52.88,.019,75.54,9.62,.051,7.06,asphalt)
}
