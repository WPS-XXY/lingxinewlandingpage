import {T,$,stage,mesh,group,orb,box,basic,flatten,mini,less,clamp} from '../arc-engine/stage.js'
const {scene,cam,el,loop,light}=stage(0x179a99,13)
light(0xffffff,0x12928f,0xfff2cf,-6,11,3);cam.position.set(0,20,8);cam.lookAt(0,0,0)
const water=group(scene),leaf=group(scene),dark=basic(0x075e69,.42)
let seed=87;const rnd=()=> (seed=seed*16807%2147483647)/2147483647
for(let i=0;i<290;i++){
 let x=rnd()*40-20,z=rnd()*32-16
 orb(water,[0x278e8b,0x2ca7a5,0x1f9098,0x35abaa][i%4],x,-2-rnd(),z,1+rnd()*5,.25,1+rnd()*5)
}
const shimmer=basic(0xbbf9ed,.45);for(let i=0;i<300;i++)orb(water,shimmer,rnd()*36-18,-.45,rnd()*30-15,.02+rnd()*.12,.02,.06)
const pad=new T.CircleGeometry(1,28,0,5.75)
for(let i=0;i<90;i++){
 let x=(i%2?1:-1)*(5.4+rnd()*7),z=rnd()*23-11,r=.28+rnd()*.99
 if(Math.abs(x)<7&&Math.abs(z)<3)continue
 let g=group(leaf,x,.07+i*.002,z);g.rotation.y=rnd()*6
 let l=mesh(g,pad,[0x62a331,0x97c75a,0x387946,0x58ae62][i%4],0,0,0,r,r,1);l.rotation.x=-Math.PI/2
 orb(leaf,dark,x+.26,-.35,z+.4,r*2,.02,r*2)
 for(let j=0;j<7;j++){let k=group(g);k.rotation.y=-j*.8;box(k,0x92c155,r*.39,.015,0,r*.72,.014,.013)}
 if(i%6===0&&r>.52){
  for(let j=0;j<16;j++){
   let k=group(g);k.rotation.y=j*2.4
   orb(k,j<8?0xff95ac:0xffd5db,j<8?.32:.18,.23,0,.78,.2,.31).rotation.z=j<8?.35:.85
  }
  orb(g,0xffbd30,0,.48,0,.39,.34,.39)
 }
}
flatten(water);flatten(leaf)
let fish=[],colors=[0xf94611,0xffbd10,0x183849],names=['红白锦鲤','黄金锦鲤','墨斑锦鲤']
for(let i=0;i<10;i++){
 const g=group(scene),c=colors[i%3],body=i%3===1?c:0xfff3ce
 orb(g,dark,.17,-.53,.23,1.63,.07,.61)
 orb(g,body,0,0,0,1.65,.53,.64)
 orb(g,c,.39,.15,0,.58,.28,.48);orb(g,c,-.27,.21,-.04,.35,.16,.41)
 let tail=group(g,-.65,0,0)
 for(let s of [-1,1]){
  orb(g,0x142637,.59,.16,.168*s,.09,.1,.09)
  orb(g,body,.04,-.02,s*.33,.47,.04,.32).rotation.y=s*.5
  orb(tail,body,-.27,0,s*.12,.68,.08,.21).rotation.y=s*.46
 }
 g.scale.setScalar(.75+rnd()*.45)
 fish.push({g,tail,i,t:i*2.4,speed:.23+rnd()*.26})
}
const bob=group(scene);orb(bob,0xf64421,0,.27,0,.42,.52,.42);orb(bob,0xfff8d8,0,.14,0,.45,.28,.45);box(bob,0xff4320,0,.65,0,.055,.43,.055)
const ripple=new T.RingGeometry(.98,1,48),rings=Array.from({length:3},()=>{let m=mesh(bob,ripple,basic(0xeaffeb,.6),0,.12,0);m.rotation.x=-Math.PI/2;return m})
const line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0xfff8d7,transparent:true,opacity:.8}));scene.add(line)
const glints=Array.from({length:30},(_,i)=>orb(scene,basic(0xfff3bc),Math.sin(i*15)*10,.15,Math.cos(i*7)*6,.07,.02,.04))
let phase='idle',age=0,nearest=null,counts=[0,0,0],pin=0,center=.5,width=.25,clock=0
const tip=$('#tip'),btn=$('#pull'),meter=$('#meter')
function cast(x,z){
 if(phase!=='idle')return
 bob.position.set(x,0,z);age=0;phase='wait';tip.textContent='等一等，留意浮漂…';btn.textContent='收回';nearest=null
}
function idle(msg){
 phase='idle';age=0;nearest=null;tip.textContent=msg;btn.textContent='再抛一竿';meter.hidden=true
}
function pull(){
 if(phase==='idle'){let v=fish[0].g.position;cast(v.x,v.z)}
 else if(phase==='wait')idle('鱼还没有咬钩，试试靠近鱼群')
 else if(Math.abs(pin-center)<=width/2){
  let k=nearest.i%3;counts[k]++;$('#book').textContent='鱼谱　'+counts.filter(Boolean).length+' / 3'
  idle('钓到了'+names[k]+'！　'+(counts.every(Boolean)?'三色鱼谱已集齐':'已放回池塘'))
 }else idle('鱼溜走了，指针进入金色区再收线')
}
el.onpointerdown=e=>{
 const ray=new T.Raycaster(),v=new T.Vector3()
 ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),cam);ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0)),v)
 if(phase==='idle')cast(v.x,v.z);else if(phase==='bite')pull()
}
btn.onclick=pull
$('#book').onclick=()=>{$('dialog p').style.whiteSpace='pre-line';$('dialog p').style.lineHeight='2.5';$('dialog p').textContent=names.map((n,i)=>n+' × '+counts[i]+'　'+['白底，朱红背斑','金黄通体，浅色尾鳍','黑斑在白鳞间交错'][i]).join('\n');$('dialog').showModal()}
$('dialog button').onclick=()=>$('dialog').close()
// Scenic detail

const drifters=Array.from({length:12},(_,j)=>{
 const bloom=group(scene)
 for(let k=0;k<5;k++){
   const petal=group(bloom);petal.rotation.y=k*Math.PI*.4
   orb(petal,j%2?0xffb4ae:0xffe8dc,.11,0,0,.26,.05,.15)
 }
 orb(bloom,0xffbd47,0,.03,0,.14,.08,.14);flatten(bloom);return bloom
})

loop((dt,t)=>{

drifters.forEach((b,j)=>{
 const age=less?0:t
 b.position.set((j%2?1:-1)*(3.35+1.8*Math.sin(j*2.3+age*.18)),.13,((j*3.7+age*.22)%18)-9)
 b.rotation.y=age*.3+j
})


 if($('dialog').open)return
 clock+=dt;age+=dt
 let radius=Math.min(7,cam.right*.74)
 for(let f of fish){
  let {g,tail,i}=f;let a=f.t+=dt*f.speed
  let x=Math.cos(a)*radius*(.47+i%4*.17),z=Math.sin(a*1.7+i)*3.95
  if(f===nearest){x=bob.position.x-.5;z=bob.position.z}
  let v=g.position,dx=x-v.x,dz=z-v.z
  if(dx*dx+dz*dz>.0001)g.rotation.y=Math.atan2(-dz,dx)
  v.x+=dx*Math.min(1,dt*4);v.z+=dz*Math.min(1,dt*4);v.y=-.12
  tail.rotation.y=Math.sin(clock*7+i)*.41
 }
 if(phase==='wait'){
  if(!nearest){let near=2.5;for(let f of fish){let d=f.g.position.distanceTo(bob.position);if(d<near){nearest=f;near=d}}}
  if(nearest&&age>1.4){
   phase='bite';age=0;center=.29+rnd()*.44;width=.32-nearest.i%3*.05
   $('#zone').style.cssText='left:'+(center-width/2)*100+'%;width:'+width*100+'%';meter.hidden=false;btn.textContent='收线！';tip.textContent='咬钩了！在金色区收线'
  }else if(age>5)idle('这里太安静了，换个位置试试')
 }else if(phase==='bite'){
  pin=.5-.5*Math.cos(age*4.5);$('#pin').style.left=pin*100+'%'
  if(mini&&age>1&&Math.abs(pin-center)<width/2)pull()
  else if(age>4)idle('鱼儿游走了，再试一次')
 }else if(mini&&age>1.6)pull()
 if(!less)glints.forEach((m,i)=>{let f=Math.max(0,Math.sin(t*1.6+i*14))**8;m.scale.set(.16*f,.015,.055*f);m.position.x=Math.sin(i*15)*10+.5*Math.sin(t*.6+i)})
 bob.visible=line.visible=phase!=='idle'
 bob.position.y=phase==='bite'?-.25+Math.sin(t*15)*.13:Math.sin(t*4)*.08
 rings.forEach((m,j)=>{let f=(t*.7+j/3)%1;m.scale.setScalar(.26+f*1.4);m.material.opacity=1-f;m.position.y=.09-bob.position.y})
 let a=line.geometry.attributes.position;a.setXYZ(0,bob.position.x,bob.position.y+.7,bob.position.z);a.setXYZ(1,7,3,15);a.needsUpdate=true;line.frustumCulled=false
})

