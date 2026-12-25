const $=q=>document.querySelector(q),mini=window.frameElement?.dataset.motionCover==='1',reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const products=[
 ['爆汁甜橙','CITRUS','#ffa941','#551d13','#fff3dc','#ff6511','#ffb221','甜橙汁、橘皮碎','先甜后酸，咬开有一点橘皮的清香。',2,4],
 ['白桃乌龙','PEACH','#ffacc2','#731235','#fff5de','#f14269','#ff9696','白桃汁、乌龙茶粉','白桃的柔甜之后，留下一点茶香。',1,4],
 ['青柠海盐','LIME','#b6df64','#103e2e','#f6ffd8','#7bb818','#c4ee44','青柠汁、海盐','微咸的外层裹住明亮的青柠酸。',5,2],
 ['黑加仑','BERRY','#b39af4','#3c175c','#f3eaff','#6735bc','#be87fa','黑加仑汁、蓝莓汁','莓果酸甜浓郁，果香留得更久。',3,3],
 ['阳光芒果','MANGO','#ffe270','#662d02','#fff9dc','#ffa300','#ffe22f','芒果泥、百香果汁','浓稠的芒果甜，带一点百香果的酸。',2,5]]
let current=0,mix=[0,0,0,0,0],engine,auto,dialog=$('dialog'),stage=$('#scene'),total=()=>mix.reduce((a,b)=>a+b,0)
function pause(){clearInterval(auto)}
function play(){pause();if(!reduced&&!dialog.open)auto=setInterval(()=>{if(!document.hidden)change(1)},mini?4200:6800)}
function change(delta,burst=false){
 current=(current+delta+5)%5
 const [cn,en,bg,ink,paper,fruit,light,note]=products[current]
 for(let [k,v] of Object.entries({bg,ink,paper}))document.body.style.setProperty('--'+k,v)
 $('#name').textContent=en;$('h1').textContent=cn
 $('#detail').innerHTML='果汁软糖　·　45 g　　<span>口味详情 ↗</span>'
 $('#num').innerHTML='0'+(current+1)+' <small>/ 05</small>'
 document.querySelectorAll('#dots button').forEach((b,i)=>b.setAttribute('aria-pressed',i===current))
 if(!reduced)$('#info h1').animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:450})
 if(engine)engine(delta,burst)
}
function userStep(d){pause();change(d)}
$('#dots').innerHTML=products.map(p=>'<button aria-label="'+p[0]+'"><i style="--tone:'+p[5]+'"></i></button>').join('')
document.querySelectorAll('#dots button').forEach((b,i)=>b.onclick=()=>userStep(i-current))
document.querySelectorAll('.arrow').forEach((b,i)=>b.onclick=()=>userStep(i?1:-1))
$('#again').onclick=()=>{change(0,true);play()}
function open(title,html){
 pause();$('h2').textContent=title;$('#inside').innerHTML=html
 if(!dialog.open)dialog.showModal()
}
$('.close').onclick=()=>dialog.close()
$('#detail').onclick=()=>{
 let [cn,,,,,,,flavor,note,sour,sweet]=products[current]
 open(cn,'<p>'+note+'</p><div class="line">风味原料 <span>'+flavor+'</span></div><div class="line">酸度 <span>'+'● '.repeat(sour)+'○ '.repeat(5-sour)+'</span></div><div class="line">甜度 <span>'+'● '.repeat(sweet)+'○ '.repeat(5-sweet)+'</span></div><div class="line">单袋规格 <span>45 g　·　¥12</span></div><small>新品概念样品，口味及价格为演示数据。</small><button class="pill" id="add">'+(total()===3?'查看已选组合':'加入试吃盒 ＋')+'</button>')
 $('#add').onclick=()=>{if(total()<3)mix[current]++;build()}
}
function build(){
 let n=total();$('#box span').textContent=n+' / 3'
 open('自选试吃盒','<p>任选三袋，口味可以重复。每盒 ¥36。</p>'+products.map((p,i)=>'<div class="line"><div class="group"><i style="background:'+p[5]+'"></i>'+p[0]+'</div><div class="group"><button aria-label="减少'+p[0]+'" '+(!mix[i]?'disabled':'')+' onclick="adjust('+i+',-1)">−</button>'+mix[i]+'<button aria-label="增加'+p[0]+'" '+(n>=3?'disabled':'')+' onclick="adjust('+i+',1)">＋</button></div></div>').join('')+'<button class="pill" id="save" '+(n<3?'disabled':'')+'>'+(n<3?'再选 '+(3-n)+' 袋':'保存我的搭配 ↓')+'</button>')
 $('#save').onclick=()=>{
 let url=URL.createObjectURL(new Blob(['Piko! 自选试吃盒\n'+mix.map((v,i)=>v?products[i][0]+'　45g × '+v:'').filter(Boolean).join('\n')+'\n合计 ¥36 · 仅供选品参考'],{type:'text/plain;charset=utf-8'}))
 let a=document.createElement('a');a.href=url;a.download='Piko-口味清单.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)
 }}
function adjust(i,v){mix[i]+=v;build()}
$('#box').onclick=build
let startX
stage.onpointerdown=e=>{pause();startX=e.clientX;stage.setPointerCapture(e.pointerId)}
stage.onpointerup=e=>{let dx=e.clientX-startX;if(Math.abs(dx)>30)userStep(dx<0?1:-1);else if(e.clientX<innerWidth*.33)userStep(-1);else if(e.clientX>innerWidth*.67)userStep(1);else $('#detail').click()}
onkeydown=e=>{if(dialog.open)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){userStep(e.key==='ArrowLeft'?-1:1);e.preventDefault()}}
const initial=Number(new URLSearchParams(location.search).get('flavor'))
change(products[initial]?initial:0)
import('./sweets.js').then(({make})=>{engine=make(stage,products,mini,reduced);engine(current,true);play()}).catch(()=>{
 let img=new Image();img.id='fallback';img.alt='果汁软糖包装';stage.append(img)
 engine=()=>{img.src='flavor'+current+'.webp';if(!reduced)img.animate([{transform:'translateY(8%) rotate(-6deg)'},{transform:'none'}],{duration:650})}
 change(0);play()
})
