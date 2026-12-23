import * as T from './vendor/three/three.module.min.js'

// Materiais gerados localmente. Mesma escala de grão em peças de tamanhos diferentes.
export function semente(valor) {
  let n = valor
  return () => ((n = Math.imul(n, 1664525) + 1013904223 >>> 0) / 4294967296)
}

function textura(tipo) {
  const n = 512, r = semente(11)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = n
  const c = canvas.getContext('2d')
  const fill = (cor,x,y,w,h) => { c.fillStyle = cor; c.fillRect(x,y,w,h) }
  const tinta = a => 'rgba(65,41,26,'+a+')'
  fill('#fff',0,0,n,n)
  if (tipo === 'madeira') {
    for (let i=0;i<8;i++) {
      const y = i*64
      fill(tinta(r()*.18),0,y,n,64)
      for(let j=0;j<67;j++) {
        c.beginPath()
        const f=r()*55+4
        for(let x=0;x<=n;x+=4) c.lineTo(x,y+f+Math.sin(x*.026+i)*Math.cos(f)*2+Math.sin(x*.012+f*.18)*2)
        c.lineWidth = .4+r()*1.7
        c.strokeStyle = tinta(r()*.17)
        c.stroke()
      }
      fill(tinta(.36),0,y,n,1)
    }
  } else if (tipo === 'concreto' || tipo === 'piso') {
    const B = tipo==='piso' ? 256 : 128
    for (let x=0;x<n;x+=256) for (let y=0;y<n;y+=B) {
      fill(tinta(.055*r()),x,y,256,B)
      fill(tinta(.31),x,y,256,1.35)
      fill(tinta(.31),x,y,1.35,B)
      if (tipo==='concreto') for(const i of [24,232]) for (const k of [22,106]) {
        c.beginPath()
        c.arc(x+i,y+k,2.15,0,Math.PI*2)
        c.fillStyle=tinta(.43)
        c.fill()
      }
    }
    for (let i=0;i<330;i++) {
      const x=r()*n,y=r()*n,d=12+r()*44,g=c.createRadialGradient(x,y,0,x,y,d)
      g.addColorStop(0,tinta(r()*.06))
      g.addColorStop(1,tinta(0))
      fill(g,x-d,y-d,d*2,d*2)
    }
  } else if (tipo === 'agua') {
    for(let x=0;x<n;x+=32) for(let y=0;y<n;y+=32) {
      fill(tinta(r()*.18),x,y,31,31)
    }
    for(let i=0;i<90;i++) {
      c.beginPath()
      for (let x=0;x<=n;x+=2) c.lineTo(x,5.7*i+Math.cos(i*.34+Math.sin(x*.11)) * 6+Math.sin(i+x*.18)*2)
      c.strokeStyle='rgba(18,77,77,.13)'
      c.lineWidth=r()*3
      c.stroke()
    }
  }
  const pixels = c.getImageData(0,0,n,n)
  const rugas=ruido(59), granulos=ruido(71)
  for(let i=0;i<pixels.data.length;i+=4) {
    const x=(i/4)%n,y=Math.floor(i/(4*n))
    let decremento = r() * ({concreto:30,piso:12,tecido:25,grama:55,madeira:21,agua:7}[tipo]||10)
    if(tipo==='madeira'){
      const u=y+3*rugas(x/70,y/81)+.76*rugas(x/11,y/15)
      const veio=.5+.5*Math.cos(u*2.28+5*granulos(x/181,y/41))
      decremento+=veio**5*32+14*rugas(x/32,y/2)+11*granulos(x/39,y/5)
    }
    if(tipo==='tecido'){
      const p=x%4,q=y%4,pares=(Math.floor(x/4)+Math.floor(y/4))%2
      decremento+=7*(pares?p:q)+(p===0||q===0?14:0)+rugas(x/9,y/8)*8
    }
    if(tipo==='piso'||tipo==='concreto'){
      const f=rugas(x/39,y/34)+.45*granulos(x/14,y/16)+.22*rugas(x/6,y/5)
      const a=granulos(x/136+f*.35,y/113+f*.43)
      if(tipo==='concreto'){
        decremento+=16*f+6*rugas(x/5,y/58)+(r()>.995?53:0)
      } else {
        const linha=Math.abs(a-.12+f*.09)
        decremento+=8*f+12*a+32*Math.exp(-linha*108)+9*Math.exp(-linha*21)
      }
    }
    if(tipo==='grama')decremento+=23*rugas(x/18,y/16)+37*granulos(x/3,y/5)
    for(let j=0;j<3;j++) pixels.data[i+j] -= decremento
  }
  c.putImageData(pixels,0,0)
  const map = new T.CanvasTexture(canvas)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

function ruido(seed) {
  const r=semente(seed), grad=Float32Array.from({length:4096},()=>r()*2-1)
  const g=(x,y)=>grad[(x&63)+((y&63)<<6)]
  const curva=x=>x*x*(3-2*x)
  return (u,v)=>{
    const x=Math.floor(u),y=Math.floor(v),t=curva(u-x),s=curva(v-y)
    return (g(x,y)*(1-t)+g(x+1,y)*t)*(1-s)+(g(x,y+1)*(1-t)+g(x+1,y+1)*t)*s
  }
}

// Cache de imagens geradas uma vez por página. As texturas WebGL de cada visita
// são liberadas com o respectivo renderer, inclusive ao alternar entre projetos.
const mapas=new Map()
function amostra(tipo){
  if(!mapas.has(tipo))mapas.set(tipo,textura(tipo))
  return mapas.get(tipo).clone()
}

function folhagem(){
  if(mapas.has('copa'))return mapas.get('copa').clone()
  const r=semente(981),canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const ctx=canvas.getContext('2d')
  for(let i=0;i<170;i++){
    const x=r()*512,y=r()*512, tom=50+r()*122
    for(let j=0;j<39;j++){
      const ang=r()*Math.PI*2,rad=r()**.65*36
      const v=Math.min(255,tom+105*r()-rad*.31)
      ctx.fillStyle='rgb('+v+','+v+','+Math.floor(v*.93)+')'
      ctx.beginPath()
      ctx.ellipse(x+Math.cos(ang)*rad,y+Math.sin(ang)*rad,6+r()*6,3+r()*2.2,ang+r(),0,Math.PI*2)
      ctx.fill()
    }
  }
  const textura=new T.CanvasTexture(canvas)
  textura.wrapS=textura.wrapT=T.RepeatWrapping
  textura.repeat.set(2,1.5)
  textura.colorSpace=T.SRGBColorSpace
  mapas.set('copa',textura)
  return textura.clone()
}

export function paleta(tour) {
  const m = {
    copa: new T.MeshLambertMaterial({map:folhagem(),alphaTest:.47,side:T.DoubleSide,emissive:0x151c0e}),
    fosco: tour?new T.MeshStandardMaterial({roughness:.78}):new T.MeshLambertMaterial(),
    luz: new T.MeshBasicMaterial({color:tour?new T.Color(2.45,1.62,.86):0xffffff}),
    vidro: new T.MeshStandardMaterial({
      transparent:true, opacity:tour ? .112 : .38, depthWrite:false,
      roughness:.08, metalness:.11, side:T.DoubleSide, forceSinglePass:true
    }),
    neutro: new T.MeshLambertMaterial({color:0xdfdcd2}),
    arame: new T.MeshLambertMaterial({color:0xeeeae2})
  }
  // Delimitar as arestas das faces mantém as diagonais da triangulação invisíveis.
  m.arame.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 localPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n localPos=position;')
    shader.fragmentShader = 'varying vec3 localPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 dist = (.5-abs(localPos)) / max(fwidth(localPos), vec3(.00001));
      float aresta = min(max(dist.x,dist.y),min(max(dist.x,dist.z),max(dist.y,dist.z)));
      outgoingLight = mix(vec3(.04,.053,.046),outgoingLight,smoothstep(.08,1.13,aresta));
      #include <opaque_fragment>
    `)
  }
  if(tour) m.vidro.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float fresnel = pow(1.0-abs(dot(normalize(vViewPosition),normal)),3.0);
      diffuseColor.a += .54 * fresnel;
      outgoingLight += vec3(.09,.14,.17) * fresnel;
      #include <opaque_fragment>
    `)
  }
  const tamanhos = {piso:2.4,concreto:4.8,madeira:1.65,agua:2.4,tecido:.75,grama:3}
  const rugosidade={piso:.45,concreto:.91,madeira:.58,agua:.13,tecido:.99,grama:1}
  const relevo={piso:.0015,concreto:.006,madeira:.0025,agua:.009,tecido:.002,grama:.013}
  for (const [tipo,tam] of Object.entries(tamanhos)) {
    const opts = {map:amostra(tipo)}
    const altura=tour?amostra(tipo):null
    if(altura)altura.colorSpace=T.NoColorSpace
    const material = tour ? new T.MeshStandardMaterial({
      ...opts,roughness:rugosidade[tipo],bumpMap:altura,roughnessMap:altura,bumpScale:relevo[tipo],metalness:tipo==='agua'?.23:0
    }) : tipo==='agua'
      ? new T.MeshPhongMaterial({...opts,specular:0xdefefe,shininess:60})
      : new T.MeshLambertMaterial(opts)
    material.customProgramCacheKey=()=>tipo==='madeira'?'relevo-veio':'relevo'
    material.onBeforeCompile = shader => {
      shader.uniforms.modulo={value:tam}
      shader.vertexShader = 'uniform float modulo; varying vec3 medidas; varying vec3 canto;\n'+shader.vertexShader.replace('#include <uv_vertex>', `
        #include <uv_vertex>
        medidas = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
        vec3 metros = position * medidas;
        canto = medidas * .5 - abs(metros);
        vec2 triplanar = abs(normal.y) > .5 ? metros.xz : abs(normal.x) > .5 ? metros.zy : metros.xy;
        ${tipo==='madeira'?'if (medidas.y>max(medidas.x,medidas.z)) triplanar=triplanar.yx;':''}
        vMapUv = triplanar / modulo;
        #ifdef USE_BUMPMAP
          vBumpMapUv = vMapUv;
          vRoughnessMapUv = vMapUv;
        #endif
      `)
      shader.fragmentShader = 'varying vec3 medidas; varying vec3 canto;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 borda = (medidas * .5) - canto;
        float yParede = abs(borda.y);
        float contato=1.;
        if(medidas.y>1.95) contato*=1.-.28*exp(-abs(medidas.y*.5-yParede)*6.1);
        if(medidas.y<.08 && min(medidas.x,medidas.z)>1.) contato*=1.-.14*exp(-min(canto.x,canto.z)*7.);
        outgoingLight*=contato;
        #include <opaque_fragment>
      `)
    }
    m[tipo]=material
  }
  return m
}

// Uma única textura de penumbra para todos os apoios no solo.
export function mapaSombra() {
  const c=document.createElement('canvas')
  c.width=c.height=128
  const cx=c.getContext('2d')
  cx.shadowColor='#241c14'
  cx.shadowBlur=14
  cx.shadowOffsetX=256
  cx.fillStyle='#241c14'
  cx.fillRect(16-256,16,96,96)
  cx.shadowBlur=23
  cx.fillRect(12-256,12,104,104)
  return new T.CanvasTexture(c)
}

// Panorama em latitude/longitude. A esfera e o mapa de reflexo usam a mesma
// elevação solar da luz direcional, com diferentes intensidades de exposição.
function panorama() {
  const w=512,h=256, pix=new Float32Array(w*h*4)
  const ruidoCeu=ruido(812),dre=new T.Vector3(-.96,.72,-.65).normalize()
  const azul=new T.Color(0x4e9ace),neve=new T.Color(0xe5eff5),terra=new T.Color(0x827c5b)
  const cor=new T.Color(),k=new T.Vector3()
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const phi=(i/w-.5)*Math.PI*2,theta=(j/h-.5)*Math.PI
    k.set(Math.cos(phi)*Math.cos(theta),Math.sin(theta),Math.sin(phi)*Math.cos(theta))
    const y=Math.max(.01,k.y)
    const branca=ruidoCeu(k.x*6/y,k.z*6/y)*.75+ruidoCeu(k.x*19/y,k.z*19/y)*.25
    if(k.y<-.01)cor.copy(terra).multiplyScalar(.65+k.y*.28)
    else cor.copy(neve).lerp(azul,1-Math.exp(-6*y)).lerp(neve,Math.max(0,branca-.25)*.47)
    const grau=Math.max(0,k.dot(dre))
    const sol=.21*grau**7+1.35*grau**64+4*grau**340+72*grau**3800
    const idx=(j*w+i)*4
    pix[idx]=cor.r+sol
    pix[idx+1]=cor.g+sol*.77
    pix[idx+2]=cor.b+sol*.59
    pix[idx+3]=1
  }
  const t=new T.DataTexture(pix,w,h,T.RGBAFormat,T.FloatType)
  t.mapping=T.EquirectangularReflectionMapping
  t.needsUpdate=true
  return t
}

export function luzInterior(scene,renderer,pecas,andares) {
  const amostra=panorama()
  const pmrem=new T.PMREMGenerator(renderer)
  const reflexo=pmrem.fromEquirectangular(amostra)
  pmrem.dispose()
  scene.environment=reflexo.texture
  scene.environmentIntensity=.295
  scene.background=amostra
  scene.backgroundIntensity=1.13
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.05
  const mobile=innerWidth<720
  const fontes=pecas.filter(o=>o.mat==='luz'&&o.forma!=='cubo'&&o.w>.1)
  const pendentes=Array.from({length:mobile?1:2},()=>new T.PointLight(0xffcd8a,0,5.3,1.9))
  const spots=Array.from({length:mobile?1:2},()=>new T.SpotLight(0xffe1ad,0,6.8,.78,.67,1.75))
  const bounce=new T.PointLight(0xfbe0bd,0,12,1.45)
  scene.add(...pendentes,...spots,...spots.map(s=>s.target),bounce)
  let vigente
  return {
    ambiente(sala,nivel){
      if(!sala||sala===vigente)return
      vigente=sala
      const [x,z,w,d]=sala.rect
      const n=andares.find(n=>n.index===nivel)
      const aberto=['piscina','externo','jardim','vazio'].includes(sala.tipo)
      const preparo=sala.tipo==='banho'||sala.tipo==='servico'
      const curtos=Math.min(1,Math.min(w,d)/3.75)
      const centro=new T.Vector3(x+w/2,n.y+n.altura*.68,-z-d/2)
      const locais=aberto?[]:fontes.filter(o=>o.x>x&&o.x<x+w&&-o.z>z&&-o.z<z+d&&o.y>n.y+1.2&&o.y<n.y+n.altura)
      const principais=locais.filter(o=>o.forma==='bola')
      const teto=locais.filter(o=>o.forma==='tubo')
      let resto=teto.filter(o=>o.w<.18)
      pendentes.forEach((l,i)=>{
        const o=principais[i]
        l.intensity=o?2.09*curtos:0
        if(o)l.position.set(o.x,o.y-.083,o.z)
      })
      spots.forEach((l,i)=>{
        l.color.setHex(preparo?0xffe3c2:0xffcd91)
        const o=resto[i?resto.length-1:0]||teto[0]
        l.intensity=o?(mobile?8.7:7)*curtos**2:0
        if(!o)return
        l.position.set(o.x,o.y-.07,o.z)
        l.target.position.set(o.x+(o.x-centro.x)*.43,n.y+.16,o.z+(o.z-centro.z)*.22)
      })
      bounce.position.copy(centro)
      bounce.intensity=aberto?0:(principais.length?3.8:6.8)*curtos**1.62
      scene.environmentIntensity=aberto?.42:.295
    },
    dispose(){amostra.dispose();reflexo.dispose()}
  }
}
