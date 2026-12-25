(()=>{
const $=s=>document.querySelector(s), words=['accept','adapt','abandon'];
const rounds=[['With no funds left, we had to ___ the plan.',2,'abandon the plan · 放弃计划'],['Can you ___ to a new routine?',1,'adapt to a routine · 适应新的日程'],['I gladly ___ your invitation.',0,'accept an invitation · 接受邀请'],['Some birds ___ well to city life.',1,'adapt to city life · 适应城市生活'],['We cannot ___ late applications.',0,'accept applications · 接受申请'],['The crew had to ___ the sinking ship.',2,'abandon ship · 弃船'],['Please ___ my sincere apologies.',0,'accept apologies · 接受道歉'],['We need to ___ the story for film.',1,'adapt for film · 改编成电影'],['Never ___ your dream of exploring space.',2,'abandon a dream · 放弃梦想']]
const icon=d=>'<svg width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'
const arrow=icon('M4 12h16m-7-7 7 7-7 7')
function init(){
 const banner=$('main>section.bg-hw-green-dark:has(h1)')
 if(banner&&!banner.querySelector('.horizon')){
  banner.classList.add('inner-sky')
  const view=document.createElement('div')
  view.className='horizon'
  view.innerHTML=landscape()
  banner.prepend(view)
 }
 const hero=$('.hero')
 if(!hero||hero.querySelector('.sky'))return
 const deck=document.createElement('div')
 deck.className='sky'
 deck.innerHTML=`<div class="horizon"></div><div class="intro">
 <div class="lead">
 <svg class="plane" viewBox="0 0 230 116" aria-hidden="true">
 <path d="M4 64Q70 87 103 57C127 32 100 14 87 34S103 91 166 44" stroke="white" fill="none" stroke-width="2.8" stroke-dasharray="6 6"/>
 <g><path d="M134 31L214 9L184 72L166 45Z" fill="white"/><path d="M161 42L214 9L169 51L166 64Z" fill="#6f99ec"/><path d="M166 64L176 58L169 51Z" fill="#10479a"/></g></svg>
 <h1>每天 <em>20 词<svg viewBox="0 0 180 14" aria-hidden="true"><path d="M3 11Q75 -2 177 8" stroke="#ffbf27" stroke-linecap="round" stroke-width="6" fill="none"/></svg></em>，<br>用例句记单词</h1>
 <p>四级核心 · 考研高频</p>
 <div class="actions"><button class="launch">翻卡自测 ${arrow}</button><button class="switch-deck">${icon('M6 5l-2 .5a2 2 0 0 0-1.6 2.4L5 20a2 2 0 0 0 2.4 1.5l9-1.8 M10 3h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2V5q0-2 2-2M12 7h5m-5 4h3')}切换词库</button></div></div>
 <div class="stack"><section class="revision" aria-label="例句填空"></section></div></div></div>`
 hero.querySelector('div.hero-wrap.relative').before(deck)
 $('.horizon').innerHTML=landscape()
 $('.switch-deck').onclick=()=>$('#start').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 $('.launch').onclick=()=>$('.hero header .btn-go').click()
 const box=$('.revision')
 const hints=['钱已经用完，计划还能继续吗？','这里说的是让自己习惯新的作息。','gladly 表明我很乐意赴约。','想想鸟儿如何习惯城市生活。','这里讲的是能不能收下逾期申请。','船正在下沉，船员需要离开。','道歉的人希望对方收下歉意。','把故事变成电影，需要改写内容。','即使遇到困难，也要坚持梦想。']
 let i=0,score=0
 function show(){
  let [sentence,key,note]=rounds[i],first=true,done=false
  box.innerHTML=`<div class="rail"><b>${icon('M5 4h14v16H5z M3 8h4m-4 4h4m-4 4h4m3-7h5m-5 4h3')} 选词填空</b><span>${String(i+1).padStart(2,'0')} <small>/ 09</small></span></div>
  <div class="steps">${rounds.map((_,n)=>'<i class="'+(n<=i?'on':'')+'"></i>').join('')}</div>
  <div class="phrase" lang="en">${sentence.replace('___','<span aria-label="blank"></span>')}</div>
  <div class="choices">${words.map((w,n)=>'<button aria-keyshortcuts="'+(n+1)+'"><kbd>'+(n+1)+'</kbd>'+w+'</button>').join('')}</div>
  <output aria-live="polite">选出最合适的单词<button class="hint">${icon('M9 17h6m-5 4h4m-5-7C2 8 8 3 12 3s10 5 3 11')}提示</button></output>`
  let out=box.querySelector('output')
  out.querySelector('.hint').onclick=()=>{out.textContent=hints[i]}
  box.querySelectorAll('.choices button').forEach((btn,k)=>btn.onclick=()=>{
   if(done)return
   if(k!==key){
    first=false;btn.classList.add('miss')
    out.textContent=words[k]+' 意为“'+['接受',i===7?'改编':'适应','放弃'][k]+'”，试试表示“'+['接受',i===7?'改编':'适应','放弃'][key]+'”的词。'
    return
   }
   done=true;score+=Number(first)
   $('.phrase span').textContent=words[k];btn.classList.add('hit')
   box.querySelectorAll('button').forEach(b=>b.disabled=true)
   out.innerHTML='<span>'+note+'<small>首次答对 '+score+' / '+(i+1)+'</small></span><button>'+(i===8?'再练一轮':'下一句')+' →</button>'
   out.querySelector('button').onclick=()=>{i=(i+1)%9;if(!i)score=0;show()}
  })
 }
 show()
}
 document.addEventListener('keydown',e=>{
  const box=$('.revision');if(!box)return
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||$('.fixed.inset-0')||e.target.closest('input,textarea,select,[contenteditable]'))return
  let r=box.getBoundingClientRect()
  if(r.bottom<100||r.top>innerHeight-100)return
  if(/^[123]$/.test(e.key))box.querySelectorAll('.choices button')[+e.key-1].click()
  if(e.key==='Enter'&&!e.target.closest('button,a'))box.querySelector('output button:not(.hint)')?.click()
 })
function landscape(){
 let seed=58,rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const tree=(x,y,k)=>`<g transform="translate(${x},${y}) scale(${k})"><path d="M0 8V-22" stroke="#284646" stroke-width="4"/><path d="M0 0Q-21 2-10-50Q-3-100 3-94Q10-82 12-46T0 0" fill="#14685e"/><path d="M-8 -7Q-17-30 1-94L-2-52L1-58L-5-20Z" fill="#60ad57"/></g>`
 return `<svg viewBox="0 0 1440 850" preserveAspectRatio="none" aria-hidden="true">
 <defs>
 <linearGradient id="water" x2="0" y2="1"><stop stop-color="#68cde9"/><stop offset="1" stop-color="#208cc5"/></linearGradient>
 <linearGradient id="grass" x2=".12" y2="1"><stop stop-color="#d2e979"/><stop offset=".4" stop-color="#92cc52"/><stop offset="1" stop-color="#349b61"/></linearGradient>
 <g id="cloud" fill="#fff"><path d="M-60 0Q-45-16-16-13Q-2-52 36-42C60-139 173-140 193-62Q216-68 234-42Q305-41 311-8L355 0Z"/><path opacity=".66" d="M-124 5H359L238 11H-64Z"/></g>
 </defs>
 <g opacity=".87" class="clouds"><use href="#cloud" transform="translate(-117 241) scale(.76)"/><use href="#cloud" transform="translate(1185 235) scale(1.27)"/><use href="#cloud" transform="translate(620 320) scale(.49)"/><use href="#cloud" transform="translate(403 112) scale(.24)"/></g>
 <g fill="#fff" opacity=".91"><use href="#cloud" transform="translate(443 560) scale(1.2)"/><use href="#cloud" transform="translate(135 547) scale(.78)"/><use href="#cloud" transform="translate(1318 506) scale(1.28)"/></g>
 <path fill="#a5d9ef" d="M0 534L181 580L249 557L335 575L485 527L520 538L658 464L705 492L730 488L814 534L951 495L1440 495V675H0Z"/>
 <path fill="#f9fdff" d="M548 523L658 464L705 492L730 488L756 503L717 499L702 509L650 478L622 501L627 492L597 511L591 506Z"/>
 <path fill="#68b3df" d="M0 480Q164 577 321 591L399 583L533 620L679 543L764 529L882 551L1212 490L1440 441V694H0Z"/>
 <path fill="#398bbf" d="M0 535L435 620L532 645Q621 595 670 601L772 552L961 604L1440 509V730H0Z"/>
 <path fill="url(#water)" d="M0 645H1440V850H0Z"/>
 <g fill="#f0fcff">${repeat(100,()=>`<ellipse opacity="${rnd()*.85}" cx="${rnd()*1440}" cy="${646+rnd()*135}" rx="${3+rnd()*38}" ry="1.3"/>`)}</g>
 <path fill="#2d8b8d" d="M0 562Q280 593 452 669L0 678ZM1440 576L1054 688H1440Z"/>
 <path fill="#94ca50" d="M1440 623Q1345 653 842 805L1440 850Z"/>
 <path fill="url(#grass)" d="M0 598Q218 590 484 705T1113 866H0Z"/>
 <path fill="#fbe79d" d="M272 661Q155 685 283 713T510 850H672Q622 766 373 720T272 661"/>
 ${tree(153,643,.94)+tree(178,647,.63)+tree(339,679,1.17)+tree(367,686,.88)}
 <g transform="translate(202 601)"><path fill="#fff8da" d="M0 49V10L29-12L104 11V62Z"/><path fill="#f5bd8a" d="M58 12H105V62L58 56Z"/><path fill="#ec7041" d="M-7 15L23-18L83-12L114 22L54 16L24-11L2 15Z"/><path fill="#73534b" d="M18 51V27H33V53ZM71 28H81V42H71Z"/><path fill="#f87c44" d="M65-12V-24H74V-7Z"/></g>
 <path fill="#58ac52" d="M0 700Q405 846 895 774Q1160 724 1440 687V850H0Z"/>
 <path fill="url(#grass)" d="M302 850Q963 799 1440 685V850Z"/>
 ${repeat(390,()=>{let x=rnd()*1440,y=781+rnd()*96-103*Math.pow(Math.abs(x-705)/735,2),l=3+rnd()*22;return `<path d="M${x} ${y}l${l*.5} -${l}l-4 ${l}Z" fill="${rnd()<.5?'#c7e34c':'#238752'}" opacity=".65"/>`})}
 ${repeat(96,()=>{let x=rnd()*1440,y=809+rnd()*54-91*Math.pow(Math.abs(x-735)/735,2);return `<g transform="translate(${x} ${y}) rotate(${rnd()*45}) scale(${rnd()+.34})"><path d="M0 0V25" stroke="#367746" stroke-width="2"/><path d="M-6 0H6M0-6V6" stroke="#fffef1" stroke-width="7" stroke-linecap="round"/><circle r="3.7" fill="#ffc234"/></g>`})}
 </svg>`
}
new MutationObserver(init).observe($('#root'),{subtree:true,childList:true})
init()
})()
