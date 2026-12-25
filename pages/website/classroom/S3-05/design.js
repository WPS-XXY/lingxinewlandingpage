
;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
svg($('#unrollStage'),'<div class="tape"><i></i><b></b></div>');let last=-1;setInterval(()=>{let r=$('#unrollRange');if(last===r.value)return;last=r.value;$('.tape i').style.width=last/10+'%';$('.tape b').textContent=last==1000?'长 = 底面周长 = 2πr':'侧面展开 '+Math.floor(last/10)+'%'},50)
})()
