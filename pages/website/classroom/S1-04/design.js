if(location.search==='?cover'){
 const cycle=()=>{document.querySelector('#resetBtn').click()
 setTimeout(()=>{document.querySelector('[data-op="*"]').click();let field=document.querySelector('#operand');field.value='-1';field.dispatchEvent(new Event('input'));document.querySelector('#applyBtn').click()},2300)}
 cycle();setInterval(cycle,6400)
}

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
let ax=$('.axisNew');ax.insertAdjacentHTML('afterbegin','<path id="gap" stroke="#ffe092" fill="none" stroke-width="4"/>');function link(){let [x,y]=all('.axisNew circle').map(c=>+c.getAttribute('cx')),k=Math.sign(y-x);$('#gap').setAttribute('d','M'+x+' 52H'+y+(Math.abs(y-x)>47?'M'+(y-k*26)+' 44l'+k*10+' 8 '+(-k*10)+' 8':''));$('#gap').animate([{opacity:.1},{opacity:1}],650)}link();new MutationObserver(link).observe(ax,{subtree:true,attributes:true,attributeFilter:['cx']})
})()
