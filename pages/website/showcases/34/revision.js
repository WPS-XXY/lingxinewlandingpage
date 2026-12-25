(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.hero-lede','<small>新年亲启</small><div></div><footer></footer>','afterend')
function paint(){let text=Q('#wishText').value.trim();Q('div',box).textContent=text||({1:'明年春天，想和同桌把窗边那盆薄荷养到开花。',2:'毕业前，想和全班在操场拍一张跳起来的照片。'})[box.dataset.paper]||'愿明年此时，记得今天想去的地方。';Q('footer',box).textContent='—— '+(Q('#authorInput').disabled||Q('#anonBtn').getAttribute('aria-pressed')==='true'?'匿名':Q('#authorInput').value.trim()||'未署名')}
document.addEventListener('input',paint);document.addEventListener('click',()=>setTimeout(paint,80));paint()


let choices=['米宣','竹青','桃笺'];let nav=document.createElement('section');box.append(nav);function choose(i){
  if (box.dataset.paper != null && box.dataset.paper != i && document.documentElement.dataset.motion!=='reduced' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    box.animate([{translate:'0 0'},{translate:'3% -9%',rotate:'5deg',offset:.42},{translate:'0 0'}],{duration:590,easing:'ease-in-out'})
  }
  Q('.hero-inner').dataset.paper=i
  box.dataset.paper=i;paint()
  document.dispatchEvent(new Event('scenechange'))
  A('button',nav).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))}choices.forEach((name,i)=>{let b=document.createElement('button');b.textContent=name;nav.append(b);b.onclick=()=>{choose(i);localStorage.paper34=i}});const paperParam = new URLSearchParams(location.search).get('paper')
const initial = Number(paperParam ?? localStorage.paper34)
choose(choices[initial] ? initial : 0)
// Show the paper samples before someone starts writing, without saving temporary choices.
if (localStorage.paper34 == null && !Q('#wishText').value && !Q('#authorInput').value) {
  const cycle = setInterval(()=>{
    if (document.hidden || document.documentElement.dataset.motion==='reduced' ||
        matchMedia('(prefers-reduced-motion: reduce)').matches || box.getBoundingClientRect().bottom < 0) return
    choose((Number(box.dataset.paper)+1)%choices.length)
  },5400)
  for (const type of ['pointerdown','focusin','keydown','input','click']) {
    document.addEventListener(type,()=>clearInterval(cycle),{capture:true,once:true})
  }
}

})()