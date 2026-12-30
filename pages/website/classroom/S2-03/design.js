;(()=>{
const custom=document.createElement('button'),dialog=document.createElement('dialog')
custom.className='btn secondary';custom.textContent='自定义词表';custom.style.marginLeft='24px'
document.querySelector('#btnStart').after(custom);document.body.append(dialog)
dialog.style='width:620px;padding:36px;border:0;border-radius:18px;margin:auto;font-size:19px'
dialog.innerHTML='<h2>本课词表</h2><p>每行输入英文、中文和一个图标，用空格隔开。每组四个词。</p><textarea style="width:100%;height:280px;font:20px/1.7 system-ui;margin:16px 0;padding:8px"></textarea><p role="alert"></p><button class="btn primary">开始配对</button> <button class="btn secondary">取消</button>'
const t=dialog.querySelector('textarea'),[ok,no]=dialog.querySelectorAll('button')
t.value=GROUPS[0].words.map(x=>x.join(' ')).join('\n')
custom.onclick=()=>dialog.showModal();no.onclick=()=>dialog.close()
const standard=GROUPS.slice()
document.querySelector('#btnStart').addEventListener('click',()=>{GROUPS.splice(0,GROUPS.length,...standard);standard.flatMap(x=>x.words).forEach(([en,zh,emoji])=>WORD_MAP[en]={en,zh,emoji})},true)
ok.onclick=()=>{
 let words=t.value.trim().split(/\n+/).map(x=>x.trim().split(/\s+/))
 if(words.length%4||words.length>24||new Set(words.map(x=>x[0])).size!==words.length||words.some(x=>x.length!==3||!/^[-a-zA-Z]{1,16}$/.test(x[0])||!/^\p{Script=Han}{1,12}$/u.test(x[1])||!/^\p{Extended_Pictographic}\uFE0F?$/u.test(x[2])))return dialog.querySelector('p[role]').textContent='请填写 4 的倍数个不同单词，最多 24 个。示例：cat 猫 🐱'
 GROUPS.length=0;words.forEach(([en,zh,emoji],i)=>{WORD_MAP[en]={en,zh,emoji};if(i%4===0)GROUPS.push({name:'本课词表',emoji:'📖',words:words.slice(i,i+4)})})
 dialog.close();startGame('full')
}
})()

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
let board=$('#board');function draw(){let r=board.getBoundingClientRect();if(!r.width)return;$('.thread')?.remove();svg(board,'<svg class="thread" width="100%" height="100%"></svg>');all('#wordsCol .matched').forEach((w,i)=>{let p=all('#picsCol .matched').find(t=>t.dataset.word===w.dataset.word);if(!p)return;let a=w.getBoundingClientRect(),b=p.getBoundingClientRect(),x=a.right-r.left,y=a.top+a.height/2-r.top,u=b.left-r.left,v=b.top+b.height/2-r.top,c=['#ea572e','#206cb5','#07765d','#953994'][i];svg($('.thread'),'<path pathLength="1" fill="none" stroke="'+c+'" stroke-width="6" stroke-linecap="round" d="M'+x+' '+y+' C'+(x+65)+' '+y+' '+(u-65)+' '+v+' '+u+' '+v+'"/>')})}for(let e of all('#wordsCol,#picsCol'))new MutationObserver(()=>requestAnimationFrame(draw)).observe(e,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});new ResizeObserver(draw).observe(board)
})()

;document.body.insertAdjacentHTML('beforeend','<a class="credit22" target="_blank" rel="noopener" href="../classroom-image-credits.txt">图片来源与许可 ↗</a>')
;(()=>{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const label=document.querySelector('.demo-card.word'),photo=document.querySelector('.demo-card.pic img')
 const words=[['cat','tabby'],['dog','dog'],['fish','fish'],['bird','robin']]
 let n=0
 setInterval(async()=>{
   if(document.hidden||!label.offsetWidth)return
   const [word,name]=words[(n+1)%words.length],pic=new Image()
   pic.src=name+'.jpg'
   try{await pic.decode()}catch{return}
   n=(n+1)%words.length;label.textContent=word;photo.src=pic.src
   photo.animate([{opacity:.45,scale:.94},{opacity:1,scale:1}],{duration:390})
 },3600)
})()
