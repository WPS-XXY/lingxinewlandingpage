(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

const box=panel('.hero','<div><span class="tax-year">2026 年度　/　全年到手收入估算</span><h1>年终奖怎么发更划算？</h1><label>奖金 <strong></strong><input type="range" min="0" max="500000" step="1000"></label></div><div></div>')
const rng=Q('input',box);rng.oninput=()=>{let real=Q('#rngBonus');real.value=rng.value;real.dispatchEvent(new Event('input'))}
watch('#statIncome',()=>{let {r,v}=window.tax33();rng.value=v.bonus;Q('strong',box).textContent='¥'+money(v.bonus);let a=r.aloneHome,b=r.combHome
box.lastElementChild.innerHTML=[a,b].map((n,i)=>['单独计税','并入工资'][i]+'　<strong>¥'+money(Math.round(n))+'</strong><i style="width:'+maxWidth(n)+'%"></i>').join('')+'<b>'+ (Math.abs(a-b)<.5?'两种方式相同':(a>b?'单独计税':'并入工资')+' 多到手 ¥'+money(Math.round(Math.abs(a-b))))+'</b><div class="taxNote">'+(v.bonus?'同一笔奖金，两种算法。单独计税先按每月 '+money(v.bonus/12)+' 元找税率；合并时计入全年综合所得。':'奖金为零，仅比较工资收入。')+'</div>';function maxWidth(n){return 100*Math.max(0,n)/Math.max(a,b,1)}})


let quick=document.createElement('div');quick.className='row33';box.firstElementChild.append(quick)
for(let x of [1,3,6,10,20,50]){let b=document.createElement('button');b.textContent=x+' 万';quick.append(b);b.onclick=()=>{rng.value=x*10000;rng.oninput()}}
watch('#statIncome',()=>A('button',quick).forEach(b=>b.setAttribute('aria-pressed',parseInt(b.textContent)*10000===+rng.value)))

})()