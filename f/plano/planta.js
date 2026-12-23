import { numero } from './util.js'
import { cabeceira } from './motor-layout.js'

const cores = {
  social:'#f4ebda', intimo:'#f1e3cc', banho:'#dce7e3', servico:'#e7e3db',
  circulacao:'#f8f5ef', escada:'#e1ded5', elevador:'#dddbd1', garagem:'#dddcd7',
  lazer:'#efe5d4', varanda:'#eadfcb', jardim:'#d1dcc8', piscina:'#9ecbd0',
  externo:'#e9e6df', vazio:'#faf9f6'
}
const abertas = new Set(['jardim','varanda','externo','piscina','vazio'])
const caixa = (x,y,w,h,attr='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${attr}/>`
const linha = (d,attr='') => `<path d="${d}" ${attr}/>`
const circulo = (x,y,r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`
const texto = (x,y,label,size,attrs='') => `<text x="${x}" y="${y}" font-size="${size}" ${attrs}>${label}</text>`
const repetir = (n,fn) => Array.from({length:n},(_,i) => fn(i)).join('')

function mobilia(a,pecas,piso) {
  const {id,tipo,rect:[,,w,h]}=a
  const x = w/2, y = h/2
  if (tipo==='piscina') return repetir(4,i=>linha('M.15 '+(.24+i*.26)+' h'+(w-.3)))
  if (tipo==='jardim' && Math.min(w,h)>1) {
    const raio = Math.min(1.4,x*.7,y*.7)
    return [[.27,.29],[.67,.62]].map(([a,b]) => circulo(a*w,b*h,raio*.72)+circulo(a*w,b*h,raio*.19)).join('')
  }
  if (tipo==='escada') return repetir(11,i=>linha('M.15 '+(.16+(h-.32)*i/10)+' H'+(w-.15))) + linha(`M${x} .15V${h-.15}M${x*.5} ${h*.85}V${h*.15}h${x}V${h*.85}l-.2-.3m.2.3.2-.3`)
  if (tipo==='elevador') return linha(`M.2 .2L${w-.2} ${h-.2}M${w-.2} .2L.2 ${h-.2}`)
  if (tipo==='garagem' && h>4.7) return repetir(Math.floor(w/2.6), i => {
    const cx = x + (i - (Math.floor(w/2.6)-1)/2)*2.6
    return caixa(cx-.95,y-2.16,1.9,4.32,'rx=".32"')+caixa(cx-.79,y-1.24,1.58,2.45,'rx=".2"')
  })
  if (pecas && ['servico','banho'].includes(tipo)) return ''
  if (tipo==='banho' && w>1.2 && h>1.3) return caixa(.15,.14,.8,.53)+circulo(.55,.4,.17)+caixa(w-.67,h-.9,.48,.69,'rx=".21"')
  if (/closet/.test(id)) return caixa(.14,.14,.56,h-.28)+caixa(w-.7,.14,.56,h-.28)
  if (tipo==='intimo' && w>=2.8 && h>=2.5) {
    const lado=cabeceira(piso,a)
    const [px,pz,ang,tam]={esquerda:[0,y,-90,h],direita:[w,y,90,h],frente:[x,0,0,w],fundo:[x,h,180,w]}[lado]
    const l=Math.min(2,tam-.97)
    return `<g transform="translate(${px} ${pz}) rotate(${ang})">${caixa(-l/2,.47,l,2.1)+caixa(-l/2+.1,.61,l/2-.17,.39,'rx=".09"')+caixa(.07,.61,l/2-.17,.39,'rx=".09"')+linha(`M${-l/2} 1.2h${l}`)+caixa(-l/2-.44,.47,.38,.38)+caixa(l/2+.06,.47,.38,.38)}</g>`
  }
  if (tipo==='servico' && w>2 && h>2) return caixa(.15,.15,w-.30,.65)+caixa(.35,.23,.72,.48,'rx=".05"')+(w>3.2 && h>3.7?caixa(x-1,y-.22,2,.86):'')
  if (/jantar|gourmet|copa/.test(id) && w>3.1 && h>2.4) return caixa(x-1.1,y-.53,2.2,1.06,'rx=".1"')+repetir(6,i=>caixa(x-.93+(i%3)*.69,y+(i<3?-.98:.56),.48,.42,'rx=".09"'))
  if (tipo==='social' && w>=3.3 && h>=3) return caixa(x-1.35,.28,2.7,.98,'rx=".1"')+repetir(3,i=>caixa(x-1.21+i*.81,.49,.8,.72,'rx=".07"'))+caixa(x-.72,1.86,1.44,.66,'rx=".22"')
  return ''
}

function vao(v,piso) {
  const [x,z]=v.a, [b,d]=v.b
  const l=Math.hypot(b-x,d-z)
  const angulo=Math.atan2(d-z,b-x)*180/Math.PI
  const nucleo=v.de==='hall' && piso.ambientes.some(a=>a.tipo==='elevador')
  const deslizante=nucleo && ['elevador','carga'].includes(v.para)
  const destino=nucleo && v.para==='escada' ? 'hall' : v.para
  let desenho=''
  if(v.tipo==='correr'||deslizante) {
    desenho=linha(`M0 -.07h${l*.57}m${-l*.14} .14h${l*.57}M0 -.14v.28M${l} -.14v.28`)
  } else if(v.tipo==='porta'){
    const [px,pz]=piso.ambientes.find(a=>a.id===destino)?.rect||[x,z]
    const sentido=x===b?(px===x?-1:1):(pz===z?1:-1)
    const folha=l>1.25?l/2:l
    const giro=linha(`M0 0v${folha}A${folha} ${folha} 0 0 0 ${folha} 0`)
    desenho=`<g transform="scale(1 ${sentido})">${giro}${l>1.25?`<g transform="translate(${l} 0) scale(-1 1)">${giro}</g>`:''}</g>`
  } else if(v.tipo!=='livre'){
    desenho=linha(`M0 -.06h${l}M0 .06h${l}M0 -.11v.22M${l} -.11v.22M${l/2} -.09v.18`)
  }
  return `<g data-vao="${v.de}-${v.para}" transform="translate(${x} ${z}) rotate(${angulo})">${linha('M0 0H'+l,'stroke="#084fa7" stroke-width=".26"')}${desenho}</g>`
}

export const redes = {eletrica:'#ff941b',fria:'#148cff',quente:'#ec4533',esgoto:'#875337'}
export const nomesPontos={quadro:'Quadro elétrico',interruptor:'Interruptor',tomada:'Tomada',luz:'Luminária',prumada:'Prumada',registro:'Registro',torneira:'Torneira',chuveiro:'Chuveiro',vaso:'Vaso sanitário',ralo:'Ralo'}
function rede(p) {
  if (['quadro','interruptor','tomada','luz'].includes(p.tipo)) return 'eletrica'
  if (p.tipo==='ralo') return 'esgoto'
  if (['torneira','chuveiro'].includes(p.tipo)) return 'fria quente'
  if(p.tipo==='vaso') return 'fria esgoto'
  return 'fria'
}

function louca({tipo, pos:[x,,z],parede}) {
  const angulo = {frente:0, fundo:180, esquerda:-90, direita:90}[parede] || 0
  const peca = {
    torneira:caixa(-.45,-.20,.9,.61)+caixa(-.29,-.005,.58,.37,'rx=".12"')+circulo(0,.18,.035),
    vaso:caixa(-.24,-.38,.48,.21)+caixa(-.2,-.17,.4,.52,'rx=".15"'),
    chuveiro:caixa(-.5,-.5,1,1)+linha('M-.5 -.5L.5 .5M-.5 .5L.5 -.5')
  }[tipo]
  return peca ? `<g transform="translate(${x} ${z}) rotate(${angulo})">${peca}</g>` : ''
}

export const iconesTecnicos={
  aberto:'M1 12h3m3 0h3m3 0h3m3 0h3', piscina:'M2 6h20M2 12h20M2 18h20',
  cota:'M2 12h20M5 6v12m14-12v12',
  quadro:'M3 4h18v16H3zM3 20 21 4', interruptor:'M6 12a6 6 0 1 1 12 0 6 6 0 1 1-12 0M16 8l5-5',
  tomada:'M3 19 12 5l9 14ZM10 13v3m4-3v3', luz:'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0M6 6l12 12M6 18 18 6',
  prumada:'M4 12a8 8 0 1 1 16 0 8 8 0 1 1-16 0M8 12h8M12 8v8',
  registro:'M3 5v14L21 5v14ZM12 12V3', torneira:'M4 18V9h15v5M11 9V4M7 4h8M17 19h4',
  vaso:'M4 3h16v5H4zm2 5v7a6 6 0 0 0 12 0V8', chuveiro:'M4 10a8 7 0 0 1 16 0ZM6 14v4m6-4v6m6-6v4',
  ralo:'M4 4h16v16H4zM4 4l16 16M4 20 20 4',
  parede:'M2 10h20v4H2z', porta:'M3 20V3a17 17 0 0 1 17 17',
  janela:'M2 8h20v8H2zM12 8v8', correr:'M2 10h12m-4 4h12M2 7v10m20-10v10',
  escada:'M3 4h18v16H3zM7 4v16m5-16v16m5-16v16', movel:'M3 7h18v11H3zM3 11h18M9 11v7m6-7v7',
  louca:'M2 5h20v14H2zM6 12a6 4 0 1 0 12 0 6 4 0 1 0-12 0', ambiente:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M10 9l2-2v10',
  elevador:'M4 4h16v16H4zM4 4l16 16M4 20 20 4',jardim:'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0'
}
export const coresPrancha={eletrica:'#ffbf54',fria:'#56eeff',quente:'#ff7966',esgoto:'#ffd5ac'}
function instalacoes(s) {
  if(!s) return ''
  const tracados = s.linhas.map(({tipo,caminho})=>{
    const pts=caminho.map(([x,,z])=>x+','+z).join(' ')
    return `<polyline data-rede="${tipo}" points="${pts}" fill="none" pointer-events="none" stroke="${coresPrancha[tipo]}" vector-effect="non-scaling-stroke" stroke-width="2.6" stroke-linejoin="round" ${tipo==='quente'?'stroke-dasharray="6 4"':''}/>`
  }).join('')
  const pontos = s.pontos.map((p,i)=>{
    const [x,,z]=p.pos, tipo=rede(p)
    const cor=coresPrancha[tipo.split(' ')[0]]
    const titulo=nomesPontos[p.tipo]||p.tipo
    return `<g role="button" tabindex="0" aria-label="${titulo} · ${p.ambiente}" data-rede="${tipo}" data-tipo="${p.tipo}" data-ponto="${i}" transform="translate(${x} ${z}) scale(1.55)">
      <title>${titulo}</title><circle r=".39" fill="transparent"/><circle r=".245" fill="#083974" stroke="${cor}" stroke-width=".038"/>
      <path d="${iconesTecnicos[p.tipo]}" transform="scale(.018 -.018) translate(-12 -12)" fill="none" stroke="${cor}" stroke-width="2.3"/></g>`
  }).join('')
  return '<g class="redes">'+tracados+pontos+'</g>'
}

function cotar(valores,local,k) {
  const unicos=[...new Set(valores.map(n=>+n.toFixed(3)))].sort((a,b)=>a-b)
  const inicio=unicos[0],fim=unicos.at(-1)
  const passos=[inicio]
  for(const n of unicos) if(n-passos.at(-1)>1.55*k && fim-n>1.55*k) passos.push(n)
  passos.push(fim)
  function faixa(nums,pos) {
    const tracos=nums.map(n=>`M${n} ${pos-.22*k}v${.44*k}`).join('')
    const labels=nums.slice(1).map((b,i)=>texto((b+nums[i])/2,pos-.45*k,numero(+(b-nums[i]).toFixed(2))+(nums.length===2?' m':''),.59*k)).join('')
    return linha(`M${inicio} ${pos}H${fim}`+tracos,'stroke="#c7faff" stroke-width=".045"')+labels
  }
  return `<g transform="${local}">${faixa(passos,-1*k)}${faixa([inicio,fim],-2.3*k)}</g>`
}

export function desenho(piso,ativo,mini=false,sistema,lote) {
  const ambientes=piso.ambientes
  const xs=ambientes.flatMap(({rect:[x,,w]})=>[x,x+w])
  const zs=ambientes.flatMap(({rect:[,z,,h]})=>[z,z+h])
  if(lote && !mini) {xs.push(0,lote[0]); zs.push(0,lote[1])}
  const x0=Math.min(...xs), z0=Math.min(...zs), x1=Math.max(...xs), z1=Math.max(...zs)
  const w=x1-x0, h=z1-z0, k=Math.max(w,h)/40
  const margem=mini?.35:3.36*k
  let zonas='', paredes='', objetos='', nomes=''
  ambientes.forEach((a,i)=>{
    const [x,z,b,l]=a.rect, cx=x+b/2, cy=-z-l/2
    zonas+=caixa(x,z,b,l,`data-sala="${a.id}" fill="${cores[a.tipo]}" ${ativo===a.id?'class="ativa"':''}`)
    if (!abertas.has(a.tipo)) paredes+=caixa(x,z,b,l)
    if (mini) return
    const pecas=sistema?.pontos.some(p=>p.ambiente===a.id&&['torneira','chuveiro','vaso'].includes(p.tipo))
    objetos+=`<g transform="translate(${x} ${z})">${mobilia(a,pecas,piso)}</g>`
    const r=Math.min(.62*k,b*.39,l*.39)
    const ajuste=a.tipo==='escada'?b*.28:/^suite/.test(a.id)?b*.21:0
    nomes+=`<g transform="translate(${cx+ajuste} ${cy})" class="numero" data-numero="${a.id}">
       <circle r="${r}" fill="#074897" stroke="#c4faff" stroke-width=".065"/>${texto(0,.02*r,i+1,1.03*r)}</g>`
  })
  const cotas = cotar(xs,`translate(0 ${-z1})`,k)+cotar(zs,`translate(${x0} 0) rotate(-90)`,k)
  const escala = k>.72?5:2
  const barra = `<g transform="translate(${x1-escala} ${-z0+1.6*k})">
    ${caixa(0,0,escala,k*.23,'stroke="#e1fdff" stroke-width=".045" fill="none"')}${caixa(0,0,escala/2,k*.23)}
    ${texto(0,-.5*k,'0',.55*k)}${texto(escala,-.5*k,escala+' m',.55*k)}</g>`
  return `<svg class="desenho" viewBox="${x0-margem} ${-z1-margem} ${w+2*margem} ${h+2*margem}" aria-label="Planta do pavimento ${piso.nome}">
    <g transform="scale(1 -1)">
      ${lote&&!mini?caixa(0,0,...lote,'stroke="#ccf8ff" stroke-width=".07" fill="none" stroke-dasharray=".28 .12"'):''}
      <g class="zonas" stroke="#adafa5" stroke-width=".035">${zonas}</g>
      <g fill="none" pointer-events="none">
        <g class="moveis" stroke="#d7f9ff" stroke-width=".058">${objetos}${sistema?.pontos.map(louca).join('')||''}</g>
        <g stroke="${mini?'#363a32':'#cbfbff'}" stroke-width="${mini?.26:.21}">${paredes}</g>
        <g stroke="#edffff" stroke-width=".062">${mini?'':piso.vaos.map(v=>vao(v,piso)).join('')}</g>
      </g>
      ${instalacoes(sistema)}
    </g>
    ${mini?'<g id="camera" pointer-events="none"><path d="M0 0l-2 -4h4z" fill="#bc6029" opacity=".55"/><circle r="1.05" stroke="white" stroke-width=".48" fill="#b45026"/></g>':
      `<g pointer-events="none" fill="#e1fdff" text-anchor="middle" dominant-baseline="central" font-family="Arial,sans-serif" font-weight="500">${nomes}${cotas}${barra}</g>`}
  </svg>`
}

export function navegarPlanta(el,onSelect,onPoint,onPage) {
  let escala=1, x=0, y=0, inicio, mudou
  const svg=el.querySelector('svg')
  function aplicar() {
    const mx=(escala-1)*el.clientWidth/2, my=(escala-1)*el.clientHeight/2
    x=Math.max(-mx,Math.min(mx,x))
    y=Math.max(-my,Math.min(my,y))
    svg.style.transform=`translate(${x}px,${y}px) scale(${escala})`
  }
  function zoom(fator,ox=0,oy=0) {
    const nova=Math.max(1, Math.min(6,escala*fator))
    x=(x-ox)*nova/escala+ox
    y=(y-oy)*nova/escala+oy
    escala=nova
    aplicar()
  }
  el.onwheel=e=>{
    e.preventDefault()
    const r=el.getBoundingClientRect()
    zoom(e.deltaY>0?.85:1.18,e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
  }
  el.onpointerdown=e=>{
    inicio={x:e.clientX-x,y:e.clientY-y,id:e.target.dataset.sala,ponto:e.target.closest('[data-ponto]')?.dataset.ponto}
    mudou=false
    el.setPointerCapture(e.pointerId)
  }
  el.onpointermove=e=>{
    if (!inicio) return
    const a=e.clientX-inicio.x, b=e.clientY-inicio.y
    if (Math.abs(a-x)+Math.abs(b-y)>4) mudou=true
    if(mudou){x=a;y=b;aplicar()}
  }
  el.onpointerup=e=>{
    if(inicio && escala===1 && mudou){
      const dx=e.clientX-inicio.x, dy=e.clientY-inicio.y
      if(Math.abs(dx)>54 && Math.abs(dx)>Math.abs(dy)*1.5) onPage(dx<0?1:-1)
    }
    if(!mudou && inicio?.id) onSelect(inicio.id)
    if(!mudou && inicio?.ponto!==undefined) onPoint(inicio.ponto)
    inicio=null
  }
  el.onpointercancel=()=>{inicio=null}
  svg.addEventListener('focusin',e=>{if(e.target.dataset.ponto)onPoint(e.target.dataset.ponto)})
  el.onkeydown=e=>{if(e.target.dataset.ponto&&['Enter',' '].includes(e.key))onPoint(e.target.dataset.ponto)}
  zoom.centrar=(cx,cz)=>{
    const vb=svg.viewBox.baseVal
    const fator=Math.min(el.clientWidth/vb.width,el.clientHeight/vb.height)
    escala=3.4
    x=(vb.x+vb.width/2-cx)*escala*fator
    y=(vb.y+vb.height/2+cz)*escala*fator
    aplicar()
  }
  return zoom
}
