import * as T from 'three'
export {T}
export const pi=Math.PI, tau=pi*2, rad=pi/180, {sin,cos,max,min,hypot,abs,sqrt}=Math
export const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t
export function rand(seed=1944){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
export const random=rand(129),r=(a,b)=>mix(a,b,random()),pick=a=>a[Math.floor(a.length*random())]
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const tint=(col,scale)=>new T.Color(col).multiplyScalar(scale)
// The low east-facing profile looks through the apartment blocks.
export const skyline=new T.Group()
export const scene=new T.Scene(), cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,10,7), cylinder=new T.CylinderGeometry(.5,.5,1,12), oct=new T.CylinderGeometry(.5,.5,1,7),disk=new T.CylinderGeometry(.5,.5,1,32),plane=new T.PlaneGeometry()
export const solid=new T.MeshLambertMaterial(), plain=new T.MeshLambertMaterial(), windows=new T.MeshLambertMaterial(),lights=new T.MeshLambertMaterial(),pathLights=new T.MeshLambertMaterial(),white=0xfffdf4
export const mats={snow:new Map(),schoolGlass:[windows],townGlass:new Map()}
export function paint(w,h,draw,repeat=false) {
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d');draw(g,w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4
 if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping
 return tex
}
export function material(tex,args={}){return new T.MeshLambertMaterial({map:tex,...args})}
export function texture(w,h,draw,args={}){return material(paint(w,h,draw),args)}
export function snow(mat,power=.86){mats.snow.set(mat,[mat.color.clone(),power]);return mat}
export const roof=snow(new T.MeshLambertMaterial())
export function snowy(color,power=.87){return snow(new T.MeshLambertMaterial({color}),power)}
export const ink=(g,str,x,y,size,color,weight=800,style='sans-serif')=>{
 g.font=weight+' '+size+'px "Malgun Gothic","Apple SD Gothic Neo",'+style;g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(str,x,y)
}
const signs=new Map()
export function caption(str,color='#fff',bg='',aspect=5,style=0){
 const key=[str,color,bg,aspect,style].join('|')
 if(signs.has(key))return signs.get(key)
 const w=Math.round(min(2048,max(128,aspect*180))),h=Math.round(w/aspect)
 const mat=texture(w,h,g=>{
  if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}
  if(style===1){
    const lines=[...str],side=h/lines.length
    lines.forEach((c,i)=>{g.shadowBlur=4;g.shadowColor='#2c150d';g.shadowOffsetY=4;ink(g,c,w/2,(i+.5)*side,min(w*.86,side*.91),Array.isArray(color)?color[i%color.length]:color,900)})
  }else{
    ink(g,str,w/2,h*.52,min(h*.78,w*1.02/str.length),color,900)
  }
 },{transparent:!bg,side:T.DoubleSide,alphaTest:.07,depthWrite:!!bg})
 signs.set(key,mat);return mat
}
const stain=paint(128,128,g=>{let a=g.createRadialGradient(64,64,2,64,64,64);a.addColorStop(0,'#fff');a.addColorStop(.52,'#ffffff99');a.addColorStop(1,'#ffffff00');g.fillStyle=a;g.fillRect(0,0,128,128)})
const blobM=[.17,.32,.54].map(opacity=>new T.MeshBasicMaterial({map:stain,color:0x231e29,transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))
const dummy=new T.Object3D(),axis=v(0,1,0),dir=v(),quat=new T.Quaternion()
export class Model {
 constructor(parent=scene){this.root=parent;this.batches=new Map();this.transform=new T.Matrix4()}
 local(x,y,z,angle,fn){
  let prev=this.transform;this.transform=prev.clone().multiply(new T.Matrix4().makeRotationY(angle).setPosition(x,y,z))
  fn();this.transform=prev
 }
 shape(geo,x,y,z,w,h,d,col,angle=0,mat=solid,cast=true,rx=0,rz=0){
  if(w<=0||h<=0||d<=0)return
  if(col?.isMaterial){mat=col;col=0xffffff}
  if(mat.transparent||mat===plain)cast=false
  let k=geo.id+'_'+mat.id+'_'+(cast?1:0)
  let b=this.batches.get(k)
  if(!b){b={geo,mat,cast,ms:[],cs:[]};this.batches.set(k,b)}
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
  if(angle?.isQuaternion)dummy.quaternion.copy(angle)
  else dummy.rotation.set(rx,angle,rz,'YXZ')
  dummy.updateMatrix()
  b.ms.push(dummy.matrix.clone().premultiply(this.transform));b.cs.push(new T.Color(col))
 }
 box(x,y,z,w,h,d,c,a=0,m=solid,cast=true,rx=0,rz=0){this.shape(cube,x,y+h/2,z,w,h,d,c,a,m,cast,rx,rz)}
 ball(x,y,z,w,h,d,c,a=0,m=solid,cast=true){this.shape(sphere,x,y,z,w,h,d,c,a,m,cast)}
 cyl(x,y,z,R,h,c,m=solid,geo=cylinder){this.shape(geo,x,y+h/2,z,R*2,h,R*2,c,0,m)}
 bar(x,y,z,X,Y,Z,size,c,flat=false,m=solid,cast=true){
  dir.set(X-x,Y-y,Z-z);const len=dir.length();if(len<.00001)return
  quat.setFromUnitVectors(axis,dir.normalize())
  this.shape(flat?cube:oct,(x+X)/2,(y+Y)/2,(z+Z)/2,size,len,size,c,quat,m,cast)
 }
 plate(x,y,z,w,h,mat,a=0,col=0xffffff){this.shape(plane,x,y,z,w,h,1,col,a,mat,false)}
 flat(x,y,z,w,d,mat,a=0,col=0xffffff){this.shape(plane,x,y,z,w,d,1,col,a,mat,false,-pi/2)}
 blob(x,y,z,w,d,level=1,a=0){this.flat(x,y+.014,z,w,d,blobM[level],a)}
 mesh(geo,mat,x=0,y=0,z=0,cast=true){let mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.updateMatrix();mesh.applyMatrix4(this.transform);mesh.castShadow=cast;mesh.receiveShadow=true;this.root.add(mesh);return mesh}
 ground(pts,y,c){const g=new T.ShapeGeometry(new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z))));g.rotateX(-pi/2);this.shape(g,0,y,0,1,1,1,c,0,plain,false)}
 end(){
  for(let {geo,mat,cast,ms,cs} of this.batches.values()){
   let inst=new T.InstancedMesh(geo,mat,ms.length);inst.castShadow=cast;inst.receiveShadow=!mat.isMeshBasicMaterial
   for(let i=0;i<ms.length;i++){inst.setMatrixAt(i,ms[i]);inst.setColorAt(i,cs[i])}
   this.root.add(inst)
  }
  this.batches.clear();return this.root
 }
}
// World-aligned tile scale keeps long and short masonry sections in proportion.
export function wallMat(){
 const tx=paint(512,256,(g,w,h)=>{
  g.fillStyle='#f5ebdd';g.fillRect(0,0,w,h)
  for(let j=0;j<16;j++)for(let i=-1;i<11;i++){
   const x=i*51.2+(j%2)*25.6,u=r(164,221)
   g.fillStyle='rgb('+u+','+(u*.96)+','+(u*.94)+')';g.fillRect(x,j*16,49.7,14.4)
   g.fillStyle='#58382a48';g.fillRect(x,j*16,49.7,1.1)
  }
 },true)
 const m=material(tx)
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
 vec3 p=vec3(instanceMatrix*vec4(position,1.0));
 vec3 n=abs(normalize(mat3(instanceMatrix)*normal));
 vMapUv = vec2(n.x>0.6?p.z:p.x,n.y>0.6?p.z:p.y)/vec2(2.85,1.65);`)}
 return m
}
export const brick=wallMat()
export function grit(col,amount=16,sz=256,repeat=10,whiteout=0){
 let tx=paint(sz,sz,g=>{
  const image=g.createImageData(sz,sz);const d=image.data
  for(let i=0;i<d.length;i+=4){let u=255-r(0,amount);d[i]=d[i+1]=d[i+2]=u;d[i+3]=255}
  g.putImageData(image,0,0)
 },true);tx.repeat.set(repeat,repeat)
 let m=material(tx,{color:col});return whiteout?snow(m,whiteout):m
}
export const asphalt=grit(0x555963,21,256,12),pave=grit(0xd3c9b7,16,128,6,.5)
export const trim=0xf4ead7,green=0x388668,black=0x27373b,steel=0x95a3aa
export function fenceMat(color=0x2c8e63,diamond=true){
 const tx=paint(128,128,(g,w,h)=>{
  g.strokeStyle='#fff';g.lineWidth=diamond?4:5;g.beginPath()
  if(diamond){for(let i=-1;i<=1;i++){g.moveTo(128*i,0);g.lineTo(128*(i+1),128);g.moveTo(128*i,128);g.lineTo(128*(i+1),0)}}
  else {g.moveTo(64,0);g.lineTo(64,128);g.moveTo(0,64);g.lineTo(128,64)}g.stroke()
 },true)
 const mat=material(tx,{side:T.DoubleSide,color,transparent:true,opacity:.78,depthWrite:false})
 mat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
 vMapUv=uv*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz))*${diamond?'4.6':'8.5'};`)}
 mat.customProgramCacheKey=()=> 'mesh'+diamond
 return mat
}
