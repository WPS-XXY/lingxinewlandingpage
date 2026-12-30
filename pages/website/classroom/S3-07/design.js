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
all('.lens').forEach(e=>{if(!e.querySelector('img'))return;e.style.position='relative';e.title='点击放大，再次点击还原';let drag=false,x,y;function move(t){let r=e.getBoundingClientRect();e.querySelector('img').style.transformOrigin=(t.clientX-r.left)/r.width*100+'% '+(t.clientY-r.top)/r.height*100+'%'}e.onpointerdown=t=>{drag=false;x=t.clientX;y=t.clientY;e.setPointerCapture(t.pointerId)};e.onpointermove=t=>{if(e.hasPointerCapture(t.pointerId)&&Math.hypot(x-t.clientX,y-t.clientY)>6){drag=true;e.classList.add('focused');move(t)}};e.onclick=t=>{t.stopPropagation();if(!drag){move(t);e.classList.toggle('focused')}}})
})()

;document.querySelectorAll('.lens:has(img)').forEach(el=>{
el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-label',el.querySelector('img').alt+'，放大或还原');
el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();el.classList.toggle('focused');el.querySelector('img').style.transformOrigin='center'}}
})
