if(location.search){let k=0;setInterval(()=>goToStep(k=++k%6),2400)}

;(()=>{const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)], svg=(e,s)=>e.insertAdjacentHTML("beforeend",s);
for(let [k,c] of [['honey','#ffc956'],['coral','#ff9163']])svg($('#stage defs'),'<pattern id="'+k+'" x="70" y="80" width="90" height="90" patternUnits="userSpaceOnUse"><rect width="90" height="90" fill="'+c+'" stroke="#805022" stroke-width="2"/></pattern>')
svg($('.controls'),'<label><input type="checkbox" checked> 1 平方厘米网格</label>');document.body.classList.add('squares');$('.controls input').onchange=e=>document.body.classList.toggle('squares',e.target.checked)
})()

;(()=>{
let feedback=document.querySelector('#feedback'),line=document.createElement('div');
line.id='cutReason';line.hidden=true;document.querySelector('.controls').before(line);
line.innerHTML='底 6 厘米　×　垂直的高 4 厘米　＝　24 平方厘米';
const card=document.querySelector('#quizCard');
const observer=new MutationObserver(()=>line.hidden=feedback.hidden||card.classList.contains('locked'));
observer.observe(card,{attributes:true,subtree:true,attributeFilter:['hidden','class']})
})()
