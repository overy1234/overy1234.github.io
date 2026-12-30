const $=id=>document.getElementById(id)
const tabs=document.querySelectorAll('.tabs button')
let exclude=false
const fmt=n=>n.toLocaleString('ko-KR')
function count(){
 const text=$('text').value
 const trimmed=text.replace(/\s/g,'')
 const s=exclude?trimmed:text
 let len=0,legacy=0
 for(const ch of s){len++;legacy+=ch.codePointAt(0)<128?1:2}
 const bytes=new TextEncoder().encode(s).length
 const data=[len,bytes,legacy]
 $('counts').innerHTML='<strong>'+fmt(len)+'자</strong>'+['UTF-8 바이트','한글 2바이트 기준','어절 수','줄 수'].map((label,i)=>'<div class="between">'+label+'<b>'+fmt([bytes,legacy,(text.match(/\S+/g)||[]).length,text?text.split('\n').length:0][i])+(i<2?' byte':'')+'</b></div>').join('')
 const unit=$('unit').selectedIndex,n=data[unit],limit=Number($('limit').value),diff=limit-n
 const valid=Number.isInteger(limit)&&limit>0&&limit<=1e7
 document.querySelector('progress').value=valid?n/limit*100:0
 $('remain').className=diff<0||!valid?'error':''
 $('remain').textContent=valid?fmt(Math.abs(diff))+(unit?' byte':'자')+(diff<0?' 초과했어요':' 남았어요'):'한도는 1~10,000,000 사이의 정수로 입력하세요.'
}
tabs.forEach((b,i)=>b.onclick=()=>{exclude=!!i;tabs.forEach((t,j)=>t.setAttribute('aria-pressed',i===j));count()})
document.oninput=count
$('clear').onclick=()=>{$('text').value='';count();$('text').focus()}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('text').value);toast('복사했어요')}catch{$('text').select();toast('선택한 내용을 복사하세요')}}
$('paste').onclick=async()=>{try{const t=$('text');t.setRangeText(await navigator.clipboard.readText(),t.selectionStart,t.selectionEnd,'end');count()}catch{toast('입력창에 직접 붙여넣어 주세요')} $('text').focus()}
count()
