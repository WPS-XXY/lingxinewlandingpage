(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

function ready(){if(!Q('.hero-title'))return requestAnimationFrame(ready)
let box=panel('.hero-title','', 'afterend'),i=0,words=['accept','adapt','abandon']
let score=0;function ask(){let fresh=true;box.innerHTML='<strong>'+['We had to ___ the plan.','Can you ___ to a new routine?','I gladly ___ your invitation.'][i]+'</strong>'+words.map(w=>'<button>'+w+'</button>').join('')+'<output>选词填空　·　'+(i+1)+' / 3</output>';A('button',box).forEach((b,k)=>b.onclick=()=>{let o=Q('output',box);if(Q('button',o))return;b.setAttribute('aria-pressed',true);o.textContent=['接受','适应','放弃'][k];if(k!==2-i){fresh=false;o.textContent+=' · 再想想，句子需要表达“'+['放弃','适应','接受'][i]+'”';return}if(k===2-i){score+=Number(fresh);Q('strong',box).textContent=Q('strong',box).textContent.replace('___',words[k]);o.innerHTML+=' · 首次答对 '+score+' / '+(i+1)+' <button>'+(i===2?'再练一轮':'下一句 →')+'</button>';Q('button',o).onclick=()=>{i=(i+1)%3;if(!i)score=0;ask()}}})}ask()}ready()


})()