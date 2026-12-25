document.querySelector('#p1TabMirror').click()
if(location.search)setInterval(()=>document.querySelector('#p1Fire').click(),3600)
;['.step-card','.q-card'].forEach((selector,k)=>{
 const list=[...document.querySelectorAll(selector)],nav=document.createElement('div');nav.className='select-row'
 list[0].before(nav)
 list.forEach((x,i)=>{let b=document.createElement('button');nav.append(b);b.textContent=k?'作图 '+(i+1):['折转纸板','多次测量','光路可逆'][i];b.onclick=()=>list.forEach((y,j)=>{y.style.display=i===j?'':'none';nav.children[j].classList.toggle('sel',i===j)});});nav.firstChild.click()
})
;(()=>{
const deck=document.querySelector('#deck')
deck.style.width='1440px';deck.style.margin='0 auto'
function fit(){
 deck.style.zoom=1
 const available=document.querySelector('.pagenav').getBoundingClientRect().top-deck.getBoundingClientRect().top-6
 if(deck.offsetHeight>available)deck.style.zoom=available/deck.offsetHeight
}
new MutationObserver(fit).observe(deck,{subtree:true,attributes:true,attributeFilter:['class','hidden']})
deck.addEventListener('click',()=>requestAnimationFrame(fit));fit()
})()

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
for(let e of all('#p3i,#p3r')){let sync=()=>e.parentElement.style.setProperty('--angle',(parseFloat(e.textContent)/90*100)+'%');new MutationObserver(sync).observe(e,{childList:true,characterData:true,subtree:true});sync()}
})()
