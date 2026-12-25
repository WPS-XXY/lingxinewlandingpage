(()=>{
const Q=(s,r=document)=>r.querySelector(s),A=(s,r=document)=>Array.from(r.querySelectorAll(s))
const esc33=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const panel=(at,html,pos='beforebegin')=>{const el=document.createElement('section');el.className='revision';el.innerHTML=html;Q(at).insertAdjacentElement(pos,el);return el}
const watch=(sel,fn)=>{const ob=new MutationObserver(fn);ob.observe(Q(sel),{subtree:true,childList:true,characterData:true});fn()}
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2})
const jump=el=>el.scrollIntoView({block:'center'})

function init(){if(!Q('.tour button'))return requestAnimationFrame(init)
let box=panel('.hero__sub','<strong></strong><button>雨天备选</button>','afterend'),i=Number(Q('.hero').dataset.day)-1,rain=false
box.insertAdjacentHTML('afterbegin','<select aria-label="同行人数">'+Array.from({length:8},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+' 人</option>').join('')+'</select>');Q('select',box).onchange=paint;function paint(){let n=+Q('select',box).value;
Q('.hero__meta--right').textContent='2026 春季版 · '+n+' 人同行'
const total=Number(Q('.hero__stats [data-bind="total"]').textContent.replace(/[^0-9.]/g,''))||2180
const dayCost=Number(A('[data-day-total]')[i]?.textContent.replace(/[^0-9.]/g,''))||[520,610,580,470][i]
Q('#groupEstimate').textContent=n+' 人全程约 ¥'+money(total*n)+'，人均 ¥'+money(total)+'。'
const go=Q('.hero__actions [data-goto-day]')
go.dataset.gotoDay=i+1
go.textContent='查看第'+('一二三四'[i])+'天行程'
Q('.hero__title').innerHTML='大理 · 第'+('一二三四'[i])+'天<br><em>'+['古城落日','喜洲稻田','洱海日出','古城早市'][i]+'</em>';Q('.hero__sub').textContent=(rain?['南门避雨，步行到博物馆，傍晚在书店看街景。','避开泥泞田埂，去白族民居看木雕和彩绘，再尝热破酥粑粑。','取消海边骑行，沿东岸乘车到双廊，在临海茶室看雨。','改逛有顶菜场，吃一碗饵丝，留足前往车站的时间。']:['午后进南门，沿复兴路步行到五华楼，日落前往西看苍山。','上午乘车到喜洲，先逛四方街，再从村口步行去稻田。','日出前到才村码头看东边天光，早餐后乘车去双廊。','从北门市场开始，沿街吃饵块和乳扇，午饭前回住处取行李。'])[i];Q('strong',box).textContent='当天 ¥'+money(n*dayCost)+'　／　全程 ¥'+money(total*n);box.dataset.trip=rain?'雨天 · 行前确认场馆开放时间，留足转场余量':['南门　—　复兴路　—　五华楼','四方街　—　村口　—　田埂外步道','才村码头　—　早餐　—　双廊','北门市场　—　住处取行李　—　车站'][i];Q('button',box).textContent=rain?'查看原路线':'雨天备选'}
Q('.tour').addEventListener('tourchange',e=>{i=e.detail;paint()});A('.tour button').forEach((b,j)=>b.addEventListener('click',()=>{i=j;paint()}));Q('button',box).onclick=()=>{rain=!rain;paint()};paint()}init()


})()