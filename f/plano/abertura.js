import { icone, foto } from './util.js'

const palavra = `<svg viewBox="0 0 673 155" role="img" aria-label="Plano" class="assinatura" fill="none" stroke="currentColor" stroke-width="6.7">
  <path d="M5 151V7h53a42 42 0 0 1 0 84H5M138 4v144h82M246 150 305 6l59 144M401 151V9l97 137V3"/>
  <circle cx="598" cy="77.5" r="71"/>
</svg>`

export function apresentar(raiz,projetos,selecionado,galeria) {
  const reduzir=matchMedia('(prefers-reduced-motion: reduce)')
  let pos=Math.max(0,projetos.findIndex(x=>x.id===selecionado))
  let pausado=reduzir.matches || galeria, timer, inicio, arrastou=false
  const inicial=projetos[pos]
  raiz.insertAdjacentHTML('afterbegin',`<section id="inicio" aria-label="Projetos em destaque" aria-roledescription="Carrossel">
    <header class="cabecalho">
      <a class="simbolo" href="#projetos" aria-label="Projetos da Plano"><img alt="" src="plano.svg"></a>
      <button class="hamburguer" aria-controls="menu" aria-label="Abrir menu" aria-expanded="false"><svg width="24" height="18" fill="none" stroke="currentColor"><path d="M1 5h22M1 13h22"/></svg></button>
      <nav id="menu" aria-label="Navegação principal">
        <a href="#projetos">Projetos</a>
        ${projetos.map(x=>`<a href="#${x.id}">${x.nome}</a>`).join('')}
      </nav>
      <a class="retorno" href="../">Voltar à Forma ${icone('seta')}</a>
    </header>
    <div class="apresentacao">
      <a class="destaques" href="#${inicial.id}" aria-label="Explorar ${inicial.nome}">
        ${projetos.map((a,i)=>`<span class="${i===pos?'em-cena':''}">${foto(a.id)}</span>`).join('')}
      </a>
      <div class="editorial">
        <div class="edicao"><span>Estudos residenciais</span><a href="#projetos">Ver coleção ${icone('lista')}</a></div>
        <h1 translate="no" aria-label="Plano Arquitetura">${palavra}<span>Arquitetura</span></h1>
        <div class="chamada">
          <a class="titulo" href="#${inicial.id}"><small>0${pos+1} / 03</small><em>${inicial.nome}</em>${icone('seta')}</a>
          <div class="botoes">
            <button aria-label="Projeto anterior" class="ant">${icone('voltar')}</button>
            <button aria-label="Próximo projeto" class="prox">${icone('voltar')}</button>
            <button class="pausa"></button>
          </div>
          <a class="explorar" href="#${inicial.id}">Explorar projeto ${icone('seta')}</a>
        </div>
      </div>
    </div>
  </section>`)
  const bloco=raiz.querySelector('#inicio')
  const $=s=>bloco.querySelector(s)
  const menu=$('.hamburguer'),destaques=$('.destaques')
  function ordenar() {
    const texto=pausado?'Reproduzir apresentação':'Pausar apresentação'
    $('.pausa').setAttribute('aria-label',texto)
    $('.pausa').title=texto
    $('.pausa').innerHTML=icone(pausado?'play':'pausa')
    clearInterval(timer)
    if (!pausado) timer=setInterval(()=>{
      if(!document.hidden && bloco.getBoundingClientRect().bottom>innerHeight*.55 && !bloco.classList.contains('menu-aberto') && !bloco.querySelector('.titulo:focus,.explorar:focus,.destaques:focus')) trocar(1)
    },7400)
  }
  function trocar(passo,manual=false) {
    if(manual) {pausado=true;ordenar()}
    pos=(pos+passo+projetos.length)%projetos.length
    const item=projetos[pos]
    destaques.querySelectorAll('span').forEach((el,i)=>el.classList.toggle('em-cena',i===pos))
    for(const target of [destaques,$('.titulo'),$('.explorar')])target.href='#'+item.id
    destaques.setAttribute('aria-label','Explorar '+item.nome)
    $('.titulo small').textContent='0'+(pos+1)+' / 03'
    $('.titulo em').textContent=item.nome
  }
  function abrir(ativo){
    bloco.classList.toggle('menu-aberto',ativo)
    menu.setAttribute('aria-expanded',ativo)
    menu.setAttribute('aria-label',ativo?'Fechar menu':'Abrir menu')
    if(!ativo)menu.focus({preventScroll:true})
  }
  function navegar(e) {
    if(bloco.classList.contains('menu-aberto')){
      if(e.key==='Escape')abrir(false)
      return
    }
    if(bloco.getBoundingClientRect().bottom<innerHeight*.45) return
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      trocar(e.key==='ArrowLeft'?-1:1,true)
      e.preventDefault()
    }
  }
  function movimento(){pausado=reduzir.matches;ordenar()}
  menu.onclick=()=>abrir(!bloco.classList.contains('menu-aberto'))
  $('#menu').onclick=()=>{if(bloco.classList.contains('menu-aberto'))abrir(false)}
  $('.ant').onclick=()=>trocar(-1,true)
  $('.prox').onclick=()=>trocar(1,true)
  $('.pausa').onclick=()=>{pausado=!pausado;ordenar()}
  destaques.ondragstart=e=>e.preventDefault()
  destaques.onpointerdown=e=>{inicio=[e.clientX,e.clientY];arrastou=false;destaques.setPointerCapture(e.pointerId)}
  destaques.onpointerup=e=>{
    if(!inicio)return
    const dx=e.clientX-inicio[0],dy=e.clientY-inicio[1]
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.3){arrastou=true;trocar(dx<0?1:-1,true)}
    inicio=null
  }
  destaques.onclick=e=>{if(arrastou){e.preventDefault();arrastou=false}}
  destaques.onpointercancel=()=>{inicio=null}
  document.addEventListener('keydown',navegar)
  reduzir.addEventListener('change',movimento)
  ordenar()
  return ()=>{
    clearInterval(timer)
    document.removeEventListener('keydown',navegar)
    reduzir.removeEventListener('change',movimento)
  }
}
