const fields=[...document.querySelectorAll('form input,form textarea')]
const preview=document.getElementById('preview')
const sample=['김지원','콘텐츠 마케터','010-0000-0000 · jiwon@example.com','독자가 실제로 검색하는 질문을 찾아 글과 영상으로 풀어내는 마케터입니다.','봄날 스튜디오 | 2024.03 – 2026.02\n고객 문의 120건을 분류하고 제품별 활용 가이드 15편을 제작했습니다.','뉴스레터 개편 | 2025.04 – 2025.06\n제목과 발송 시간을 실험해 평균 열람률을 24%에서 31%로 높였습니다.','예시대학교 미디어학과 | 2024.02 졸업','스프레드시트, Figma, 영상 편집']
function render(){
 preview.replaceChildren()
 fields.forEach((el,i)=>{
 if(!el.value.trim())return
 const block=document.createElement('div')
 if(i>2){
 const title=document.createElement('h3')
 title.textContent=el.labels[0].textContent
 block.append(title)
 }
 const line=document.createElement(i===0?'h2':'p')
 line.textContent=el.value.trim()
 block.append(line)
 preview.append(block)
 })
 document.getElementById('print').disabled=!preview.childElementCount
}
document.oninput=render
function fill(arr){
 if(fields.some(el=>el.value)&&!confirm('현재 입력한 내용을 지울까요?'))return
 fields.forEach((el,i)=>el.value=arr[i]||'')
 render()
}
document.getElementById('example').onclick=()=>fill(sample)
document.getElementById('clear').onclick=()=>fill([])
document.getElementById('tone').onclick=e=>e.target.textContent=preview.classList.toggle('mono')?'컬러로 보기':'흑백으로 보기'
document.getElementById('print').onclick=()=>window.print()
render()
