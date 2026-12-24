// Only the miniature, non-interactive frames participate. No timers in the parent.
window.playCover = function(frame,id) {
 const w=frame.contentWindow,d=frame.contentDocument
 if(!d?.body || d.URL==='about:blank' || w.matchMedia('(prefers-reduced-motion: reduce)').matches) return
 const one=s=>d.querySelector(s), all=s=>Array.from(d.querySelectorAll(s))
 // Never inject a second design into a thumbnail. These cues only animate existing elements.
 const drift = {9:'#top .hero-art img',11:'#root .study-hero .hero-photo img',28:'#main .hero-photo img'}
 if (drift[id]) one(drift[id])?.animate([{scale:1},{scale:1.04}],{
   duration:13500,iterations:Infinity,direction:'alternate',easing:'ease-in-out'
 })
 const animate=(s,keys,ms,delay=0)=>all(s).slice(0,12).forEach((e,i)=>e.animate(keys,{duration:ms,iterations:Infinity,delay:i*delay,easing:'ease-in-out'}))
 const pulse=(s,color)=>animate(s,[{},{backgroundColor:color,offset:.13},{offset:.31},{}],5400,850)
 const grow=(s,axis='x')=>{for(let e of all(s))e.style.transformOrigin=axis==='x'?'left':'bottom';animate(s,[{scale:axis==='x'?'.15 1':'1 .15'},{scale:'1 1',offset:.26},{scale:'1 1',offset:.93}],6300,120)}
 const lift=(s,dy=18)=>animate(s,[{},{translate:'0 -'+dy+'px',rotate:'-2deg',offset:.14},{offset:.35},{}],6400,890)
 function cycle(ms,fn){let n=0;const step=()=>{if(frame.contentDocument!==d)return;fn(n++);w.setTimeout(step,Math.round(ms*1.28))};w.setTimeout(step,1400+id%7*370)}
 const pick=(s,i)=>{const a=all(s);a[i%a.length]?.click()}
 switch(id){
 case 36:cycle(3600,n=>{const rows=all('.record:not(.ok)');rows[n%rows.length]?.click()});break
 case 39:cycle(3100,n=>{const names=all('.student.called,.student.current');if(!names.length)return;const i=(n+1)%names.length;one('#hero').textContent=names[i].textContent;names.forEach((b,j)=>{b.classList.toggle('called',j!==i);b.classList.toggle('current',j===i)})});break
 case 40:{
   const input=one('#watch')
   let start
   function move(t){if(!input.isConnected||frame.contentDocument!==d)return;start??=t;input.value=52+9*Math.sin((t-start)/1850);input.dispatchEvent(new w.Event('input'));w.requestAnimationFrame(move)}
   w.requestAnimationFrame(move);break
 }
 case 35:{
   // Trace each branch to its location without opening the source panel.
   const routes=all('#canvas g[opacity] > path[stroke-linejoin="round"]:last-child')
   cycle(2300,n=>{
     const pin=one('#canvas [data-pin="'+n%5+'"] circle')
     if(!pin)return
     pin.animate([{r:'24px',opacity:.6},{r:'46px',opacity:0}],{duration:1550})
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
 case 1:pulse('.queue button','#856431');break
 case 2:if(w.innerWidth<1080)grow('.summary .stack');else grow('.weekBars i','y');break
 case 3:pulse('.shelf label','#ffd79c');break
 case 4:cycle(3500,n=>pick('.revision .row33 button',[3,4,2][n%3]));break
 case 5:grow('.costRibbon div');break
 case 6:{
  // The animated totals re-render the handoff list on load. Keep the effect on the replacement rows.
  const style=d.createElement('style')
  style.textContent='@keyframes handoffFocus{0%,35%,100%{background-color:transparent}14%{background-color:#d9edcb}} .handoff{animation:handoffFocus 5.4s ease-in-out infinite}'+
   Array.from({length:6},(_,i)=>'.handoff:nth-child('+(i+1)+'){animation-delay:'+i*800+'ms}').join('')
  d.head.append(style)
  break
 }
 case 7:cycle(2100,n=>pick('.revision button',[5,8,11][n%3]));break
 case 10:cycle(1750,n=>pick('.split33 button',[3,4,5,4,3,2,1,2][n%8]));break
 case 12:cycle(2500,n=>{const next=one('.revision output button');if(next)next.click();else pick('.revision>button',2-Math.floor(n/2)%3)});break
 case 13:cycle(3300,n=>pick('.period__btn',[1,2,3,4,0][n%5]));break
 case 14:grow('.revision button i');break
 case 15:grow('.funnel-bar-track i');break
 case 16:pulse('.revision button','#815910');break
 case 17:animate('#chinaMap circle',[{opacity:.55},{opacity:1,stroke:'#33a7f2',strokeWidth:'7px'},{opacity:.7}],3600,430);break
 case 18:animate('.hero-visual img',[{scale:1},{scale:1.1},{scale:1}],16500);break
 case 19:cycle(3600,n=>pick('.revision button',n+1));break
 case 20:cycle(2900,n=>{let e=one('.revision input');if(!e)return;e.value=[65,90,42,20][n%4];e.dispatchEvent(new w.Event('input',{bubbles:true}))});break
 case 22:cycle(4200,()=>one('[aria-label="下一场景"]')?.click());break
 case 23:lift('.badge-card',10);break
 case 24:lift('.mood-btn',12);break
 case 25:pulse('.room-pick','#fee6a8');break
 case 27:pulse('.queue-panel tbody tr','#d4e8ff');break
 }
}

// Keep the visible scene when opening a live card. Do not persist an idle selection.
window.showcaseLink = function(src, frame) {
  if (!src) return src
  const target = new URL(src, location.href)
  if (target.origin !== location.origin) return src
  const page = frame?.contentDocument
  if (!page || page.location.pathname !== target.pathname) return src
  if (target.pathname.endsWith('/showcases/33/index.html')) target.hash = page.location.hash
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
