
;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
$('#tUp').insertAdjacentHTML('afterend','<button class="chip" id="zero">0 ℃</button>');$('#zero').onclick=()=>{setTemp(0);$('#zero').classList.add('chosen')};all('#tUp,#tDown').forEach(b=>b.addEventListener('click',()=>$('#zero').classList.remove('chosen')))
})()

;(()=>{
const meter=document.querySelector('#sTemp'),floor=document.querySelector('#elevRead');
for(const el of [meter,floor])new MutationObserver(()=>el.animate([{transform:'translateY('+(el.textContent.includes('−')?'-':'')+'10px)',opacity:.4},{transform:'none',opacity:1}],{duration:380})).observe(el,{childList:true})
})()
