(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.hero-description','<label>每天打开工程 <b></b> 次　<strong></strong><input aria-label="打开次数" type=range min=1 max=100 value=30></label><div></div><div></div>')
box.oninput=()=>{let n=Q('input',box).value;Q('b',box).textContent=n;Q('strong',box).textContent='预计少等 '+money(2.6*n)+' 秒';A('div',box).forEach((d,i)=>d.innerHTML=['1.9','2.0'][i]+' 版　'+money(n*[3.8,1.2][i])+' 秒<i style="width:'+([100,31.58][i]*n/100)+'%"></i>')};box.oninput()


let out=document.createElement('output');box.append(out);function time(){let m=2.6*Q('input',box).value/60;out.textContent='单次缩短 68.4% · 每周约省 '+money(m*5)+' 分钟 · 每月约省 '+money(m*20)+' 分钟（按 5 天 / 20 天）'}box.addEventListener('input',time);time()

})()