const menu=document.querySelector('.menu')
menu.onclick=()=>menu.setAttribute('aria-expanded',document.querySelector('nav').classList.toggle('open'))
let timer
function toast(msg){
 const el=document.getElementById('toast')
 clearTimeout(timer)
 el.textContent=msg
 timer=setTimeout(()=>el.textContent='',2400)
}
