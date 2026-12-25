import {T,$,stage,mesh,group,orb,box,basic,flatten,mini,less} from '../arc-engine/stage.js'
const {scene,cam,el,loop,light}=stage(null,12.6)
light(0xcadfff,0x453674,0xa2cdff,5,12,1)
cam.position.set(3,14,10);cam.lookAt(0,0,0)
const board=group(scene),terrain=group(board),teal=basic(0x61ffde),gold=0xffca23,white=basic(0xffffff),stone=0x44448a
const pawn=orb(board,0xff6d4a,0,.35,0,.68,.68,.68),glow=new T.PointLight(0xff4422,3,2.2)
pawn.add(glow);glow.position.y=1
const ring=new T.TorusGeometry(.39,.042,10,40),goal=mesh(board,ring,teal,4,.43,4);goal.rotation.x=Math.PI/2
const hint=mesh(board,ring,white,0,.06,0,.65,.65,.65);hint.rotation.x=Math.PI/2;hint.visible=false
const gems=Array.from({length:3},()=>mesh(board,new T.OctahedronGeometry(.33),gold,0,.5,0))
let lvl=1,pos=0,steps=0,next=0,seed,solved=false,edges,targets,held,down
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function route(a,b){let q=[[a]],seen=new Set([a]);for(let p of q){let u=p.at(-1);if(u===b)return p;for(let v of edges[u])if(!seen.has(v)){seen.add(v);q.push([...p,v])}}}
function spot(m,k){m.position.x=k%9-4;m.position.z=Math.floor(k/9)-4}
function reset(){
 seed=203+lvl*113;steps=pos=0;solved=false;hint.visible=false
 terrain.traverse(m=>{if(m.isInstancedMesh)m.dispose()});terrain.clear();edges=Array.from({length:81},()=>[])
 const visited=new Set()
 function dig(k){visited.add(k);let dirs=[-1,1,-9,9];while(dirs.length){let v=k+dirs.splice(Math.floor(rand()*dirs.length),1)[0];if(v<0||v>80||Math.abs(k%9-v%9)>1||visited.has(v))continue;edges[k].push(v);edges[v].push(k);dig(v)}}
 dig(0)
 for(let j=0;j<10;j++){let k=Math.floor(rand()*72);edges[k].push(k+9);edges[k+9].push(k)}
 let path=route(0,80);targets=[.18,.5,.78].map(f=>path[Math.floor(f*path.length)])
 gems.forEach((m,i)=>{spot(m,targets[i]);m.visible=true})
 box(terrain,stone,0,-.42,0,9.65,.7,9.65)
 box(terrain,teal,0,-.47,0,9.68,.05,9.68)
 box(terrain,0x111632,0,-.055,0,9.4,.1,9.4)
 function wall(x,z,w,d){
  box(terrain,0x384384,x,.34,z,w,.68,d);box(terrain,0x899beb,x,.69,z,w,.045,d)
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
function status(){$('#level').textContent='关卡 '+String(lvl).padStart(2,'0')+'　 /　 '+steps+' 步　 ◆ '+gems.filter(m=>!m.visible).length+' / 3'}
function best(){let i=gems.findIndex(m=>m.visible);return route(pos,i<0?80:targets[i])[1]}
function walk(k){
 if(solved||!edges[pos].includes(k))return
 hint.visible=false;pos=k;steps++
 gems.forEach((m,i)=>{if(targets[i]===k)m.visible=false})
 status()
 if(pos===80&&!gems.some(m=>m.visible)){
  solved=true
  if(mini){lvl++;reset()}else{$('dialog p').textContent='第 '+lvl+' 关 · 共走了 '+steps+' 步，金晶全部收集。';$('dialog').showModal()}
 }
}
reset()
$('#hint').onclick=()=>{spot(hint,best());hint.visible=true}
$('#reset').onclick=reset
$('.action').onclick=()=>{$('dialog').close();lvl++;reset()}
let moves=[-9,-1,9,1],codes=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight']
addEventListener('keydown',e=>{let i=codes.indexOf(e.key);if(i>=0){e.preventDefault();if(!e.repeat){walk(pos+moves[i]);held=moves[i];next=performance.now()+270}}})
onkeyup=onblur=()=>held=0
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>walk(pos+moves[i]))
el.onpointerdown=e=>{down=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)}
el.onpointermove=e=>{if(!down)return;let x=e.clientX-down[0],y=e.clientY-down[1];if(Math.hypot(x,y)>32){walk(pos+(Math.abs(x)>Math.abs(y)?Math.sign(x):9*Math.sign(y)));down=[e.clientX,e.clientY]}}
el.onpointerup=el.onpointercancel=()=>down=null
loop((dt,t)=>{
 let now=performance.now()
 if(now>next&&(held||mini)){walk(held?pos+held:best());next=now+(mini?260:155)}
 let r=innerWidth/innerHeight;board.position.x=innerWidth>760?Math.min(3.4,Math.max(0,(r-1)*5)):0
 if(!less){board.rotation.y=.11+Math.sin(t*.6)*.065;gems.forEach((m,i)=>{m.rotation.y=t*2;m.position.y=.6+.14*Math.sin(t*3+i)});goal.scale.setScalar(1+.14*Math.cos(t*4))}
 pawn.position.x+=(pos%9-4-pawn.position.x)*(1-Math.exp(-dt*19));pawn.position.z+=(Math.floor(pos/9)-4-pawn.position.z)*(1-Math.exp(-dt*19))
})

