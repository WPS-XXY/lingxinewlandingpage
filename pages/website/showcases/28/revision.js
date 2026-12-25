(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.hero-description','<button>下班后</button><button>工作日白天</button><button>周末</button><div></div>'),k=1
function draw(){let list=window.events33().filter(x=>([0,6].includes(new Date(x.date+'T12:00').getDay())?2:parseInt(x.time)>=18?0:1)===k);A(':scope > button',box).forEach((b,i)=>{b.setAttribute('aria-pressed',i===k);b.onclick=()=>{k=i;draw()}});box.dataset.tally=list.length+' 场活动　/　已登记 '+list.filter(x=>x.mine).length+' 场';Q('div',box).innerHTML=list.map(x=>'<button><time>'+x.date.slice(5)+'　'+x.time+'</time><b>'+esc33(x.title)+'</b><small>'+(x.mine?'已登记':'查看场次')+' ↗</small></button>').join('')||'暂无场次';A(':scope > div button',box).forEach((b,i)=>{let x=list[i],a=document.createElement('a'),times=x.time.match(/\d\d:\d\d/g);b.onclick=()=>window.join33(x.id,b);if(times?.length!==2)return;let stamp=t=>x.date.replaceAll('-','')+'T'+t.replace(':','')+'00';let rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Office//Calendar//ZH','BEGIN:VEVENT','UID:'+x.id+'-'+x.date+'@office.local','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;TZID=Asia/Shanghai:'+stamp(times[0]),'DTEND;TZID=Asia/Shanghai:'+stamp(times[1]),'SUMMARY:'+x.title,'END:VEVENT','END:VCALENDAR',''];a.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(rows.join('\r\n'));a.download=x.title+'.ics';a.textContent='下载日历 ↓';a.ariaLabel=x.title+' 下载日历';b.after(a)})}watch('[data-total-remaining]',draw)


})()