;(()=>{
 const start=document.querySelector('#view-start')
 start.insertAdjacentHTML('afterbegin','<h2>口算冲刺</h2><div id="modes"><button class="selected">混合</button><button>凑十法</button><button>破十法</button></div>')
 let art=document.createElement('aside')
 art.id='ten';document.querySelector('.stage').prepend(art)
 window.mode10=0
 function frame(a,b,minus){
 let split=minus?10:Math.min(10,a)
 art.innerHTML='<strong>'+a+(minus?' − ':' + ')+b+'</strong><div>'+Array.from({length:20},(_,i)=>'<i class="'+(minus?i>=a?'':i>=10-b&&i<10?'gone':i>=10?'extra':'full':i<a?'full':i<a+b?'extra':'')+'" style="--d:'+i*28+'ms"></i>').join('')+'</div><p>'+(minus&&a>10&&b<10&&a-b<10?'先从 10 中减去 '+b+'，再加上 '+(a-10):!minus&&a<10&&a+b>=10?'先拿出 '+(10-split)+' 个，和 '+a+' 凑成 10':minus?'划去 '+b+' 个，还剩多少？':'两种颜色合起来有多少个？')+'</p>'
 if(minus&&!(a>10&&b<10&&a-b<10)){art.querySelectorAll('i').forEach((el,i)=>el.className=i>=a?'':i>=a-b?'gone':'full')}
 }
 window.showTen=frame
 const demo=()=>window.mode10===2?frame(14,7,true):frame(8,5,false)
 document.querySelectorAll('#modes button').forEach((btn,i)=>btn.onclick=()=>{document.querySelector('#modes .selected').classList.remove('selected');btn.classList.add('selected');window.mode10=i;demo()})
 demo();setInterval(()=>{if(start.getClientRects().length&&!art.classList.contains('mind')&&!art.contains(document.activeElement))demo()},4800)
})()

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
let ten=$('#ten');ten.onclick=e=>{if(e.target.closest('#ten>div'))ten.classList.toggle('mind')};new MutationObserver(()=>{ten.classList.remove('mind');ten.querySelector('div').title='点击遮住十格板'}).observe(ten,{childList:true});ten.querySelector('div').title='点击遮住十格板'
})()

;(()=>{
const frame=document.querySelector('#ten');
function bind(){let box=frame.querySelector('div');box.tabIndex=0;box.setAttribute('role','button');box.setAttribute('aria-label','遮住或展开十格板');box.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();box.click()}}}
bind();new MutationObserver(bind).observe(frame,{childList:true})
})()
