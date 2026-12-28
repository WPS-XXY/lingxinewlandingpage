const $=s=>document.querySelector(s),mini=window.frameElement?.dataset.motionCover==='1',reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const days=[
 ['平江路','沿河入城','从白墙黛瓦间，走到一座石桥上。','#a8371e','#eab087',
 [['09:00','从平江路南端沿河向北。过小桥后换到对岸，回望临水人家。','从住处走到最近的一座小桥，沿河走一小段就折返，不必走完全街。','在住处附近吃苏式汤面，待雨小些再沿河出门。石桥路滑，避免上下台阶。'],
 ['11:00','走到中张家巷，参观中国昆曲博物馆，留意古戏台。','选临河茶馆坐下休息，午餐安排在住处附近，下午留出午休。','如中国昆曲博物馆当天开放，沿巷前往看戏台与戏服。闭馆时改去附近茶馆。'],
 ['16:00','回到河边，选一间评弹茶馆，提前问清场次和茶位费。','就近听一场评弹，散场后原路回住处。','提前订好室内评弹场次，夜间不走湿滑石板小巷。']]],
 ['拙政园','亭前听荷','隔着一扇圆窗，看水榭和荷塘。','#206047','#99c5b1',
 [['08:00','从平江路北端前往东北街，按预约时段入园。先到中部水池看远香堂。','打车到景区允许停车的最近下客点。向工作人员确认平缓路线，优先看中部水景。','若开放且天气适宜，从入口沿有顶廊道赏雨。遇暴雨暂停入园。'],
 ['10:00','沿池边看荷风四面亭，再去西部的与谁同坐轩。','在远香堂附近坐看池景，省去西部绕行和登假山，预留返程体力。','优先在远香堂等有遮蔽的位置看水景，不上假山、不走窄桥。'],
 ['14:00','有苏州博物馆本馆预约就沿东北街前往参观，否则回平江路休息。','用过午餐后乘车回住处休息，傍晚再出门。','预约到苏州博物馆本馆就按时入场；没有预约可改到住处附近体验苏绣。']]],
 ['虎丘','塔影入山','抬头看古塔，沿山塘河慢慢回城。','#91432a','#e3b65d',
 [['08:30','乘车到虎丘南门，从断梁殿沿步道上行，途中注意石阶。','乘车到南门，先问询当天观光车线路与停靠点。若需走太多台阶，改在山塘河边看塔。','雨中不登山。改去苏州丝绸博物馆，出发前核对开馆安排。'],
 ['10:30','在千人石一带看剑池，再上行近看云岩寺塔的倾斜角度。','选山下平缓路段远看云岩寺塔，在出口附近歇脚，不安排登顶。','室内看织机和丝绸纹样，如遇闭馆，改去有预约的室内手作体验。'],
 ['14:00','乘车到山塘街附近，短逛后回住处取行李。离苏前留足去车站的时间。','午餐后直接回住处取行李，提前叫车，避开山塘街人流。','回住处附近午餐与取行李。雨天路慢，提早出发去车站。']]]
]
const stage=$('#stage'),panel=$('dialog'),pills=[...document.querySelectorAll('#pills button')]
let day=Number(new URLSearchParams(location.search).get('day'))||0,mode=0,all=false,engine,timer,start,active=false
if(!days[day])day=0
function stop(){active=true;clearInterval(timer)}
function show(n,animate=true){
 day=(n+3)%3
 const [spot,name,line,tone,back]=days[day]
 document.body.style.setProperty('--tone',tone);document.body.style.setProperty('--back',back)
 document.body.dataset.day=day
 $('h1').textContent=['壹','贰','叁'][day]+' · '+name
 $('#poem').textContent=line;$('#count').innerHTML='0'+(day+1)+' <small> / 03</small>'
 ;[...$('#days').children].forEach((b,i)=>b.setAttribute('aria-current',day===i))
 if(animate&&engine)engine.show(day)
 if(!reduce&&!mini)$('h1').animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:460})
}
days.forEach(([spot],i)=>{const b=document.createElement('button');b.textContent=spot;b.onclick=()=>{stop();show(i)};$('#days').append(b)})
document.querySelectorAll('.arrow').forEach((b,i)=>b.onclick=()=>{stop();show(day+(i?1:-1))})
$('#again').onclick=()=>{stop();show(day)}
function render(){
 $('h2').textContent=all?'三天怎么走':'第'+['一','二','三'][day]+'天 · '+days[day][0]
 $('#routes').innerHTML=days.map(([spot,,,tone,,rows],i)=>!all&&i!==day?'':'<section class="route">'+(all?'<h3>0'+(i+1)+'　'+spot+'</h3>':'')+rows.map(row=>'<p><time>'+row[0]+'</time><span>'+row[mode+1]+'</span></p>').join('')+'</section>').join('')
 pills.forEach((b,i)=>b.setAttribute('aria-pressed',mode===i))
 $('#all').textContent=all?'只看今日':'展开三日'
 $('.inside').scrollTop=0
}
function openPlan(value){stop();all=value;render();panel.showModal()}
$('#plan').onclick=()=>openPlan(true);$('#view').onclick=()=>openPlan(false)
$('#all').onclick=()=>{all=!all;render()}
$('#close').onclick=()=>panel.close()
panel.onclick=e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close()}
pills.forEach((b,i)=>b.onclick=()=>{mode=i;render()})
$('#save').onclick=()=>{
 const name='苏州三日 · '+pills[mode].textContent
 const txt=days.map(([spot,,,,,rows],i)=>'第'+(i+1)+'天　'+spot+'\n'+rows.map(r=>r[0]+'　'+r[1+mode]).join('\n')).join('\n\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+name+'\n\n'+txt+'\n\n'+$('.note').textContent],{type:'text/plain;charset=utf-8'}));a.download=name+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1600)
}
stage.onpointerdown=e=>{stop();start=e.clientX;stage.setPointerCapture(e.pointerId)}
stage.onpointermove=e=>{if(start!=null)engine?.rotate(Math.max(-.5,Math.min(.5,(e.clientX-start)/innerWidth*1.8)))}
stage.onpointerup=e=>{if(start==null)return;let delta=e.clientX-start;start=null;engine?.rotate(0);if(Math.abs(delta)>Math.min(innerWidth*.24,170))show(day+(delta<0?1:-1));else if(Math.abs(delta)<5)openPlan(false)}
stage.onpointercancel=()=>{start=null;engine?.rotate(0)}
onkeydown=e=>{if(!panel.open&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();stop();show(day+(e.key==='ArrowRight'?1:-1))}}
show(day,false)
const initialPicture=new Image()
initialPicture.src='day'+day+'.webp';initialPicture.alt=''
initialPicture.style.cssText='position:absolute;inset:0;pointer-events:none'
if(!mini)stage.append(initialPicture)
import('./book.js?v=fold3').then(({build})=>{engine=build(stage,mini,reduce,day);initialPicture.remove()}).catch(error=>{console.warn(String(error));
 const img=new Image();img.alt='苏州立体旅行书';stage.replaceChildren(img)
 engine={show(n){img.src='day'+n+'.webp';if(!reduce)img.animate([{scale:'.8',opacity:.2},{scale:'1',opacity:1}],{duration:600})},rotate(){}}
 engine.show(day);$('#hint').textContent='左右滑动翻页'
}).finally(()=>{
 document.body.dataset.ready='yes'
 dispatchEvent(new Event('tour-ready'))
 if(mini&&!reduce&&!active)timer=setInterval(()=>{if(!document.hidden)show(day+1)},4950)})
