(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.hero-deck','<button>离线办公</button><button>移动采集</button><button>现场巡检</button><strong></strong><output></output><a href="#matrix">对照三类终端参数 ↘</a>')
A('button',box).forEach((b,i)=>b.onclick=()=>{A('button',box).forEach(x=>x.setAttribute('aria-pressed',x===b));box.dataset.test=['检查项　引用页码 / 断网可用性 / 首次响应','检查项　金额误差 / 漏行数 / 重拍次数','检查项　视野遮挡 / 佩戴压感 / 续航'][i];Q('strong',box).textContent=['优先验证电脑的离线能力','先验证手机的端侧识别','先试戴眼镜，再看算力'][i];Q('output',box).textContent=['断网导入一份长文档，检查能否完成检索、引用和摘要。','用同一份票据在弱光下连续拍摄，记录识别错误与耗时。','在一个完整班次里，记录双手操作时的视野遮挡、续航和误触。'][i]});Q('button',box).click()


let checks=[[],[],[]],f=document.createElement('fieldset');Q('output',box).after(f);function draw(i){f.innerHTML=[['断网检索','核对引用','导出摘要'],['弱光拍摄','复核错字','记录耗时'],['视野无遮挡','续航达标','检查误触']][i].map((x,j)=>'<label><input type=checkbox '+(checks[i][j]?'checked':'')+'> '+x+'</label>').join('');f.onchange=()=>checks[i]=A('input',f).map(x=>x.checked)}A('button',box).forEach((b,i)=>b.addEventListener('click',()=>draw(i)));draw(0)

})()