import {T,group,orb,mesh,basic,mini,less} from './stage.js'
const cream=0xfff0d8,orange=0xff9a39,coal=0x39303a,grey=0xa8adbd
const eyes=new T.MeshStandardMaterial({color:0x100e12,roughness:.24})
const shine=basic(0xfffafa),cloth=0xe33825
const ball=new T.SphereGeometry(.5,42,30)
const bead=(p,c,...d)=>mesh(p,ball,c,...d)
export function cord(parent,c,r,pts){
 return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),18,r,8,false),c,0,0,0)
}
// Round cheeks, slightly flattened crown. Both fibres and face markings follow the same surface.
function headShape(head,kind,large){
 const shape=ball.clone(),pos=shape.attributes.position,colors=[]
 const colour=(x,y,z)=>{
   if(kind===1)return y>.23&&Math.abs(x)<.38&&Math.cos(x*23)>0?0xc35c22:orange
   if(kind===2&&y>.04+.35*Math.cos(x*3))return x<0?orange:coal
   if(kind===3&&y>.19+.09*Math.cos(x*5))return grey
   return cream
 }
 function contour(x,y,z){return [x*1.49*(1-y*.23),y*1.19,z*1.26]}
 for(let i=0;i<pos.count;i++){
   let v=contour(pos.getX(i),pos.getY(i),pos.getZ(i))
   pos.setXYZ(i,...v);colors.push(...new T.Color(colour(...v)).toArray())
 }
 shape.computeVertexNormals()
 shape.setAttribute('color',new T.BufferAttribute(new Float32Array(colors),3))
 mesh(head,shape,new T.MeshStandardMaterial({roughness:1,vertexColors:true}),0,0,0)
 if(!large||mini)return
 const ends=[],tones=[]
 for(let i=0;i<12000;i++){
   let y=Math.random()*2-1,r=Math.sqrt(1-y*y),a=Math.random()*6.283
   const [x,h,z]=contour(r*Math.sin(a)/2,y/2,r*Math.cos(a)/2),l=.01+Math.random()*.029
   ends.push(x,h,z,x*(1+l),h*(1+l)-l*.36,z*(1+l))
   const tint=new T.Color(colour(x,h,z)).multiplyScalar(.72+Math.random()*.32).toArray()
   tones.push(...tint,...tint)
 }
 const fur=new T.BufferGeometry()
 fur.setAttribute('position',new T.BufferAttribute(new Float32Array(ends),3))
 fur.setAttribute('color',new T.BufferAttribute(new Float32Array(tones),3))
 head.add(new T.LineSegments(fur,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.16,depthWrite:false})))
}
export function kitten(parent,kind=0,ski=false){
 const root=group(parent),torso=group(root,0,.65,0),head=group(torso,0,.79,.04)
 const coat=kind===1?orange:cream,arms=[],legs=[],ears=[],lids=[]
 headShape(head,kind,ski)
 bead(torso,ski?cloth:coat,0,0,0,1,1.07,.83)
 if(ski){
  bead(torso,0x9b1919,0,-.28,0,.94,.25,.79)
  bead(torso,0xf75326,0,.34,0,1.08,.35,.96)
 }
 for(let s of [-1,1]){
   let c=[cream,orange,s<0?orange:coal,grey][kind]
   let ear=group(head,s*.45,.37,0)
   const shape=new T.SphereGeometry(.5,24,18),p=shape.attributes.position
   for(let i=0;i<p.count;i++){
     let h=p.getY(i)
     p.setXYZ(i,p.getX(i)*(1-h*.92),h,p.getZ(i)*(1-h*.92))
   }
   mesh(ear,shape,c,0,.08,0,.44,.55,.35)
   mesh(ear,shape,kind?0xffab85:0xffd7bc,0,.12,.086,.28,.37,.22)
   ears.push(ear)
   const eye=group(head,s*.32,-.055,.56)
   eye.rotation.y=s*.36
   bead(eye,eyes,0,0,0,.173,.285,.11)
   bead(eye,shine,-.026,.068,.048,.036,.041,.018)
   lids.push(eye)
   cord(head,eyes,.023,[[0,-.1,.629],[s*.065,-.14,.627],[s*.116,-.13,.62],[s*.135,-.102,.615]])
   bead(head,eyes,s*.135,-.102,.615,.046,.046,.046)
   const arm=group(torso,s*.38,.21,0)
   bead(arm,ski?cloth:coat,0,-.25,0,.254,.63,.3)
   if(ski)bead(arm,0x172d57,0,-.55,0,.29,.32,.32)
   arms.push(arm)
   const leg=group(root,s*.24,.42,0)
   bead(leg,ski?0x163356:coat,0,-.18,.02,.41,.5,.49)
   legs.push(leg)
 }
 const tail=group(torso,.12,-.19,-.32)
 cord(tail,coat,.102,[[0,0,0],[.26,.08,-.16],[.49,.22,-.25],[.61,.46,-.27]])
 bead(tail,coat,.61,.46,-.27,.206,.21,.21)
 function pose(t,lean=0,stride=0,joy=0){
   if(less)t=0
   const phase=t*12,breath=.014*Math.sin(t*3.8)
   torso.position.y=.65+breath+stride*.065*Math.abs(Math.sin(phase))+joy*.18
   torso.rotation.z=lean
   head.rotation.z=-lean*.43+.03*Math.sin(t*2)
   head.rotation.y=lean*.52
   head.rotation.x=-.13+(ski?0:-.43)+breath*2
   tail.rotation.z=.1+.24*Math.sin(t*4)-lean
   tail.rotation.x=.22*Math.cos(t*4.3)
   for(let i=0;i<2;i++){
     const s=i?1:-1
     ears[i].rotation.z=-s*(.38+.055*Math.sin(phase+i)*stride+.12*joy)
     arms[i].rotation.z=s*((ski?.92:.34)+joy*1.8)+lean*.7
     arms[i].rotation.x=-s*stride*Math.sin(phase)*.51
     legs[i].rotation.x=s*stride*Math.sin(phase)*.62
     lids[i].scale.y=1-.94*Math.max(0,1-Math.abs((t+kind*.53)%3.8-2)/.105)
   }
 }
 return {root,head,torso,arms,pose}
}
