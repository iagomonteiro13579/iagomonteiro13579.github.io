const pista = document.querySelector('#pista')
const atalho = document.querySelector('#ver-pista')
const palco = pista.querySelector('.paisagem')
const miniaturas = pista.querySelector('.miniaturas')
const titulos = ['Perfil lateral', 'Vista frontal', 'Vista superior']
const locais = ['de perfil', 'de frente', 'visto de cima']
let indice = 0
let toque

function mudar(i) {
  indice = (i + titulos.length) % titulos.length
  pista.querySelector('h2').textContent = titulos[indice]
  pista.querySelector('.controle span').textContent = '0' + (indice + 1) + ' / 03'
  for (const [j, img] of [...palco.children].entries()) {
    img.setAttribute('aria-hidden', String(j !== indice))
    miniaturas.children[j].setAttribute('aria-pressed', String(j === indice))
  }
}

pista.querySelector('.controle button:first-child').onclick = () => mudar(indice - 1)
pista.querySelector('.controle button:last-child').onclick = () => mudar(indice + 1)
pista.onkeydown = e => {
  if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return
  e.preventDefault()
  mudar(indice + (e.key === 'ArrowRight' ? 1 : -1))
  if (miniaturas.contains(e.target)) miniaturas.children[indice].focus({preventScroll: true})
}
pista.ontouchstart = e => { toque = e.touches[0] }
pista.ontouchend = e => {
  const fim = e.changedTouches[0]
  if (toque && Math.abs(toque.clientX - fim.clientX) > 55 && Math.abs(toque.clientY - fim.clientY) < 45) {
    mudar(indice + (toque.clientX > fim.clientX ? 1 : -1))
  }
}

export function exibirPista(modelo) {
  pista.hidden = atalho.hidden = false
  pista.setAttribute('aria-label', modelo.completo + ' em estúdio')
  pista.querySelector('.legenda small').textContent = modelo.completo + '  /  Estúdio Vértice'
  palco.replaceChildren()
  miniaturas.replaceChildren()
  titulos.forEach((titulo, i) => {
    const foto = new Image()
    foto.alt = 'Lamborghini ' + modelo.completo + ' estacionado ' + locais[i] + '. Cena ilustrativa gerada por IA.'
    foto.src = './fotos/' + modelo.id + '-estudio-' + (i + 1) + '.webp'
    foto.decoding = 'async'
    if (i > 0) foto.loading = 'lazy'
    palco.append(foto)
    const botao = document.createElement('button')
    botao.type = 'button'
    botao.setAttribute('aria-label', 'Ver ' + titulo.toLowerCase())
    const mini = foto.cloneNode()
    mini.alt = ''
    mini.loading = 'lazy'
    botao.append(mini)
    botao.onclick = () => mudar(i)
    miniaturas.append(botao)
  })
  mudar(0)
  if (location.hash === '#pista') requestAnimationFrame(() => pista.scrollIntoView({behavior: 'instant'}))
}
