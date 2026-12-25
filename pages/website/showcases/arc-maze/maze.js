import {kitten} from '../arc-engine/linx.js'
import {T,$,stage,mesh,group,orb,box,basic,flatten,mini,less} from '../arc-engine/stage.js'
const {scene,cam,el,loop,light}=stage(null,12.6)
light(0xcadfff,0x453674,0xa2cdff,5,12,1)
cam.position.set(3,14,10);cam.lookAt(0,0,0)
const board=group(scene),terrain=group(board),teal=basic(0x61ffde),gold=0xffca23,white=basic(0xffffff),stone=0x44448a
const player=kitten(board),pawn=player.root,glow=new T.PointLight(0xffbd83,1.2,2.2)
pawn.scale.setScalar(.52)
const marker=mesh(pawn,new T.TorusGeometry(.76,.047,8,32),teal,0,.13,0)
marker.rotation.x=Math.PI/2
const scarf=orb(player.torso,basic(0x20ffe0),0,.31,0,1.1,.25,.99)
pawn.add(glow);glow.position.y=1
const ring=new T.TorusGeometry(.39,.042,10,40),goal=mesh(board,ring,teal,4,.43,4);goal.rotation.x=Math.PI/2
const hint=mesh(board,ring,white,0,.06,0,.65,.65,.65);hint.rotation.x=Math.PI/2;hint.visible=false
const gems=Array.from({length:3},()=>mesh(board,new T.OctahedronGeometry(.33),gold,0,1.47,0))
const friends=gems.map((gem,i)=>{
 const cat=kitten(board,i+1)
 cat.root.scale.setScalar(.45)
 gem.scale.setScalar(.49)
 return cat
})
let joy=0,heading=0
let lvl=1,pos=0,steps=0,next=0,seed,solved=false,edges,targets,held,down
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function route(a,b){let q=[[a]],seen=new Set([a]);for(let p of q){let u=p.at(-1);if(u===b)return p;for(let v of edges[u])if(!seen.has(v)){seen.add(v);q.push([...p,v])}}}
function spot(m,k){m.position.x=k%9-4;m.position.z=Math.floor(k/9)-4}
const footprints=Array.from({length:81},(_,k)=>{
 let m=orb(board,basic(0x6af3e3),0,.035,0,.115,.05,.115);spot(m,k);return m
})
function reset(){
 footprints.forEach(m=>m.visible=false)
 seed=203+lvl*113;steps=pos=0;joy=heading=held=0;solved=false;hint.visible=false
 terrain.traverse(m=>{if(m.isInstancedMesh)m.dispose()});terrain.clear();edges=Array.from({length:81},()=>[])
 const visited=new Set()
 function dig(k){visited.add(k);let dirs=[-1,1,-9,9];while(dirs.length){let v=k+dirs.splice(Math.floor(rand()*dirs.length),1)[0];if(v<0||v>80||Math.abs(k%9-v%9)>1||visited.has(v))continue;edges[k].push(v);edges[v].push(k);dig(v)}}
 dig(0)
 for(let j=0;j<10;j++){let k=Math.floor(rand()*72);edges[k].push(k+9);edges[k+9].push(k)}
 let path=route(0,80);targets=[.18,.5,.78].map(f=>path[Math.floor(f*path.length)])
 gems.forEach((m,i)=>{spot(m,targets[i]);m.visible=true;spot(friends[i].root,targets[i]);friends[i].root.visible=true})
 box(terrain,stone,0,-.42,0,9.65,.7,9.65)
 box(terrain,teal,0,-.47,0,9.68,.05,9.68)
 box(terrain,0x111632,0,-.055,0,9.4,.1,9.4)
 function wall(x,z,w,d){
  box(terrain,0x384384,x,.245,z,w,.49,d);box(terrain,0x899beb,x,.50,z,w,.045,d)
 }
 wall(-4.5,0,.18,9.2);wall(0,-4.5,9.2,.18)
 for(let k=0;k<81;k++){
  let x=k%9-4,z=Math.floor(k/9)-4
  box(terrain,0x262c56,x,0,z,.96,.02,.96)
  if(!edges[k].includes(k+1))wall(x+.5,z,.18,1.18)
  if(!edges[k].includes(k+9))wall(x,z+.5,1.18,.18)
 }
 flatten(terrain);spot(pawn,0);status()
}
function status(){
 document.querySelectorAll('#crew span').forEach((el,i)=>{
   const found=!gems[i].visible
   el.classList.toggle('found',found)
   el.setAttribute('aria-label',['橘猫','三花猫','银灰猫'][i]+(found?'已找到':'待寻找'))
 })
 $('#level').textContent='关卡 '+String(lvl).padStart(2,'0')+'　 /　 '+steps+' 步　 伙伴 '+gems.filter(m=>!m.visible).length+' / 3'}
function best(){let i=gems.findIndex(m=>m.visible);return route(pos,i<0?80:targets[i])[1]}
function walk(k){
 if(solved||!edges[pos].includes(k))return
 heading=Math.atan2(k%9-pos%9,Math.floor(k/9)-Math.floor(pos/9))
 footprints[pos].visible=true;hint.visible=false;pos=k;steps++
 gems.forEach((m,i)=>{if(targets[i]===k&&m.visible){m.visible=false;friends[i].root.visible=false;joy=.56}})
 status()
 if(pos===80&&!gems.some(m=>m.visible)){
  solved=true
  if(mini){lvl++;reset()}else{held=0;$('dialog p').textContent='第 '+lvl+' 关 · 共走了 '+steps+' 步，三位伙伴都找到了！最短路线 '+(route(0,80).length-1)+' 步。';setTimeout(()=>{if(solved)$('dialog').showModal()},280)}
 }
}
reset()
$('#hint').onclick=()=>{if(!solved){spot(hint,best());hint.visible=true}}
$('#reset').onclick=reset
$('.action').onclick=()=>{$('dialog').close();lvl++;reset()}
let moves=[-9,-1,9,1],codes=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight']
addEventListener('keydown',e=>{let i=codes.indexOf(e.key);if(i>=0){e.preventDefault();if(!e.repeat){walk(pos+moves[i]);held=moves[i];next=performance.now()+270}}})
onkeyup=onblur=()=>held=0
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>walk(pos+moves[i]))
el.onpointerdown=e=>{down=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)}
el.onpointermove=e=>{if(!down)return;let x=e.clientX-down[0],y=e.clientY-down[1];if(Math.hypot(x,y)>32){walk(pos+(Math.abs(x)>Math.abs(y)?Math.sign(x):9*Math.sign(y)));down=[e.clientX,e.clientY]}}
el.onpointerup=el.onpointercancel=()=>down=null
// Scenic detail

const exitBeacon=group(board,4,.12,4)
const beacons=Array.from({length:3},(_,j)=>{
 const hoop=mesh(exitBeacon,ring,basic(0x65ffdd,.65),0,.1,0)
 hoop.rotation.x=Math.PI/2;return hoop
})

loop((dt,t)=>{

const unlocked=gems.every(g=>!g.visible)
beacons.forEach((b,j)=>{
 const f=less?j/3:(t*(unlocked?.85:.5)+j/3)%1
 b.position.y=f*(unlocked?2.1:.75)
 b.scale.setScalar(.8+f*.47)
 b.material.opacity=(1-f)*(unlocked?.95:.46)
})


 let now=performance.now()
 if(now>next&&(held||mini)){walk(held?pos+held:best());next=now+(mini?260:155)}
 let r=innerWidth/innerHeight;const wide=innerWidth>760
 const scale=wide?Math.min(1,Math.max(.68,r*.68)):Math.min(1,.66/r)
 board.scale.setScalar(scale)
 board.position.x=wide?Math.min(3.4,r*1.63):0
 board.position.y=wide?0:-1.2

 if(!less){footprints.forEach((m,k)=>{if(m.visible)m.scale.y=.04+.02*Math.sin(t*3+k)});board.rotation.y=.11+Math.sin(t*.6)*.065;gems.forEach((m,i)=>{m.rotation.y=t*2;m.position.y=1.47+.09*Math.sin(t*3+i)});goal.scale.setScalar(1+.14*Math.cos(t*4))}
 const moving=Math.hypot(pos%9-4-pawn.position.x,Math.floor(pos/9)-4-pawn.position.z)
 const stride=Math.min(1,moving*4)
 joy=Math.max(0,joy-dt)
 const angle=heading*stride
 pawn.rotation.y+=Math.atan2(Math.sin(angle-pawn.rotation.y),Math.cos(angle-pawn.rotation.y))*(less?1:1-Math.exp(-dt*17))
 player.pose(t,0,stride,less?0:Math.sin(Math.PI*joy/.56))
 friends.forEach((cat,i)=>{
   cat.pose(t+i,0,0,less?0:.17*(1+Math.sin(t*3+i)))
   cat.head.rotation.x=-.78;cat.root.position.y=.08
   cat.root.rotation.y=.17+(less?0:.22*Math.sin(t*2+i))
 })
 pawn.position.x+=(pos%9-4-pawn.position.x)*(1-Math.exp(-dt*19));pawn.position.z+=(Math.floor(pos/9)-4-pawn.position.z)*(1-Math.exp(-dt*19))
})

