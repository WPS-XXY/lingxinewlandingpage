(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.intro-essay','<div class="row33"><label>致 <input maxlength="12" placeholder="给自己的称呼"></label><button>替我挑一封 ↗</button></div>'),dear=document.createElement('p');dear.className='dear33';Q('#readingTitle').before(dear)
Q('input',box).oninput=e=>{dear.textContent=e.target.value.trim()?e.target.value.trim()+'，展信佳。':''}
Q('button',box).onclick=()=>{let list=A('#letterDesk .envelope:not(.is-read)');if(!list.length)list=A('#letterDesk .envelope');list[Math.floor(Math.random()*list.length)]?.click()}


let post=document.createElement('output');post.className='post';box.append(post);function update(){post.dataset.mark=A('#letterDesk .envelope').map(x=>x.classList.contains('is-read')?'●':'○').join(' ');post.textContent='已拆阅　'+A('#letterDesk .is-read.envelope').length+' / '+A('#letterDesk .envelope').length+' 封'}new MutationObserver(update).observe(Q('#letterDesk'),{attributes:true,attributeFilter:['class'],childList:true,subtree:true});update()

})()