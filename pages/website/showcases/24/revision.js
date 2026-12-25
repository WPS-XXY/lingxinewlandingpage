(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('#qBody','<label><b></b><textarea maxlength="300" rows="2" placeholder="选填，可在最后一题继续编辑"></textarea></label>','afterend'),t=Q('textarea',box)
function sync(){let a=window.survey33();box.hidden=!Q('#starGroup');Q('b',box).textContent=!a.stars?'哪一次使用让你印象最深？':a.stars<4?'当时想做什么，卡在了哪一步？':'哪项功能最值得保留？';t.placeholder=!a.stars?'例如，上一次在什么场合使用？':a.stars<4?'可以写下操作步骤、实际结果和预期结果':'可以写下它帮你省去了哪一步';box.dataset.level=a.stars||0;if(t!==document.activeElement)t.value=a.suggestion||''}watch('#qBody',sync);document.addEventListener('click',sync);document.addEventListener("keydown",()=>setTimeout(sync,30));t.oninput=()=>window.survey33(t.value);t.onkeydown=e=>e.stopPropagation()


let count=document.createElement('output'),review=document.createElement('div');box.append(count);review.className='reviewScore';box.before(review)
function check(){let a=window.survey33();count.textContent='还可填写 '+(300-t.value.length)+' 字';review.hidden=!Q('#suggestionInput');review.textContent='满意度 '+a.stars+' 星　·　功能 '+a.features.length+' 项　·　问题 '+a.pains.length+' 项　·　推荐度 '+a.nps+' 分'}
t.addEventListener('input',check);watch('#qBody',check)

})()