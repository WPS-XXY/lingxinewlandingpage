(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.stage-actions','<button>进入全屏夜读 ↗</button>'),d=document.createElement('dialog');d.className='night33';d.innerHTML='<img alt=""><small></small><strong></strong><div><button>上一句</button><button>换一句</button><button>收藏</button><button>退出</button></div>';document.body.append(d)
function paint(){Q('strong',d).textContent=Q('#stage-quote-text').textContent;Q('small',d).textContent=Q('#stage-song').textContent+'　'+Q('#stage-artist').textContent;Q('img',d).src=Q('#film-img').src;A('button',d)[2].textContent=Q('#btn-fav').textContent.trim()}
let stamp=document.createElement('small');stamp.className='filmStamp';d.append(stamp);function mark(){stamp.textContent='夜间放映　/　'+Q('#stage-quote-text').textContent.replace(/[，。！？、\s「」]/g,'').length+' 字　·　'+(Q('#btn-fav').textContent.includes('已收藏')?'已收入收藏':'夜读中')}
new MutationObserver(mark).observe(Q('#stage'),{childList:true,subtree:true});mark()
Q('button',box).onclick=()=>{paint();d.showModal()};A('button',d).forEach((b,i)=>b.onclick=()=>{if(i===3)return d.close();Q(['#btn-prev','#btn-next','#btn-fav'][i]).click();paint()});new MutationObserver(()=>{if(d.open)paint()}).observe(Q('.hero'),{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['src']})


let play=document.createElement('button'),timer;A('button',d)[3].before(play);function autoplay(on){clearInterval(timer);timer=on?setInterval(()=>Q('#btn-next').click(),8000):null;play.textContent=on?'暂停轮播':'自动换句';play.setAttribute('aria-pressed',on)}play.onclick=()=>autoplay(!timer);d.onclose=()=>autoplay(false);autoplay(false)

})()