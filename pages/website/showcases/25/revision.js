(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.hero.container','<div class="row33"><b>查找空档</b><select aria-label="人数">'+[6,12,20,40,60].map(n=>'<option value="'+n+'">'+n+' 人</option>').join('')+'</select><select aria-label="时长"><option value="1">1 小时</option><option value="2">2 小时</option></select><select aria-label="设备"><option value="">不限设备</option><option>视频会议</option><option>白板</option><option>无线投屏</option><option>舞台</option><option>户外电源</option></select><output></output><button>核对时段 ↓</button></div><small>以排期表为准，登记不会锁定实际场地</small>','beforeend')
function find(){let [n,h]=A('select',box).map(s=>+s.value),x=window.room33(n,h,A("select",box)[2].value);Q('small',box).textContent=({'视频会议':'建议预留摄像头与麦克风联调时间','舞台':'提前确认搭台与撤场时间','户外电源':'雨天请先确认场地与供电安全','白板':'带好白板笔和板擦','无线投屏':'开会前先测试访客设备投屏'}[A('select',box)[2].value]||'以排期表为准')+' · 登记不会锁定实际场地';Q('output',box).textContent=x?x.text:'七天内没有符合条件的时段';Q('button',box).disabled=!x;Q('button',box).onclick=()=>{x.pick();jump(Q('#slot-grid'))}}box.onchange=find;watch('#slot-grid',find)


})()