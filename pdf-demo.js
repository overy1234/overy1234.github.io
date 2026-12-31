// Generate disposable documents in this tab. No network or user input is required.
;(function(){
 const demo=document.getElementById('try-pdf')
 if(!demo)return
 const clear=document.getElementById('clear-pdf')
 const picker=document.getElementById('pick')
 const words=['Resume','Experience','Portfolio']
 async function sample(index,count,photo){
  const {PDFDocument,rgb,StandardFonts}=PDFLib
  const doc=await PDFDocument.create()
  const titleFont=await doc.embedFont(StandardFonts.HelveticaBold)
  const face=await doc.embedFont(StandardFonts.Helvetica)
  const blue=rgb(.09,.40,.94),dark=rgb(.1,.16,.24),quiet=rgb(.34,.42,.55)
  const name=words[index]
  doc.setTitle('ILKIT / '+name+' / Sample')
  doc.setAuthor('ILKIT')
  for(let n=0;n<count;n++){
   const page=doc.addPage([595,842])
   const text=(value,x,y,size,font=face,color=dark)=>page.drawText(value,{x,y,size,font,color})
   const rect=(x,y,width,height,color)=>page.drawRectangle({x,y,width,height,color})
   text('ILKIT   /   SAMPLE DOCUMENT',48,773,11,titleFont,blue)
   text(name,48,695,40,titleFont)
   text('0'+(index+1)+'   /   '+(n+1)+' of '+count,456,773,11,face,quiet)
   rect(48,657,499,1,rgb(.84,.88,.93))
   if(photo){
    const img=await doc.embedJpg(await art())
    page.drawImage(img,{x:48,y:252,width:499,height:374.25})
    text('01    Horizon study',48,210,17,titleFont)
    text('JPEG     /     2400 x 1800 px     /     RGB',48,181,12,face,quiet)
    text('Check the fine texture and the outline of the sun after compression.',48,143,11)
   }else{
    const labels=[['Profile','Tools','Education'],['Challenge','Process','Results'],['Context','Work','Outcome']][index]
    for(const [i,sub] of labels.entries()){
     const y=608-i*154
     text(sub,48,y,16,titleFont)
     for(let j=0;j<3;j++)rect(48,y-32-j*21,480-((j*53+n*65+index*32)%190),9,rgb(.92,.94,.97))
    }
   }
   text('ILKIT  /  For testing only',48,54,10,face,quiet)
   text(name+'  '+(n+1)+' / '+count,430,54,11,titleFont,blue)
  }
  return new File([await doc.save()],(index+1)+'-'+name+'-sample.pdf',{type:'application/pdf'})
 }
 async function art(){
  const c=document.createElement('canvas'),w=c.width=2400,h=c.height=1800
  const ctx=c.getContext('2d')
  const gradient=ctx.createLinearGradient(0,0,0,h)
  gradient.addColorStop(0,'#657aec')
  gradient.addColorStop(.64,'#ffcea6')
  gradient.addColorStop(1,'#ffe595')
  ctx.fillStyle=gradient
  ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#fff6d8'
  ctx.beginPath()
  ctx.arc(1640,687,275,0,2*Math.PI)
  ctx.fill()
  for(const [k,color] of ['#a99de0','#7e7acc','#5058b2','#303681','#182352'].entries()){
   ctx.beginPath()
   ctx.moveTo(0,h)
   for(let x=0;x<=w;x+=3)ctx.lineTo(x,855+160*k+95*Math.sin(x/400+k*2)+47*Math.cos(x/145+k)+22*Math.cos(x/90))
   ctx.lineTo(w,h)
   ctx.fillStyle=color
   ctx.fill()
  }
  const frame=ctx.getImageData(0,0,w,h)
  // The same seed keeps the grain comparable at all three settings.
  let seed=9263
  for(let i=0;i<frame.data.length;i+=4){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const g=(seed>>>27)-16
   for(let j=0;j<3;j++)frame.data[i+j]+=g
  }
  ctx.putImageData(frame,0,0)
  const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.96))
  c.width=c.height=0
  if(!blob)throw new Error('This browser could not export a JPEG.')
  return blob.arrayBuffer()
 }
 const sync=()=>{
  demo.disabled=busy||files.length>0||picker.disabled
  clear.hidden=files.length===0
  clear.disabled=busy||picker.disabled
 }
 new MutationObserver(sync).observe(document.getElementById('queue'),{childList:true})
 new MutationObserver(sync).observe(picker,{attributes:true,attributeFilter:['disabled']})
 clear.onclick=()=>{
  if(busy)return
  files=[]
  refresh()
  sync()
  picker.focus()
 }
 demo.onclick=async()=>{
  if(busy||files.length)return
  busy=true
  demo.disabled=picker.disabled=true
  status('이 탭에서 예시 문서를 만들고 있어요.')
  try{
   const samples=compress?[await sample(2,1,true)]:await Promise.all([sample(0,1),sample(1,2),sample(2,3)])
   files=samples
   busy=false
   refresh()
   status(compress?'예시 포트폴리오 1페이지 · 강도를 고르고 압축해 보세요.':'예시 문서 3개 · 1쪽, 2쪽, 3쪽 순서예요. 합치면 총 6쪽이에요.')
  }catch{status('예시 문서를 만들지 못했어요. 이 탭을 새로 열거나 직접 PDF를 선택해 주세요.',true)}
  finally{busy=false;picker.disabled=false;sync()}
 }
 sync()
})()
