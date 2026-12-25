
;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
let q=$('#q-stem');new MutationObserver(()=>{if(q.querySelector('b'))return;let m=q.textContent.match(/^(.*「)(.)(」字.*)$/);if(m)q.innerHTML=m[1]+'<b>'+m[2]+'</b>'+m[3]}).observe(q,{childList:true})
})()
