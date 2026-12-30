(()=>{
let car=document.querySelector('.cover-art g[transform]')
car.animate([{transform:'translate(112px,155px) rotate(39.5deg)',easing:'ease-in'},{transform:'translate(382px,377px) rotate(39.5deg)',offset:.46},{transform:'translate(412px,392px)',offset:.49,easing:'ease-out'},{transform:'translate(667px,392px)',offset:.88},{transform:'translate(667px,392px)'}],{duration:4600,iterations:Infinity})
})()
;(()=>{
const cards=[...document.querySelectorAll('.q-card,.fill-wrap')],nav=document.createElement('div')
cards[0].parentNode.before(nav)
nav.style='display:flex;gap:12px;margin:12px 0 22px'
cards.forEach((c,i)=>{
 const b=document.createElement('button');nav.append(b);b.textContent=c.matches('.fill-wrap')?'填图':'第 '+(i+1)+' 题'
 b.style='font:600 19px system-ui;padding:10px 22px;border-radius:6px;border:1px solid #829896;cursor:pointer'
 b.onclick=()=>cards.forEach((x,j)=>{x.style.display=i===j?'':'none';nav.children[j].style.background=i===j?'#193947':'white';nav.children[j].style.color=i===j?'white':'#193947'})
});nav.firstChild.click()
})()

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
let m=$('#markers'),v=m.ownerSVGElement;svg(v,'<g id="landings"/>');new MutationObserver(()=>{let line=m.querySelector('line');if(!line)return;let x=+line.getAttribute('x1'),i=[490,650,880].indexOf(x);if(i<0||$('#stop'+i))return;svg($('#landings'),'<g class="landed" id="stop'+i+'" transform="translate('+x+' 283)"><path fill="#123453" d="M0 0L-9 15H9Z"/><text text-anchor="middle" y="39" fill="#19314b" font-size="21" font-weight="bold">'+['毛巾','棉布','木板'][i]+'</text></g>')}).observe(m,{childList:true})
})()



;(()=>{
const car=document.querySelector('#cart4'),track=document.querySelector('#markers');
track.insertAdjacentHTML('beforebegin','<line id="distance22" x1="320" x2="320" y1="279" y2="279" stroke="#eb7b25" stroke-width="6"/>');
const trace=document.querySelector('#distance22');
new MutationObserver(()=>{const pos=car.transform.baseVal.getItem(0).matrix.e;trace.setAttribute('x2',Math.max(320,Math.min(980,pos)))})
.observe(car,{attributes:true,attributeFilter:['transform']})
})()
