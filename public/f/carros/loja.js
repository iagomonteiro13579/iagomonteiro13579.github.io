import {ficha} from './tecnica.js?v=gt34'
import {detalhes} from './detalhes.js?v=gt34'
import {iniciarProposta} from './proposta.js?v=wa1'
import {modelos} from './catalogo.js?v=gt34'
import {exibirPista} from './pista.js?v=gt34'
const $ = s => document.querySelector(s)
const todos = s => document.querySelectorAll(s)
const reduzido = matchMedia('(prefers-reduced-motion: reduce)')
const pad = n => String(n).padStart(2,'0')
let indice = 0, requisicao = 0, vistaAtual = 0
let logado = false, proposta = null
const painel = $('#painel'), zoom = $('#zoom')
const atual = () => modelos[indice]
const pedido = () => Math.max(0,modelos.findIndex(m=>m.id===new URL(location.href).searchParams.get('modelo')))
const animar = (el,frames,ms=650) => {
  if(!reduzido.matches) return el.animate(frames,{duration:ms,easing:'cubic-bezier(.22,.74,.24,1)'})
}

async function selecionar(i, historico='replace', sentido=1){
  const seq = ++requisicao
  const m = modelos[i]
  const foto = new Image()
  foto.alt = 'Lamborghini '+m.completo+' em estúdio'
  foto.src = m.frente
  try { await foto.decode() } catch {
    if(seq===requisicao) abrir('Imagem indisponível','<p>Tente abrir outro modelo da coleção.</p>')
    return
  }
  if(seq!==requisicao) return
  indice = i
  const url = new URL(location.href)
  if(historico!=='pop'){
    url.searchParams.set('modelo',m.id)
    if(historico==='push') url.hash=''
    history[historico+'State'](null,'',url)
  }
  document.title = m.completo+' • Vértice Motors'
  const palco = $('#palco')
  const antigas = [...palco.children]
  palco.append(foto); detalhes(m,foto)
  const efeito = animar(foto,[
    {clipPath:sentido>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)',transform:'scale(1.09)'},
    {clipPath:'inset(0)',transform:'scale(1)'}
  ],850)
  const limpar = () => antigas.forEach(el=>el.remove())
  if(efeito) efeito.onfinish=limpar
  else limpar()
  $('#identidade').innerHTML='<small>Lamborghini</small><h1>'+m.nome+'</h1><div class="motor">'+(m.versao?'<b>'+m.versao+'</b> · ':'')+m.motor+'</div>'
  animar($('#identidade'),[{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}])
  $('#posicao').innerHTML=pad(i+1)+' <em>/ '+pad(modelos.length)+'</em>'
  $('#dados').innerHTML=[['Potência',m.cv,'cv'],['0–100 km/h',m.tempo,'s'],['Vel. máxima',m.max,'km/h']].map(([nome,n,u])=>'<div><dt>'+nome+'</dt><dd>'+n+' <span>'+u+'</span></dd></div>').join('')
  todos('.atual').forEach(el=>el.textContent=m.completo)
  $('#titulo').textContent=m.titulo
  $('#descricao').textContent=m.texto
  $('#ficha').href=m.ficha
  ficha(m)
  exibirPista(m)
  vistaAtual=0
  mostrarVista()
}
function mover(d){
  selecionar((indice+d+modelos.length)%modelos.length,'push',d)
}
$('.voltar').onclick=()=>mover(-1)
$('.avancar').onclick=()=>mover(1)
window.onpopstate=()=>{if(pedido()!==indice) selecionar(pedido(),'pop')}
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||!['ArrowLeft','ArrowRight'].includes(e.key)||painel.open||e.altKey||e.ctrlKey) return
  if(zoom.open) trocar(e.key==='ArrowLeft'?-1:1)
  else if(scrollY<innerHeight/2) mover(e.key==='ArrowLeft'?-1:1)
})
let inicio
$('.hero').ontouchstart=e=>inicio=e.touches[0]
$('.hero').ontouchend=e=>{
  const fim=e.changedTouches[0]
  if(inicio && Math.abs(inicio.clientX-fim.clientX)>65 && Math.abs(inicio.clientY-fim.clientY)<45) mover(inicio.clientX>fim.clientX?1:-1)
}
function mostrarVista(){
 const toggle=$('#tecnica button')
 if(vistaAtual&&toggle?.getAttribute('aria-expanded')==='true')toggle.click()
 $('.foto').classList.toggle('ar',!vistaAtual&&toggle?.getAttribute('aria-expanded')==='true')
 const m=atual()
 const nomes=['Perfil','Frontal','Superior','Traseira','Perspectiva']
 const fotos=[1,2,3].map(i=>'./fotos/'+m.id+'-estudio-'+i+'.webp').concat(m.tras,m.frente)
 for(const imagem of [$('#vista'),$('#zoom img')]){
   imagem.alt=nomes[vistaAtual]+' · '+m.completo
   imagem.src=fotos[vistaAtual]
   if(imagem===$('#vista')||zoom.open)animar(imagem,[{opacity:.4},{opacity:1}],350)
 }
 const lista=$('#vistas')
 if(lista.dataset.id!==m.id){
   lista.dataset.id=m.id
   lista.replaceChildren(...fotos.map((src,i)=>{
     const btn=document.createElement('button')
     btn.innerHTML='<img src="'+src+'" alt="">'+nomes[i]
     btn.onclick=()=>{vistaAtual=i;mostrarVista()}
     return btn
   }))
 }
 Array.from(lista.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===vistaAtual))
 $('#angulo').textContent='0'+(vistaAtual+1)+' / 05　→'
 $('#angulo').setAttribute('aria-label','Próximo ângulo')
}
function trocar(d=1){vistaAtual=(vistaAtual+(typeof d==='number'?d:1)+5)%5;mostrarVista()}
$('#angulo').onclick=$('#trocar').onclick=trocar
$('#ampliar').onclick=()=>zoom.showModal()
todos('.fechar').forEach(b=>b.onclick=()=>b.closest('dialog').close())

function filtrar(filtro){
  const grade=$('#grade')
  grade.replaceChildren()
  modelos.forEach((m,i)=>{
    if(filtro!=='Todos' && filtro!==m.tipo && !(filtro==='Híbridos'&&m.motor.includes('híbrido'))) return
    const link=document.createElement('a')
    link.href='?modelo='+m.id
    link.innerHTML='<div><img loading="lazy" src="'+m.frente+'" alt=""></div><strong>'+m.completo+' <span>↗</span></strong><p>'+m.motor+' · '+m.cv+' cv</p>'
    link.onclick=e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey)return
      e.preventDefault()
      selecionar(i,'push')
      window.scrollTo({top:0,behavior:'instant'})
      $('.avancar').focus({preventScroll:true})
    }
    grade.append(link)
  })
}
const categorias = ['Todos','Coupé','SUV','Híbridos']
todos('#filtros button').forEach((b,i)=>b.onclick=()=>{
  todos('#filtros button').forEach(n=>n.setAttribute('aria-pressed',n===b))
  filtrar(categorias[i])
})
// Apenas dados internos do catálogo e escolhas predefinidas entram nos painéis.
function abrir(titulo,html){
  $('#conteudo').innerHTML='<small>Vértice Motors</small><h2 id="assunto">'+titulo+'</h2>'+html
  if(!painel.open) painel.showModal()
  $('#painel .fechar').focus()
}
$('#menu').onclick=()=>{
  abrir('Menu',$('nav').innerHTML+'<a href="../">Portfólio</a>')
  todos('#conteudo a').forEach(a=>a.onclick=()=>painel.close())
}
$('#privacidade').onclick=()=>abrir('Privacidade','<p>Este protótipo local não solicita dados pessoais, não usa cookies de publicidade e não envia propostas automaticamente. Ao abrir o WhatsApp, o modelo e as condições escolhidas são compartilhados com esse serviço. O perfil de teste e as escolhas ficam na memória desta página até sair do perfil ou recarregar.</p><p>O link da ficha técnica abre o site da Lamborghini, sujeito às regras de privacidade da fabricante.</p>')
function conta(){
  abrir(logado?'Perfil de teste':'Minha conta',logado?
    '<p>'+(proposta?'Simulação salva nesta aba<br>'+proposta:'Você ainda não salvou uma simulação.')+'</p><button class="cta" id="sair">Sair e apagar simulação</button>':
    '<p>Experimente a área do cliente com um perfil fictício, sem informar e-mail ou senha.</p><button class="cta" id="entrar">Usar perfil de teste →</button>')
  if(logado) $('#sair').onclick=()=>{proposta=null;perfil(false);painel.close()}
  else $('#entrar').onclick=()=>{perfil(true);conta()}
}
function perfil(valor){
  logado=valor
  $('#conta span').textContent=valor?'Perfil de teste':'Minha conta'
}
$('#conta').onclick=conta
$('.proposta').onclick=()=>iniciarProposta(atual(),resumo=>{
  perfil(true)
  proposta=resumo
})
filtrar('Todos')
selecionar(pedido())
