(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

function ready(){if(!Q('.hero-title'))return requestAnimationFrame(ready)
let box=panel('.hero-title','', 'afterend'),i=0,words=['accept','adapt','abandon']
const rounds=[['With no funds left, we had to ___ the plan.',2,'abandon the plan · 放弃计划'],['Can you ___ to a new routine?',1,'adapt to a routine · 适应新的日程'],['I gladly ___ your invitation.',0,'accept an invitation · 接受邀请'],['Some birds ___ well to city life.',1,'adapt to city life · 适应城市生活'],['We cannot ___ late applications.',0,'accept applications · 接受申请'],['The crew had to ___ the sinking ship.',2,'abandon ship · 弃船'],['Please ___ my sincere apologies.',0,'accept apologies · 接受道歉'],['We need to ___ the story for film.',1,'adapt for film · 改编成电影'],['Never ___ your dream of exploring space.',2,'abandon a dream · 放弃梦想']]
let score=0;function ask(){let fresh=true;box.innerHTML='<strong>'+rounds[i][0]+'</strong>'+words.map(w=>'<button>'+w+'</button>').join('')+'<output>选词填空　·　'+(i+1)+' / '+rounds.length+'</output>';A('button',box).forEach((b,k)=>b.onclick=()=>{let o=Q('output',box);if(Q('button',o))return;b.setAttribute('aria-pressed',true);o.textContent=['接受','适应','放弃'][k];if(k!==rounds[i][1]){fresh=false;o.textContent+=' · 再想想，句子需要表达“'+['接受',i===7?'改编':'适应','放弃'][rounds[i][1]]+'”';return}if(k===rounds[i][1]){score+=Number(fresh);Q('strong',box).textContent=Q('strong',box).textContent.replace('___',words[k]);o.innerHTML+='<br>'+rounds[i][2]+'<br>首次答对 '+score+' / '+(i+1)+' <button>'+(i===rounds.length-1?'再练一轮':'下一句 →')+'</button>';Q('button',o).onclick=()=>{i=(i+1)%rounds.length;if(!i)score=0;ask()}}})}ask()}ready()


})()