
;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
all('#cardsRow .card').forEach(c=>c.addEventListener('click',()=>['.phrase','.zh'].forEach((s,i)=>c.querySelector(s)?.animate([{opacity:.1,translate:'0 9px'},{opacity:1,translate:'0 0'}],{duration:450,delay:280+i*220}))))
})()
