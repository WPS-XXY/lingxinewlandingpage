(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.hero-content','<div class="row33"><b>纪念票查座</b> XN2026-<input aria-label="票号末四位" inputmode=numeric maxlength=4 placeholder="末四位"><button>查座位</button></div><output>输入票号查看分区与接驳安排</output>','beforeend')
Q('button',box).onclick=()=>Q('output',box).textContent=window.seat33(Q('input',box).value);Q('input',box).oninput=()=>Q('output',box).textContent='输入票号查看分区与接驳安排';Q('input',box).onkeydown=e=>{if(e.key==='Enter')Q('button',box).click()}


box.insertAdjacentHTML('beforebegin','<div class="showtime"><span>18:30 签到</span><span>19:00 颁奖</span><span>20:10 新品首发</span></div>')
let seats=document.createElement('div');seats.className='seats';box.append(seats);watch('.revision output',()=>{let m=Q('output',box).textContent.match(/(\d+) 号/);seats.innerHTML=m?Array.from({length:12},(_,i)=>'<span class="'+(i+1===+m[1]?'on':'')+'">'+(i+1)+'</span>').join(''):''})

})()