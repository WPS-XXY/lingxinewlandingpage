;(()=>{let box=document.createElement('div');box.className='pad';document.querySelector('.answer-zone').after(box);let input=document.querySelector('#answer-input')
for(let k of '123456789⌫0✓'){let b=document.createElement('button');b.textContent=k;b.onclick=()=>{if(input.disabled)return;if(k==='✓')return input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));input.value=k==='⌫'?input.value.slice(0,-1):(input.value+k).slice(0,3)};box.append(b)}})()
;(()=>{
 const board=document.createElement('aside');board.className='orchard';document.querySelector('#app').prepend(board)
 board.innerHTML='<div class="crates"></div><strong></strong>'
 const berry='<svg viewBox="0 0 90 100"><path fill="#ac281c" d="M6 36Q10 12 46 18Q90 13 85 52Q65 100 43 96Q19 94 6 49Z"/><path fill="#ff5034" d="M6 36Q10 12 46 18Q87 17 81 48Q61 91 41 89Q18 86 6 49Z"/><path fill="#9aba32" stroke="#456019" stroke-width="2" d="M43 17Q33 2 14 6L32 22L12 31L40 29L45 43L54 27L81 34L63 18L77 4L51 14L43 1Z"/><ellipse rx="6" ry="10" cx="20" cy="43" fill="#ff9870"/>'+[[33,43],[58,42],[24,57],[46,57],[66,56],[38,73],[54,70]].map(([x,y])=>'<ellipse fill="#ffe689" rx="2" ry="4" cx="'+x+'" cy="'+y+'"/>').join('')+'</svg>'
 function paint(a,b){board.firstChild.innerHTML=Array.from({length:a},(_,i)=>'<div style="--i:'+i+'">'+berry.repeat(b)+'</div>').join('');board.lastChild.textContent=a+' 排　×　每排 '+b+' 颗';board.style.setProperty('--fruit',Math.min(130,430/a,585/b)+'px')}
 window.harvest=paint;paint(3,4);let flip=false;setInterval(()=>{if(document.querySelector('#screen-start.active')&&!document.querySelector('.crates .counted')){flip=!flip;paint(flip?4:3,flip?3:4)}},3700)
})()

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
$('.crates').onclick=e=>{let row=e.target.closest('.crates>div');if(!row)return;let rows=all('.crates>div'),n=rows.indexOf(row)+1,b=row.querySelectorAll('svg').length;if(row.classList.contains('counted')&&!rows[n]?.classList.contains('counted'))n=0;rows.forEach((r,i)=>r.classList.toggle('counted',i<n));$('.orchard strong').textContent=n?'数到第 '+n+' 排　'+Array(n).fill(b).join(' + '):rows.length+' 排　×　每排 '+b+' 颗'}
})()

;(()=>{
const tray=document.querySelector('.crates');
function label(){Array.from(tray.children).forEach((row,i)=>{row.dataset.count=(i+1)*row.querySelectorAll('svg').length;row.title='点到这一排，看看一共有多少颗'})}
new MutationObserver(label).observe(tray,{childList:true});label()
})()
