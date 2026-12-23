import * as T from './vendor/three/three.module.min.js'
import { navegacao } from './motor-percurso.js'
import { geometria } from './motor-edificio.js'
import { paleta, mapaSombra, luzInterior } from './motor-materiais.js'

const clamp=T.MathUtils.clamp
const etapas=[[0,'Fundação'],[.15,'Estrutura'],[.28,'Lajes'],[.38,'Paredes'],[.51,'Esquadrias'],[.61,'Fachadas'],[.72,'Interiores'],[.84,'Paisagismo'],[1,'Projeto completo']]

function primitivas() {
  const cubo=new T.BoxGeometry()
  const almofada=new T.BoxGeometry(1,1,1,6,6,6)
  const x=almofada.attributes.position,n=almofada.attributes.normal
  const a=new T.Vector3(),b=a.clone()
  for(let i=0;i<x.count;i++) {
    a.fromBufferAttribute(x,i)
    b.copy(a).clampScalar(-.389,.389)
    a.sub(b).normalize()
    n.setXYZ(i,a.x,a.y,a.z)
    b.addScaledVector(a,.111)
    x.setXYZ(i,b.x,b.y,b.z)
  }
  // A seção é revolvida do pé ao ralo, passando pela borda arredondada da louça.
  const cuba=new T.LatheGeometry([[0,-.5],[.32,-.5],[.37,-.45],[.445,-.22],[.488,.24],[.5,.447],
    [.496,.49],[.489,.5],[.466,.5],[.454,.482],[.451,.43],[.42,.086],[.384,-.09],
    [.31,-.206],[.224,-.256],[.098,-.301],[0,-.317]].map(([x,y])=>new T.Vector2(x,y)),48)
  // Envelope de algodão abaulado, com a borda das duas faces presa na costura.
  const travesseiro=new T.SphereGeometry(.5,16,14)
  const tecido=travesseiro.attributes.position
  for(let i=0;i<tecido.count;i++){
    const u=tecido.getX(i)*2,v=tecido.getY(i)*2,t=tecido.getZ(i)*2
    const faixa=k=>.5*Math.sign(k)*Math.abs(k)**.53
    const curva=1-.046*Math.cos(Math.PI*u)*Math.abs(v)-.036*Math.sin(u*14)*Math.sin(v*19)
    tecido.setXYZ(i,faixa(u),faixa(v),t*.55*curva)
  }
  travesseiro.computeVertexNormals()
  const lamina=new T.SphereGeometry(.5,8,7)
  const folhas=lamina.attributes.position
  for(let i=0;i<folhas.count;i++){
    const h=folhas.getY(i)+.5
    folhas.setXYZ(i,folhas.getX(i)*Math.sin(h*Math.PI),h-.5,folhas.getZ(i)*.16+h*h*.75)
  }
  lamina.computeVertexNormals()
  return {cubo,almofada,cuba,travesseiro,lamina,plano:new T.PlaneGeometry().rotateX(-Math.PI/2),bola:new T.SphereGeometry(.5,16,12),
    tubo:new T.CylinderGeometry(.5,.5,1,16),rueda:new T.CylinderGeometry(.5,.5,1,16).rotateZ(Math.PI/2),
    folha:new T.SphereGeometry(.5,11,8)}
}

// Apenas uma chamada de desenho por combinação geometria/material. Ao reordenar
// as instâncias, a animação não exige adicionar ou remover objetos da cena.
function lotes(scene,pecas,formas,mats) {
  const grupos=new Map()
  for(const p of pecas) {
    const id=p.mat+':'+p.forma+':'+p.vedacao
    if(!grupos.has(id))grupos.set(id,{items:[],mat:p.mat,forma:p.forma,vedacao:p.vedacao})
    grupos.get(id).items.push(p)
  }
  for(const g of grupos.values()) {
    const {items,forma,mat}=g
    const mesh=g.mesh=new T.InstancedMesh(formas[forma],mats[mat],items.length)
    mesh.frustumCulled=false
    mesh.castShadow=!['vidro','luz','sombra','rede'].includes(mat)
    mesh.receiveShadow=mesh.castShadow
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    if(mat==='sombra')mesh.renderOrder=1
    if(mat==='rede')mesh.renderOrder=4
    items.sort((a,b)=>a.t-b.t)
    const cor=new T.Color()
    items.forEach((o,i)=>{
      o.idx=i
      o.cor=cor.set(o.cor).clone()
      mesh.setColorAt(i,o.cor)
      const m=new T.Matrix4().makeRotationY(o.angulo)
      if(o.rot)m.makeRotationFromQuaternion(o.rot)
      m.scale(new T.Vector3(o.w,o.h,o.d)).setPosition(o.x,o.y,o.z)
      o.m=new Float32Array(m.elements)
    })
    scene.add(mesh)
  }
  return Array.from(grupos.values())
}

function podeMover(nivel,a,x,z) {
  const dentro=({rect:[X,Z,w,d]},m)=>x>X+m&&x<X+w-m&&z>Z+m&&z<Z+d-m
  if(dentro(a,.16))return a
  const vizinho=nivel.ambientes.find(b=>dentro(b,-.001)&&b.tipo!=='vazio')
  if(!vizinho)return null
  for(const v of nivel.vaos) {
    if(!['porta','livre','correr'].includes(v.tipo)||v.de!==a.id&&v.para!==a.id)continue
    if(vizinho!==a&&v.de!==vizinho.id&&v.para!==vizinho.id)continue
    const i=v.a[0]===v.b[0]?1:0, coord=[x,z]
    if(Math.abs(coord[1-i]-v.a[1-i])<.24&&coord[i]>Math.min(v.a[i],v.b[i])+.1&&coord[i]<Math.max(v.a[i],v.b[i])-.1)return vizinho
  }
  return null
}

export function criarMotor({el,projeto,modo,nivel=0,ambiente,onProgress,onRoom,onCamera,onPoint,sistemas,onNext,onManual,onTourTime}) {
  const tour=modo==='tour', [W,D]=projeto.lote, scene=new T.Scene()
  const {pecas,andares,topo}=geometria(projeto,tour,sistemas)
  const camera=new T.PerspectiveCamera(tour?70:36,1,.035,600)
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
  const canvas=renderer.domElement
  canvas.style.cssText='display:block;width:100%;height:100%;touch-action:none;cursor:grab;outline-offset:-3px'
  canvas.setAttribute('aria-label',tour?'Tour 3D. Arraste para olhar. No modo livre use WASD ou as setas para caminhar.':'Maquete 3D. Arraste para girar e aproxime com dois dedos.')
  canvas.tabIndex=0
  el.append(canvas)
  const cores=paleta(tour), formas=primitivas()
  cores.sombra=new T.MeshBasicMaterial({map:mapaSombra(),transparent:true,opacity:tour?.369:.29,depthWrite:false})
  cores.fantasma=new T.MeshBasicMaterial({color:tour?0xf5eadc:0x918979,transparent:true,opacity:tour?.57:.064,depthWrite:false})
  cores.rede=new T.MeshBasicMaterial({transparent:true,depthTest:false})
  cores.metal=new T.MeshStandardMaterial({metalness:tour?.73:.19,roughness:.245})
  cores.louca=new T.MeshStandardMaterial({metalness:.04,roughness:.22})
  const grupos=lotes(scene,pecas,formas,cores)
  scene.background=new T.Color(tour?0xe9e8db:0xdfdfdf)
  const interior=tour?luzInterior(scene,renderer,pecas,andares):null
  if(tour) {
    const solo=new T.Mesh(new T.PlaneGeometry(270,270),new T.MeshLambertMaterial({color:0x90935f}))
    solo.rotation.x=-Math.PI/2
    solo.position.y=-.62
    scene.add(solo)
    scene.fog=new T.FogExp2(0xc9dee7,.009)
  }
  const sol=new T.DirectionalLight(tour?0xffe1b8:0xffe1b6,tour?4.72:2.32)
  const A=Math.max(W,D,topo)
  sol.target.position.set(W/2,topo*.36,-D/2)
  sol.position.copy(sol.target.position).add((tour?new T.Vector3(-.96,.72,-.65):new T.Vector3(-.88,1.21,.7)).multiplyScalar(A))
  Object.assign(sol.shadow.camera,{left:-A*.81,right:A*.81,bottom:-A*.81,top:A*.81,near:1,far:A*4})
  sol.shadow.camera.updateProjectionMatrix()
  const size=window.innerWidth<720?1024:2048
  sol.shadow.mapSize.set(size,size)
  sol.shadow.bias=-.00013
  sol.shadow.normalBias=.022
  sol.castShadow=true
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=tour?T.PCFSoftShadowMap:T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  scene.add(sol,sol.target,new T.HemisphereLight(tour?0xe6f2ff:0xfff7ee,0xe7d8c2,tour?1.18:1.78))
  const reduzido=matchMedia('(prefers-reduced-motion: reduce)').matches
  let tempo=tour||reduzido?1:0,rodando=!tour&&!reduzido, explosao=0,isolado=null
  const retrato=()=>el.clientHeight>1.35*el.clientWidth
  let azimute=retrato()?.32:.57,inclinacao=retrato()?.81:.49,escala=1,material='normal', redes={},sala
  let dirty=true,pendente=0,acabou=false,ultimo=0,transicao
  const teclas=new Set(), contatos=new Map()
  const signal=new AbortController()
  const ouvir=(e,evento,fn,opts={})=>e.addEventListener(evento,fn,{...opts,signal:signal.signal})
  const qTotal=andares.length, passo=topo>18?1.82:4.2
  const pontosVisiveis=[]
  let ultimaSombra
  const branco=new T.Color(0xffffff)
  const obstaculos=tour?pecas.filter(o=>o.movel&&o.w*o.d>.14&&o.y-o.h/2<andares[o.andar].y+1.64&&o.y+o.h/2>andares[o.andar].y+.28)
    .map(o=>({...o,c:Math.cos(o.angulo),s:Math.sin(o.angulo)})):[]
  const caminho=tour?navegacao(andares,obstaculos):null
  let livre=false, guiado=false, cena=null, decorrido=0, ligeiro=0, lateral=0, frentePad=0, ladoPad=0, pisoCamera
  const duracao=7200
  function atualizar() {
    const raio=redes.eletrica||redes.hidraulica
    pontosVisiveis.length=0
    for(const {mesh,items,mat,vedacao} of grupos){
      const rede=mat==='rede'
      const fantasma=raio&&(!tour||vedacao)
      mesh.material=rede?cores.rede:mat==='sombra'?cores.sombra:fantasma?cores.fantasma:material==='arame'?cores.arame:material==='clay'?cores.neutro:cores[mat]
      let i=0
      const arr=mesh.instanceMatrix.array
      for(const o of items) {
        if(o.t>tempo) break
        if(o.movel&&redes.mobiliario===false)continue
        if(rede) {
          if(tour&&(andares[o.andar].index!==nivel||andares[o.andar].rep))continue
          if(!redes[o.camada]&&!(o.ponto&&o.camada==='fria'&&redes.quente&&o.ponto.tipo!=='vaso'))continue
        }
        if(isolado!==null&&(o.andar!==isolado||o.teto))continue
        if(tour&&andares[o.andar].index!==nivel&&o.mat==='sombra')continue
        const k=16*i
        arr.set(o.m,k)
        if(explosao>0&&isolado===null){
          const camada=o.teto?1:o.t<.125?0:o.t<.44?.34:o.t<.69?.495:.64
          arr[k+13]+=explosao*passo*(o.andar+camada)
        }
        if(tempo<o.t+.065){
          const f=1-(1-(tempo-o.t)/.065)**3
          arr[k+13]+=o.t<.21?-o.h*.5*(1-f):2.35*(1-f)
          arr[k]*=f;arr[k+2]*=f;arr[k+5]*=f;arr[k+8]*=f;arr[k+10]*=f
        }
        if(o.ponto)pontosVisiveis.push({pos:new T.Vector3(arr[k+12],arr[k+13],arr[k+14]),ponto:o.ponto,nivel:andares[o.andar].index})
        mesh.setColorAt(i,!rede&&!raio&&material!=='normal'?branco:o.cor)
        i++
      }
      mesh.count=i
      mesh.visible=!!i
      mesh.instanceMatrix.needsUpdate=true
      mesh.instanceColor.needsUpdate=true
    }
    // Câmera e luzes auxiliares se deslocam, mas a sombra da fachada é estática.
    const assinaturaSombra=[redes.mobiliario!==false,!!raio].join('/')
    if(!tour||ultimaSombra!==assinaturaSombra){
      ultimaSombra=assinaturaSombra
      renderer.shadowMap.needsUpdate=true
    }
    dirty=false
    if(!tour)onProgress?.(tempo,etapas.findLast(([t])=>t<=tempo)[1])
  }

  function posicionar() {
    if(tour){
      camera.rotation.order='YXZ'
      camera.rotation.set(inclinacao,-azimute,0,'YXZ')
      onCamera?.(camera.position.x,-camera.position.z,Math.sin(azimute),Math.cos(azimute))
      return
    }
    const andar=andares[isolado], H=andar?andar.altura:topo+explosao*qTotal*passo
    const punto=new T.Vector3(W/2, (andar?.y||0)+H*.33,-D/2)
    const cos=Math.cos(inclinacao)
    const a=Math.cos(azimute),b=Math.sin(azimute),sen=Math.sin(inclinacao)
    const t=Math.tan(camera.fov*Math.PI/360)
    // Calcula a distância pela projeção dos oito cantos, inclusive o mais próximo da lente.
    let limite=0
    for(const x of [-W/2,W/2])for(const z of [-D/2,D/2])for(const y of [-H*.33-.75,H*.67]){
      const profundidade=x*b+z*a
      const vertical=y*cos-profundidade*sen
      const largura=x*a-z*b
      limite=Math.max(limite,Math.max(Math.abs(largura)/camera.aspect,Math.abs(vertical))*1.093/t+profundidade*cos+y*sen)
    }
    const distancia=limite
    camera.position.set(Math.sin(azimute)*cos,Math.sin(inclinacao),Math.cos(azimute)*cos)
      .multiplyScalar(distancia).add(punto)
    camera.lookAt(punto)
    // Centraliza também na projeção. A perspectiva desloca o centro visual da base.
    let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity
    for(const x of [-W/2,W/2])for(const z of [-D/2,D/2])for(const y of [-H*.33-.75,H*.67]){
      const frente=x*b+z*a, profundidade=distancia-frente*cos-y*sen
      const u=(x*a-z*b)/(profundidade*t*camera.aspect)
      const v=(y*cos-frente*sen)/(profundidade*t)
      xmin=Math.min(u,xmin);xmax=Math.max(u,xmax)
      ymin=Math.min(v,ymin);ymax=Math.max(v,ymax)
    }
    const integrado=el.classList.contains('janela')
    const verticalLivre=integrado?clamp(1-(retrato()?304:159)/canvas.clientHeight,.55,.87):.87
    const escalaTela=2*escala*Math.min(.875/(xmax-xmin),verticalLivre/(ymax-ymin))
    camera.updateProjectionMatrix()
    const matrix=camera.projectionMatrix.elements
    matrix[0]*=escalaTela
    matrix[5]*=escalaTela
    matrix[8]=(xmin+xmax)*escalaTela/2
    matrix[9]=(ymin+ymax)*escalaTela/2-(integrado?(retrato()?.1:.041):0)
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  }
  function aplicar(i,id) {
    nivel=clamp(Number(i)||0,0,projeto.niveis.length-1)
    const salas=projeto.niveis[nivel].ambientes
    sala=salas.find(a=>a.id===id)||salas.find(a=>a.id==='estar')||salas.find(a=>a.id==='hall')||salas[0]
    let [x,y,z]=sala.camera,[X,Y,Z]=sala.alvo
    const acesso=sistemas?.niveis[nivel]?.pontos.find(p=>p.ambiente===sala.id&&p.tipo==='torneira')
    if(acesso&&(sala.tipo==='banho'||sala.id==='copa'||sala.id==='lavanderia')) {
      const [u,v,w,d]=sala.rect
      const lado=acesso.parede
      const face=lado==='direita'||lado==='esquerda'
      x=face?u+clamp((lado==='direita'?.22:.78)*w,.6,w-.6):u+w*.5
      z=face?v+d*.5:v+clamp((lado==='fundo'?.22:.78)*d,.6,d-.6)
      ;[X,Y,Z]=acesso.pos
      Y+=.12
    }
    pisoCamera=sala
    if(sala.tipo==='piscina'){
      pisoCamera=salas.find(a=>a.id===(projeto.id==='prisma'?'terraco':'deck'))||sala
      const [px,pz,w,d]=sala.rect
      X=px+w/2;Z=pz+d/2;Y=y-1.5
      x=X-w*.29
      z=pisoCamera.rect[1]+pisoCamera.rect[3]*.5
    }
    ;[x,z]=caminho.inicio(nivel,pisoCamera,x,z)
    camera.position.set(x,y,-z)
    azimute=Math.atan2(X-x,Z-z)
    inclinacao=Math.atan2(Y-y,Math.hypot(X-x,Z-z))
    cena=null
    decorrido=0
    onTourTime?.(0)
    escala=1
    camera.fov=sala.tipo==='banho'?80:70
    camera.updateProjectionMatrix()
    dirty=true
    onRoom?.(nivel,sala.id)
  }
  function go(i,id) {
    if(!tour)return
    zerar()
    if(reduzido||!sala)aplicar(i,id)
    else transicao={i,id,t:performance.now()}
    pedir()
  }
  function zerar() {
    teclas.clear()
    ligeiro=lateral=frentePad=ladoPad=0
  }
  function filmar(ms) {
    if(!cena)cena=caminho.trecho(nivel,pisoCamera,camera.position.x,-camera.position.z,azimute)
    decorrido=Math.min(duracao,decorrido+ms)
    const u=decorrido/duracao
    onTourTime?.(u)
    if(!reduzido){
      const f=(1-Math.cos(Math.PI*u))*.5
      camera.position.x=cena.x+cena.dx*f
      camera.position.z=-(cena.z+cena.dz*f)
      azimute=cena.azimute+cena.giro*f
    }
    if(u===1){cena=null;decorrido=0;onNext?.()}
  }
  function mover(dt){
    if(!tour||!livre||transicao)return
    const frente=frentePad+Number(teclas.has('KeyW')||teclas.has('ArrowUp'))-Number(teclas.has('KeyS')||teclas.has('ArrowDown'))
    const lado=ladoPad+Number(teclas.has('KeyD')||teclas.has('ArrowRight'))-Number(teclas.has('KeyA')||teclas.has('ArrowLeft'))
    const fator=1/Math.max(1,Math.hypot(frente,lado))
    const f=reduzido?1:1-Math.exp(-dt*18)
    ligeiro+=(frente*fator-ligeiro)*f
    lateral+=(lado*fator-lateral)*f
    const c=Math.cos(azimute),s=Math.sin(azimute)
    const dx=dt*1.55*(s*ligeiro+c*lateral), dz=dt*1.55*(c*ligeiro-s*lateral)
    function avancar(x,z) {
      const viz=podeMover(projeto.niveis[nivel],pisoCamera,x,z)
      if(!viz || viz.tipo==='piscina'||(viz.tipo==='escada'&&z>viz.rect[1]+.96))return false
      if(redes.mobiliario!==false&&!caminho.livre(nivel,x,z,.13))return false
      camera.position.x=x;camera.position.z=-z
      if(viz!==sala){sala=pisoCamera=viz;onRoom?.(nivel,sala.id)}
      return true
    }
    const x=camera.position.x,z=-camera.position.z
    if(!avancar(x+dx,z+dz)&&!avancar(x+dx,z))avancar(x,z+dz)
  }
  let cheia=1,amostras=0,lento=false,restaurar
  function desenhar(t) {
    pendente=0
    if(acabou)return
    const ms=ultimo?clamp(t-ultimo,0,500):0
    const dt=Math.min(.073,ms/1000)
    ultimo=t
    if(rodando){
      tempo=Math.min(1,tempo+dt/(projeto.id==='prisma'?14:10))
      rodando=tempo<1
      dirty=true
    }
    if(transicao){
      const u=clamp((t-transicao.t)/365,0,1)
      const f=.5-.5*Math.cos(Math.PI*u)
      canvas.style.opacity=transicao.foi?f:1-f
      if(u===1){
        if(transicao.foi)transicao=null
        else{aplicar(transicao.i,transicao.id);transicao.foi=true;transicao.t=t}
      }
    }
    if(guiado&&!transicao&&!document.hidden)filmar(ms)
    const movendo=livre&&(teclas.size||frentePad||ladoPad||Math.abs(ligeiro)+Math.abs(lateral)>.005)
    if(movendo)mover(dt)
    if(dirty)atualizar()
    posicionar()
    interior?.ambiente(sala,nivel)
    // Queda persistente de velocidade durante o movimento só reduz o custo
    // dos fragmentos. O enquadramento e o tamanho CSS continuam inalterados.
    if(tour&&(guiado||movendo||contatos.size)){
      if(ms>40)amostras++
      else if(ms>0)amostras=Math.max(0,amostras-1)
      if(amostras>=5&&!lento){
        renderer.setPixelRatio(Math.min(cheia,Math.max(.54,cheia*.7)))
        lento=true
      }
      if(lento){
        clearTimeout(restaurar)
        restaurar=setTimeout(()=>{
          if(acabou)return
          renderer.setPixelRatio(cheia)
          lento=false
          amostras=0
          pedir()
        },560)
      }
    }
    renderer.render(scene,camera)
    if(rodando||transicao||movendo||guiado)pedir()
  }
  function pedir() { if(!pendente&&!acabou)pendente=requestAnimationFrame(desenhar) }
  function montar(t,play=false) {
    tempo=clamp(t,0,1);rodando=play;ultimo=0;dirty=true;pedir()
  }
  function zoom(k) {
    escala=clamp(escala*k,tour?.67:.62,tour?2.6:5.5)
    if(tour){camera.fov=70/escala;camera.updateProjectionMatrix()}
    pedir()
  }
  function tamanho(){
    const w=el.clientWidth||1,h=el.clientHeight||1
    cheia=Math.min(devicePixelRatio,1.6,Math.sqrt((tour?1840000:2450000)/(w*h)))
    renderer.setPixelRatio(cheia)
    lento=false
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    pedir()
  }
  function arrastar(dx,dy) {
    if(tour){
      if(guiado)onManual?.()
      cena=null
      decorrido=0
    }
    azimute-=dx*4.6/Math.max(canvas.clientWidth,420)
    inclinacao=clamp(inclinacao+dy*2.9/Math.max(canvas.clientHeight,390),tour?-1.36:.045,tour?1.35:Math.PI/2-.001)
    pedir()
  }
  let toque
  ouvir(canvas,'pointerdown',e=>{
    toque=contatos.size?null:e
    contatos.set(e.pointerId,e)
    canvas.setPointerCapture(e.pointerId)
    canvas.style.cursor='grabbing'
    canvas.focus({preventScroll:true})
  })
  ouvir(canvas,'pointermove',e=>{
    const old=contatos.get(e.pointerId)
    if(!old)return
    contatos.set(e.pointerId,e)
    if(contatos.size===2) {
      const outro=Array.from(contatos.values()).find(k=>k.pointerId!==e.pointerId)
      const dist=v=>Math.max(1,Math.hypot(v.clientX-outro.clientX,v.clientY-outro.clientY))
      zoom(dist(e)/dist(old))
    }else arrastar(e.clientX-old.clientX,e.clientY-old.clientY)
  })
  ouvir(canvas,'lostpointercapture',e=>{contatos.delete(e.pointerId);canvas.style.cursor='grab'})
  ouvir(canvas,'pointerup',e=>{
    if(!onPoint||!toque||!pontosVisiveis.length||Math.hypot(e.clientX-toque.clientX,e.clientY-toque.clientY)>6)return
    const caixa=canvas.getBoundingClientRect()
    let maisPerto=18,alvo
    for(const item of pontosVisiveis){
      const v=item.pos.clone().project(camera)
      if(v.z>1||v.z< -1)continue
      const d=Math.hypot(caixa.left+(v.x+1)*caixa.width/2-e.clientX,caixa.top+(1-v.y)*caixa.height/2-e.clientY)
      if(d<maisPerto){maisPerto=d;alvo=item}
    }
    if(alvo)onPoint(alvo.ponto,alvo.nivel)
  })
  ouvir(canvas,'wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-175,175)*.00165))},{passive:false})
  ouvir(window,'keydown',e=>{
    if(!tour||!livre||e.ctrlKey||e.altKey||e.metaKey||e.target.matches?.('input,textarea,select,[contenteditable]'))return
    if(e.shiftKey&&e.code.startsWith('Arrow')){
      e.preventDefault()
      teclas.delete(e.code)
      const passo=reduzido?.125:.09
      if(e.code==='ArrowLeft'||e.code==='ArrowRight')azimute+=e.code==='ArrowLeft'?-passo:passo
      else inclinacao=clamp(inclinacao+(e.code==='ArrowUp'?passo:-passo),-1.36,1.35)
      pedir()
      return
    }
    if(/^(KeyW|KeyA|KeyS|KeyD|ArrowUp|ArrowDown|ArrowLeft|ArrowRight)$/.test(e.code)){
      e.preventDefault();teclas.add(e.code);pedir()
    }
  })
  ouvir(canvas,'keydown',e=>{
    if(!tour&&e.key.startsWith('Arrow')){
      e.preventDefault()
      arrastar(e.key==='ArrowLeft'?36:e.key==='ArrowRight'?-36:0,e.key==='ArrowUp'?32:e.key==='ArrowDown'?-32:0)
    }
  })
  ouvir(window,'keyup',e=>teclas.delete(e.code))
  ouvir(window,'blur',zerar)
  ouvir(document,'visibilitychange',()=>{zerar();ultimo=0})
  const observer=new ResizeObserver(tamanho)
  observer.observe(el)
  if(tour)aplicar(nivel,ambiente)
  tamanho()

  return {
    play(){if(!tour)montar(tempo>=1?0:tempo,true)},
    pause(){rodando=false},
    seek(t){if(!tour)montar(t)},
    explode(t){explosao=clamp(t,0,1);dirty=true;pedir()},
    isolate(i){isolado=i==null||i<0?null:andares.findIndex(n=>n.index===Number(i));dirty=true;pedir()},
    layers(v){
      redes={...redes,...v}
      if('hidraulica' in v&&!('fria' in v||'quente' in v||'esgoto' in v)){
        redes.fria=redes.quente=redes.esgoto=v.hidraulica
      }
      redes.hidraulica=redes.fria||redes.quente||redes.esgoto
      dirty=true;pedir()
    },
    zoom,go,
    livre(ativo) {
      livre=ativo;guiado=false;zerar();cena=null;decorrido=0;onTourTime?.(0);pedir()
    },
    guiar(ativo) {
      guiado=ativo&&!livre
      ultimo=0
      pedir()
    },
    andar(lado,frente) {ladoPad=lado;frentePad=frente;pedir()},
    view(tipo){
      if(['normal','clay','arame'].includes(tipo)){material=tipo;dirty=true}
      if(!tour&&['topo','frente','perspectiva'].includes(tipo)){
        escala=1;azimute=tipo==='perspectiva'?(retrato()?.32:.57):0
        inclinacao=tipo==='topo'?Math.PI/2-.0001:tipo==='frente'?.07:retrato()?.81:.49
      }
      pedir()
    },
    dispose(){
      acabou=true
      clearTimeout(restaurar)
      signal.abort()
      observer.disconnect()
      cancelAnimationFrame(pendente)
      scene.traverse(o=>{
        if(o.isInstancedMesh)o.dispose()
        else if(o.isMesh){o.material.dispose();o.geometry.dispose()}
      })
      sol.shadow.dispose()
      for(const g of Object.values(formas))g.dispose()
      interior?.dispose()
      for(const m of Object.values(cores)){m.map?.dispose();m.bumpMap?.dispose();m.dispose()}
      renderer.dispose()
      canvas.remove()
    }
  }
}
