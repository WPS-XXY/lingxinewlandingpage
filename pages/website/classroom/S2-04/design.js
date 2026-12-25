
;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
new MutationObserver(()=>{let q=$('.eq-big');if(q&&!q.querySelector('.lhs')&&q.innerHTML.split(/=(?!["'])/).length===2){let halves=q.innerHTML.split(/=(?!["'])/);if(q.textContent.includes('='))q.innerHTML='<span class="lhs">'+halves[0]+'</span><b>=</b><span>'+halves[1]+'</span>'}all('.fb li').forEach((li,i)=>li.style.setProperty('--k',i))}).observe($('#app'),{subtree:true,childList:true})
})()
