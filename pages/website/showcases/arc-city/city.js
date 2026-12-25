import {T,stage,$,mini,less,box,group,mesh,basic,flatten,record} from '../arc-engine/stage.js'
const {scene,cam,loop,light,el}=stage(null,16)
light(0xffeeee,0xe095ae,0xffecab,6,7,0)
scene.fog=new T.Fog(0xffbdab,33,58)
const colors=[0xf05750,0xf98c47,0xf6c854,0xa4c19a,0x4898a1,0x57549d,0xb7446b]
let seed=14;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const skyline=group(scene)
for(let i=0;i<100;i++){
 let x=rand()*57-37,z=rand()*52-33
 if(Math.hypot(x,z)<7||(x+z>0&&Math.abs(x-z)<11))continue
 let h=8+rand()*10,y=h-20,w=rand()*3+1.7
 box(skyline,[0xb46176,0xec977e,0xf8bc8b,0x905072][i%4],x,y-h/2,z,w,h,w)
 box(skyline,0xefbb9e,x,y,z,w+.1,.2,w+.1)
 box(skyline,0xa96685,x,y+.3,z,w*.57,.64,w*.6)
 if(i%2)box(skyline,0x6d4b66,x,y+1,z,.06,2,.06)
 for(let j=1;j<8;j++){
  box(skyline,0xffce97,x,y-j,z+w/2,w*.73,.24,.03)
  box(skyline,0x874667,x+w/2,y-j,z,.03,.24,w*.7)
 }
}
flatten(skyline)
const sun=mesh(scene,new T.CircleGeometry(2.34,80),basic(0xfff4c7),-8,0,-19)
const blocks=group(scene)
const flight=group(scene)
for(let j=0;j<7;j++){
 const bird=group(flight);bird.position.set(-j*.85,Math.sin(j)*.24,Math.abs(3-j)*.55)
 for(let side of [-1,1])box(bird,0x6a3644,side*.16,0,0,.34,.04,.08).rotation.z=side*.36
}

let last,moving,axis,time,score,playing=false,over=false,perfect=0,flash=0,ycam=0,fall=[],drift
function floor(x,y,z,w,d,n){
 const a=group(blocks,x,y,z)
 box(a,colors[n%7],0,0,0,w,.83,d)
 box(a,0xffecc1,0,.42,0,w+.05,.1,d+.05)
 for(let k=0;k<2;k++){
  let len=k?w:d,N=Math.floor(len/.68)
  for(let j=0;j<N;j++){
   let offset=len*((j+.5)/N-.5)
   box(a,(j+n)%5===0?0xffeb85:0x473352,k?offset:w/2,.02,k?d/2:offset,k?.41:.025,.46,k?.025:.41)
  }
 }
 flatten(a);return {a,x,y,z,w,d}
}
function drop(a){a.traverse(m=>{if(m.isInstancedMesh)m.dispose()});blocks.remove(a)}
function spawn(){time=0;axis=score%2?'z':'x';moving=floor(last.x,last.y+.9,last.z,last.w,last.d,score+6);drift=score%4<2?-1:1;moving.a.position[axis]+=drift*5.9}
function reset(){
 while(blocks.children.length)drop(blocks.children[0])
 $('header strong').textContent='云端公寓';fall=[];score=perfect=flash=0;over=false;ycam=0
 for(let i=0;i<13;i++)last=floor(0,(i-12)*.9,0,5.25,5.25,i)
 $('header b').textContent='00 F';spawn()
}
function place(){
 if(over)return
 let b=last[axis],wh=axis==='x'?'w':'d',cut=moving.a.position[axis]-b,remain=last[wh]-Math.abs(cut)
 if(remain<=0){over=true;$('dialog p').textContent='加盖 '+score+' 层 · 完美对齐 '+perfect+' 次 · 最高 '+record('city',score)+' 层';$('dialog').showModal();return}
 if(Math.abs(cut)<.19){cut=0;remain=last[wh];perfect++;flash=1;$('#flash').textContent='PERFECT !'}
 drop(moving.a)
 let dims={...last};dims[axis]+=cut/2;dims[wh]=remain
 if(cut){
  let piece={...last};piece[axis]=b+Math.sign(cut)*(last[wh]+Math.abs(cut))*.5;piece[wh]=Math.abs(cut)
  let tile=floor(piece.x,moving.y,piece.z,piece.w,piece.d,score+6);fall.push({a:tile.a,v:0})
 }
 last=floor(dims.x,moving.y,dims.z,dims.w,dims.d,score+6)
 if(playing){$('header strong').textContent='楼面保留 '+Math.round(last.w*last.d/5.25**2*100)+'% · 完美 '+perfect}
 score++;$('header b').textContent=String(score).padStart(2,'0')+' F'
 if(blocks.children.length>28)drop(blocks.children[0])
 if(!playing&&score===10)reset();else spawn()
}
function tap(){
 if(!playing||over){$('dialog').close();playing=true;reset();$('section').hidden=true;$('footer').hidden=true}
 else place()
}
el.onpointerdown=tap;document.querySelectorAll('button').forEach(b=>b.onclick=tap)
onkeydown=e=>{if(e.code==='Space'&&!e.repeat){e.preventDefault();tap()}}
reset()
// Scenic detail

// A sunset balloon drifting behind the tower, its basket hanging below the envelope.
const aerostat=group(scene)
const gore=new T.SphereGeometry(1,5,16,0,Math.PI/5)
for(let j=0;j<10;j++){
 const panel=mesh(aerostat,gore,j%2?0xffe9bf:0xd44b35,0,0,0,.76,.92,.76)
 panel.rotation.y=j*Math.PI/5
}
mesh(aerostat,new T.CylinderGeometry(.54,.18,.54,10),0xd25339,0,-.88,0)
box(aerostat,0x7c4438,0,-1.53,0,.42,.33,.42)
for(let s of [-1,1])box(aerostat,0x753e31,s*.15,-1.24,0,.024,.46,.024)
flatten(aerostat)

loop((dt,t)=>{

const driftTime=less?0:t
aerostat.position.set(-5+1.9*Math.sin(driftTime*.16),ycam-1.5+.38*Math.cos(driftTime*.7),-14)
aerostat.rotation.z=.055*Math.sin(driftTime*.57)


 const mobile=innerWidth<740
 blocks.position.set(mobile?0:1.9,0,mobile?0:-1.9)
 ycam+=(last.y-ycam)*(1-Math.exp(-dt*5))
 cam.position.set(18,14+ycam,18);cam.lookAt(0,ycam,0)
 if(!less){
 flight.position.set((t*1.9)%46-23,5+ycam,-9)
 flight.children.forEach((b,j)=>b.children.forEach((w,k)=>{w.rotation.z=(k?1:-1)*(.25+.58*Math.sin(t*6+j));w.position.y=Math.sin(w.rotation.z)*(k?1:-1)*.16}))
}
 sun.position.set(-10,2+ycam,-19);sun.quaternion.copy(cam.quaternion)
 skyline.position.y=ycam*.95
 if(!over){
  if(!less||playing)time+=dt*(1.41+Math.min(2,score*.094))
  if(!playing&&time>=Math.PI/2)time=Math.PI/2
  moving.a.position[axis]=last[axis]+drift*5.9*Math.cos(time)
  if(!playing&&time>=Math.PI/2)place()
 }
 flash-=dt;$('#flash').hidden=flash<0||!playing
 fall=fall.filter(o=>{o.v+=dt*22;o.a.position.y-=dt*o.v;o.a.rotation.z+=dt*2;if(o.a.position.y<ycam-15){drop(o.a);return false}return true})
})

