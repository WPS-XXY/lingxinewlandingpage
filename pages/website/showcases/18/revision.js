(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.hero-copy','<div class="row33"><b>例会摘要</b>'+['月活','交付','风险'].map(x=>'<label><input type=checkbox checked> '+x+'</label>').join('')+'</div><aside></aside><textarea aria-label="会议发言稿" rows="4" readonly></textarea><button class="primary33">复制摘要</button>','beforeend'),t=Q('textarea',box),btn=Q('button',box)
box.onchange=()=>{t.value=['11 月活跃企业 12,840 家，目标完成率 107%。','13 项交付按期完成 12 项，按期率 92.3%，会上需确认剩余一项的交付日期。','12 月优先解决移动端激活率偏低和晚间响应偏慢。'].filter((_,i)=>A('input',box)[i].checked).join('\n');Q('aside',box).textContent=['12,840 家','按期 12 / 13 项','2 项待改进'].filter((_,i)=>A('input',box)[i].checked).join('　·　')||'请选择摘要内容';btn.disabled=!t.value;btn.textContent=t.value?'复制摘要 · 约 '+Math.ceil(t.value.length/4)+' 秒':'复制摘要'};box.onchange();btn.onclick=async()=>{try{await navigator.clipboard.writeText(t.value);btn.textContent='已复制'}catch{t.select()}}


})()