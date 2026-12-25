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
const skier=group(scene),body=group(skier),hat=0xffb30e
orb(skier,basic(0x6e9bcd,.46),.4,.018,0,1.9,.025,1.45)
for(let s of [-1,1]){
 box(body,dark,s*.26,.09,0,.19,.1,2.3)
 box(body,red,s*.26,.14,.99,.2,.08,.4)
 box(body,0x152843,s*.26,.44,0,.31,.68,.36).rotation.x=.3
 orb(body,red,s*.55,1.12,0,.37,.94,.4).rotation.z=s*.62
 orb(body,dark,s*.78,.8,0,.3,.28,.31)
 box(body,0x34476b,s*.83,.47,.52,.045,.045,1.55).rotation.x=.61
}
orb(body,red,0,1.05,0,1.09,1.18,.8)
box(body,hat,0,1.13,.36,.53,.63,.23)
box(body,0xff6923,0,1.13,.49,.5,.12,.05)
orb(body,dark,0,1.89,-.12,.81,.78,.81)
orb(body,hat,0,2.04,-.12,.84,.59,.84)
orb(body,snow,0,2.36,-.12,.23,.23,.23)
orb(body,red,0,1.58,0,.88,.25,.8)
const flakes=new T.BufferGeometry(),pos=new Float32Array(600*3)
for(let i=0;i<pos.length;i++)pos[i]=Math.random()*32-16
flakes.setAttribute('position',new T.BufferAttribute(pos,3));let particles=new T.Points(flakes,new T.PointsMaterial({color:0xffffff,size:.064}));scene.add(particles)
const trail=Array.from({length:38},()=>orb(scene,basic(0xffffff,.8),0,0,0,.12,.12,.12))
let distance=0,x=0,target=0,state='tour',time=45,points=0,hits=0,combo=0,last=-1,until=0,keys={}
function start(){if($('dialog').open)$('dialog').close();state='run';time=45;distance=x=target=points=hits=combo=until=0;last=-1;$('section').hidden=true;$('footer').hidden=true}
document.querySelectorAll('button').forEach(b=>b.onclick=start)
addEventListener('keydown',e=>{if(e.key===' '&&state!=='run'){e.preventDefault();start()}keys[e.key]=true})
addEventListener('keyup',e=>keys[e.key]=false)
el.onpointerdown=e=>{if(state!=='run')start();el.setPointerCapture(e.pointerId);move(e)}
el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))move(e)}
function move(e){target=clamp((e.clientX/innerWidth-.5)*13,-5.8,5.8)}
const lane=n=>Math.sin(n*1.8)*3.55
loop((dt,t)=>{
 if(state==="end")return
 if(state==='tour'&&less)dt=0
 distance+=dt*(state==='tour'?7:11+(45-time)*.15)
 const n=Math.floor((distance+7)/14),f=(distance+7)/14-n
 if(state==='tour')target=mix(lane(n-1),lane(n),clamp(f*1.5,0,1))
 else{
  time=Math.max(0,time-dt)
  target=clamp(target+((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*dt*10,-5.8,5.8)
  $('#score').textContent=Math.ceil(time)+' s　/　'+points+' 分　×'+combo
  if(!time){state='end';$('dialog p').textContent='穿过 '+hits+' 道旗门，获得 '+points+' 分。个人最佳 '+record('snow',points)+' 分。';$('dialog').showModal()}
 }
 x=mix(x,target,1-Math.exp(-dt*9));skier.position.x=x;body.rotation.z=clamp((x-target)*.2,-.4,.4);body.rotation.y=body.rotation.z
 cam.position.x=x*.63;cam.lookAt(x*.46,.58,-4)
 strips.forEach((g,j)=>g.position.z=(distance+j*21+63)%84-63+10)
 gates.forEach((g,j)=>{
  let k=j+6*Math.floor((distance-7-6-j*14)/84+1)
  g.position.set(lane(k),0,distance-7-k*14)
  if(state==='run'&&k>=0&&k>last&&g.position.z>=0&&g.position.z<2){
   last=k;let hit=Math.abs(x-g.position.x)<1.72;combo=hit?combo+1:0;let add=Math.min(5,combo)*10;points+=add;hits+=Number(hit);until=t+.68;$('#flash').textContent=hit?'+'+add:'MISS'
  }
 })
 $('#flash').hidden=t>until
 particles.position.z=distance%14-8;particles.position.y=-(t%12)*.5+4
 trail.forEach((p,j)=>{let f=(t*2+j/38)%1;p.position.set(x+(j%2?1:-1)*(.3+f*.8),.15+Math.sin(f*3)*.34,.45+f*3);p.scale.setScalar(.13*(1-f))})
})

