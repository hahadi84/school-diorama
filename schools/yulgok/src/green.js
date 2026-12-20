import {T,Model,scene,v,pi,tau,sin,cos,max,min,mix,clamp,abs,hypot,rad,texture,paint,material,rand,r,pick,random,tint,snowy,grit,plain,solid,green,white,steel,trim,brick} from './model.js'
import {UPPER, onTerrace, roadRise, wonRise, vergeY, eastRise, laneHeight, bank, bankHeight, wells, walk, lot, laneEdge} from './levels.js'
// A canopy consists of overlapping sprays arranged on many small lobes, with
// outward normals for the whole crown and ambient occlusion inside each lobe.
function spray(pine){
 return paint(256,256,(g,w,h)=>{
  const rand1=rand(pine?106:554)
  function bud(x,y,len,d,shade){
   let c=Math.floor(shade)
   g.fillStyle='rgb('+c+','+c+','+c+')'
   g.beginPath();g.ellipse(x,y,len,len*(pine?.24:.63),d,0,tau);g.fill()
  }
  for(let i=0;i<(pine?135:115);i++){
   const a=i*2.39994,D=23+80*rand1(),dx=cos(a),dy=sin(a)
   for(let j=0;j<12;j++){
    let side=j%2===0?1:-1,t=j/12,len=(pine?12:8)*(rand1()*.58+.59),x=128+dx*t*D+dy*side*9,y=121+dy*t*D-dx*side*9
    bud(x+r(-5,5),y+r(-6,6),len,a+side*.7,142+rand1()*71+t*42)
   }
  }
 })
}
const leafM=[false,true].map(b=>{
 const m=material(spray(b),{side:T.DoubleSide,alphaTest:.46,vertexColors:true})
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('normal *= faceDirection;','normal *= 1.0;')}
 return m
})
function crown(type,near) {
 const pos=[],norm=[],uv=[],cols=[],idx=[],rand2=rand(3823+type*33+(near?8:1))
 const range=(a,b)=>mix(a,b,rand2())
 function cluster(x,y,z,rx,ry,rz,count,tone){
  for(let i=0;i<count;i++){
   let u=range(-.7,1),phi=i*2.4+range(-.25,.25),q=Math.sqrt(1-u*u)
   const dir=v(q*cos(phi),u,q*sin(phi)),pt=v(x+dir.x*rx,y+dir.y*ry,z+dir.z*rz)
   const normal=dir.clone().add(v(pt.x*2,.56,pt.z*2)).normalize()
   const tangent=v(range(-1,1),range(-1,1),range(-1,1)).cross(normal).normalize()
   const ext=v().crossVectors(normal,tangent).normalize()
   const scale=range(.8,1.25)*rx*(near?.93:1.18)
   let off=pos.length/3
   let lit=clamp((.62+pt.y*.45+u*.17)*tone*range(.78,1.19),.35,1.56)
   for(let [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    let p=pt.clone().addScaledVector(tangent,a*scale).addScaledVector(ext,b*scale),n=normal.clone().addScaledVector(tangent,a*.59).addScaledVector(ext,b*.59).normalize()
    pos.push(p.x,p.y,p.z);norm.push(n.x,n.y,n.z);uv.push((a+1)/2,(b+1)/2);cols.push(lit,lit,lit)
   }
   idx.push(off,off+1,off+2,off,off+2,off+3)
  }
 }
 if(type===2){
  // High, open branches on the mature pines by the back gate.
  for(let i=0;i<14;i++){
   const f=i/14,phi=i*2.4,len=.226*(1-f*.72)
   const x=cos(phi)*len,z=sin(phi)*len,y=.50+.46*f
   cluster(x,y,z,.106,.068,.10,24,.9+f*.15)
   cluster(x*.76+.04,y+.037,z*.87,.089,.045,.092,15,.97+f*.12)
  }
 }else if(type===1){
  for(let i=0;i<(near?22:10);i++){
   let f=i/(near?22:10),p=i*2.394,rad=.055+.17*(1-f)
   cluster(cos(p)*rad*.73,.27+f*.67,sin(p)*rad*.73,rad*.76,rad*.88,rad*.8,near?17:8,.8+f*.26)
  }
 }else{
  let n=near?14:7
  for(let i=0;i<n;i++){
   let f=i/n,p=i*2.394,rad=range(.126,.193),len=.25*Math.sqrt(1-f)
   cluster(cos(p)*len,.47+f*.35+range(-.05,.055),sin(p)*len,rad,rad*1.08,rad,near?23:11,.88+f*.24)
  }
  cluster(0,.8,0,.181,.16,.181,near?19:10,1.07)
 }
 let g=new T.BufferGeometry()
 for(let [k,arr,n] of [['position',pos,3],['normal',norm,3],['color',cols,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(arr,n))
 g.setIndex(idx);return g
}
const palettes=[
 [[0x8fb345,0x5c963b,0xb0c552,0x729c4a,0x749e3c,0x4e8941,0x93b654,0x4e8345],[0x40704e,0x315e48,0x487947],[0xffb4cf,0xffcdd6,0xf3abc0,0xffe2dc],[0xffd23e,0xefcd32],[0x45823d,0x84af4b,0x3e804c]],
 [[0x338552,0x438337,0x609942,0x388354,0x3d8f47],[0x2d6544,0x355e49],[0x739c42,0x428741,0x5a9a32],[0x68a53a],[0x39733a,0x719b3a]],
 [[0xd04927,0xea9232,0xefb337,0xaf3c1c,0xd97922,0x93953c,0x997433,0xfaaf31],[0x436943,0x405f45],[0xc04b29,0xe87728,0xecaa2f],[0xefa845],[0x8b993c,0x7e7b2f,0xad562d]],
 [[0xb5a697,0x9f8874,0xc0b6ae],[0x92aba2,0xadc3b8,0x688e7b],[0xbcafad],[0xc2b7a4],[0xabc1ad,0xc3cebe]]
]
export function landscape(m){
 const groups=new Map(),geos=[0,1].map(t=>[crown(t,false),crown(t,true)]),root=new T.Object3D()
 const hill=(x,z)=>{
  let dist=max(0,-x-49,-z-54)
  let west=clamp((x+140)/25)*clamp((32-z)/15)*clamp((-x-46)/4)
  let north=clamp((49-x)/32)*clamp((-z-53)/16)*clamp((x+170)/34)
  let h=(24+5*sin(.06*x+.02*z)*cos(z*.053)+3*sin(z*.073))*clamp(dist/49)
  let east=clamp((x-162)/42)*clamp((z-18)/40)
  return max(max(west,north)*h,east*(16+4*sin(z/26)))
 }
 // Cut a continuous bed below the downslope. The two aprons extend
 // farther into the site than the boulevard itself.
 const subgrade=(x,z)=>{
  const low=min(0,wonRise(z)-.16)
  const west=z>-40&&z<5?clamp((x-39)/14):clamp((x-48)/8)
  const east=z>=-32&&z<=-2?clamp((126-x)/29):clamp((102-x)/7)
  return low*west*east
 }
 const n=250,geo=new T.PlaneGeometry(500,500,n,n).rotateX(-pi/2)
 const p=geo.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i)
  p.setY(i,-.18+hill(x,z)+subgrade(x,z))
 }
 geo.computeVertexNormals()
 const soil=grit(0x8e9d66,42,128,67,.95)
 m.mesh(geo,soil,0,0,0,false)
 const bed=snowy(0x939e68,.96)
 m.box(0,-6.1,0,499.96,.96,499.96,bed);m.box(0,-7.24,0,498.8,1.2,498.8,0x907358)
 // Close the four cut faces of the miniature down to the plinth.
 const side=new T.BufferGeometry(),wall=[]
 for(let i=0;i<n;i++)for(const [a,b] of [[i,i+1],[n+i*(n+1),n+(i+1)*(n+1)],[(n+1)**2-1-i,(n+1)**2-2-i],[(n-i)*(n+1),(n-1-i)*(n+1)]]){
  const A=[p.getX(a),p.getY(a),p.getZ(a)],B=[p.getX(b),p.getY(b),p.getZ(b)]
  const C=[B[0],-5.15,B[2]],D=[A[0],-5.15,A[2]]
  wall.push(...A,...B,...C,...A,...C,...D)
 }
 side.setAttribute('position',new T.Float32BufferAttribute(wall,3))
 side.computeVertexNormals()
 m.shape(side,0,0,0,1,1,1,bed,0,solid,false)
 const grass=grit(0x97b75f,30,128,17,.95)
 for(let i=0;i<80;i++){let x=r(-81,-50),z=r(17,29);tree(x,z,r(4.1,8.6),i%12===0?2:0,1,false,hill(x,z)-.26)}
 // Extra belts around the buildings conceal the transition to the wooded slope.
 m.box(-3.05,-.23,-.92,92.1,.19,104,grass)
 for(const [a,b] of [[-52.92,-19.36],[-10.57,52.04]])m.box(47,-.87,(a+b)/2,8,.83,b-a,grass)
 // Leave the paved corner open all the way to the playground.
 for(const [a,b,edge] of [[2.54,walk.end,walk.east+.06],[walk.end,wells[2].z0-.24,-10.17],[wells[2].z1+.24,bank.z0,-10.17]]){
  m.box((edge-5.33)/2,UPPER,(a+b)/2,-5.33-edge,.033,b-a,grass)
 }
 function tree(x,z,h,kind=0,w=1,near=true,y=0){
  if(x>=58&&x<=94)y+=wonRise(z)
  else if(x>51&&x<58&&z<52)y+=vergeY(x,z)
  else if(x>94&&x<122&&z>-28&&z<-5)y+=eastRise(x,z)
  else if(x>94&&x<100)y+=wonRise(z)*(100-x)/6
  if(x>bank.x0&&x<=bank.x1&&z>=bank.z0&&z<bank.z1)y=bankHeight(x,z)
  else if(onTerrace(x,z))y=UPPER+(x>-10.18&&z>2.53?.033:0)
  const isP=kind===1?1:0,shrub=kind>=3
  let tag=kind+'-'+(near?1:0)
  if(!groups.has(tag))groups.set(tag,{geo:geos[isP][near?1:0],mat:leafM[isP],data:[],kind})
  const a=r(-pi,pi)
  let H=h*(shrub?1.36:1),b=shrub?y-h*.49:y
  root.position.set(x,b,z);root.rotation.y=a;root.scale.set(h*w,H,h*w*r(.86,1.16));root.updateMatrix()
  groups.get(tag).data.push({m:root.matrix.clone(),color:random(),t:r(.89,1.11)})
  const thick=shrub?.06:h*.022,y0=y-.09
  if(!shrub){
   m.cyl(x,y0,z,thick,h*.74,pick([0x655041,0x604933,0x513f30,0x51412d]))
   if(near||(!isP&&h>9))for(let i=0;i<(near?6:3);i++){
    let f=i/6,angle=a+2.4*i,L=h*w*(1-f*.58)*.265,X=x+L*cos(angle),Z=z+L*sin(angle)
    m.bar(x,y+.32*h+f*h*.24,z,X,y+h*(.58+.24*f),Z,thick*(near?.73:.5),0x59442e)
    if(near){
     m.bar(X,y+h*(.58+.24*f),Z,X+.093*h*cos(angle+1),y+h*(.7+.24*f),Z+.068*h*sin(angle+1),thick*.37,0x654f3a)
     m.bar(X,y+h*(.58+.24*f),Z,X+.1*h*cos(angle-1),y+h*(.75+.19*f),Z+.084*h*sin(angle-1),thick*.28,0x654f3a)
    }
   }
  }
  if(near||abs(y)<1)m.blob(x,y+.05,z,h*w*1.15,h*w,shrub?0:1)
 }
 // Irregular woodland packing. The same trees persist as the seasons change.
 for(let z=-246;z<54;z+=4.61)for(let x=-124;x<54;x+=4.82){
  let X=x+r(-2.1,2.1),Z=z+r(-2,2)
  if(X>-52&&Z>-57||X<-34&&Z>24||X>-40&&Z<-174||X>18&&Z<-92)continue
  if(random()<.095)continue
  let h=r(7,13.6),j=random()
  tree(X,Z,h,j<.19?1:j<.242?2:0,r(.8,1.22),X>-70&&Z>-80,hill(X,Z)-.35)
 }
 for(let i=0;i<445;i++){
  let x=r(174,246),z=r(-244,244)
  if(abs(z+16)<9||x<241&&z<-55&&z>-210&&random()>.4||z>167&&z<208)continue
  tree(x,z,r(6,12),random()<.3?1:0,1,false,hill(x,z)-.21)
 }
 m.box(-2,-.12,-118,86,.091,80,grass)
 for(let i=0;i<96;i++){
  let x=r(-35,53),z=r(-242,-92)
  if(x<0&&z<-174)continue
  tree(x,z,r(5,10),random()<.3?1:0,1,false,hill(x,z)-.32)
 }
 for(let i=0;i<84;i++){let x=r(-125,-86),z=r(18,49);tree(x,z,r(5,8),random()<.25?1:0,.99,false,hill(x,z)-.27)}
 for(let z=-230;z<246;z+=8.5){
  if(z<-64||z>4&&abs(z-57)>6&&abs(z-76)>5)tree(93,z,r(5.4,8.1),random()<.25?2:0,.89,false,.13)
  if(z<-64||z>86)tree(58.7,z+1,r(5.2,7.9),random()<.2?2:0,.95,false,.08)
 }
 for(let x=97;x<244;x+=7.9)for(let z of [-26,-7,49,105,146,223])tree(x,z+r(-1,1),r(4,7.3),random()<.25?2:0,1,false)
 for(let z=51;z<65;z+=3.6)tree(96.46+r(-.46,.46),z,r(5.6,8.1),0,.98,false,.04)
 for(let x=-246;x<63;x+=9)for(let z of [95,145,190])if(abs(x+69)>6&&abs(x)>6&&abs(x-45)>6&&(z!==95||x<-70))tree(x,z,r(4,7.1),random()<.28?2:0,1,false)
 for(let x=-45;x<53;x+=6.45){
  tree(x,-55.4,r(6.6,10.7),pick([1,0,2,0,1]),1,true,.34)
 }
 // The covered stands are visible through the entire run of welded
 // mesh. Trees cluster on the higher side of the gate and by the corner.
 for(let i=0;i<46;i++)tree(-47+i*.74,51.36+r(-.17,.12),r(.63,1.08),i%6?4:3,1.35,true)
 for(const [x,z,h] of [[-15.32,48.87,4.83],[-21.4,49.1,5.08],[-43.1,49.86,4.31],[-25.05,50.2,3.48]])tree(x,z,h,0,.71,true)
 for(let i=0;i<11;i++)tree(48.45+.65*i,64.88+r(-.27,.27),r(.67,1.06),4,1.23,true,roadRise(48.45+.65*i)+.15)
 for(const x of [48.8,54.39])tree(x,65.23,r(4.47,6.17),0,.86,true,roadRise(x)+.11)
 for(const [x,z] of [[-44.5,65.65],[-19.37,65.53],[6.91,65.73],[29.1,65.54]])tree(x,z,r(1.67,2.41),1,.74,true,roadRise(x)+.3)
 for(let z=3;z<54;z+=6.13)tree(56.06+.26*sin(z),z,r(6.15,9.12),pick([0,2,0,0]),.82,true,.035)
 for(let z of [7.21,13.75,10.42,24.62,30.1])tree(z<9?-6.83:-7.41,z,r(4.86,6.48),pick([1,0,2,2]),.88,true,.11)
 const pines={geo:crown(2,true),mat:leafM[1],data:[],kind:1}
 groups.set('pine',pines)
 for(const [x,z,h] of [[-6.48,36.4,9.91],[-7.24,42.17,10.26]]){
  const ground=bankHeight(x,z)
  root.position.set(x,ground,z);root.rotation.y=0;root.scale.set(h,h,h);root.updateMatrix()
  pines.data.push({m:root.matrix.clone(),color:.51,t:1.12})
  const bark=0x795040
  m.bar(x,ground-.17,z,x+.32,ground+h*.43,z+.08,.36,bark)
  m.bar(x+.32,ground+h*.43,z+.08,x,ground+h*.943,z,.203,bark)
  for(let i=0;i<14;i++){
   const f=i/14,phi=i*2.4,len=.226*h*(1-f*.72),dy=h*(.50+.46*f)
   m.bar(x+.26*(1-f),ground+dy-h*.092,z,x+cos(phi)*len,ground+dy,z+sin(phi)*len,.135-f*.09,bark)
  }
 }
 for(let z of [3,11,28,35.5,42.2])tree(z<20?2.62:(laneEdge(z)+3.2)*.5,z,z>20?r(6.3,8.3):r(4.3,5.7),0,.75,true,laneHeight(z)+.13)
 for(let z=-52;z<27;z+=5.6)tree(-47,z,r(6.2,11.19),random()<.4?1:0,.84,true,.27)
 for(let [x,z,h,s] of [[-29,24,5.9,2],[-14.2,24.8,6.6,0],[-29.6,6,5.9,0],[-15.5,5.42,5,2],[-28.4,47.91,5,2],[-23.6,46,1.66,4],[-13.82,45.5,1.15,3],[-44,49.7,4,1],[36.3,-21,6.4,1],[31.9,-23.88,6.6,0],[52.88,-23.5,8.12,0],[55.3,-31.4,9.25,1],[52.2,-39.8,9,2],[53.6,-48.5,8.7,1],[2.3,-8,4,1],[2.31,-4.91,3.6,1],[-54,27,6.3,2]])tree(x,z,h,s,.88,true,.14)
 for(let i=0;i<81;i++){
   const k=i/81
   tree(56.92+r(-.38,.37),-2+53*k,r(.36,.73),i%14<2?3:4,1.65,true,.05)
   const hedgeZ=3+44*k
   if(hedgeZ<wells[2].z0-1.04||hedgeZ>wells[2].z1+1.04)tree((hedgeZ<walk.end+1.1?-6.62:-8.4)+r(-.35,.35),hedgeZ+max(0,6-hedgeZ)*.22,r(.58,1.33),i%12<7?4:3,1.52,true,.08)
   if(i<59){
    const x=-30+k*27
    tree(abs(x+15.54)<1.37?x-4:x,25+r(-.49,.53),r(.7,1.19),i%16>6?4:3,1.53,true,.09)
   }
 }
 for(let i=0;i<39;i++){
  tree(31+i*.56,-19.78+r(-.18,.18),r(.5,1.32),i%8>3?3:4,1.4,true,.14)
  tree(-30.19+i*.395,4.05+r(-.23,.2),r(.69,1.37),i%10>4?3:4,1.48,true,.09)
 }
 // The gym-side island fills the gap beyond the lot curb.
 for(let [x,z,h,kind] of [[25.9,-29.6,5.9,1],[26.46,-24.45,5.86,0],[24.45,-22.62,3.56,1]])tree(x,z,h,kind,.82,true,.28)
 for(let k=0;k<15;k++)tree(lot.east+2.68+(k%2)*.52,-31.67+k*.707,r(.74,1.23),4,1.37,true,.284)
 // Low planting hugs the first stretch of masonry. Keep the stepping
 // stones clear and the corner address plate exposed.
 for(let i=0;i<27;i++){
  const z=-8.48+i*.54
  tree(51.6+.16*sin(i*1.57),z,r(.29,.67),i%11===6?3:4,1.26,true,.035)
 }
 for(let b of groups.values()){
  b.mesh=new T.InstancedMesh(b.geo,b.mat,b.data.length);b.mesh.receiveShadow=true;b.mesh.castShadow=true
  b.data.forEach((d,i)=>b.mesh.setMatrixAt(i,d.m));scene.add(b.mesh)
 }
 return function leaves(s){
  for(let {mesh,data,kind} of groups.values()){
    let colors=palettes[s][kind]
    for(let i=0;i<data.length;i++){
     let item=data[i],c=tint(colors[Math.floor(item.color*colors.length)],item.t)
     mesh.setColorAt(i,c)
    }
    mesh.instanceColor.needsUpdate=true
    mesh.visible=s!==3||kind===1||kind>2
  }
 }
}
