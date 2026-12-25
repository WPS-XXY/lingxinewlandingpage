
;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
$('#tUp').insertAdjacentHTML('afterend','<button class="chip" id="zero">0 ℃</button>');$('#zero').onclick=()=>{setTemp(0);$('#zero').classList.add('chosen')};all('#tUp,#tDown').forEach(b=>b.addEventListener('click',()=>$('#zero').classList.remove('chosen')))
})()
