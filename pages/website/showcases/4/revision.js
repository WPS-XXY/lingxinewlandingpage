const bonus=document.getElementById('rngBonus'), quick=document.getElementById('presets')
for(const amount of [1,3,6,10,20,50]){
 const btn=document.createElement('button')
 btn.type='button';btn.textContent=amount+' 万'
 btn.onclick=()=>{bonus.value=amount*10000;bonus.dispatchEvent(new Event('input',{bubbles:true}))}
 quick.append(btn)
}
const field=bonus.closest('.field')
field.parentNode.insertBefore(field,field.parentNode.querySelector('.field'))
function syncSummary(){
 const {v,r}=window.tax33()
 for(const btn of quick.children)btn.setAttribute('aria-pressed',parseInt(btn.textContent)*10000===v.bonus)
 const share=r.income?100*v.bonus/r.income:0
 const bar=document.getElementById('share')
 bar.textContent='奖金占全年税前收入　'+share.toFixed(1)+'%'
 bar.style.setProperty('--share',share+'%')
 for(const key of ['Alone','Combined']){
 const card=document.getElementById('card'+key)
 card.dataset.rate='综合税负率　'+document.getElementById('bar'+key+'Val').textContent
 }
 document.getElementById('deltaFocus').title='节税金额占较高税额的 '+document.getElementById('ringText').textContent
}
new MutationObserver(syncSummary).observe(document.getElementById('statIncome'),{childList:true})
syncSummary()
