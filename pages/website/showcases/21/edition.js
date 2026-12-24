(() => {
  const hero = document.querySelector('.hero')
  const img = hero.querySelector('img')
  const bar = document.createElement('div')
  bar.className = 'tour'
  hero.querySelector('.hero__kicker').before(bar)
  const subjects = ['古城','喜洲','日出','小吃']
  const photos = ['old-town','xizhou','sunrise','food'].map((name,i) => 'assets/img/day'+(i+1)+'-'+name+'.jpg')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let current = 0, timer, visible = false, stopped = false
  function select(i) {
    if (i !== current && !motion.matches) {
      const outgoing = img.cloneNode()
      outgoing.classList.add('day-out')
      outgoing.alt = ''
      img.after(outgoing)
      outgoing.animate([{opacity:1},{opacity:0}],{duration:900, easing:'ease-in-out',fill:'forwards'}).onfinish=()=>outgoing.remove()
    }
    current = i
    img.src = photos[i]
    img.alt = '大理 · '+subjects[i]
    hero.dataset.day = i+1
    Array.from(bar.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    document.dispatchEvent(new Event('scenechange'))
  }
  subjects.forEach((name,i)=>{
    const b = document.createElement('button')
    b.textContent = name
    b.onclick = () => { stop(); select(i) }
    bar.append(b)
  })
  select(0)
  function stop() { stopped=true; clearTimeout(timer) }
  function schedule() {
    clearTimeout(timer)
    if (stopped || document.hidden || !visible || motion.matches) return
    const next = (current+1)%photos.length
    const preload = new Image()
    preload.src = photos[next]
    timer = setTimeout(()=>{
      if(preload.naturalWidth) {
        select(next)
        bar.dispatchEvent(new CustomEvent('tourchange',{detail:current}))
      }
      schedule()
    },6500)
  }
  for(const event of ['pointerdown','focusin','keydown']) document.addEventListener(event,stop,{once:true,capture:true})
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe(hero)
  document.addEventListener('visibilitychange',schedule)
  motion.addEventListener('change',schedule)
  const start = Number(new URLSearchParams(location.search).get('day'))
  if (Number.isInteger(start) && start>=1 && start<=4) select(start-1)
})()
