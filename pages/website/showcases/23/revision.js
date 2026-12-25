(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

let box=panel('.hero__lede','<button>账号没开通</button><button>不清楚流程</button><button>找导师</button><a></a>','afterend')
A('button',box).forEach((b,i)=>b.onclick=()=>{A('button',box).forEach(x=>x.setAttribute('aria-pressed',x===b));box.dataset.prep=['带上工号、系统名和报错截图，遮住口令与验证码。','先写清事项、截止日和审批人，方便一次确认。','第一次约谈可以带上本周目标和一个具体卡点。'][i];let a=Q('a',box);a.href=['#systems','#matrix','#mentors'][i];a.textContent=['查对应系统的登录和权限入口 →','先按事项确认办理路径 →','查看导师分工与联系方式 →'][i]});Q('button',box).click()


box.insertAdjacentHTML('afterbegin','<input type=search placeholder="搜索权限、流程、导师" aria-label="查找入职帮助">');Q('input',box).oninput=e=>{let a=A('button',box);a.forEach((b,i)=>b.hidden=!(b.textContent+['权限登录系统密码','事项办理报销请假','联系人指导分工'][i]).includes(e.target.value.trim()));let match=a.find(b=>!b.hidden);Q('a',box).hidden=!match;if(match)match.click();e.target.placeholder=match?'搜索权限、流程、导师':'没有匹配项';box.dataset.empty=match?'':'无匹配入口，请换个关键词'}

})()