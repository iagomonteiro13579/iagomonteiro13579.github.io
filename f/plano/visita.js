import { icone } from './util.js'
import { ambientes } from './cenas.js'

export function visita(raiz,projeto,{indice=0,nivel,sala,caminhar,planta=false}={}) {
  const fotos=ambientes(projeto)
  if(caminhar)indice=Math.max(0,fotos.findIndex(f=>f.nivel===nivel&&f.id===sala))
  const janela=document.createElement('dialog')
  janela.className='visita360'
  janela.setAttribute('aria-label','Visita 360° · '+projeto.nome)
  const controle=(classe,titulo,simbolo)=>`<button class="${classe}" type="button" aria-label="${titulo}" title="${titulo}">${icone(simbolo)}</button>`
  janela.innerHTML=`<div class="visor360"></div>
    <header>
      <div class="id360"><small>${projeto.nome} &nbsp; / &nbsp; 360°</small><strong aria-live="polite"></strong></div>
      ${controle('giro360','Girar automaticamente','reiniciar')}
      ${document.fullscreenEnabled?controle('tela360','Alternar tela cheia','tela'):''}
      ${controle('fechar360',caminhar?'Voltar ao tour':'Voltar ao projeto','fechar')}
    </header>
    <div class="lente360">
      ${controle('mais360','Aproximar','mais')}
      ${controle('ajustar360','Centralizar vista','ajustar')}
      ${controle('menos360','Afastar','menos')}
    </div>
    <div class="base360">
      <p>Arraste para olhar<span><br>ou use as setas do teclado</span></p>
      <nav class="salas360" aria-label="Ambientes da visita">
        ${fotos.map(a=>`<button><img alt="" width="160" height="90" src="${a.src}"><span>${a.nome}</span></button>`).join('')}
      </nav>
      <button class="andar360">${planta?'Ver na planta':'Caminhar aqui'}${icone('seta')}</button>
    </div>
    <output class="status360">Abrindo panorama…</output>`
  const $=s=>janela.querySelector(s)
  const botoes=[...janela.querySelectorAll('.salas360 button')]
  let pan,encerrado=false
  const telaInicial=document.fullscreenElement
  function selecionar(i){
    indice=i
    $('.id360 strong').textContent=fotos[i].nome
    botoes.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
    if(!caminhar&&!encerrado){
      const hash='#'+projeto.id+'/360'+(i?'/'+(i+1):'')
      if(location.hash!==hash)history.replaceState(null,'',hash)
    }
  }
  function giro(ativo){
    const btn=$('.giro360')
    btn.setAttribute('aria-pressed',ativo)
    btn.setAttribute('aria-label',btn.title=ativo?'Pausar rotação':'Girar automaticamente')
    btn.innerHTML=icone(ativo?'pausa':'reiniciar')
  }
  function limpar(){
    encerrado=true
    pan?.dispose()
    janela.close()
    janela.remove()
    if(!telaInicial&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  }
  function voltar(){
    limpar()
    if(!caminhar)location.hash=projeto.id
  }
  $('.fechar360').onclick=voltar
  $('.andar360').onclick=()=>{
    const destino=fotos[indice]
    limpar()
    if(caminhar&&!planta)caminhar(destino)
    else location.hash=[projeto.id,planta?'planta':'tour',destino.nivel,destino.id].join('/')
  }
  janela.oncancel=e=>{e.preventDefault();voltar()}
  janela.onkeydown=e=>e.stopPropagation()
  if($('.tela360'))$('.tela360').onclick=()=>{
    const pedido=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
    pedido.catch(()=>{})
  }
  $('.mais360').onclick=()=>pan?.zoom(1.2)
  $('.menos360').onclick=()=>pan?.zoom(1/1.2)
  $('.ajustar360').onclick=()=>pan?.reset()
  $('.giro360').onclick=()=>pan?.auto($('.giro360').getAttribute('aria-pressed')!=='true')
  botoes.forEach((b,i)=>b.onclick=()=>pan?.go(i))
  const status=$('.status360')
  function carregar(ativo){
    janela.dataset.pronta=!ativo
    status.textContent='Abrindo panorama…'
    status.hidden=!ativo
  }
  function erro(_,tentativa=indice){
    janela.dataset.pronta=false
    status.hidden=false
    status.innerHTML='Panorama indisponível. <button>Tentar novamente</button>'
    status.querySelector('button').onclick=()=>pan?pan.go(tentativa):iniciar()
  }
  async function iniciar(){
    carregar(true)
    try{
      const {criarPanorama}=await import('./panorama.js')
      if(encerrado)return
      pan?.dispose()
      pan=criarPanorama({
        el:$('.visor360'),projeto:projeto.id,indice,nomes:fotos.map(f=>f.nome),
        onChange:selecionar,onLoading:carregar,onAuto:giro,onError:erro,
        onFallback:sim=>{
          if(sim){
            planta=true
            $('.andar360').innerHTML='Ver na planta '+icone('seta')
          }
        }
      })
      $('.visor360 canvas')?.focus({preventScroll:true})
    }catch{erro()}
  }
  raiz.append(janela)
  janela.showModal()
  selecionar(indice)
  giro(false)
  iniciar()
  return limpar
}
