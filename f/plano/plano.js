import { icone, numero, area, foto } from './util.js'
import { apresentar } from './abertura.js'

const raiz = document.querySelector('#conteudo')
const catalogo = [
  {id:'cumaru', nome:'Casa Âmbar', tipo:'Residência urbana', descricao:'Concreto aparente, planos de vidro e brises de madeira.'},
  {id:'horizonte', nome:'Casa Horizonte', tipo:'Casa de campo', descricao:'Uma casa térrea em torno do jardim e da piscina.'},
  {id:'prisma', nome:'Edifício Prisma', tipo:'Edifício residencial', descricao:'Uma residência por andar e espaços de lazer integrados.'}
]
let cancelar, sequencia = 0, ultimoProjeto, indice = false

async function abrirDados(id) {
  return (await import('./dados/'+id+'.js')).default
}

function cartao(item,i) {
  return `<a class="cartao ${item.id}" href="#${item.id}">
    <span class="capa">${foto(item.id)}<span class="seta">${icone('seta')}</span></span>
    <span class="rotulo"><span class="tipo micro">${item.tipo}</span><strong>${item.nome}</strong></span>
    <span class="ficha" id="ficha-${item.id}"></span>
    <span class="ref" aria-hidden="true">0${i+1}</span>
  </a>`
}

function projetos(galeria) {
  document.title = 'Plano Arquitetura — Projetos'
  raiz.innerHTML = `<section id="projetos" class="inicio" tabindex="-1">
    <div class="abertura">
      <h2>Projetos <sup>03</sup></h2>
      <div role="group" aria-label="Visualização dos projetos" class="modos">
        <button aria-pressed="${!indice}" title="Galeria" aria-label="Galeria">${icone('galeria')}<span>Galeria</span></button>
        <button aria-pressed="${indice}" title="Lista" aria-label="Lista">${icone('lista')}<span>Lista</span></button>
      </div>
    </div>
    <div class="acervo ${indice?'indice':''}">${catalogo.map(cartao).join('')}</div>
    <footer><a href="#inicio">Plano Arquitetura ↑</a><a href="../">Voltar à Forma ↗</a></footer>
  </section>`
  cancelar = apresentar(raiz, catalogo, ultimoProjeto, galeria)
  const modos = raiz.querySelectorAll('.modos button')
  modos.forEach((botao,i) => botao.onclick = () => {
    indice = i === 1
    raiz.querySelector('.acervo').classList.toggle('indice',indice)
    modos.forEach(b => b.setAttribute('aria-pressed', b === botao))
  })
  for (const {id} of catalogo) {
    const celula = document.getElementById('ficha-'+id)
    abrirDados(id).then(d => {
      const n = d.niveis.reduce((s,v) => s+(v.repeticoes || 1),0)
      celula.innerHTML = `<span>${area(d.area)}</span><span>${n === 1?'Térrea':n+' pavimentos'}</span>`
    }).catch(() => {})
  }
  if(galeria) {
    raiz.querySelector('#projetos').scrollIntoView()
    raiz.querySelector('#projetos').focus({preventScroll:true})
  }
  if (ultimoProjeto && galeria) {
    raiz.querySelector('.cartao.'+ultimoProjeto).focus({preventScroll:true})
    ultimoProjeto = null
  }
}

function ficha(item,d) {
  const pos = catalogo.indexOf(item)
  const anterior = catalogo[(pos+2)%3], proximo = catalogo[(pos+1)%3]
  const n = d.niveis.reduce((s,v) => s+(v.repeticoes || 1),0)
  raiz.innerHTML = `<section class="detalhe">
    <nav class="passador" aria-label="Projetos">
      <a href="#projetos">${icone('galeria')}Projetos</a>
      <div><a href="#${anterior.id}" aria-label="${anterior.nome}">${icone('anterior')}</a>
      <span>0${pos+1} &nbsp; / &nbsp; 03</span>
      <a href="#${proximo.id}" aria-label="${proximo.nome}">${icone('proximo')}</a></div>
    </nav>
    <div class="dupla">
      <figure class="vista ${item.id}">${foto(item.id,item.nome)}
        <a class="abrir360" href="#${item.id}/360">${icone('360')} Visita 360° ${icone('seta')}</a>
      </figure>
      <div class="resumo">
        <div class="memorial"><span class="micro">${item.tipo}</span>
        <h1>${item.nome}</h1><p>${d.texto || item.descricao}</p></div>
        <dl><div><dt>Área bruta</dt><dd>${area(d.area)}</dd></div>
        <div><dt>Pavimentos</dt><dd>${numero(n)}</dd></div>
        <div><dt>Terreno</dt><dd>${numero(d.lote[0])} × ${numero(d.lote[1])} m</dd></div></dl>
        <nav class="acoes" aria-label="Explorar ${item.nome}">
          ${[['planta','Planta baixa'],['montar','Montar em 3D'],['tour','Tour 3D']].map(([modo,titulo]) =>
            `<a href="#${item.id}/${modo}">${icone(modo)}${titulo}${icone('seta')}</a>`).join('')}
        </nav>
      </div>
    </div>
  </section>`
}

async function atualizar() {
  const atual = ++sequencia
  cancelar?.()
  cancelar = null
  const [id,modo,piso,sala] = location.hash.slice(1).split('/')
  const item = catalogo.find(x => x.id === id)
  const imersivo = Boolean(item && ['planta','montar','tour','360'].includes(modo))
  document.body.classList.toggle('imersivo',imersivo)
  document.body.classList.toggle('capa-inicial',!item)
  if(document.fullscreenElement && !imersivo) document.exitFullscreen().catch(()=>{})
  raiz.focus({preventScroll:true})
  window.scrollTo(0,0)
  if (!item) return projetos(id==='projetos' || (!id && Boolean(ultimoProjeto)))
  ultimoProjeto = id
  document.title = item.nome+' — Plano Arquitetura'
  raiz.innerHTML = '<div class="aviso" role="status">Carregando projeto…</div>'
  try {
    const d = await abrirDados(id)
    if (atual !== sequencia) return
    if (!imersivo) return ficha(item,d)
    if (modo==='360') {
      const {visita} = await import('./visita.js')
      if (atual !== sequencia) return
      raiz.replaceChildren()
      cancelar = visita(raiz,d,{indice:['2','3'].includes(piso)?Number(piso)-1:0})
      return
    }
    const {explorar} = await import('./explorar.js')
    if (atual !== sequencia) return
    cancelar = explorar(raiz, d, modo, Number(piso) || 0, sala)
  } catch (erro) {
    if (atual !== sequencia) return
    console.error(erro)
    raiz.innerHTML = '<div class="aviso" role="alert">Não foi possível carregar este projeto. <button>Tentar de novo</button><a href="#projetos">Voltar aos projetos</a></div>'
    raiz.querySelector('button').onclick = atualizar
  }
}

window.addEventListener('hashchange', atualizar)
window.addEventListener('keydown', evento => {
  if (evento.key !== 'Escape' || evento.defaultPrevented || document.fullscreenElement) return
  const [id, modo] = location.hash.slice(1).split('/')
  if (catalogo.some(x => x.id === id)) location.hash = modo ? id : 'projetos'
})
atualizar()
