// Only the miniature, non-interactive frames participate. No timers in the parent.
window.playCover = function(frame,id) {
 const w=frame.contentWindow,d=frame.contentDocument
 if(!d?.body || d.URL==='about:blank' || w.matchMedia('(prefers-reduced-motion: reduce)').matches) return
 const one=s=>d.querySelector(s), all=s=>Array.from(d.querySelectorAll(s))
 // Never inject a second design into a thumbnail. These cues only animate existing elements.
 const drift = {9:'#top .hero-art img',28:'#main .hero-photo img'}
 if (drift[id]) one(drift[id])?.animate([{scale:1},{scale:1.065}],{
   duration:7500,iterations:Infinity,direction:'alternate',easing:'ease-in-out'
 })
 const animate=(s,keys,ms,delay=0)=>all(s).slice(0,12).forEach((e,i)=>e.animate(keys,{duration:ms,iterations:Infinity,delay:i*delay,easing:'ease-in-out'}))
 const pulse=(s,color)=>animate(s,[{},{backgroundColor:color,offset:.13},{offset:.31},{}],5400,850)
 const grow=(s,axis='x')=>{for(let e of all(s))e.style.transformOrigin=axis==='x'?'left':'bottom';animate(s,[{scale:axis==='x'?'.15 1':'1 .15'},{scale:'1 1',offset:.26},{scale:'1 1',offset:.93}],6300,120)}
 const lift=(s,dy=18)=>animate(s,[{},{translate:'0 -'+dy+'px',rotate:'-2deg',offset:.14},{offset:.35},{}],6400,890)
 function cycle(ms,fn){let n=0;const step=()=>{if(frame.contentDocument!==d)return;fn(n++);w.setTimeout(step,Math.round(ms*1.28))};w.setTimeout(step,1150+(id%7)*135)}
 const pick=(s,i)=>{const a=all(s);a[i%a.length]?.click()}
 if(d.location.pathname.endsWith('/redo-book/index.html')){
   let typed=false
   const demo=()=>{
     if(frame.contentDocument!==d)return
     if(!typed){
       one('#work').value='∠ACD 是三角形的外角。\n先找和它不相邻的两个内角……'
       one('#reason').selectedIndex=1
     }else one('#check .primary')?.click()
     typed=!typed
     w.setTimeout(()=>{if(!typed&&frame.contentDocument===d)w.render();demo()},typed?2500:5400)
   }
   w.setTimeout(demo,1100)
 }
 switch(id){
 case 36:cycle(3600,n=>{const rows=all('.record:not(.ok)');rows[n%rows.length]?.click()});break
 case 39:cycle(3100,n=>{const names=all('.student.called,.student.current');if(!names.length)return;const i=(n+1)%names.length;one('#hero').textContent=names[i].textContent;const group=all('.group').indexOf(names[i].closest('.group'));all('#partners span').forEach((e,k)=>e.classList.toggle('now',k===group));names.forEach((b,j)=>{b.classList.toggle('called',j!==i);b.classList.toggle('current',j===i)})});break
 case 40:break // The pond animates independently until the learner answers.
 case 35:{
   // Trace each branch to its location without opening the source panel.
   cycle(2300,n=>{
     w.previewZone?.(n%5)
     const routes=all('#canvas g[opacity] > path[stroke-linejoin="round"]:last-child')
     const pin=one('#canvas [data-pin="'+n%5+'"] circle')
     if(!pin)return
     pin.animate([{r:'24px',opacity:.6},{r:'46px',opacity:0}],{duration:1550})
     const zone=pin.closest('[data-pin]')
     const area=pin.cloneNode()
     area.setAttribute('r','80')
     area.setAttribute('fill','none')
     area.setAttribute('stroke',pin.getAttribute('fill'))
     area.setAttribute('stroke-width','9')
     zone.prepend(area)
     area.animate([{r:'24px',opacity:1},{r:'85px',opacity:0}],{duration:1850}).onfinish=()=>area.remove()
     const route=routes[n%5]
     if(!route)return
     const trace=route.cloneNode()
     trace.setAttribute('stroke-width','5')
     trace.setAttribute('pathLength','100')
     trace.setAttribute('stroke-dasharray','22 110')
     route.after(trace)
     trace.animate([{strokeDashoffset:100},{strokeDashoffset:-22}],{duration:1450,easing:'ease-in-out'}).onfinish=()=>trace.remove()
   })
   break
 }
 case 44:cycle(4200,()=>{
   const subject=one('#subject')
   if(!subject?.options.length)return
   subject.selectedIndex=(subject.selectedIndex+1)%subject.options.length
   subject.dispatchEvent(new w.Event('change'))
   one('#chart')?.animate([{clipPath:'inset(0 96% 0 0)'},{clipPath:'inset(0)'}],{duration:750,easing:'ease-out'})
 });break
 case 1:cycle(2650,n=>pick('.queue button[data-id]',n));break
 case 2:pulse('#weekGrid .day-col','#ffe5bd');break
 case 3:cycle(2900,n=>{
 const row=all('.shelf label:not([hidden]) input')[(n+1)%4]
 row?.dispatchEvent(new w.FocusEvent('focusin',{bubbles:true}))
 });break
 case 4:cycle(3500,n=>pick('#presets button',[3,4,2][n%3]));break
 case 5:grow('.costRibbon div');cycle(2600,n=>{const e=one('.revision input');if(e){e.value=[40000,46000,50000][n%3];e.dispatchEvent(new w.Event('input',{bubbles:true}))}});break
 case 6:{
  // The animated totals re-render the handoff list on load. Keep the effect on the replacement rows.
  const style=d.createElement('style')
  style.textContent='@keyframes handoffFocus{0%,35%,100%{background-color:transparent}14%{background-color:#d9edcb}} .handoff{animation:handoffFocus 5.4s ease-in-out infinite}'+
   Array.from({length:6},(_,i)=>'.handoff:nth-child('+(i+1)+'){animation-delay:'+i*800+'ms}').join('')
  d.head.append(style)
  break
 }
 case 7:cycle(2100,n=>pick('.revision button',[5,8,11][n%3]));break
 case 8:lift('.subject-card',7);cycle(3000,n=>all('.revision button')[n%3]?.dispatchEvent(new w.Event('pointerover',{bubbles:true})));break
 case 9:cycle(3100,n=>pick('.revision>button:not(.memo)',n+1));break
 case 11:{
   // Wait until the study page has mounted the clock and the photograph.
   const start=(attempt=0)=>{
     if(frame.contentDocument!==d)return
     const timer=one('.timer33 button'),photo=one('.hero-photo img')
     if(!timer||!photo){if(attempt<40)w.setTimeout(()=>start(attempt+1),200);return}
     timer.click()
     photo.animate([{scale:1,filter:'brightness(1)'},{scale:1.09,filter:'brightness(1.25)'}],{
       duration:5900,iterations:Infinity,direction:'alternate',easing:'ease-in-out'
     })
   }
   start()
   break
 }
 case 10:cycle(1750,n=>pick('.split33 button',[3,4,5,4,3,2,1,2][n%8]));break
 case 12:cycle(2500,n=>{const next=one('.revision output button:not(.hint)');if(next)next.click();else pick('.revision .choices button',[2,1,0,1,0,2,0,1,2][Math.floor(n/2)%9])});break
 case 13:cycle(3300,n=>pick('.period__btn',[1,2,3,4,0][n%5]));break
 case 14:cycle(2900,n=>{pick('[data-period]',n+1);pick('[data-trend-type]',n+1)});break
 case 15:grow('.funnel-bar-track i');break
 case 16:cycle(2550,()=>{
   const select=one('.revision select')
   if(!select?.options.length)return
   select.selectedIndex=(select.selectedIndex+1)%select.options.length
   select.dispatchEvent(new w.Event('change',{bubbles:true}))
 });break
 case 17:cycle(2300,n=>{
   if(!w.city33?.length)return
   const city=w.city33[(n+1)%w.city33.length]
   w.loc33?.(city.id,false)
   const pin=one('#chinaMap .city-node[data-city="'+city.id+'"]')
   if(!pin)return
   pin.style.transformBox='fill-box'
   pin.style.transformOrigin='center'
   pin.animate([{scale:1},{scale:1.8},{scale:1}],{duration:1750,easing:'ease-out'})
 });break
 case 18:animate('.hero-visual img',[{scale:1},{scale:1.1},{scale:1}],16500);break
 case 19:animate('#top',[{backgroundPosition:'center,60% 40%'},{backgroundPosition:'center,60% 53%'},{backgroundPosition:'center,60% 40%'}],13800);cycle(3600,n=>pick('.revision button',n+1));break
 case 20:cycle(2900,n=>{let e=one('.revision input');if(!e)return;e.value=[65,90,42,20][n%4];e.dispatchEvent(new w.Event('input',{bubbles:true}))});break
 case 22:cycle(4200,()=>one('[aria-label="下一场景"]')?.click());break
 case 23:lift('.badge-card',10);break
 case 24:cycle(1400,n=>all('#starGroup button').forEach((b,j)=>b.classList.toggle('sample',j===[2,3,4,3][n%4])));break
 case 25:cycle(2550,n=>pick('.room-pick',n+1));break
 case 27:cycle(2800,n=>pick('#ticketForm .tile',(n+1)%4));break
 }
}

// Keep the visible scene when opening a live card. Do not persist an idle selection.
window.showcaseLink = function(src, frame) {
  if (!src) return src
  const target = new URL(src, location.href)
  if (target.origin !== location.origin) return src
  const page = frame?.contentDocument
  if (!page || page.location.pathname !== target.pathname) return src
  if (target.pathname.endsWith('/showcases/paper-tour/index.html')) {
    const day=page.body?.dataset.day
    if(day)target.searchParams.set('day',day)
  } else if (target.pathname.endsWith('/showcases/folio-folio/index.html')) {
    const shot=page.body?.dataset.shot
    if(shot)target.searchParams.set('shot',shot)
  } else if (target.pathname.endsWith('/showcases/33/index.html')) target.hash = page.location.hash
  else if (target.pathname.endsWith('/showcases/21/index.html')) {
    const day = page.querySelector('.hero')?.dataset.day
    if (day) target.searchParams.set('day',day)
  } else if (target.pathname.endsWith('/showcases/32/index.html')) {
    const quote = page.querySelector('#stage')?.dataset.quote
    if (quote) target.searchParams.set('quote',quote)
  } else if (target.pathname.endsWith('/showcases/34/index.html')) {
    const paper = page.querySelector('.revision')?.dataset.paper
    if (paper) target.searchParams.set('paper',paper)
  } else return src
  return target.href
}
