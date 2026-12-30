const $=id=>document.getElementById(id)
const compress=!!$('quality')
let files=[],busy=false,url
function size(n){return n>=1048576?(n/1048576).toFixed(2)+' MB':Math.ceil(n/1024)+' KB'}
function status(msg,error=false){$('status').textContent=msg;$('status').className=error?'error':''}
function refresh(){
 if(url)URL.revokeObjectURL(url)
 $('download').hidden=true
 $('run').disabled=busy||files.length<(compress?1:2)
 $('queue').replaceChildren()
 files.forEach((f,i)=>{
 const row=document.createElement('div'),label=document.createElement('span')
 label.textContent=(i+1)+'. '+f.name+' · '+size(f.size)
 row.append(label)
 function action(text,offset,desc){
 const btn=document.createElement('button')
 btn.textContent=text
 btn.setAttribute('aria-label',(i+1)+'번 '+desc)
 btn.disabled=busy||i+offset<0||i+offset>=files.length
 btn.onclick=()=>{
 if(offset)files.splice(i+offset,0,...files.splice(i,1))
 else files.splice(i,1)
 refresh()
 }
 row.append(btn)
 }
 if(!compress){action('↑',-1,'위로');action('↓',1,'아래로')}
 action('삭제',0,'삭제')
 $('queue').append(row)
 })
 status(files.length&&!compress?files.length+'개 선택 · '+size(files.reduce((n,f)=>n+f.size,0)):'')
}
function add(list){
 if(!list.length||busy)return
 const all=compress?[...list]:files.concat([...list])
 if(all.length>(compress?1:20)||all.some(f=>!f.size||!f.name.toLowerCase().endsWith('.pdf'))||all.reduce((n,f)=>n+f.size,0)>52428800){
 status('파일 형식, 개수와 용량을 확인하세요. 기존 선택은 그대로예요.',true);return
 }
 files=all;refresh()
}
$('pick').onclick=()=>$('files').click()
$('files').onchange=e=>{add(e.target.files);e.target.value=''}
if(compress)$('quality').onchange=refresh
for(const type of ['dragover','dragleave','drop'])$('drop').addEventListener(type,e=>{
 e.preventDefault();$('drop').classList.toggle('over',type==='dragover')
 if(type==='drop')add(e.dataTransfer.files)
})
$('run').onclick=async()=>{
 if(busy)return
 busy=true;refresh();$('pick').disabled=true
 if(compress)$('quality').disabled=true
 let current=''
 try{
 const {PDFDocument}=PDFLib
 let doc=await PDFDocument.create()
 for(const [i,f] of files.entries()){
 current=f.name
 status((i+1)+' / '+files.length+' 문서 읽는 중…')
 const input=await PDFDocument.load(await f.arrayBuffer(),{updateMetadata:false})
 if(!input.getPageCount())throw Error()
 if(compress){
 doc=input
 await recompress(doc,Number($('quality').value))
 }else{
 const pages=await doc.copyPages(input,input.getPageIndices())
 pages.forEach(p=>doc.addPage(p))
 }
 }
 const bytes=await doc.save()
 if(compress&&bytes.length>=files[0].size){status('더 줄일 수 없어 원본을 유지했어요. 압축 강도를 높이거나 다른 원본을 선택하세요.');return}
 url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}))
 const a=$('download')
 a.href=url;a.download=compress?'compressed.pdf':'merged.pdf';a.hidden=false
 status(doc.getPageCount()+'페이지 · '+(compress?size(files[0].size)+' → '+size(bytes.length)+' ('+((1-bytes.length/files[0].size)*100).toFixed(1)+'% 감소)':size(bytes.length))+' · 완료')
 a.focus()
 }catch{status(current+' 처리에 실패했어요. 암호, 파일 손상 또는 메모리 부족 여부를 확인하세요.',true)}
 finally{busy=false; $('run').disabled=false;$('pick').disabled=false;if(compress)$('quality').disabled=false
 document.querySelectorAll('#queue div').forEach((r,i)=>r.querySelectorAll('button').forEach(b=>b.disabled=b.textContent==='↑'&&i===0||b.textContent==='↓'&&i===files.length-1))}
}

// Only replace supported opaque, 8-bit RGB image streams. Preserve page content and text.
async function recompress(doc,quality){
 const {PDFName,PDFRawStream}=PDFLib
 const images=doc.context.enumerateIndirectObjects().filter(([,o])=>o instanceof PDFRawStream && String(o.dict.get(PDFName.of('Subtype')))==='/Image')
 let i=0
 for(const [ref,obj] of images){
 status('이미지 확인 중 · '+(++i)+' / '+images.length)
 const get=k=>obj.dict.get(PDFName.of(k))
 const w=Number(get('Width')),h=Number(get('Height')),filter=String(get('Filter'))
 if(String(get('ColorSpace'))!=='/DeviceRGB'||Number(get('BitsPerComponent'))!==8||
 ['SMask','Mask','Decode','DecodeParms','ImageMask','Alternates','OC','StructParent'].some(get)||
 !(w>0&&h>0&&w*h<=20000000&&Math.max(w,h)<16384)||obj.contents.length<5000)continue
 let img
 try{
 if(filter==='/DCTDecode'){
 img=await createImageBitmap(new Blob([obj.contents],{type:'image/jpeg'}),{imageOrientation:'none'})
 if(img.width!==w||img.height!==h)continue
 }else if(filter==='/FlateDecode'&&typeof DecompressionStream!=='undefined'){
 const reader=new Blob([obj.contents]).stream().pipeThrough(new DecompressionStream('deflate')).getReader()
 const data=new ImageData(w,h)
 let k=0
 for(;;){
 const {value,done}=await reader.read()
 if(done)break
 if(k+value.length>w*h*3){await reader.cancel();k=-1;break}
 for(const v of value){data.data[k+Math.floor(k/3)]=v;k++}
 }
 if(k!==w*h*3)continue
 for(let j=3;j<data.data.length;j+=4)data.data[j]=255
 img=await createImageBitmap(data)
 }else continue
 const canvas=document.createElement('canvas')
 const scale=Math.min(1,(quality>.8?2400:quality>.5?1800:1280)/Math.max(w,h))
 canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale))
 const ctx=canvas.getContext('2d')
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(img,0,0,canvas.width,canvas.height)
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality))
 if(!blob||blob.size>=obj.contents.length)continue
 const stream=doc.context.stream(new Uint8Array(await blob.arrayBuffer()),{
 Type:'XObject',Subtype:'Image',BitsPerComponent:8,Width:canvas.width,Height:canvas.height,ColorSpace:'DeviceRGB',Filter:'DCTDecode'})
 doc.context.assign(ref,stream)
 }catch{continue}finally{img?.close()}
 }
}

