import { area, numero, icone, foto } from './util.js'
import { prepararCenas } from './cenas.js'
import { visita } from './visita.js'
import { desenho, navegarPlanta, redes, nomesPontos, coresPrancha, iconesTecnicos } from './planta.js'
const disciplinas=['Arquitetura','Hidráulica','Esgoto','Elétrica e iluminação','Tomadas e interruptores']
function simbolos(piso,c,visiveis) {
  const categorias=new Set(piso.ambientes.map(a=>a.tipo))
  const vaos=new Set(piso.vaos.map(v=>v.tipo))
  const itens={ambiente:'Ambiente',parede:'Parede',cota:'Linha de cota',aberto:piso.y===0?'Lote e área aberta':'Divisão aberta'}
  if(categorias.has('piscina')&&c.mobiliario) itens.piscina='Piscina'
  if(vaos.has('porta')) itens.porta='Porta de giro'
  if(vaos.has('correr')) itens.correr='Porta de correr'
  if(vaos.has('janela')||vaos.has('vidro')) itens.janela='Janela ou vidro'
  if(c.mobiliario){
    itens.movel='Mobiliário'
    itens.louca='Louças e metais'
    if(categorias.has('jardim')) itens.jardim='Vegetação'
    if(categorias.has('escada')) itens.escada='Escada'
    if(categorias.has('elevador')) itens.elevador='Elevador'
  }
  for(const key of visiveis) itens[key]=nomesPontos[key]
  const tracos={eletrica:'Elétrica',fria:'Água fria',quente:'Água quente',esgoto:'Esgoto'}
  return Object.entries(itens).map(([k,v])=>`<span><svg viewBox="0 0 24 24" class="ico"><path d="${iconesTecnicos[k]}"/></svg>${v}</span>`).join('')+
    Object.keys(tracos).filter(k=>c[k]).map(k=>`<span><i style="border-color:${coresPrancha[k]};border-style:${k==='quente'?'dashed':'solid'}"></i>${tracos[k]}</span>`).join('')
}
function filtroPonto(d,tipo) {
  if(d===3) return !['tomada','interruptor'].includes(tipo)
  if(d===4) return tipo!=='luz'
  return true
}

const botao = (id,icon,titulo,label='') => `<button type="button" id="${id}" title="${titulo}" aria-label="${titulo}">${icone(icon)}${label}</button>`
const titulos = {planta:'Planta baixa',montar:'Montar em 3D',tour:'Tour 3D'}
const trilhas = {
  cumaru:[['hall','escritorio','estar','cozinha','gourmet','deck','sauna','escada'],['familia','suite3','suite4','varanda4']],
  horizonte:[['hall','biblioteca','estar','jantar','cozinha','gourmet','alpendre','spa','galeria','suite5']],
  prisma:[['lobby','hall'],['foyer','academia','salao','terraco'],['estar','cozinha','suite4'],['estar','terraco']]
}
const nomePiso = p => p.repeticoes?'Tipo · 2º a '+(p.repeticoes+1)+'º':p.nome
function painelCamadas() {
  const labels={mobiliario:'Mobiliário',eletrica:'Elétrica',hidraulica:'Hidráulica',fria:'Água fria',quente:'Água quente',esgoto:'Esgoto'}
  return `<details class="camadas"><summary>${icone('montar')}Camadas</summary>
    <div class="folha">
    ${Object.entries(labels).map(([k,v])=>`<label class="${['fria','quente','esgoto'].includes(k)?'subrede':''}">
       <input type="checkbox" name="${k}" ${k==='mobiliario'?'checked':''}>
       ${v}${redes[k]?'<i style="background:'+redes[k]+'"></i>':''}
    </label>`).join('')}
    <small>Instalações esquemáticas · estudo conceitual</small>
    </div></details>`
}
function barra(p,modo) {
  return `<header class="barra">
    <a href="#${p.id}" title="Voltar a ${p.nome}" aria-label="Voltar a ${p.nome}" class="sair">${icone('voltar')}<span>${p.nome}</span></a>
    <nav aria-label="Visualizações">${Object.entries(titulos).map(([k,v])=>`<a href="#${p.id}/${k}" ${modo===k?'aria-current="page"':''}>${icone(k)}${v}</a>`).join('')}</nav>
    <div class="extras">${document.fullscreenEnabled?botao('tela','tela','Alternar tela cheia'):''}
    <a class="x" href="#${p.id}" title="Fechar" aria-label="Fechar">${icone('fechar')}</a></div></header>`
}
function seletor(p,todos=false) {
  return `<select aria-label="Pavimento" id="piso">${todos?'<option value="-1">Todos os pisos</option>':''}${p.niveis.map((n,i)=>`<option value="${i}">${nomePiso(n)}</option>`).join('')}</select>`
}
function comparador(p) {
  return `<dialog class="comparador">
    <div class="cabeca"><strong>${p.nome}</strong>${botao('sair-comparador','fechar','Fechar comparação')}</div>
    <div class="duas">${foto(p.id,'Perspectiva final de '+p.nome)}${foto(p.id+'-maquete','Maquete de '+p.nome)}
      <span>Maquete</span><span>Imagem final</span><i>↔</i>
      <input type="range" aria-label="Comparar maquete e imagem final" value="50" min="0" max="100">
    </div>
  </dialog>`
}
function montagem(p) {
  return `<div class="ferramentas">${seletor(p,true)}${painelCamadas()}
    <button id="comparar">${icone('comparar')}Comparar</button>
  </div>
  <div class="janela"></div>
  <div class="ajustes">
    <select id="angulo" aria-label="Ângulo de visão"><option value="perspectiva">Perspectiva</option><option value="frente">Fachada</option><option value="topo">Superior</option></select>
    <select id="acabamento" aria-label="Representação"><option value="normal">Materiais</option><option value="clay">Maquete</option><option value="arame">Contornos</option></select>
  </div>
  <div class="zoom">${botao('mais','mais','Aproximar')}${botao('menos','menos','Afastar')}${botao('ajustar','ajustar','Ajustar vista')}</div>
  <div class="painel-montar">
    ${botao('tocar','pausa','Pausar')}${botao('repetir','reiniciar','Repetir montagem')}
    <label class="regua"><span><span id="etapa">Montagem</span><output id="porcentagem">0%</output></span><input id="tempo" type="range" min="0" max="1000" value="0" aria-label="Progresso da montagem"></label>
    ${botao('concluir','concluir','Concluir montagem')}
    <label class="regua separar"><span>Separar camadas</span><input id="explodir" type="range" min="0" max="100" value="0"></label>
  </div>`
}
function planta(p) {
  return `<div class="caderno">
    <div class="ferramentas">${seletor(p)}
      <select id="disciplina" aria-label="Disciplina">${disciplinas.map((n,i)=>`<option value="${i}">${n}</option>`).join('')}</select>
      ${painelCamadas()}
    </div>
    <div class="prancha"><div class="mapa"></div></div>
    <div class="rodape">
      <div class="paginas">${botao('pagina-anterior','anterior','Prancha anterior')}<output id="pagina" aria-live="polite"></output>${botao('pagina-proxima','proximo','Próxima prancha')}</div>
      <small>Cotas em metros · estudo conceitual</small><button id="foco-rede" hidden title="Ampliar os próximos pontos da instalação">Focar rede</button>
      <div class="zoom">${botao('mais','mais','Aproximar')}${botao('menos','menos','Afastar')}${botao('ajustar','ajustar','Ajustar vista')}</div>
      <button id="legenda-toggle" aria-controls="legenda" aria-expanded="false">Legenda</button>
    </div></div>
    <aside class="lateral">
      <div id="legenda"><div class="cabeca"><h2>Legenda</h2>${botao('fechar-legenda','fechar','Fechar legenda')}</div>
      <div class="simbolos"></div><h3>Ambientes</h3></div>
      <div class="lista-ambientes"></div>
      <div class="escolha">
        <select aria-label="Ambiente" id="ambiente"></select>
        <div class="medidas"></div>
        <a id="entrar" href="#${p.id}/tour">${icone('tour')}Entrar no ambiente</a>
      </div>
    </aside>`
}
function tour(p) {
  return `<div class="janela"></div>
    <div class="tipos-visita" role="group" aria-label="Modo de visita">
      <button id="panorama" aria-label="Visita 360°" aria-haspopup="dialog">${icone('360')}360°</button>
      <button id="percurso" aria-pressed="true">Percurso guiado</button>
      <button id="livre" aria-pressed="false">Explorar livre</button>
    </div>
    <div class="ferramentas">${painelCamadas()}<button id="cenas">${icone('olho')}Cenas realistas</button></div>
    <button class="mini" title="Abrir planta deste pavimento" aria-label="Abrir planta deste pavimento"></button>
    <div class="guia">
      <div class="sobre-sala" aria-live="polite"></div>
      <div class="controles">
        ${botao('prev','anterior','Ambiente anterior')}${botao('guiar','play','Iniciar visita guiada')}${botao('next','proximo','Próximo ambiente')}
        ${botao('reiniciar-tour','reiniciar','Reiniciar percurso')}
      </div>
      <div class="andamento" aria-hidden="true"></div>
    </div>
    <div class="direcional" role="group" aria-label="Caminhar">
      <button data-lado="0" data-frente="1" aria-label="Avançar">${icone('proximo')}</button>
      <button data-lado="-1" data-frente="0" aria-label="Andar à esquerda">${icone('anterior')}</button>
      <button data-lado="1" data-frente="0" aria-label="Andar à direita">${icone('proximo')}</button>
      <button data-lado="0" data-frente="-1" aria-label="Recuar">${icone('proximo')}</button>
    </div>
    <div class="trilha"></div>
    <p class="dica">Arraste para olhar<span> ou use Shift + setas<br>WASD ou setas para andar</span></p>`
}
function alternar(btn,ativo,sim,nao) {
  btn.setAttribute('aria-label',btn.title=ativo?sim:nao)
  btn.innerHTML=icone(ativo?'pausa':'play')
}

export function explorar(raiz,p,modo,nivel,sala) {
  const $ = s=>raiz.querySelector(s)
  const todos = s=>[...raiz.querySelectorAll(s)]
  const pisos=p.niveis
  let disciplina=0
  if (!pisos[nivel]) nivel=0
  const camada={mobiliario:true,eletrica:false,hidraulica:false,fria:false,quente:false,esgoto:false}
  let motor, sistemas, fechado=false, zoom, guia=false, timer, cenas, livre=false, sair360
  const inicioLivre = Boolean(sala)
  let tocando=true, t=0
  const focar = n=>n.ambientes.find(a=>['estar','lobby','salao'].includes(a.id)) || n.ambientes[0]
  const caminho = pisos.flatMap((n,i)=>trilhas[p.id][i].map(id=>n.ambientes.find(a=>a.id===id)).filter(Boolean).map(a=>({nivel:i,...a})))
  const conteudo={planta,montar:montagem,tour}
  raiz.innerHTML=`<section class="explorador">${barra(p,modo)}
    <div class="palco ${modo}">${conteudo[modo](p)}
      <output class="aviso-ponto" hidden></output>
      <div class="carregando" role="status">Preparando ${titulos[modo].toLowerCase()}…</div>
    </div>${comparador(p)}</section>`
  const palco=$('.palco')
  const camadas=$('.camadas')
  const dialog=$('.comparador')
  const limpar=()=>{
    fechado=true
    clearTimeout(timer)
    cenas?.fechar()
    sair360?.()
    if (dialog.open) dialog.close()
    motor?.dispose()
    document.removeEventListener('keydown',teclas)
  }
  if ($('#tela')) $('#tela').onclick=()=>{
    const tela=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
    tela.catch(()=>{})
  }
  function teclas(e) {
    if(modo==='planta' && e.key==='Escape' && palco.classList.contains('aberto')){
      e.preventDefault()
      legenda(false)
    }
    if(modo==='planta' && ['ArrowLeft','ArrowRight'].includes(e.key) && !e.target.matches('select,input')){
      e.preventDefault()
      passarPagina(e.key==='ArrowLeft'?-1:1)
    }
    if (e.key==='Escape' && (dialog.open || camadas?.open)) {
      e.preventDefault()
      if(dialog.open) dialog.close()
      else camadas.open=false
    }
    if (modo==='tour' && !livre && !dialog.open && ['ArrowLeft','ArrowRight'].includes(e.key)) {
      e.preventDefault()
      parar()
      passo(e.key==='ArrowLeft'?-1:1)
    }
  }
  document.addEventListener('keydown',teclas)
  palco.onpointerdown=e=>{if(camadas?.open && !camadas.contains(e.target)) camadas.open=false}
  const mostrarPonto = (ponto,indice=nivel)=>{
    if (!ponto) return
    const info=$('.aviso-ponto')
    const {tipo,ambiente}=ponto
    const n=pisos[indice]||pisos[nivel]
    const nome=n.ambientes.find(a=>a.id===ambiente)?.nome
    info.textContent=[nomesPontos[tipo] || tipo,nome].filter(Boolean).join(' · ')
    info.hidden=false
    clearTimeout(timer)
    timer=setTimeout(()=>info.hidden=true,3600)
  }
  function aplicar() {
    if (!camadas) return
    camadas.querySelectorAll('input').forEach(el=>el.checked=camada[el.name])
    if (motor) motor.layers(camada)
    if(modo!=='planta') return
    $('.moveis').style.display=camada.mobiliario?'':'none'
    $('.desenho').classList.toggle('tecnica',camada.hidraulica||camada.eletrica)
    const visiveis=new Set()
    for(const item of todos('[data-rede]')) {
      const visivel=item.dataset.rede.split(' ').some(k=>camada[k]) && filtroPonto(disciplina,item.dataset.tipo)
      if(visivel && item.dataset.tipo)visiveis.add(item.dataset.tipo)
      item.style.display=visivel?'':'none'
    }
    $('.simbolos').innerHTML=simbolos(pisos[nivel],camada,visiveis)
    $('#foco-rede').hidden=!visiveis.size
    $('#foco-rede').dataset.index='0'
  }
  if(camadas) camadas.onchange=e=>{
    const el=e.target
    camada[el.name]=el.checked
    if (el.name==='hidraulica') camada.fria=camada.quente=camada.esgoto=el.checked
    camada.hidraulica=camada.fria||camada.quente||camada.esgoto
    aplicar()
  }
  function selecionar(id,deslocar=true) {
    const n=pisos[nivel]
    const a=n.ambientes.find(item=>item.id===id) || n.ambientes[0]
    sala=a.id
    for (const el of todos('[data-sala]')) el.classList.toggle('ativa',el.dataset.sala===sala)
    for(const el of todos('[data-numero]')) el.classList.toggle('ativo',el.dataset.numero===sala)
    const b=$('button.ativa')
    if(deslocar && b) b.parentElement.scrollTop=b.offsetTop-b.parentElement.offsetHeight/2
    $('#ambiente').value=sala
    const [,,w,h]=a.rect
    $('.medidas').innerHTML=`<span>${numero(w)} × ${numero(h)} m</span><strong>${area(w*h)}</strong>`
    $('#entrar').href=`#${p.id}/tour/${nivel}/${sala}`
  }
  function renderPlanta() {
    const n=pisos[nivel], sys=sistemas?.niveis.find(v=>v.id===n.id)
    $('#piso').value=String(nivel)
    const page=nivel*5+disciplina
    const total=pisos.length*5
    $('#pagina').textContent=String(page+1).padStart(2,'0')+' / '+String(total).padStart(2,'0')
    $('#disciplina').value=String(disciplina)
    $('#pagina-anterior').disabled=page===0
    $('#pagina-proxima').disabled=page===total-1
    $('.aviso-ponto').hidden=true
    $('.mapa').innerHTML=desenho(n,sala,false,sys,nivel===0?p.lote:null)
    zoom=navegarPlanta($('.mapa'),selecionar,index=>mostrarPonto(sys.pontos[index]),passarPagina)
    $('.lista-ambientes').innerHTML=n.ambientes.map((a,i)=>`<button data-sala="${a.id}"><span>${i+1}</span><div>${a.nome}<small>${numero(a.rect[2])} × ${numero(a.rect[3])} m · ${area(a.rect[2]*a.rect[3])}</small></div></button>`).join('')
    $('#ambiente').innerHTML=n.ambientes.map((a,i)=>`<option value="${a.id}">${String(i+1).padStart(2,'0')} · ${a.nome}</option>`).join('')
    $('#ambiente').onchange=e=>selecionar(e.target.value)
    todos('.lista-ambientes button').forEach(b=>b.onclick=()=>{selecionar(b.dataset.sala,false);legenda(false)})
    selecionar(sala)
    aplicar()
  }
  function legenda(aberta){
    palco.classList.toggle('aberto',aberta)
    $('#legenda-toggle').setAttribute('aria-expanded',aberta)
  }
  function passarPagina(delta) {
    const proxima=nivel*5+disciplina+delta
    if(proxima<0 || proxima>=pisos.length*5) return
    const andar=Math.floor(proxima/5)
    if (andar!==nivel) sala=null
    nivel=andar
    disciplina=proxima%5
    camada.fria=camada.quente=disciplina===1
    camada.esgoto=disciplina===2
    camada.hidraulica=camada.fria||camada.esgoto
    camada.eletrica=disciplina>=3
    renderPlanta()
  }
  function gerenciarPlanta() {
    renderPlanta()
    $('#legenda-toggle').onclick=()=>legenda(!palco.classList.contains('aberto'))
    $('#fechar-legenda').onclick=()=>legenda(false)
    $('#pagina-anterior').onclick=()=>passarPagina(-1)
    $('#pagina-proxima').onclick=()=>passarPagina(1)
    $('#disciplina').onchange=e=>passarPagina(Number(e.target.value)-disciplina)
    $('#foco-rede').onclick=()=>{
      const botao=$('#foco-rede')
      const sys=sistemas.niveis.find(v=>v.id===pisos[nivel].id)
      const pontos=todos('[data-ponto]').filter(el=>el.style.display!=='none').map(el=>sys.pontos[el.dataset.ponto])
      const salas=[...new Set(pontos.map(pt=>pt.ambiente))]
      const indice=Number(botao.dataset.index)%salas.length
      const alvo=salas[indice]
      const p=pontos.find(pt=>pt.ambiente===alvo)
      if(!p)return
      selecionar(alvo)
      zoom.centrar(p.pos[0],p.pos[2])
      botao.dataset.index=indice+1
    }
    $('#piso').onchange=e=>passarPagina((Number(e.target.value)-nivel)*5)
    $('#mais').onclick=()=>zoom(1.35)
    $('#menos').onclick=()=>zoom(1/1.35)
    $('#ajustar').onclick=()=>zoom(0)
  }
  function progresso(fracao,etapa) {
    if(fechado) return
    t=fracao
    $('#porcentagem').textContent=Math.round(t*100)+'%'
    $('#etapa').textContent=etapa
    $('#tempo').value=t*1000
    if(t>=1) pausar()
  }
  function pausar(){
    tocando=false
    motor?.pause()
    alternar($('#tocar'),false,'Pausar',t>=1?'Repetir':'Continuar')
  }
  function repetir() {
    $('#explodir').value=0
    motor.explode(0)
    $('#piso').value='-1'
    motor.isolate(null)
    motor.seek(0)
    motor.play()
    tocando=true
    alternar($('#tocar'),true,'Pausar','Continuar')
  }
  function fim() {motor.seek(1);pausar()}
  function comparar() {
    if (tocando && motor) pausar()
    dialog.showModal()
    $('#sair-comparador').onclick=()=>dialog.close()
    $('.duas input').oninput=e=>$('.duas').style.setProperty('--corte',e.target.value+'%')
  }
  function gerenciarMontagem() {
    $('#comparar').onclick=comparar
    $('#tocar').onclick=()=>{
      if(tocando) return pausar()
      if(t>=1) return repetir()
      motor.play()
      tocando=true
      alternar($('#tocar'),true,'Pausar','Continuar')
    }
    $('#tempo').oninput=e=>{motor.seek(e.target.value/1000);pausar()}
    $('#repetir').onclick=repetir
    $('#concluir').onclick=fim
    $('#explodir').oninput=e=>{if(t<1)fim(); motor.explode(e.target.value/100)}
    $('#angulo').onchange=$('#acabamento').onchange=e=>motor.view(e.target.value)
    $('#piso').onchange=e=>{
      if(t<1) fim()
      const escolhido=Number(e.target.value)
      nivel=Math.max(0,escolhido)
      motor.isolate(escolhido<0?null:escolhido)
    }
    $('#mais').onclick=()=>motor.zoom(1.2)
    $('#menos').onclick=()=>motor.zoom(1/1.2)
    $('#ajustar').onclick=()=>{motor.view('perspectiva');$('#angulo').value='perspectiva'}
  }
  function camera(x,z,dx,dz) {
    if(!fechado) $('#camera')?.setAttribute('transform',`translate(${x} ${-z}) rotate(${Math.atan2(dx,dz)*180/Math.PI})`)
  }
  function mudarSala(i,id) {
    if(fechado || !pisos[i]) return
    const n=pisos[i], a=n.ambientes.find(v=>v.id===id)
    if(!a) return
    nivel=i
    sala=id
    $('.mini').innerHTML=desenho(n,sala,true)
    $('.mini').onclick=()=>location.hash=`${p.id}/planta/${nivel}/${sala}`
    camera(a.camera[0],a.camera[2],a.alvo[0]-a.camera[0],a.alvo[2]-a.camera[2])
    $('.sobre-sala').innerHTML=`<strong>${a.nome}</strong><span>${n.nome} · ${area(a.rect[2]*a.rect[3])}</span>`
    const index=caminho.findIndex(o=>o.nivel===nivel&&o.id===sala)
    const trilha=$('.trilha')
    todos('.trilha button').forEach((btn,i)=>{
      btn.setAttribute('aria-pressed',i===index)
      if(i===index) trilha.scrollLeft=btn.offsetLeft-trilha.clientWidth/2+btn.clientWidth/2
    })
  }
  function ir(i) {
    const destino=caminho[(i+caminho.length)%caminho.length]
    if(motor) motor.go(destino.nivel,destino.id)
    else mudarSala(destino.nivel,destino.id)
  }
  function passo(delta) {
    const index=caminho.findIndex(a=>a.nivel===nivel&&a.id===sala)
    ir(index<0?0:index+delta)
  }
  function parar() {
    motor?.guiar(false)
    guia=false
    alternar($('#guiar'),false,'Pausar visita','Iniciar visita guiada')
  }
  function reproduzir() {
    if(!motor||livre)return
    guia=true
    motor.guiar(true)
    alternar($('#guiar'),true,'Pausar visita','Iniciar visita guiada')
  }
  function trocarModo(andar) {
    parar()
    livre=andar
    motor?.livre(livre)
    palco.classList.toggle('livre',livre)
    $('#percurso').setAttribute('aria-pressed',!livre)
    $('#livre').setAttribute('aria-pressed',livre)
  }
  function proximo() {
    if(fechado)return
    const indice=caminho.findIndex(a=>a.nivel===nivel&&a.id===sala)
    if(indice===caminho.length-1)parar()
    else passo(1)
  }
  function gerenciarTour() {
    $('.trilha').innerHTML=caminho.map(a=>`<button title="${pisos[a.nivel].nome} · ${a.nome}">${a.nome}${a.nivel>1?' · '+(a.nivel===2?'Tipo':'Cobertura'):''}</button>`).join('')
    todos('.trilha button').forEach((b,i)=>b.onclick=()=>{parar();ir(i)})
    $('#prev').onclick=()=>{parar();passo(-1)}
    $('#next').onclick=()=>{parar();passo(1)}
    $('#guiar').onclick=()=>guia?parar():reproduzir()
    $('#percurso').onclick=()=>{
      if(livre){trocarModo(false);motor.go(nivel,sala)}
      reproduzir()
    }
    $('#livre').onclick=()=>trocarModo(true)
    $('#panorama').onclick=()=>{
      parar()
      if(livre)motor?.livre(true)
      sair360=visita($('.explorador'),p,{
        nivel,sala,planta:!motor,
        caminhar:destino=>{
          trocarModo(true)
          motor.go(destino.nivel,destino.id)
        }
      })
    }
    $('#reiniciar-tour').onclick=()=>{ir(0);reproduzir()}
    for(const btn of todos('.direcional button')){
      btn.onpointerdown=e=>{
        e.preventDefault()
        btn.setPointerCapture(e.pointerId)
        motor?.andar(+btn.dataset.lado,+btn.dataset.frente)
      }
      btn.onlostpointercapture=btn.onpointerup=btn.onpointercancel=()=>motor?.andar(0,0)
      btn.onkeydown=e=>{if(e.key===' '||e.key==='Enter')motor?.andar(+btn.dataset.lado,+btn.dataset.frente)}
      btn.onkeyup=btn.onblur=()=>motor?.andar(0,0)
    }
    cenas=prepararCenas($('.explorador'),p,({nivel,id})=>{
      if(motor)motor.go(nivel,id)
      else location.hash=`${p.id}/planta/${nivel}/${id}`
    })
    $('#cenas').onclick=()=>{
      parar()
      if(livre)motor?.livre(true)
      cenas.abrir(nivel,sala)
    }
    camadas.ontoggle=()=>{if(camadas.open)parar()}
    mudarSala(nivel,sala)
  }
  function alternativa() {
    palco.classList.add('sem3d')
    if(modo==='montar'){
      $('.janela').innerHTML=`${foto(p.id+'-maquete',p.nome)}<span>3D indisponível neste navegador · maquete estática</span>`
      $('#comparar').onclick=comparar
    } else {
      $('.cinema .visitar').innerHTML='Ver na planta '+icone('seta')
      $('.janela').innerHTML=`${foto(p.id,p.nome)}<span>3D indisponível neste navegador · explore pela planta</span>`
    }
  }
  async function iniciar() {
    sistemas=(await import('./dados/'+p.id+'-sistemas.js').catch(()=>null))?.default
    if(fechado) return
    if(!sistemas) todos('.camadas input:not([name=mobiliario])').forEach(el=>el.disabled=true)
    if(modo==='planta') gerenciarPlanta()
    else {
      if(modo==='tour'){
        if(!pisos[nivel].ambientes.some(a=>a.id===sala)) sala=caminho.find(a=>a.nivel===nivel)?.id||focar(pisos[nivel]).id
        gerenciarTour()
      }
      try {
        const {criarMotor}=await import('./motor.js')
        if(fechado) return
        motor=criarMotor({el:$('.janela'),projeto:p,sistemas,modo,nivel,ambiente:sala,onProgress:progresso,onRoom:mudarSala,onCamera:camera,onPoint:mostrarPonto,
          onNext:proximo,onManual:parar,onTourTime:u=>$('.andamento').style.transform='scaleX('+u+')'})
        if(modo==='montar') gerenciarMontagem()
        if(modo==='tour'){
          if(inicioLivre)trocarModo(true)
          else if(!matchMedia('(prefers-reduced-motion: reduce)').matches)reproduzir()
        }
      } catch(erro) {
        console.warn('Visualização 3D indisponível',erro)
        alternativa()
      }
    }
    $('.carregando')?.remove()
  }
  iniciar()
  return limpar
}
