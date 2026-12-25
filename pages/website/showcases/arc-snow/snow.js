import {kitten,cord} from '../arc-engine/linx.js'
import {T,$,mini,less,stage,group,mesh,orb,basic,box,flatten,mix,clamp,record} from '../arc-engine/stage.js'
const {scene,cam,el,loop,light}=stage()
scene.fog=new T.FogExp2(0xc8e4fc,.023)
light(0xffffff,0x84a5de,0xfff2e1,-8,10,3)
cam.position.set(0,4.4,7.5)
const cone=new T.ConeGeometry(.5,1,7),snow=0xf7fcff,shadow=basic(0xb6d5f7),red=0xff3417,dark=0x163450
box(scene,0xdceeff,0,-.19,-25,220,.36,110)
for(let i=0;i<25;i++){
 let x=(i-12)*5.4,h=8+Math.random()*11
 let g=group(scene,x,0,-69+Math.random()*12)
 mesh(g,cone,0x547da9,0,h/2-2,0,27,h,24)
 mesh(g,cone,snow,0,.73*h-2,0,15,h*.56,13.4)
}
let strips=[]
for(let k=0;k<4;k++){
 const g=group(scene)
 for(let side of [-1,1]){
  for(let j=0;j<20;j++){
   const x=side*(8+Math.random()*14),z=-Math.random()*21,h=2.2+Math.random()*7
   box(g,0x62443b,x,h*.16,z,.28,h*.36,.28)
   for(let l=0;l<3;l++){
    let w=h*(.45-l*.075),y=h*(.43+l*.18)
    mesh(g,cone,l===0?0x12415a:0x207676,x,y,z,w,h*.47,w)
    mesh(g,cone,snow,x,y+h*.068,z,w*.94,h*.4,w*.94)
   }
   orb(g,shadow,x+h*.25,.002,z-.15,h*.85,.015,h*.43)
  }
  for(let j=0;j<6;j++){
   box(g,red,side*7,.56,-j*3.5,.08,1.12,.08)
   box(g,0xf15c34,side*7,.57,-j*3.5-1.75,.04,.07,3.51)
  }
  for(let j=0;j<18;j++)box(g,shadow,(Math.random()-.5)*13,0,-Math.random()*21,.04,.005,Math.random()*2)
 }
 if(k%2===0){
  let x=k===0?11:-11
  box(g,0xa23b24,x,1.3,-9,4,2.6,3)
  for(let s of [-1,1]){
   box(g,snow,x+s*1.2,3.2,-9,3,.3,4).rotation.z=-s*.52
   box(g,basic(0xffd36b),x+s,1.56,-7.46,.73,.85,.1)
  }
 }
 flatten(g);strips.push(g)
}
let gates=[]
function gate(k){
 let g=group(scene),c=k%2?0x005bde:red
 for(let s of [-1,1]){
  let x=s*1.72
  box(g,c,x,1.15,0,.09,2.3,.09)
  box(g,c,x+s*.59,1.83,0,1.2,.75,.07)
  box(g,snow,x+s*.59,1.83,.05,.42,.42,.02).rotation.z=.78
  orb(g,shadow,x+.6,.01,0,1.5,.02,.24)
 }
 return g
}
for(let j=0;j<6;j++)gates.push(gate(j))
const skier=group(scene),body=group(skier),cat=kitten(body,0,true)
const shade=orb(skier,basic(0x648bc0,.38),.23,.018,.06,1.95,.025,1.27)
// A recessed zip, two padded seams and a pull tab on the racing jacket.
cord(cat.torso,0x7b1e28,.018,[[0,-.34,.32],[0,0,.412],[0,.33,.334]])
orb(cat.torso,0xffcf4c,0,.165,.409,.057,.097,.027)
for(let side of [-1,1]){
 cord(cat.torso,0xffb140,.023,[[side*.19,.26,.33],[side*.31,.155,.3],[side*.42,.13,.192]])
}
const gear=group(cat.head,0,.307,.435)
const lens=new T.MeshStandardMaterial({color:0x095285,roughness:.17,metalness:.34})
for(let s of [-1,1]){
 const ski=group(body,s*.25,.085,0)
 box(ski,dark,0,0,0,.21,.09,2.12)
 for(let end of [-1,1]){
   box(ski,red,0,.027,end*.95,.22,.08,.37)
   box(ski,red,0,.09,end*1.2,.21,.085,.21).rotation.x=-end*.62
 }
 const arm=cat.arms[s>0?1:0]
 const pole=group(arm,0,-.56,0)
 box(pole,dark,0,-.4,0,.038,1.65,.038)
 orb(pole,red,0,-1.1,0,.19,.065,.19)
 arm.pole=pole
 const glass=group(gear,s*.206,0,0)
 glass.rotation.y=s*.28
 orb(glass,0xfc5f29,0,0,0,.485,.274,.204)
 orb(glass,lens,0,.008,.041,.424,.213,.177)
 orb(glass,basic(0x9ce7ff),-.044,.046,.12,.18,.019,.016)
}
box(gear,red,0,0,0,.15,.065,.18)
cord(cat.head,dark,.048,[[-.4,.34,.41],[-.69,.22,.04],[-.53,.17,-.4],[0,.18,-.61],[.53,.17,-.4],[.69,.22,.04],[.4,.34,.41]])
const scarf=group(cat.torso,-.28,.32,-.31)
cord(scarf,red,.098,[[0,0,0],[-.12,.12,-.4],[-.22,.09,-.75],[-.4,.16,-1]])
let turn=0,bank=0
const flakes=new T.BufferGeometry(),pos=new Float32Array(600*3)
for(let i=0;i<pos.length;i++)pos[i]=Math.random()*32-16
flakes.setAttribute('position',new T.BufferAttribute(pos,3));let particles=new T.Points(flakes,new T.PointsMaterial({color:0xffffff,size:.064}));scene.add(particles)
const spray=basic(0xffffff,.8)
const trail=Array.from({length:mini?28:88},()=>{
 const particle=orb(scene,spray,0,0,0,.12,.12,.12)
 return {particle,seed:Math.random(),height:Math.random(),drift:Math.random(),start:0}
})
let streak=0
const tracks=document.createElement('div');tracks.id='tracks';document.body.append(tracks)
let distance=0,x=0,target=0,state='tour',time=45,points=0,hits=0,combo=0,last=-1,until=0,keys={}
function start(){
 if($('dialog').open)$('dialog').close()
 state='run';time=45;streak=0;tracks.replaceChildren()
 distance=target=points=hits=combo=until=0;last=-1;keys={}
 $('#score').textContent='45 s　/　0 分　连过 0'
 $('#flash').hidden=true
 $('section').hidden=true;$('footer').hidden=true
}
addEventListener('blur',()=>keys={})
document.querySelectorAll('button').forEach(b=>b.onclick=start)
addEventListener('keydown',e=>{if(e.key===' '&&state!=='run'){e.preventDefault();start()}keys[e.key]=true})
addEventListener('keyup',e=>keys[e.key]=false)
el.onpointerdown=e=>{if(state!=='run')start();el.setPointerCapture(e.pointerId);move(e)}
el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))move(e)}
function move(e){target=clamp((e.clientX/innerWidth-.5)*13,-5.8,5.8)}
const lane=n=>Math.sin(n*1.8)*3.55
// Scenic detail

// Cableway crosses the piste above the flags.
const wire=group(scene,0,7.5,-29)
for(let s of [-1,1]){
 box(wire,dark,s*12,-4,0,.32,8,.33)
 box(wire,dark,s*12,-.14,0,1,.25,1.6)
 box(wire,dark,0,0,.55*s,54,.052,.052)
}
flatten(wire)
const gondolas=Array.from({length:6},(_,j)=>{
 const cab=group(scene)
 box(cab,dark,0,-.46,0,.07,1,.08)
 box(cab,j%2?red:0x135a9c,0,-1.55,0,1.72,1.38,1.38)
 box(cab,snow,0,-.86,0,1.86,.13,1.48)
 box(cab,dark,0,-1.37,0,1.76,.7,1.4)
 box(cab,snow,0,-1.34,.72,.072,.68,.06)
 flatten(cab);return cab
})

loop((dt,t)=>{

gondolas.forEach((cab,j)=>{
 const side=j%2?1:-1
 cab.position.set(side*((j*7+(less?0:t*1.7))%42-21),7.5,-29+.55*side)
 cab.rotation.z=less?0:.05*Math.sin(t*1.4+j)
})


 if(state==="end")return
 if(state==='tour'&&less){dt=0;t=0}
 distance+=dt*(state==='tour'?7:11+(45-time)*.15)
 const n=Math.floor((distance+7)/14),f=(distance+7)/14-n
 if(state==='tour')target=mix(lane(n-1),lane(n),clamp(f*1.5,0,1))
 else{
  time=Math.max(0,time-dt)
  target=clamp(target+((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*dt*10,-5.8,5.8)
  $('#score').textContent=Math.ceil(time)+' s　/　'+points+' 分　连过 '+combo
  if(!time){state='end';$('dialog p').textContent='穿过 '+hits+' 道旗门，获得 '+points+' 分。最长连过 '+streak+' 道旗门，个人最佳 '+record('snow',points)+' 分。';$('dialog').showModal();return}
 }
 x=mix(x,target,1-Math.exp(-dt*9));skier.position.x=x;
 const tour=state==='tour'
 turn=mix(turn,tour?0:Math.PI,less?1:1-Math.exp(-dt*9))
 bank=mix(bank,clamp((x-target)*.32,-.45,.45),1-Math.exp(-dt*12))
 body.rotation.y=turn+bank*.72
 const zoom=1+.32*(1-turn/Math.PI)
 body.scale.setScalar(zoom)
 body.position.y=less?0:Math.sin(turn)*.39
 cat.pose(t,bank*Math.cos(turn))
 cat.head.rotation.x-=tour?.22:0
 cat.arms.forEach(a=>{a.pole.rotation.z=-a.rotation.z-cat.torso.rotation.z;a.pole.rotation.x=1.12+.07*Math.sin(t*7)})
 scarf.visible=!tour
 scarf.rotation.y=bank*1.5+.16*Math.sin(t*9)
 scarf.rotation.x=.18*Math.sin(t*13)
 shade.scale.x=zoom*1.95

 cam.position.x=x*.79;cam.lookAt(x*.66,.58,-4)
 strips.forEach((g,j)=>g.position.z=(distance+j*21+63)%84-63+10)
 gates.forEach((g,j)=>{
  let k=j+6*Math.floor((distance-7-6-j*14)/84+1)
  g.position.set(lane(k),0,distance-7-k*14)
  if(state==='run'&&k>=0&&k>last&&g.position.z>=0&&g.position.z<2){
   last=k;let hit=Math.abs(x-g.position.x)<1.72;combo=hit?combo+1:0;streak=Math.max(combo,streak)
   let flag=document.createElement('i');flag.className=hit?'hit':'miss';tracks.append(flag);if(tracks.children.length>16)tracks.firstChild.remove()
   let add=Math.min(5,combo)*10;points+=add;hits+=Number(hit);until=t+.68;$('#flash').textContent=hit?'+'+add:'MISS'
  }
 })
 $('#flash').hidden=t>until
 particles.position.z=distance%14-8;particles.position.y=-(t%12)*.5+4
 trail.forEach((q,j)=>{
  const f=(t*2+q.seed)%1,side=j%2?1:-1
  if(q.age===undefined||f<q.age)q.start=x
  q.age=f
  const force=.65+Math.max(0,side*bank)*2.4
  q.particle.position.set(q.start+side*(zoom*.34+f*(.26+q.drift*force)),.05+4*f*(1-f)*force*q.height*.52,.35+f*(1.8+q.height))
  q.particle.scale.setScalar(.095*(1-f)*(.4+q.drift))
 })
})
