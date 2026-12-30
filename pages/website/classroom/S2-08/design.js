
;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
$('#btn-submit').addEventListener('click',()=>requestAnimationFrame(()=>{let els=all('#q-opts button span:last-child'),groups=els.map(x=>x.textContent.trim().split(' '));els.forEach((e,i)=>{e.replaceChildren();groups[i].forEach(w=>{let t=document.createElement(groups.every(g=>g.includes(w))?'span':'mark');t.textContent=w;e.append(t,' ')})})}))
})()
;(()=>{
const intro=document.querySelector('.intro-card'),sheet=document.createElement('div')
sheet.className='english';intro.prepend(sheet)
const samples=[['She','plays','tennis.','Does','she play tennis?'],['They','ride','bikes.','Do','they ride bikes?'],['He','reads','books.','Does','he read books?']]
let k=0;function render(){let [a,b,c,d,e]=samples[k++%samples.length];sheet.innerHTML='<small>陈述句</small><div>'+a+' <em>'+b+'</em> '+c+'</div><small>一般疑问句</small><div><em>'+d+'</em> '+e+'</div>'}render();setInterval(()=>{if(sheet.offsetHeight)render()},4400)
const section=document.querySelector('#screen-quiz'),head=document.querySelector('#q-zh')
const line=document.createElement('div');line.className='quoteEn';head.after(line)
section.addEventListener('click',e=>{let el=e.target.closest('.opt');if(el)line.textContent=el.lastElementChild.textContent.trim()})
new MutationObserver(()=>line.textContent='').observe(head,{childList:true})
})()

;(()=>{
const line=document.querySelector('.quoteEn');
new MutationObserver(()=>{if(line.textContent)line.animate([{opacity:.3,transform:'translateX(-12px)'},{opacity:1,transform:'none'}],{duration:270})}).observe(line,{childList:true})
})()
