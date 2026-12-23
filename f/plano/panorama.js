import * as T from './vendor/three/three.module.min.js'

const rad = Math.PI / 180
const { clamp } = T.MathUtils
// Azimute a partir do centro de cada panorama, inclinação e destino.
// Só os pares com passagem direta recebem a seta. Os demais são atalhos.
const rotas = {
  cumaru: [
    [[-137, -15, 1], [39, -14, 2, 'Escada']],
    [[-145, -15, 0], [-53, -12, 2, 'Escada']],
    [[-137, -12, 0, 'Escada'], [-93, -8, 1, 'Escada']]
  ],
  horizonte: [
    [[24, -15, 1], [-157, -11, 2, 'Atalho']],
    [[-139, -15, 0], [-48, -11, 2, 'Atalho']],
    [[-135, -11, 0, 'Atalho'], [-98, -11, 1, 'Atalho']]
  ],
  prisma: [
    [[27, -13, 1, 'Elevador'], [61, -10, 2, 'Elevador']],
    [[-88, -12, 0, 'Elevador'], [-38, -13, 2, 'Circulação íntima']],
    [[170, -11, 0, 'Elevador'], [137, -11, 1, 'Circulação íntima']]
  ]
}

function esfera(canvas, gl, camera) {
  const render = new T.WebGLRenderer({ canvas, context:gl })
  render.outputColorSpace = T.SRGBColorSpace
  const cena = new T.Scene()
  // Centro u=0,5 em -Z, longitudes crescentes para a direita (+X).
  const geo = new T.SphereGeometry(5, 128, 80).scale(-1, 1, 1).rotateY(-Math.PI / 2)
  const mat = new T.MeshBasicMaterial({ toneMapped:false })
  cena.add(new T.Mesh(geo, mat))
  return {
    foto(img) {
      const mapa = new T.Texture(img)
      mapa.colorSpace = T.SRGBColorSpace
      mapa.wrapS = T.RepeatWrapping
      mapa.needsUpdate = true
      mat.map?.dispose()
      mat.map = mapa
    },
    desenhar(w, h) {
      const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(3200000 / (w*h)))
      const x = Math.round(w*dpr), y = Math.round(h*dpr)
      if (canvas.width !== x || canvas.height !== y) render.setSize(x, y, false)
      render.render(cena, camera)
    },
    dispose() {
      mat.map?.dispose()
      mat.dispose()
      geo.dispose()
      render.dispose()
      render.forceContextLoss()
    }
  }
}

// Projeção retangular da mesma esfera para navegadores sem aceleração 3D.
// Reduz amostragem durante os gestos e recupera os detalhes ao parar.
function projetor2D(canvas, camera) {
  const ctx = canvas.getContext('2d', {alpha:false})
  let pixels, largura, altura, quadro
  return {
    foto(img) {
      const base = document.createElement('canvas')
      largura = base.width = Math.min(img.naturalWidth, 3072)
      altura = base.height = Math.round(largura/2)
      const c = base.getContext('2d', { willReadFrequently:true })
      c.drawImage(img, 0, 0, largura, altura)
      pixels = new Uint32Array(c.getImageData(0, 0, largura, altura).data.buffer)
      base.width = 0
    },
    desenhar(w, h, movimento) {
      const escala = Math.min(1, Math.sqrt((movimento ? 90000 : 960000)/(w*h)))
      const W = Math.max(1, Math.round(w*escala)), H = Math.max(1, Math.round(h*escala))
      if (!quadro || canvas.width !== W || canvas.height !== H) {
        canvas.width = W
        canvas.height = H
        quadro = ctx.createImageData(W,H)
      }
      const out = new Uint32Array(quadro.data.buffer)
      const k = Math.tan(camera.fov * rad / 2) / H
      const s = Math.sin(camera.rotation.x), c = Math.cos(camera.rotation.x)
      const origem = .5 - camera.rotation.y / (2*Math.PI)
      for (let j=0, n=0; j<H; j++) {
        const y = (H - 2*j - 1)*k
        const frente = c - y*s, topo = s + y*c
        for (let i=0; i<W; i++) {
          const x = (2*i + 1 - W)*k
          const u = origem + Math.atan2(x, frente) / (2*Math.PI)
          const v = .5 - Math.atan2(topo, Math.sqrt(x*x + frente*frente)) / Math.PI
          out[n++] = pixels[Math.min(altura-1, Math.floor(v*altura))*largura + Math.floor((u-Math.floor(u))*largura)]
        }
      }
      ctx.putImageData(quadro,0,0)
    },
    dispose() { pixels = quadro = null }
  }
}

function marcador([az, elev, destino, via], nomes, go) {
  const botao = document.createElement('button')
  botao.type = 'button'
  botao.setAttribute('aria-label', 'Ir para ' + nomes[destino] + (via ? ' via ' + via.toLowerCase() : ''))
  botao.style.cssText = 'position:absolute;left:0;top:0;display:flex;align-items:center;gap:9px;min-height:44px;padding:6px 15px 6px 6px;width:max-content;max-width:185px;border-radius:28px;background:#101010cc;border:1px solid #faf9f677;box-shadow:0 3px 14px #10101024;color:#faf9f6;font:550 12px/1.22 Manrope,sans-serif;text-align:left;cursor:pointer;touch-action:manipulation'
  botao.style.fontFamily = '"Manrope Variable",Manrope,sans-serif'
  const icone = document.createElement('span')
  icone.style.cssText = 'background:#faf9f6;color:#101010;border-radius:50%;width:31px;height:31px;display:grid;place-items:center;flex-shrink:0'
  const tracado = !via ? 'M4 14l8-8 8 8 M7 18l5-5 5 5' :
    via === 'Escada' ? 'M2 19h5v-5h5V9h5V4h5' :
    via === 'Elevador' ? 'M4 9l4-4 4 4M8 5v13m4-4 4 4 4-4M16 5v13' :
    'M9 15l6-6m-4-2 2-2a4 4 0 0 1 6 6l-2 2m-4 4-2 2a4 4 0 0 1-6-6l2-2'
  icone.innerHTML = '<svg aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="'+tracado+'"/></svg>'
  const rotulo = document.createElement('span')
  if (via) {
    const detalhe = document.createElement('small')
    detalhe.style.cssText = 'display:block;font:500 10px/1.4 Manrope,sans-serif;color:#e2e2e2'
    detalhe.textContent = via
    detalhe.style.fontFamily = 'inherit'
    rotulo.append(detalhe)
  }
  rotulo.append(nomes[destino])
  botao.append(icone, rotulo)
  botao.onclick = () => go(destino)
  const dir = new T.Vector3().setFromSphericalCoords(1, (90-elev)*rad, (180-az)*rad)
  return {botao, dir}
}

export function criarPanorama({
  el, projeto, indice=0, nomes, onChange, onLoading, onError, onAuto, onFallback
}) {
  const pontos = rotas[projeto]
  if (!pontos) throw new Error('Projeto sem panoramas')
  const canvas = document.createElement('canvas')
  canvas.style.cssText = 'position:absolute;inset:0;display:block;width:100%;height:100%;touch-action:none;cursor:grab'
  canvas.tabIndex = 0
  canvas.setAttribute('aria-label','Panorama 360°. Use as setas para olhar, mais e menos para zoom e Home para centralizar.')
  const camera = new T.PerspectiveCamera(64, 1, .1, 10)
  const gl = canvas.getContext('webgl2', {alpha:false,antialias:false,powerPreference:'low-power'})
  const motor = gl ? esfera(canvas, gl, camera) : projetor2D(canvas, camera)
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)')
  const eventos = new AbortController()
  const toques = new Map()
  let w, h, yaw=0, pitch=-6, fov=64, alvoX=0, alvoY=-6, alvoFov=64
  let animando=false, frame=0, antes=0, atual=-1, carregando, encerrado=false
  let marcadores=[], transicao
  el.append(canvas)
  if (!gl) onFallback?.(true)

  const pos = new T.Vector3()
  let lente
  function localizar() {
    const rodape = h<540 && w>h ? 66 : w<=700 ? 165 : 122
    const ocupados = lente ? [lente] : []
    for (const {botao, dir} of marcadores) {
      pos.copy(dir).project(camera)
      const x = (pos.x+1)*w/2, y = (1-pos.y)*h/2
      const mx = 24+botao.offsetWidth/2, my = botao.offsetHeight/2
      const box = {x,y,l:mx-24,a:my}
      const coberto = ocupados.some(b=>Math.abs(x-b.x)<box.l+b.l+8 && Math.abs(y-b.y)<my+b.a+8)
      const visivel = !coberto && pos.z<1 && x>=mx && x<=w-mx && y>=76+my && y<=h-rodape-my
      if (visivel) ocupados.push(box)
      if (!visivel && document.activeElement === botao) canvas.focus({preventScroll:true})
      botao.style.visibility = visivel ? 'visible' : 'hidden'
      if (visivel) botao.style.transform = 'translate('+x+'px,'+y+'px) translate(-50%,-50%)'
    }
  }
  function agendar() {
    if (!frame && !encerrado && atual>=0) frame=requestAnimationFrame(atualizar)
  }
  function atualizar(tempo) {
    frame=0
    const dt = Math.min(.06, Math.max(.001, (tempo-antes)/1000))
    antes=tempo
    if (animando && !document.hidden) alvoX += 5 * dt
    const k = reduzir.matches ? 1 : 1 - Math.exp(-16*dt)
    yaw += (alvoX-yaw)*k
    pitch += (alvoY-pitch)*k
    fov += (alvoFov-fov)*k
    const move = animando || Math.abs(yaw-alvoX)+Math.abs(pitch-alvoY)+Math.abs(fov-alvoFov)>.015
    if (!move) {
      yaw = alvoX = T.MathUtils.euclideanModulo(alvoX+180,360)-180
      pitch = alvoY
      fov = alvoFov
    }
    camera.aspect = w/h
    camera.fov = fov
    camera.rotation.set(pitch*rad, -yaw*rad, 0, 'YXZ')
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    motor.desenhar(w,h,move)
    localizar()
    if (move) agendar()
  }
  function ajustar() {
    w = Math.max(1,el.clientWidth)
    h = Math.max(1,el.clientHeight)
    const zoom = el.parentElement?.querySelector('.lente360')?.getBoundingClientRect()
    const origem = el.getBoundingClientRect()
    lente = zoom?.width ? {x:zoom.x-origem.x+zoom.width/2, y:zoom.y-origem.y+zoom.height/2,
                           l:zoom.width/2, a:zoom.height/2} : null
    agendar()
  }
  const observador = new ResizeObserver(ajustar)
  observador.observe(el)
  ajustar()

  function auto(ativo) {
    if (encerrado || animando===ativo) return
    animando=ativo
    onAuto?.(ativo)
    agendar()
  }
  function girar(dx,dy) {
    auto(false)
    alvoX += dx
    alvoY = clamp(alvoY+dy,-89.9,89.9)
    agendar()
  }
  function zoom(fator) {
    if (!(fator>0)) return
    auto(false)
    alvoFov = clamp(2*Math.atan(Math.tan(alvoFov*rad/2)/fator)/rad,30,88)
    agendar()
  }
  function reset() {
    auto(false)
    alvoX=360*Math.round(yaw/360)
    alvoY=-6
    alvoFov=64
    agendar()
  }
  function gesto() {
    const [a,b] = toques.values()
    return b ? [(a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(a.x-b.x,a.y-b.y)] : [a.x,a.y,0]
  }
  function ouvir(tipo,fn) {
    canvas.addEventListener(tipo,fn,{signal:eventos.signal,passive:false})
  }
  ouvir('pointerdown', e=>{
    if (e.button!==0 || toques.size>=2) return
    auto(false)
    canvas.focus({preventScroll:true})
    canvas.setPointerCapture(e.pointerId)
    canvas.style.cursor='grabbing'
    toques.set(e.pointerId,e)
  })
  ouvir('pointermove', e=>{
    if (!toques.has(e.pointerId)) return
    const [x,y,d]=gesto()
    toques.set(e.pointerId,e)
    const [u,v,t]=gesto()
    const graus = 2*Math.tan(fov*rad/2)/h/rad
    girar((x-u)*graus,(v-y)*graus)
    if (d>1 && t>1) zoom(t/d)
  })
  function soltar(e) {
    toques.delete(e.pointerId)
    if (!toques.size) canvas.style.cursor='grab'
  }
  for (const tipo of ['pointerup','pointercancel','lostpointercapture']) ouvir(tipo,soltar)
  ouvir('wheel', e=>{
    e.preventDefault()
    zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode ? 16 : 1),-240,240)*.0015))
  })
  ouvir('keydown', e=>{
    if (e.ctrlKey || e.metaKey || e.altKey) return
    switch(e.key) {
      case 'ArrowLeft': girar(-14,0); break
      case 'ArrowRight': girar(14,0); break
      case 'ArrowUp': girar(0,10); break
      case 'ArrowDown': girar(0,-10); break
      case '+': case '=': zoom(1.2); break
      case '-': zoom(1/1.2); break
      case 'Home': reset(); break
      default: return
    }
    e.preventDefault()
    e.stopPropagation()
  })
  ouvir('webglcontextrestored', agendar)

  function dissolver() {
    transicao?.remove()
    if (atual<0 || reduzir.matches) return
    // Copiar no mesmo quadro, sem reter o framebuffer nem duas texturas na GPU.
    if (gl) motor.desenhar(w,h,false)
    const capa = document.createElement('canvas')
    capa.width=canvas.width
    capa.height=canvas.height
    capa.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
    capa.getContext('2d').drawImage(canvas,0,0)
    el.append(capa)
    transicao=capa
    capa.animate([{opacity:1},{opacity:0}],{duration:420,easing:'ease-out'}).onfinish=()=>{
      capa.remove()
      if (transicao===capa) transicao=null
    }
  }
  async function go(i) {
    if (encerrado || !pontos[i]) return
    if (carregando) carregando.src=''
    const img = carregando = new Image()
    onLoading?.(true)
    let falha
    try {
      img.src = new URL('./imagens/360/'+projeto+'-'+(i+1)+'.webp',import.meta.url)
      await img.decode()
      if (encerrado || carregando!==img) return
      dissolver()
      motor.foto(img)
      atual=i
      yaw=alvoX=0
      pitch=alvoY=-6
      fov=alvoFov=64
      // O marcador vai sair do DOM. Preserve as setas sem roubar foco dos controles externos.
      if (marcadores.some(({botao})=>botao===document.activeElement)) canvas.focus({preventScroll:true})
      for (const {botao} of marcadores) botao.remove()
      marcadores=pontos[i].map(rota=>marcador(rota,nomes,go))
      for (const {botao} of marcadores) el.append(botao)
      cancelAnimationFrame(frame)
      atualizar(performance.now())
      onChange?.(i)
    } catch (erro) {
      falha=erro
    } finally {
      if (!encerrado && carregando===img) {
        carregando=null
        onLoading?.(false)
        if (falha) onError?.(falha,i)
      }
    }
  }
  function dispose() {
    if (encerrado) return
    encerrado=true
    if (carregando) carregando.src=''
    cancelAnimationFrame(frame)
    observador.disconnect()
    eventos.abort()
    toques.clear()
    motor.dispose()
    transicao?.remove()
    for (const {botao} of marcadores) botao.remove()
    canvas.remove()
  }
  go(indice)
  return { go, zoom, reset, auto, dispose }
}
