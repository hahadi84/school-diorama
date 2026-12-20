import {T,plain,rand,paint,material,snow} from './model.js'
import {wonRise,gateRise,vergeY,eastRise} from './levels.js'

// These surfaces have a crossfall as well as a longitudinal gradient.
// Sample their interiors too, so the person, tyre and pavement all agree.
function surface(m,vertices,indices,color){
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 const uv=[]
 for(let i=0;i<vertices.length;i+=3)uv.push(vertices[i]/8,-vertices[i+2]/8)
 shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 shape.setIndex(indices)
 shape.computeVertexNormals()
 m.shape(shape,0,0,0,1,1,1,color,0,plain,false)
}
export function apron(m,outline,offset,color,level=gateRise){
 const pts=outline.map(([x,z])=>new T.Vector2(x,-z))
 const verts=[],indices=[]
 function triangle(a,b,c){
  if(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))>2.2){
   const d=a.clone().lerp(b,.5),e=b.clone().lerp(c,.5),f=c.clone().lerp(a,.5)
   triangle(a,d,f);triangle(d,b,e);triangle(f,e,c);triangle(d,e,f)
  }else{
   for(const p of [a,b,c]){
    indices.push(verts.length/3);verts.push(p.x,level(p.x,-p.y)+offset,-p.y)
   }
  }
 }
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(pts,[]))triangle(pts[a],pts[b],pts[c])
 surface(m,verts,indices,color)
}
export function strip(m,x0,x1,z0,z1,level,offset,color,dx=1,dz=1){
 const vertices=[],indices=[],w=Math.ceil((x1-x0)/dx),d=Math.ceil((z1-z0)/dz)
 for(let i=0;i<=d;i++)for(let j=0;j<=w;j++){
  const x=x0+(x1-x0)*j/w,z=z0+(z1-z0)*i/d,n=i*(w+1)+j
  vertices.push(x,level(x,z)+offset,z)
  if(j<w&&i<d)indices.push(n,n+w+1,n+1,n+1,n+w+1,n+w+2)
 }
 surface(m,vertices,indices,color)
}
function vergeGrass(){
 const r=rand(591)
 const tx=paint(512,512,(g,w,h)=>{
  g.fillStyle='#eeeeee';g.fillRect(0,0,w,h)
  const layer=(n,L,width,tint)=>{
   g.lineWidth=width;g.strokeStyle=tint;g.beginPath()
   for(let i=0;i<n;i++){
    const x=r()*w,z=r()*h
    g.moveTo(x,z);g.lineTo(x+(r()-.5)*L,z-L*r())
   }
   g.stroke()
  }
  layer(4600,22,8,'#0000000d')
  layer(22000,8,1.3,'#35352d38')
  layer(11000,7,1.2,'#ffffff75')
 },true)
 tx.repeat.set(1.76,1.76)
 return snow(material(tx,{color:0x92b556}),.95)
}
export function margins(m,grass){
 // A planted bank separates the pitch from the falling western footway.
 strip(m,51,58,-250,-34.7,vergeY,.027,grass,.58,1.3)
 strip(m,51,58,-34.7,-10.56,gateRise,-.041,grass,.5,1)
 strip(m,51,58,-10.56,52.04,vergeY,0,vergeGrass(),.35,.38)
 const eastBank=(x,z)=>wonRise(z)*Math.max(0,Math.min(1,(100-x)/6))
 strip(m,94,100,-250,-28.5,eastBank,-.033,grass,1,2)
 strip(m,94,100,-5.2,250,eastBank,-.033,grass,1,2)
 // Blend the far side street into the surrounding residential blocks.
 for(const s of [-1,1]){
  const a=s<0?-28.5:-7.85,b=s<0?-25.8:-5.2
  strip(m,94,122,a,b,(x,z)=>{
   const u=(z-a)/(b-a),t=s<0?u:1-u
   return t*eastRise(x,z)+(1-t)*eastBank(x,z)
  },-.015,grass)
 }
}
