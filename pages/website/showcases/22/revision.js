(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.foreword','','beforeend')
watch('#sceneName',()=>{let i=['新同事的第一站','校园宣讲会','候选人面试','新员工入职'].indexOf(Q('#sceneName').textContent.trim()),rows=[[['全年入职',186],['其中校招',74]],[['简历',4200],['面试',620],['录用通知',96],['入职',74]],[['原面试轮次',5],['调整后',3]],[['试用期通过率',94],['校招通过率',97]]][Math.max(0,i)];box.innerHTML=rows.map(([k,v])=>'<div>'+k+'<i style="width:'+v/(i===3?100:rows[0][1])*100+'%"></i><b>'+money(v)+(i===3?'%':'')+'</b></div>').join('')+'<strong>'+['校招 74 人，其他渠道 112 人 · 校招占 39.8%','简历到面试 14.8% · 录用通知到入职 77.1%','面试减少两轮，平均招聘周期缩短 26.9%','校招通过率高出整体 3 个百分点'][Math.max(i,0)]+'</strong>'})


})()