;(()=>{
for(const selector of ['.qa-grid','#quizList']){
 let root=document.querySelector(selector),nav=document.createElement('div');nav.className='qnav';root.before(nav)
 function init(){
 let list=[...root.children];nav.replaceChildren()
 list.forEach((el,i)=>{let b=document.createElement('button');nav.append(b);b.textContent=(selector==='.qa-grid'?'探究 ':'第 ')+(i+1)+(selector==='.qa-grid'?'':' 题');b.onclick=()=>list.forEach((c,j)=>{c.style.display=i===j?'block':'none';nav.children[j].classList.toggle('sel',i===j)});});nav.firstChild?.click()
 }
 init();new MutationObserver(init).observe(root,{childList:true})
}
})()
;(()=>{
function fit(){let p=document.querySelector('.page.active'),el=p.querySelector('.page-inner');if(!el)return;el.style.zoom=1;el.style.zoom=Math.min(1,(p.clientHeight-38)/el.offsetHeight)}
new MutationObserver(fit).observe(document.querySelector('#stage'),{subtree:true,attributes:true,attributeFilter:['class','hidden'],childList:true});fit()
})()

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
let d=document.createElement('dialog');document.body.append(d);d.className='scopeSheet';d.onkeydown=e=>e.stopPropagation();d.onclick=()=>d.close();all('svg.apparatus').forEach(v=>{v.tabIndex=0;v.onclick=()=>{d.innerHTML='<button>收起</button><p></p>';d.querySelector('p').textContent=v.getAttribute('aria-label');d.append(v.cloneNode(true));d.showModal()};v.onkeydown=e=>{if(e.key==='Enter'){e.stopPropagation();v.onclick()}}})
})()



;document.querySelectorAll('.demo-status').forEach(el=>{
new MutationObserver(()=>el.animate([{opacity:.45,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:330})).observe(el,{childList:true})
})
