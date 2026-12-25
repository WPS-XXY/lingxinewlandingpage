;(()=>{const btn=document.createElement('button');btn.className='btn';btn.textContent='探究半径';document.querySelector('.controls').prepend(btn)
const d=document.createElement('dialog');document.body.append(d);d.style='margin:auto;padding:38px;border:0;border-radius:12px;color:#203959;font-size:22px'
d.innerHTML='<h2>半径为什么要大于 AB 的一半？</h2><svg style="display:block;width:740px" viewBox="0 0 720 420"><path d="M240 210H480" stroke="black" stroke-width="3"/><circle cx="240" cy="210" fill="#088db31a" stroke="#088db3" stroke-width="3"/><circle cx="480" cy="210" fill="#ff653919" stroke="#ff6539" stroke-width="3"/><text x="226" y="236">A</text><text x="476" y="236">B</text><g/></svg><input type="range" min="25" max="80" value="50" style="width:100%"><p></p><button class="btn" style="margin-top:18px">返回作图</button>'
const r=d.querySelector('input');r.oninput=()=>{let v=+r.value,a=Math.sqrt((v*2.4)**2-14400);d.querySelectorAll('circle').forEach(c=>c.setAttribute('r',v*2.4));d.querySelector('g').innerHTML=v>50?'<path stroke="#008b77" stroke-dasharray="8 4" stroke-width="3" d="M360 8V412"/>'+[210+a,210-a].map(y=>'<circle cx="360" cy="'+y+'" r="6"/>').join(''):'';d.querySelector('p').textContent='半径为 AB 的 '+v+'%  ·  '+(v<50?'两圆不相交':v===50?'只有一个交点，不能确定直线':'两个交点确定垂直平分线')};r.oninput();btn.onclick=()=>d.showModal();d.querySelector('button').onclick=()=>d.close();d.onkeydown=e=>e.stopPropagation()})()
if(location.search)setTimeout(()=>document.querySelector("#btnPlay")?.click(),900)

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
for(let [key,x,c] of [['A',200,'#185baf'],['B',600,'#bf4d1e']]){let arc=$('#arc'+key);svg($('#board'),'<path fill="none" stroke="'+c+'" stroke-width="3" stroke-dasharray="7 5" id="arm'+key+'"/>');let arm=$('#arm'+key),timer;new MutationObserver(()=>{arm.style.opacity=0;if(!arc.getAttribute('d')||!arc.getTotalLength())return;let p=arc.getPointAtLength(arc.getTotalLength());if(Math.abs(Math.hypot(p.x-x,p.y-320)-280)>2)return;arm.setAttribute('d','M'+x+' 320L'+p.x+' '+p.y);arm.style.opacity=.88;clearTimeout(timer);timer=setTimeout(()=>arm.style.opacity=0,1200)}).observe(arc,{attributes:true,attributeFilter:['d']})}
})()


;(()=>{let v=document.querySelector('#board');v.insertAdjacentHTML('afterbegin','<g transform="translate(150 360)" id="straight" fill="#e4ae54" opacity=".86"><rect width="500" height="56" rx="5"/><path stroke="#714319" stroke-width="2" d="'+Array.from({length:49},(_,i)=>'M'+(10+i*10)+' 0v'+(i%5===4?24:11)).join('')+'"/></g>');let r=document.querySelector('#straight');r.animate([{transform:'translate(150px,440px)'},{transform:'translate(150px,368px)'}],{duration:800,fill:'forwards'});})()

;(()=>{
let v=document.querySelector('#board')
v.insertAdjacentHTML('beforeend',`<g id="compassIntro" pointer-events="none">
<defs><linearGradient id="brass"><stop stop-color="#a66320"/><stop offset=".25" stop-color="#ffe69c"/><stop offset=".8" stop-color="#e9a848"/><stop offset="1" stop-color="#984913"/></linearGradient></defs>
<g transform="translate(200 320)"><g class="rock">
<path d="M0 0H280" stroke-dasharray="9 6" stroke="#ad4e26" fill="none" stroke-width="3"/>
<path d="M0 0L140 -194 280 0" stroke="#17364d" stroke-width="6" fill="none"/>
<path d="M8 -32L134 -211 147 -195 23 -28Z" fill="url(#brass)" stroke="#243142" stroke-width="2"/>
<path d="M147 -210L274 -33 258 -25 132 -197Z" fill="#255288" stroke="#15283e" stroke-width="3"/>
<path d="M163 -166L260 -31" stroke="#789fd7" stroke-width="4"/>
<rect x="130" y="-246" width="20" height="53" fill="#17364d" rx="6"/>
<circle cx="140" cy="-194" r="23" fill="url(#brass)" stroke="#17364d" stroke-width="3"/><circle cx="140" cy="-194" r="9" fill="#17364d"/>
<path d="M42 -87H238" stroke="#203950" stroke-width="6"/><rect x="129" y="-102" width="22" height="30" rx="4" fill="#c94b32"/>
<text x="316" y="-67" font-size="23" font-weight="bold" fill="#973c2e">两次作弧</text><text x="316" y="-31" font-size="23" font-weight="bold" fill="#973c2e">开口不变</text>
</g></g></g>`)
let render=()=>{let start=!!document.querySelector('.chip.current[data-stage="0"]');document.querySelector('#compassIntro').style.display=start?'':'none';document.querySelector('#straight').style.display=start?'':'none'}
new MutationObserver(render).observe(document.querySelector('.chips'),{subtree:true,attributes:true});render()
})()
