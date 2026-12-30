const $=id=>document.getElementById(id)
const fmt=n=>n.toLocaleString('ko-KR')
const won=n=>fmt(n)+'원'
const value=id=>Number($(id).value.replaceAll(',',''))
const tabs=document.querySelectorAll('.tabs button')
let originalAnnual=0,monthly=false,family=1,kids=0,report=''
function mode(flag,convert=true){
 if(convert && flag!==monthly){
  const n=value('gross')
  if(flag)originalAnnual=n
  $('gross').value=fmt(flag?Math.floor(n/12):(Math.floor(originalAnnual/12)===n?originalAnnual:n*12))
 }
 monthly=flag
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===Number(flag)))
 $('grossLabel').textContent=flag?'세전 월급':'세전 연봉'
 document.querySelector('.quick').innerHTML=(flag?[250,300,400,500]:[3000,4000,5000,6000]).map(n=>`<button type="button" data-amount="${n}">${fmt(n)}만</button>`).join('')
 render()
}
function render(){
 $('family').textContent=family+'명'
 $('kids').textContent=kids+'명'
 document.querySelectorAll('[data-step]').forEach((b,i)=>b.disabled=[family===1,family===11,kids===0,kids===10][i])
 const gross=Math.floor(value('gross')/(monthly?1:12)),exempt=value('exempt')
 const error=gross>30000000?'세전 월급 3,000만원까지 계산할 수 있어요.':gross-exempt<410000?'비과세액을 뺀 월급이 41만원 이상이어야 해요.':''
 $('error').textContent=error
 $('copy').disabled=!!error
 $('result').classList.toggle('invalid',!!error)
 if(error){$('net').textContent='입력값을 확인하세요';return}
 const rate=parseInt($('rate').value)
 const {parts,total,net,insurance,taxes}=calculatePay(gross,exempt,family,kids,rate)
 $('net').textContent=won(net)
 $('annual').textContent='연 실수령액 '+won(net*12)
 const bars=document.querySelectorAll('.bar i')
 $('legend').innerHTML=[net,insurance,taxes].map((v,i)=>{
 const p=v/gross*100
 bars[i].style.width=p+'%'
 return `<span>${['실수령','보험료','세금'][i]} <b>${p.toFixed(1)}%</b></span>`
 }).join('')
 $('total').textContent=won(total)
 $('monthly').textContent=won(gross)
 const labels=['국민연금','건강보험','장기요양보험','고용보험','소득세','지방소득세']
 $('parts').innerHTML=parts.map((v,i)=>`<div class="between"><span>${labels[i]}</span><b>${won(v)}</b></div>`).join('')
 report=['2026년 하반기 예상 월 실수령액 '+won(net),'세전 월급 '+won(gross),'월 비과세 '+won(exempt)+', 가족 '+family+'명, 자녀 '+kids+'명, 원천징수 '+rate+'%','공제 합계 '+won(total),...parts.map((v,i)=>labels[i]+' '+won(v))].join('\n')
}
tabs.forEach((b,i)=>b.onclick=()=>mode(!!i))
$('calc').oninput=e=>{
 const t=e.target
 if(t.tagName==='INPUT'){
 if(t.id==='gross'&&monthly)originalAnnual=0
 const pos=t.value.slice(0,t.selectionStart).replace(/\D/g,'').length
 const raw=t.value.replace(/\D/g,'')
 t.value=raw?fmt(Number(raw)):''
 let n=0,k=0
 while(n<pos&&k<t.value.length)if(t.value[k++]!==',')n++
 t.setSelectionRange(k,k)
 }
 render()
}
$('calc').onclick=e=>{
 const {step,amount}=e.target.dataset
 if(amount){originalAnnual=0;$('gross').value=fmt(amount*10000)}
 if(step){
 if(e.target.parentNode.querySelector('output').id==='kids'){kids+=Number(step);family=Math.max(family,kids+1)}
 else{family+=Number(step);kids=Math.min(kids,family-1)}
 }
 if(step||amount)render()
}
$('resetPay').onclick=()=>{$('calc').reset();family=1;kids=0;mode(false,false)}
$('calc').onsubmit=e=>{e.preventDefault();render();if(!$('error').textContent){$('result').focus({preventScroll:true});$('result').scrollIntoView({block:'nearest',behavior:'smooth'});$('net').animate([{opacity:.3},{opacity:1}],350)}}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(report);toast('결과를 복사했어요')}catch{prompt('결과를 복사하세요',report)}}
mode(false)


document.querySelectorAll('[data-salary]').forEach(b=>b.onclick=()=>{
 $('gross').value=fmt(Number(b.dataset.salary)*10000)
 mode(false,false)
 $('gross').focus({preventScroll:true})
 $('calc').scrollIntoView({block:'start',behavior:'smooth'})
})
