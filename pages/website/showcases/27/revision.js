(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('#ticketForm','<strong></strong><select aria-label="故障现象"></select><button>加入故障描述</button>'),t=Q('#desc')
function refresh(){let k=Q('input[name=type]:checked')?.value||'pc',x={pc:['电脑无法开机？先确认电源指示灯是否亮起。','电脑无法开机，电源指示灯状态为'],net:['请确认同一工位附近的同事能否联网。','无法连接办公网络，受影响的工位有'],door:['请核对门区与授权时间，无需填写门禁卡号。','刷卡后门禁未开启，读卡器提示'],device:['请记下设备型号和报错代码。','办公设备无法使用，型号及报错为']}[k];let s=Q('select',box);if(s.dataset.type!==k){s.dataset.type=k;s.innerHTML=['手动描述',...({pc:['不亮','持续闪烁','常亮但黑屏'],net:['仅本机','同排多台','全楼层'],door:['无响应','权限不足','授权过期'],device:['打印机卡纸','投影仪无信号','扫描仪离线']})[k]].map(v=>'<option>'+v+'</option>').join('')}Q('strong',box).textContent=x[0];box.dataset.ask=({pc:'若有焦味，请停止通电并联系维修人员。',net:'注明有线或无线，以及最后一次正常联网时间。',door:'写明楼层、门区和刷卡时间。',device:'附上设备编号，截图前遮住文档内容。'})[k]||'请注明首次出现的时间与影响范围。';Q('button',box).onclick=()=>{Q('input[value='+k+']').click();let fragment=s.selectedIndex?x[1]+s.value:x[1];if(!t.value.includes(fragment))t.value=(t.value?t.value+'\n':'')+fragment;t.value=t.value.slice(0,200);t.dispatchEvent(new Event('input',{bubbles:true}));t.focus()}}document.addEventListener('change',refresh);refresh()


})()