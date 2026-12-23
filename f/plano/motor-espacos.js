import {cabeceira} from './motor-layout.js'
import * as T from './vendor/three/three.module.min.js'

// Coordenadas no referencial da planta. Cada ambiente é mobiliado no eixo da visita.
const madeira='#ac7449', cafe='#62412b', metal='#363530', linho='#eee3d2', tecido='#c5b198', verde='#647253', claro='#fff8ee'

export function mobiliar(a, nivel, p, fase, r, pontos=[]) {
  const [x,z,w,d]=a.rect
  const [cx,,cz]=a.camera
  const dx=a.alvo[0]-cx,dz=a.alvo[2]-cz
  const lado=a.id.startsWith('suite')?cabeceira(nivel,a):null
  const horizontal=lado?['esquerda','direita'].includes(lado):Math.abs(dx)>Math.abs(dz)
  const ang=lado ? {esquerda:Math.PI/2,direita:-Math.PI/2,frente:Math.PI,fundo:0}[lado]
    : horizontal ? -Math.sign(dx)*Math.PI/2 : dz<0 ? Math.PI:0
  const destaque=['#617466','#975a3c','#42565b','#a88a56','#6d6550'][(Number(a.id.slice(-1))-1)%5]||verde
  const c=Math.cos(ang),s=Math.sin(ang)
  const L=horizontal?d:w, D=horizontal?w:d, h=nivel.altura-.28
  const nome=a.nome.toLowerCase()
  const aberto=['jardim','externo','piscina','vazio'].includes(a.tipo)
  function obj(u,y,v,l,b,q,cor,mat='fosco',forma='cubo',giro=0,rx=0,rz=0) {
    const inclina=rx||rz?{rot:new T.Quaternion().setFromEuler(new T.Euler(rx,ang+giro,rz,'YXZ'))}:null
    p(fase, x+w/2+u*c-v*s,nivel.y+y,z+d/2+v*c+u*s,l,b,q,cor,mat,forma,ang+giro,inclina)
  }
  function sombra(u,v,l,d,y=.016) { obj(u,y,v,l*1.54,.001,d*1.54,'#ffffff','sombra','plano') }
  function arranjo(u,v,y,tam=1) {
    sombra(u,v,.21*tam,.21*tam,y+.002)
    obj(u,y+.115*tam,v,.152*tam,.23*tam,.152*tam,'#5e5548','fosco','bola')
    obj(u,y+.213*tam,v,.058*tam,.096*tam,.058*tam,'#5e5548','fosco','tubo')
    for(let j=0;j<7;j++){
      const q=j*2.399, h=(.2+.078*Math.sin(j*1.9))*tam
      const inclina=.24+.37*j/7
      const x=Math.sin(q)*Math.sin(inclina)*h,z=-Math.cos(q)*Math.sin(inclina)*h
      obj(u+x/2,y+.233*tam+h*.45,v+z/2,.005*tam,h,.005*tam,'#685941','fosco','tubo',q,inclina)
      obj(u+x,y+.233*tam+h*.87,v+z,.056*tam,.072*tam,.057*tam,j%3?'#f1e0bd':'#b5764e','tecido','bola')
      obj(u+x*.7,y+.233*tam+h*.68,v+z*.7,.061*tam,.123*tam,.115*tam,verde,'fosco','lamina',q,.4)
    }
  }
  function vaso(u,v,t=1,base=0) {
    if(!base) sombra(u,v,.59*t,.59*t)
    obj(u,base+.25*t,v,.49*t,.5*t,.49*t,'#af9d82','piso','tubo')
    obj(u,base+.08*t,v,.418*t,.165*t,.418*t,'#876d55','piso','tubo')
    obj(u,base+.49*t,v,.43*t,.04,.43*t,cafe,'fosco','tubo')
    for (let i=0;i<15;i++) {
      const a=i*2.4,k=(i+4)/13
      const h=(.98+r()*.73-k*.37)*t
      obj(u+Math.sin(a)*k*.12*t,base+.461*t+h*.44,v-Math.cos(a)*k*.12*t,.252*t,h,.37*t,
        [verde,'#778a55','#475439'][i%3],'fosco','lamina',a,.2*k)
    }
  }
  function pendente(u,v,y=1.95) {
    obj(u,(h+y)/2,v,.018,h-y,.018,metal,'fosco','tubo')
    obj(u,y,v,.3,.32,.3,'#ffe3a4','luz','bola')
    obj(u,y+.13,v,.14,.1,.14,cafe,'fosco','tubo')
  }
  function mesa(u,v,larg,prof) {
    sombra(u,v,larg,prof)
    obj(u,.735,v,larg,.075,prof,madeira,'madeira')
    for(const side of [-1,1])obj(u+side*larg*.33,.35,v,.17,.7,prof*.78,cafe,'madeira')
  }
  function cadeira(u,v,side) {
    sombra(u,v,.43,.41)
    obj(u,.22,v,.35,.44,.34,cafe,'madeira','tubo')
    obj(u,.45,v,.5,.14,.5,linho,'tecido','almofada')
    obj(u,.68,v+side*.2,.51,.36,.1,tecido,'tecido','almofada')
  }
  function jantar(u,v,tam) {
    mesa(u,v,tam,.92)
    for(let i=0,n=Math.max(2,Math.floor(tam/.66));i<n;i++){
      const j=u+tam*((i+.5)/n-.5)
      for(const side of [-1,1]){
        cadeira(j,v+side*.76,side)
        sombra(j,v+side*.25,.23,.23,.777)
        obj(j,.794,v+side*.25,.25,.03,.25,claro,'louca','cuba')
        obj(j,.809,v+side*.25,.196,.015,.196,'#f7edda','louca','tubo')
        obj(j+.181,.783,v+side*.25,.017,.011,.182,metal,'metal')
        obj(j-.181,.783,v+side*.25,.017,.011,.184,metal,'metal')
        obj(j+.167,.848,v+side*.123,.076,.137,.076,'#b1b9ae','vidro','tubo')
        obj(j+.167,.782,v+side*.123,.075,.012,.075,'#939b93','metal','tubo')
      }
    }
    arranjo(u,v,.775)
    pendente(u,v,1.77)
  }
  function estar(u,v,tam) {
    sombra(u,v,tam+.16,2.12)
    obj(u,.027,v,tam+.35,.026,2.43,'#b09b7e','tecido')
    sombra(u,v+.62,tam,.985,.043)
    sombra(u,v-.63,.72,.72,.043)
    obj(u,.17,v+.62,tam,.25,.96,cafe,'madeira','almofada')
    obj(u,.53,v+1.02,tam,.72,.22,linho,'tecido','almofada')
    for(const side of [-1,1]){
      obj(u+side*(tam/2-.095),.46,v+.64,.21,.44,1.01,linho,'tecido','almofada')
      obj(u+side*(tam/2-.42),.675,v+.72,.52,.485,.25,side>0?verde:'#c0825b','tecido','travesseiro',-.31*side,-.32,.22*side)
      if(tam>2.1)obj(u+side*(tam/2-.69),.62,v+.57,.43,.396,.26,'#bba486','tecido','travesseiro',-.12*side,-.37,.14*side)
      sombra(u+side*(tam/2-.515),v+.639,.565,.209,.472)
    }
    const n=Math.ceil(tam/1.05)
    for(let i=0;i<n;i++)obj(u+((i+.5)/n-.5)*(tam-.36),.33,v+.55,(tam-.36)/n-.018,.27,.81,'#eee3d2','tecido','almofada')
    obj(u,.195,v-.63,.67,.33,.67,cafe,'madeira','tubo')
    obj(u,.366,v-.63,.94,.075,.94,'#e1cdb5','piso','tubo')
    obj(u+.115,.44,v-.6,.25,.062,.31,metal,'fosco','cubo',.24)
    arranjo(u-.21,v-.66,.41,.77)
  }
  if (aberto) {
    if(a.tipo==='externo' && /solário|deck|praia/.test(nome)&&D>2.3&&L>1.9) {
      const n=Math.max(1,Math.floor(D/2.5))
      for(let i=0;i<n;i++) {
        const v=D*((i+.5)/n-.5)
        sombra(.25,v,.78,1.95)
        obj(.25,.22,v,.79,.19,1.96,madeira,'madeira')
        obj(.25,.36,v,.73,.14,1.92,linho,'tecido','almofada')
        obj(.25,.48,v+.7,.61,.16,.4,linho,'tecido','almofada')
      }
    }
    return
  }
  if(a.tipo==='escada')return
  if(a.tipo==='elevador'){
    // Portas recolhidas, soleira e painéis mantendo o vão livre para a visita.
    const abertura=nivel.vaos.find(v=>v.para===a.id||v.de===a.id)
    if(!abertura)return
    const span=Math.hypot(abertura.a[0]-abertura.b[0],abertura.a[1]-abertura.b[1])
    const t=D/2+.094
    for(const side of [-1,1]){
      obj(side*(span/2+.064),1.236,t,.128,2.472,.075,'#90714f','metal')
      obj(side*(L/2-.109),1.24,0,.082,2.46,D-.25,'#796452','metal')
      obj(side*(L/2-.168),1.01,0,.052,.052,D-.38,metal,'metal')
    }
    obj(0,1.24,-D/2+.138,L-.25,2.46,.061,'#735643','madeira')
    obj(0,1.3,-D/2+.169,L-.38,2.14,.027,'#393f43','metal')
    obj(0,2.465,0,L-.18,.036,D-.23,'#ffedbb','luz')
    obj(0,2.457,t,span+.246,.131,.078,'#927357','metal')
    obj(0,2.649,t,.354,.153,.031,metal)
    obj(0,2.65,t+.021,.092,.027,.012,'#ffa946','luz')
    obj(0,.022,D/2,span,.036,.355,metal,'metal')
    const u=span/2+.227
    obj(u,1.128,t,.127,.286,.049,metal,'metal')
    for(const i of [-1,1])obj(u,1.128+i*.062,t+.035,.055,.055,.024,'#ffca71','luz','bola')
    return
  }
  if(Math.min(L,D)>1.45) {
    // Trilho de iluminação e luminárias de embutir.
    for(const side of [-1,1]) {
      const u=side*(L/2-.46)
      obj(u,h-.014,0,.044,.032,D-.68,'#ffdc95','luz')
      const n=Math.ceil(D/2.1)
      for(let i=0;i<n;i++)obj(u*.68,h-.017,D*((i+.5)/n-.5),.125,.03,.125,'#fff3ce','luz','tubo')
    }
  }
  if (a.id==='academia') {
    // Esteiras com painéis, banco livre e estação de pesos.
    for (const lado of [-1,1]){
      const u=lado*L*.223
      sombra(u,.67,1.02,2.15)
      obj(u,.15,.67,.93,.27,2.03,metal,'fosco','almofada')
      obj(u,.28,.66,.69,.045,1.88,'#262523')
      for(const s of [-1,1]){
        obj(u+s*.413,.782,1.43,.066,1.25,.082,metal)
        obj(u+s*.413,1.09,1.11,.07,.069,.699,metal)
      }
      obj(u,1.33,1.46,.89,.314,.142,metal,'fosco','almofada')
      obj(u,1.33,1.39,.346,.192,.024,'#7fa8ad','luz')
    }
    const q=-L/2+.54
    for(const j of [-1,1])obj(q,.43,j*.96,.052,.86,.052,metal)
    for(let k=0;k<3;k++){
      const y=.27+k*.253
      obj(q,y,0,.48,.043,2.04,cafe,'madeira')
      for(let j=-2;j<=2;j++) {
        obj(q,y+.119,j*.38,.32,.055,.055,tecido)
        for(const s of [-1,1])obj(q+s*.148,y+.119,j*.38,.079,.183,.183,metal,'fosco','rueda')
      }
    }
    vaso(L/2-.6,D/2-.62,1.63)
  } else if(a.id==='spa') {
    for(const lado of [-1,1]){
      const u=lado*L*.195
      sombra(u,.12,1,2.23)
      obj(u,.38,.12,.7,.72,1.66,cafe,'madeira')
      obj(u,.76,.12,.91,.19,2.14,claro,'tecido','almofada')
      obj(u,.89,.85,.73,.146,.43,tecido,'tecido','almofada')
      obj(u,.862,-.44,.94,.035,.69,verde,'tecido')
      pendente(u,1.2)
      vaso(u,D/2-.63,1.55)
    }
  } else if(a.id==='brinquedos') {
    obj(0,.021,0,2.74,.032,2.74,tecido,'tecido','tubo')
    obj(0,.24,0,.32,.45,.32,madeira,'madeira','tubo')
    obj(0,.467,0,1.06,.062,1.06,linho,'fosco','tubo')
    for(let i=0;i<4;i++){
      const cor=['#bd6243','#b49545','#6b8465','#597a87'][i], a=i*Math.PI*.5
      obj(Math.sin(a)*.84,.18,Math.cos(a)*.84,.41,.34,.41,cor,'tecido','tubo')
      obj(Math.cos(a)*.19,.571,Math.sin(a)*.19,.15,.15,.15,cor,'fosco','almofada',a+.45)
    }
  } else if(a.id==='biblioteca'||a.id==='admin') {
    const u=-(L/2-.32),comp=D-.63
    obj(u,1.38,0,.363,2.76,comp,cafe,'madeira')
    for(let i=0;i<7;i++){
      obj(u+.062,.16+i*.41,0,.47,.05,comp,madeira,'madeira')
      if(i===6)break
      for(let j=0;j<Math.min(31,Math.floor((comp-.25)*11));j++){
        const h=.17+.16*r()
        obj(u+.221,.19+i*.41+h/2,j*.084-comp/2+.16,.129,h,.079,[linho,verde,cafe,tecido,'#435461','#bb774b'][(i+j)%6])
      }
    }
    mesa(.16,.37,Math.min(2.4,L-.89),.98)
    cadeira(.3,-.35,-1)
    pendente(.14,.42)
  } else if (/sauna/.test(nome)) {
    for(let i=0;i<2;i++) {
      const v=D/2-.5-i*.56
      obj(0,.19*(2-i),v,L-.32,.38*(2-i),.56,cafe,'madeira')
      for(let j=0;j<5;j++)obj(0,.4*(2-i),v+j*.11-.22,L-.3,.07,.097,madeira,'madeira')
    }
    obj(0,1.14,D/2-.18,L-.3,.027,.07,'#ffb75e','luz')
  } else if (/closet|arquivo|despensa|rouparia/.test(nome)) {
    for(const side of [-1,1]) {
      const eixo=horizontal?1:0
      const apoio=horizontal?z+d/2+s*side*L/2:x+w/2+c*side*L/2
      if(nivel.vaos.some(v=>(v.de===a.id||v.para===a.id)&&
        Math.abs(v.a[eixo]-apoio)<.01&&Math.abs(v.b[eixo]-apoio)<.01))continue
      const u=side*(L/2-.31)
      obj(u,1.22,.03,.37,2.4,D-.45,cafe,'madeira')
      for(let i=0;i<6;i++)obj(u-side*.075,.21+i*.4,.03,.52,.058,D-.41,madeira,'madeira')
      for(let i=0;i<8;i++)obj(u-side*.15,1.15+i*.024,.18,.29,.03,.47,i%2?linho:tecido,'tecido')
    }
  } else if(a.tipo==='intimo' && L>2.5 && D>2.7) {
    const v=D/2-.47, tam=Math.min(2,L-.97)
    sombra(0,v-1,tam+1,2.64)
    obj(0,.027,v-1.45,tam+.9,.03,2.06,'#b9a186','tecido')
    sombra(0,v-1.27,tam,1.73,.046)
    obj(0,.23,v-1.05,tam+.06,.36,2.1,cafe,'madeira','almofada')
    obj(0,.51,v-1.05,tam,.31,2.09,claro,'tecido','almofada')
    obj(0,.685,v-1.71,tam+.04,.084,.65,destaque,'tecido','almofada')
    obj(0,.716,v-1.44,tam+.05,.055,.1,destaque,'tecido','almofada')
    obj(0,.54,v+.06,tam+.13,1.08,.16,tecido,'tecido','almofada')
    if(!nivel.vaos.some(ab=>ab.de===a.id&&ab.tipo==='vidro'&&Math.abs(ab.a[horizontal?0:1]-(horizontal?x+w/2-v*s:z+d/2+v*c))<.55)) {
      obj(0,1.28,v+.268,Math.min(L-.32,tam+1.55),2.56,.11,madeira,'madeira')
      obj(0,2.565,v+.27,tam+1.5,.026,.08,'#fbd699','luz')
      for(const j of [-1,1]){
        obj(j*.411,1.827,v+.192,.76,1.037,.061,cafe)
        obj(j*.411,1.827,v+.156,.715,.997,.019,'#e9e0c8')
        obj(j*.411,1.827,v+.134,.621,.866,.017,j>0?destaque:'#d29c71')
        obj(j*.427,1.81+j*.16,v+.12,.417,.417,.016,j<0?destaque:'#e8d7be','fosco','bola')
      }
    }
    for(const side of [-1,1]) {
      const u=side*(tam/2+.28)
      obj(side*tam*.232,.77,v-.36,tam*.438,.567,.241,claro,'tecido','travesseiro',side*.08,-1.26,.014)
      obj(side*tam*.233,.851,v-.16,tam*.438,.496,.215,linho,'tecido','travesseiro',side*.052,-.471,.03*side)
      obj(u,.25,v-.18,.41,.48,.41,madeira,'madeira','tubo')
      pendente(u,v-.18,1.29)
    }
    if(L>3.65){
      const u=-L/2+.61,t=v-.59
      const px=x+w/2+u*c-t*s,pz=z+d/2+t*c+u*s
      const livre=nivel.vaos.every(v=>{
        if(v.de!==a.id&&v.para!==a.id)return true
        const [X,Z]=v.a,[X2,Z2]=v.b
        return Math.hypot(Math.max(0,X-px,px-X2),Math.max(0,Z-pz,pz-Z2))>.89
      })
      if(livre)vaso(u,t,1.12)
    }
  } else if (a.tipo==='banho'||/lavabo|banheiro/.test(nome)) {
    if(pontos.some(pt=>pt.tipo==='torneira'||pt.tipo==='vaso'))return
    const tam=Math.min(1.5,L-.36),u=-L/2+.2+tam/2,v=D/2-.51
    obj(u,.54,v,tam,.47,.59,madeira,'madeira')
    obj(u,.81,v,tam+.02,.11,.63,'#e8dbcb','piso')
    obj(u,.928,v,.47,.14,.38,claro,'fosco','tubo')
    obj(u,.978,v+.21,.048,.23,.048,metal,'fosco','tubo')
    obj(u,1.55,v+.305,tam*.74,.935,.055,'#93a2a3','fosco')
    obj(u,2.05,v+.285,tam*.78,.028,.043,'#ffe3ac','luz')
    if(D>2.6) {
      obj(L/2-.45,.23,-D/2+.54,.44,.43,.65,claro,'fosco','tubo')
      obj(L/2-.45,.58,-D/2+.31,.45,.5,.21,claro)
    }
  } else if (/cozinha|gourmet|copa|lavanderia/.test(nome)) {
    const v=D/2-.66,tam=L-.48
    if(!pontos.some(pt=>pt.tipo==='torneira')){
      obj(0,.42,v,tam,.84,.73,cafe,'madeira')
      obj(0,.9,v,tam+.05,.11,.78,'#ebdcc3','piso')
      for(let i=0,n=Math.ceil(tam/.62);i<n;i++){
        const u=tam*((i+.5)/n-.5)
        obj(u,.45,v-.38,tam/n-.014,.73,.028,madeira,'madeira')
      }
      obj(0,.96,v,.84,.027,.48,metal)
    }
    if(D>3.8&&L>3.36) {
      const ilha=Math.min(3,L*.62)
      obj(0,.46,-.18,ilha,.92,.87,madeira,'madeira')
      obj(0,.96,-.18,ilha+.15,.07,1.05,'#e8dac6','piso')
      for(let i=-1;i<=1;i++){
        pendente(i*.68,-.18,1.99)
        obj(i*.67,.33,-.91,.12,.66,.12,metal,'fosco','tubo')
        obj(i*.67,.69,-.91,.41,.095,.41,tecido,'tecido','tubo')
      }
      arranjo(.51,-.18,1)
      obj(-.39,1.018,-.19,.61,.031,.32,cafe,'madeira','almofada',-.13)
      for(let j=0;j<4;j++)obj(-.58+j*.123,1.096,-.18+.029*Math.sin(j),.133,.125,.127,
        ['#c2863d','#c79549','#97a353','#a04432'][j],'fosco','bola')
    }
  } else if (/escritório|estúdio|office/.test(nome)) {
    mesa(0,.33,Math.min(L-.5,2.4),.91)
    obj(-.23,1.19,.52,.85,.51,.059,metal)
    obj(-.23,.91,.52,.09,.28,.09,metal)
    cadeira(0,-.48,-1)
    vaso(L/2-.6,D/2-.65)
  } else if(a.tipo==='garagem') {
    for(const side of [-1,1]) {
      const u=side*L*.24
      sombra(u,0,2,4.35)
      obj(u,.54,0,1.87,.76,4.36,side===1?'#403f3c':'#c3c2ba','fosco','almofada')
      obj(u,1,.25,1.64,.75,2.42,'#242c2f','fosco','almofada')
      for(const j of [-1,1]) {
        obj(u+j*.67,.71,-2.17,.34,.092,.05,'#f8edcd','luz')
        for(const k of [-1,1])obj(u+j*.88,.33,k*1.44,.21,.67,.67,'#201f1c','fosco','rueda')
      }
    }
  } else if(a.id==='salao'||a.id==='lobby'||a.id==='cafe'||a.id==='foyer'){
    if(a.id==='lobby'){
      // Painéis ripados só nos trechos cegos à esquerda e à direita do hall.
      for(const [ini,fim] of [[-L/2+.18,-1.65],[3.66,L/2-.18]]){
        const v=D/2-.134
        for(let u=ini;u<fim;u+=.117)obj(u,h/2,v,.069,h,.126,madeira,'madeira')
        obj((ini+fim)/2,h-.061,v-.071,fim-ini,.036,.043,'#ffb85e','luz')
      }
    }
    if(L>6){
      estar(-L*.248,.04,Math.min(L*.37,3.19))
      if(a.id==='salao')jantar(L*.23,.01,3.52)
      else estar(L*.226,.04,Math.min(L*.37,3.19))
      vaso(L/2-.66,D/2-.59,1.45)
    }else if(L>2.46&&D>2.9) estar(0,.09,L-.83)
  } else if(a.tipo==='social'||a.tipo==='varanda'||a.tipo==='lazer') {
    if(a.id==='jantar'&&L>3.3&&D>3.3){
      jantar(0,.18,Math.min(4.2,L-.93))
      vaso(-L/2+.52,D/2-.62,1.36)
    } else if(/jantar/.test(nome)&&L>=6.5) {
      jantar(-L*.246,0,Math.min(2.91,L*.34))
      estar(L*.19,.22,Math.min(3.23,L*.37))
    } else if(L>2.7&&D>2.68) {
      estar(0,.12,Math.min(3,L-.81))
      if(D>4.5&&L>3.3) vaso(L/2-.69,D/2-.7,1.35)
    } else if(L>1.65&&D>2.71) {
      mesa(0,.22,Math.min(1.6,L-.52),.72)
      for(const side of [-1,1])cadeira(0,.22+side*.69,side)
    }
  } else if(a.tipo==='circulacao'&&L>2.8&&D>2.8) {
    vaso(-L/2+.64,D/2-.69,L>4.5?1.24:.98)
    if(a.id==='hall'&&L>=4&&D>=4){
      const v=D/2-(D>5?2.49:.8),tam=D>5?1.33:.814
      obj(L/2-.125,1.63,v,.075,tam*1.22,tam,cafe)
      obj(L/2-.166,1.63,v,.017,tam*1.182,tam*.964,claro,'tecido')
      obj(L/2-.181,1.63,v,.014,tam*1.025,tam*.824,'#ccab78','tecido')
      obj(L/2-.19,1.72,v-.081,.016,tam*.54,tam*.54,'#963c21','tecido','bola')
      obj(L/2-.21,1.35,v+.044,.013,tam*.39,tam*.564,'#294742','tecido','cubo',0,-.14)
    }
    if(L>3.5) {
      obj(0,.027,.02,L*.51,.022,D*.68,'#ac9277','tecido')
      for(let j=0;j<3;j++)pendente(.48*j-.48,0,2.15+j*.21)
    }
  } else if(a.tipo==='servico'&&L>1.5) {
    obj(0,.46,D/2-.46,L-.42,.89,.53,madeira,'madeira')
    obj(0,.932,D/2-.46,L-.36,.07,.6,linho,'piso')
  }
}
