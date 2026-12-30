;(()=>{
const q=document.querySelector('#q-num')
document.querySelector('#screen-quiz').insertAdjacentHTML('afterbegin','<figure id="weather">水的三态变化<b></b><span><i></i></span></figure>')
function sync(){
const n=parseInt(q.textContent.match(/\d+/)?.[0])||1
document.querySelector('#weather b').textContent=String(n).padStart(2,'0')
document.querySelector('#weather i').style.width=(10*n)+'%'
}
new MutationObserver(sync).observe(q,{childList:true});sync()
const stage=document.querySelector('#cycle-svg')
const c=document.createElement('canvas');c.width=766;c.height=538;stage.append(c)

const specks=Array.from({length:580},()=>[Math.random()*800,Math.random(),Math.random()])
function paint(){
 if(!anim.raf||!anim.playing)return
 const ctx=document.querySelector('#cycle-svg canvas').getContext('2d'); const t=anim.elapsed/STEP_MS%5,k=Math.floor(t),f=t-k
 ctx.clearRect(0,0,766,538)
 ctx.globalAlpha=Math.min(1,f*6,(1-f)*6)
 for(let [x,y,z] of specks){
 const v=(y+f*(k===2?3:1))%1
 ctx.fillStyle='rgba(255,255,255,'+(.18+z*.45)+')'
 if(k<2){ctx.fillStyle='rgba(255,255,255,.025)';ctx.beginPath();ctx.arc(x*.59, k?88+y*65:390-v*290,10+z*21,0,7);ctx.fill()}
 else if(k===2)ctx.fillRect(x-v*40,v*398,1,8+z*11)
 else if(k===3){ctx.beginPath();ctx.arc(x+8*Math.sin(v*8),v*428,z*2,0,7);ctx.fill()}
 else if(x>393&&z>.85)ctx.fillRect(x,230+v*175,1.4,6)
 }
}
new MutationObserver(paint).observe(document.querySelector('#anim-stage'),{subtree:true,childList:true})
})()

;(()=>{
const wall=document.querySelector('#weather'),label=document.createElement('small'),tag=document.querySelector('#q-tag');
wall.prepend(label);
function change(){
 const shot={'蒸发':['../S1-08/drying','户外晾晒'],'生活现象':['../S1-08/window','窗边观察'],'霜的形成':['snow','对照观察 · 雪晶的电子显微照片'],'凝固点':['snow','冰晶观察 · 雪晶的电子显微照片']}[tag.textContent];
 wall.classList.toggle('field',!!shot);label.textContent=shot?shot[1]:'冰川湖';
 if(shot)wall.style.setProperty('--view','url('+shot[0]+'.jpg)')
}
new MutationObserver(change).observe(tag,{childList:true});change()
})()
