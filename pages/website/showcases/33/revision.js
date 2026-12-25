(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.filters .section-head','<b>步行距离</b><button>300 米内</button><button>500 米内</button><button>不限</button>　<output></output>','afterend')
window.refresh33=()=>{let [v,n]=window.walk33();A('button',box).forEach((b,i)=>{b.setAttribute('aria-pressed',v===[300,500,0][i]);b.onclick=()=>window.walk33([300,500,0][i])});Q('output',box).textContent=n+' 款可选'};window.refresh33()


box.insertAdjacentHTML('beforeend','<label class="walk" title="按每分钟步行 75 米估算往返时间">午休 <select><option>30</option><option selected>45</option><option>60</option></select> 分钟　<small></small></label>');let duration=Q('select',box);function calc(){let m=Q('#dish-distance').textContent.match(/\d+/),n=m?Math.ceil(+m[0]*2/75):0;Q('small',box).textContent=m?'往返约 '+n+' 分钟，余 '+Math.max(0,duration.value-n)+' 分钟':''}let budget=document.createElement('div');budget.className='lunchTime';Q('#dish-distance').insertAdjacentElement('afterend',budget);function paintLunch(){let m=Q('#dish-distance').textContent.match(/\d+/);budget.hidden=!m;if(!m)return;let n=Math.ceil(+m[0]*2/75);budget.style.setProperty('--walk',Math.min(100,n/duration.value*100)+'%');budget.textContent='午休 '+duration.value+' 分钟　/　往返约 '+n+' 分钟，等餐与用餐约 '+Math.max(0,duration.value-n)+' 分钟'}duration.onchange=()=>{calc();paintLunch()};watch('#dish-distance',paintLunch);watch('#dish-distance',calc)

})()