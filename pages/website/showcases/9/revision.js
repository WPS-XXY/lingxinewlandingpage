(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.hero-copy','<button>乐</button><button>悲</button><button>悟</button><strong></strong><details><summary>课堂追问</summary><span></span></details>','beforeend')
A('button',box).forEach((b,i)=>b.onclick=()=>{A('button',box).forEach(x=>x.setAttribute('aria-pressed',x===b));Q('strong',box).textContent=['清风徐来，水波不兴。','哀吾生之须臾，羡长江之无穷。','物与我皆无尽也，而又何羡乎！'][i];box.dataset.voice=['泛舟 · 风平水静，读出舒缓的长音','客叹 · 须臾与无穷，重音落在对照处','苏子答 · 反问收束，语气由重转轻'][i];Q('details',box).open=false;Q('span',box).textContent=['“徐”能换成“疾”吗？试读两遍，感受舟行的节奏。','客人把什么放在一起比较？找出写时间长短的两个词。','仍是同一条江，苏子为何不再羡慕它？从变与不变谈起。'][i]});Q('button',box).click()


let text=Q('strong',box),memo=document.createElement('button'),verse=text.textContent;memo.className='memo';text.after(memo);function reset(){verse=text.textContent;memo.textContent='遮住下句'}reset();A('button:not(.memo)',box).forEach(b=>b.addEventListener('click',reset));memo.onclick=()=>{let mask=text.textContent===verse;text.textContent=mask?verse.split('，')[0]+'，______':verse;memo.textContent=mask?'核对原文':'遮住下句'}

})()