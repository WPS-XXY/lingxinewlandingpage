(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

function ready(){if(!Q('.hero-visual'))return requestAnimationFrame(ready)
let box=panel('.hero-visual','<label class=hint10>点积木，移到另一边　总数 <select aria-label="积木总数"><option>6</option><option>7</option><option>8</option><option>9</option></select></label><strong></strong><article><div></div><div></div></article>'),l=2,s=Q('select',box)
let splits=document.createElement('div');splits.className='split33';box.append(splits);function draw(){splits.replaceChildren();for(let j=0;j<=+s.value;j++){let b=document.createElement('button');b.textContent=j+' + '+(s.value-j);b.setAttribute('aria-pressed',j===l);b.onclick=()=>{l=j;draw()};splits.append(b)}let r=s.value-l;box.dataset.words=s.value+' 可以分成 '+l+' 和 '+r+'，'+r+' 和 '+l+' 合起来也是 '+s.value;Q('strong',box).innerHTML='<span>'+l+'</span> + <span>'+r+'</span> = '+s.value;A('article div',box).forEach((d,i)=>{d.innerHTML='<button aria-label="移到另一边"></button>'.repeat(i?r:l);d.onclick=e=>{if(e.target!==d){l+=i?1:-1;draw()}}})}s.onchange=()=>{l=2;draw()};draw()}ready()


})()