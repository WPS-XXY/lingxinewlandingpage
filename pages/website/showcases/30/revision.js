(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.machine-wrap','<button aria-pressed="false">切换年会大屏 ↗</button>'),b=Q('button',box)
b.onclick=()=>{let on=document.body.classList.toggle('party33');b.setAttribute('aria-pressed',on);b.textContent=on?'退出大屏 · 显示奖池':'切换年会大屏 ↗';window.dispatchEvent(new Event('resize'));window.scrollTo(0,0)};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('party33')&&!Q('dialog[open]'))b.click()})


box.insertAdjacentHTML('beforeend','<div class="rail" aria-label="夹爪位置"><i></i></div>');let claw=Q('#clawRoot'),rail=Q('.rail i');function move(){let x=parseFloat(claw.getAttribute('transform')?.split('(')[1]);let pos=Math.max(0,Math.min(100,Math.round(((x||88)-88)/308*100)));rail.style.left=pos+'%';box.dataset.pos='爪位　'+(pos<33?'左侧':pos<67?'中区':'右侧')+'　'+pos+'%'}new MutationObserver(move).observe(claw,{attributes:true,attributeFilter:['transform']});move()

})()