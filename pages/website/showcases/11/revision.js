(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

function ready(){if(!Q('.today-task input'))return requestAnimationFrame(ready)
let box=panel('.study-hero','<small class="time33"></small>今日自习　/　下一项<strong></strong><button>完成这一项　✓</button>','beforeend')
let chain=document.createElement('div');chain.className='chain';box.append(chain)
function paint(){let tasks=A('.today-task input');chain.innerHTML=tasks.map(t=>'<i class="'+(t.checked?'filled':'')+'"></i>').join('');chain.title='今日已完成 '+tasks.filter(t=>t.checked).length+' / '+tasks.length;Q('.time33',box).textContent=Q('.hero-countdown')?.textContent||'';let t=Q('.today-task input:not(:checked)');Q('strong',box).textContent=t?t.closest('label').innerText.replace('待完成',''):'今日复习完成';Q('button',box).hidden=!t;Q('button',box).onclick=()=>{t.click();setTimeout(paint,100)}}document.addEventListener('change',()=>setTimeout(paint,80));watch('.today-list',paint);box.insertAdjacentHTML('beforeend','<footer class="timer33"><time>25:00</time><button>开始专注</button><button>重置</button></footer>');let [start,reset]=A('.timer33 button',box),end=0,left=1500;const guide=document.createElement('div');guide.className='sessionGuide';box.append(guide)
function tick(){if(end)left=Math.max(0,Math.ceil((end-Date.now())/1000));if(!left)end=0;Q('time',box).textContent=left?new Date(left*1000).toISOString().slice(14,19):'时间到';Q('.timer33',box).style.setProperty('--elapsed',100*(1-left/1500)+'%')
guide.textContent=left===1500?'2 分钟回忆　·　18 分钟练习　·　5 分钟复盘':left>1380?'合上书，先回忆上一次卡住的地方。':left>300?'独立完成练习，标记拿不准的步骤。':left?'用自己的话复述解题思路。':'记录一个易错点，再休息。'
start.textContent=end?'暂停':left===1500?'开始专注':left?'继续':'再来一轮'}start.onclick=()=>{end=end?0:Date.now()+(left||1500)*1000;tick()};reset.onclick=()=>{left=1500;end=0;tick()};Q('button',box).addEventListener('click',reset.onclick);setInterval(tick,500)}ready()


})()