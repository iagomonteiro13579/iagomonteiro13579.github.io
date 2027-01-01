import { icone } from './util.js'

const interiores={
  cumaru:[[0,'estar'],[0,'cozinha'],[1,'suite3']],
  horizonte:[[0,'estar'],[0,'jantar'],[0,'suite5']],
  prisma:[[0,'lobby'],[2,'estar'],[2,'suite4']]
}

export function ambientes(projeto) {
  return interiores[projeto.id].map(([nivel,id],i)=>({
    nivel,id,src:'imagens/cinema/'+projeto.id+'-'+(i+1)+'.webp',
    nome:projeto.niveis[nivel].ambientes.find(a=>a.id===id).nome
  }))
}

export function prepararCenas(el,projeto,visitar) {
  const fotos=ambientes(projeto)
  const dialog=document.createElement('dialog')
  dialog.className='cinema'
  dialog.setAttribute('aria-label','Cenas realistas de '+projeto.nome)
  dialog.innerHTML=`<div class="album"></div>
    <header><span>${projeto.nome} <small> / Cenas realistas</small></span>
    <button class="enquadrar" aria-label="Ajustar imagem" title="Ajustar imagem" aria-pressed="false">${icone('ajustar')}</button>
    <button class="sair-cinema" aria-label="Fechar cenas" title="Voltar ao tour" autofocus>${icone('fechar')}</button></header>
    <div class="rodape-cinema">
      <div class="legenda-cinema" aria-live="polite"></div>
      <div class="botoes-cinema">
        <button class="anterior" aria-label="Cena anterior">${icone('anterior')}</button>
        <button class="reproduzir"></button>
        <button class="proxima" aria-label="Próxima cena">${icone('proximo')}</button>
      </div>
      <button class="visitar">Entrar no ambiente ${icone('seta')}</button>
    </div>`
  el.append(dialog)
  const $=s=>dialog.querySelector(s)
  const album=$('.album')
  let indice=0,rodando=false,timer,inicio
  function tocar(ativo){
    rodando=ativo
    clearInterval(timer)
    const titulo=ativo?'Pausar cenas':'Reproduzir cenas'
    $('.reproduzir').title=titulo
    $('.reproduzir').setAttribute('aria-label',titulo)
    $('.reproduzir').innerHTML=icone(ativo?'pausa':'play')
    if(ativo)timer=setInterval(()=>{if(!document.hidden)exibir(indice+1)},6800)
  }
  function exibir(i) {
    indice=(i+fotos.length)%fotos.length
    const a=fotos[indice]
    $('.legenda-cinema').innerHTML=`<small>0${indice+1} &nbsp;/&nbsp; 03 &nbsp; · &nbsp; ${projeto.niveis[a.nivel].nome}</small><strong>${a.nome}</strong>`
    Array.from(album.children).forEach((node,j)=>{
      node.classList.toggle('visivel',j===indice)
      node.setAttribute('aria-hidden',j!==indice)
    })
  }
  function trocar(passo){tocar(false);exibir(indice+passo)}
  $('.reproduzir').onclick=()=>tocar(!rodando)
  $('.anterior').onclick=()=>trocar(-1)
  $('.proxima').onclick=()=>trocar(1)
  $('.sair-cinema').onclick=()=>dialog.close()
  $('.enquadrar').onclick=()=>{
    const ajustada=album.classList.toggle('ajustada')
    $('.enquadrar').setAttribute('aria-pressed',ajustada)
    const nome=ajustada?'Preencher tela':'Ajustar imagem'
    $('.enquadrar').setAttribute('aria-label',nome)
    $('.enquadrar').title=nome
  }
  $('.visitar').onclick=()=>{
    dialog.close()
    visitar(fotos[indice])
  }
  dialog.onclose=()=>tocar(false)
  dialog.onkeydown=e=>{
    e.stopPropagation()
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      trocar(e.key==='ArrowLeft'?-1:1)
    }
  }
  album.onpointerdown=e=>{
    inicio=e.clientX
    album.setPointerCapture(e.pointerId)
  }
  album.onpointerup=e=>{
    if(Math.abs(e.clientX-inicio)>50)trocar(e.clientX>inicio?-1:1)
  }
  return {
    abrir(nivel,sala) {
      if(!album.children.length)album.innerHTML=fotos.map(f=>`<img draggable="false" alt="${f.nome}" src="${f.src}">`).join('')
      exibir(Math.max(0,fotos.findIndex(f=>f.nivel===nivel&&f.id===sala)))
      dialog.showModal()
      tocar(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    },
    fechar(){clearInterval(timer);if(dialog.open)dialog.close()}
  }
}
