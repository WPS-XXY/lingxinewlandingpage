(()=>{
const table=document.querySelector('.table-card'),title=document.querySelector('.page-head h1');if(table&&title){const btn=document.createElement('button');btn.className='detailJump';btn.textContent='查区域明细 ↓';btn.onclick=()=>table.scrollIntoView({block:'start'});title.after(btn)}
})()