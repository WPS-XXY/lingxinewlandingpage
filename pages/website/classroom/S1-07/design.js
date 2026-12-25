if(location.search)setInterval(()=>document.querySelector('#nextBtn').click(),3600)
;(()=>{
const trigger=document.createElement('button'),d=document.createElement('dialog')
trigger.className='btn btn-secondary';trigger.textContent='动手测量 · 随机换角';document.querySelector('.sub-controls').before(trigger)
d.style='border:0;border-radius:18px;width:1140px;margin:auto;padding:30px;background:#fff;color:#17358c'
document.body.append(d)
d.innerHTML='<div style="display:flex;justify-content:space-between"><h2>拖动量角器，让中心对准顶点</h2><button class="btn btn-secondary">返回课堂</button></div><svg style="touch-action:none;display:block;width:100%" viewBox="0 0 1080 520"><path stroke="#df4025" stroke-width="6"/><path stroke="#224de0" stroke-width="6"/><circle cx="540" cy="390" r="6"/><g style="cursor:grab"><use href="#gProtBase"/><use href="#gNums"/><circle r="7" fill="#ff6130"/></g></svg><form style="display:flex;align-items:center;gap:18px;font-size:22px"><label>这个角是 <input required type="number" min="0" max="180" style="width:100px;font:inherit"> °</label><button class="btn btn-primary">核对</button><button type="button" class="btn btn-secondary">换一个角</button><output></output></form>'
const [close,check,swap]=d.querySelectorAll('button'),svg=d.querySelector('svg'),g=svg.querySelector('g'),out=d.querySelector('output'),input=d.querySelector('input')
let a,left,x,y,dx,dy
function place(u,v){x=u;y=v;g.setAttribute('transform','translate('+x+' '+y+') scale(1.35)')}
function reset(){
 left=!left;a=(left?10:1)+Math.floor(Math.random()*8);a*=10
 const t=(left?180-a:a)*Math.PI/180
 svg.children[0].setAttribute('d','M540 390h'+(left?-400:400));svg.children[1].setAttribute('d','M540 390l'+400*Math.cos(t)+' '+(-400*Math.sin(t)))
 out.value='';input.value='';place(325,462)
}
trigger.onclick=()=>{reset();d.showModal()};close.onclick=()=>d.close();swap.onclick=reset
d.onkeydown=e=>e.stopPropagation()
g.onpointerdown=e=>{dx=e.clientX-x;dy=e.clientY-y;g.setPointerCapture(e.pointerId)}
g.onpointermove=e=>{if(g.hasPointerCapture(e.pointerId))place(Math.min(768,Math.max(312,e.clientX-dx)),Math.max(312,Math.min(480,e.clientY-dy)))}
g.onpointerup=()=>{if(Math.hypot(x-540,y-390)<22)place(540,390)}
d.querySelector('form').onsubmit=e=>{e.preventDefault();out.value=x!==540||y!==390?'先让两个中心点重合':+input.value===a?'正确！这是'+(a>90?'钝角':'锐角')+'。':'从红边的 0° 开始，读'+(left?'内圈':'外圈')+'。'}
})()

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
all('#gNums text').forEach((t,i)=>t.onclick=()=>{let d=i>>1;all('#gNums text').forEach((u,k)=>u.classList.toggle('pick',k>>1===d));all('#gTicks line').forEach((u,k)=>u.classList.toggle('lit',k===d*10))});$('#nextBtn').addEventListener('click',()=>all('.pick,.lit').forEach(t=>t.classList.remove('pick','lit')))
})()
