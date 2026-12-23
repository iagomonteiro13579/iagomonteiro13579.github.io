// Navegação compartilhada, sem interceptar rodas, gestos ou teclas de rolagem.
(() => {
  const site = document.documentElement.dataset.site
  const labels={pt:['Voltar ao topo'],en:['Back to top'],es:['Volver arriba']}
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  function translate(){
    const [top]=labels[document.documentElement.lang.slice(0,2)]||labels.pt
    document.querySelectorAll('.forma-up').forEach(link=>{
      link.title=top
      link.setAttribute('aria-label',top)
    })
  }
  let header, spacer, pivot=scrollY
  function setup(){
    const footer=document.querySelector('footer')
    if(footer && !footer.querySelector('.forma-up')){
      const link=document.createElement('a')
      link.className='forma-up'
      link.href='#'
      link.translate=false
      link.textContent='↑'
      link.onclick=e=>{
        e.preventDefault()
        window.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'})
        document.querySelector('header :is(a,button)')?.focus({preventScroll:true})
      }
      footer.append(link)
    }
    translate()
    // Os dois cabeçalhos fixos já têm controle de direção próprio.
    if(['barao','impressao-3d'].includes(site))return
    const next=site==='plano'?document.querySelector('body.capa-inicial .cabecalho,body:not(.capa-inicial):not(.imersivo) .topo'):document.querySelector('header')
    if(next===header)return
    spacer?.remove()
    header?.classList.remove('forma-nav','forma-out')
    header=next
    if(!header)return
    spacer=document.createElement('div')
    spacer.setAttribute('aria-hidden','true')
    spacer.className='forma-spacer'
    spacer.hidden=true
    header.before(spacer)
    update()
  }
  function update(){
    if(!header)return
    const y=Math.max(0,scrollY)
    const moving=y>8
    if(moving!==header.classList.contains('forma-nav')){
      if(moving)spacer.style.height=header.offsetHeight+'px'
      spacer.hidden=!moving
      header.classList.toggle('forma-nav',moving)
    }
    if(y<80 || Math.abs(y-pivot)>7){
      header.classList.toggle('forma-out', y>80 && y>pivot)
      pivot=y
    }
  }
  let pending=false
  window.addEventListener('scroll',()=>{
    if(!pending)requestAnimationFrame(()=>{pending=false;update()})
    pending=true
  },{passive:true})
  window.addEventListener('resize',()=>{
    if(header && !spacer.hidden) spacer.style.height=header.offsetHeight+'px'
    update()
  })
  document.addEventListener('forma:language',translate)
  setup()
  if(site==='impressao-3d'){
    const home=document.querySelector('header .brand')
    const updateHome=()=>{home.href=location.hash.length>1?'#':'../';home.title=location.hash.length>1?'Númen 3D':'Forma'}
    updateHome()
    window.addEventListener('hashchange',updateHome)
  }
  if(site==='plano')new MutationObserver(setup).observe(document.querySelector('#conteudo'),{childList:true})
})()
