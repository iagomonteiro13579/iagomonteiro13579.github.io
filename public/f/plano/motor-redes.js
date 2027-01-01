import * as T from './vendor/three/three.module.min.js'

const cores={eletrica:'#ff941b',fria:'#148cff',quente:'#ec4533',esgoto:'#875337'}
const metal='#8b9595',bronze='#a48763', madeira='#a66a40',porcelana='#fffaf0',preto='#292724'
const vertical=new T.Vector3(0,1,0)

function tubo(p,de,ate,diametro,cor,extra) {
  const [x,y,z]=de,[X,Y,Z]=ate
  const dir=new T.Vector3(X-x,Y-y,z-Z)
  const L=dir.length()
  if(L<.00001)return
  const rot=new T.Quaternion().setFromUnitVectors(vertical,dir.normalize())
  p(.56,(x+X)/2,(y+Y)/2,(z+Z)/2,diametro,L,diametro,cor,extra?'rede':'metal','tubo',0,{...extra,rot})
}

function aparelho(p,ponto,nivel,y) {
  const {parede,tipo,pos:[x,,z]}=ponto
  const apoio={esquerda:-Math.PI/2,direita:Math.PI/2,frente:0,fundo:Math.PI}
  const a=apoio[parede]||0, c=Math.cos(a), s=Math.sin(a)
  const coord=(u,h,v)=>[x+u*c-v*s,y+h,z+u*s+v*c]
  function b(u,h,v,w,t,d,cor,mat='fosco',forma='cubo'){
    p(.655,...coord(u,h,v),w,t,d,cor,mat,forma,a)
  }
  if(tipo==='luz'){
    b(0,.012,0,.205,.046,.205,bronze,'metal','tubo')
    b(0,-.017,0,.186,.019,.186,'#ffe3ae','luz','tubo')
  } else if(tipo==='interruptor'||tipo==='tomada') {
    b(0,0,-.009,.092,.137,.042,'#eee9dd')
    if(tipo==='interruptor'){
      b(0,0,.017,.053,.082,.018,preto)
      b(0,-.022,.028,.014,.004,.003,'#ffc052','luz')
    } else {
      for(const y of [-.026,.026]) {
        b(0,y,.013,.071,.042,.006,'#afa99c')
        for(let i=-1;i<2;i++)b(i*.018,y+(i?.004:-.008),.018,.007,.007,.006,preto,'fosco','bola')
      }
    }
  } else if (tipo==='quadro') {
    b(0,0,.01,.436,.554,.083,preto)
    b(0,0,.058,.416,.535,.023,'#ede6d9')
    for(let j=0;j<3;j++) {
      b(0,j*.14-.143,.072,.339,.098,.013,preto)
      for(let i=0;i<8;i++) b(i*.041-.144,j*.14-.143,.084,.037,.076,.015,i%4?metal:bronze)
    }
  } else if (tipo==='registro') {
    b(0,0,.008,.124,.124,.035,metal,'metal','bola')
    b(0,0,.063,.054,.052,.106,bronze,'metal')
    b(0,.03,.121,.027,.092,.019,preto)
  } else if (tipo==='ralo') {
    b(0,.014,0,.136,.013,.136,metal,'metal')
    for(let j=-2;j<=2;j++)b(.022*j,.022,0,.008,.007,.112,preto)
  } else if (tipo==='vaso') {
    b(0,-.16,0,.325,.337,.47,porcelana,'fosco','almofada')
    b(0,-.081,.018,.412,.159,.59,porcelana,'fosco','tubo')
    b(0,.012,.033,.403,.045,.56,'#ede7d8','fosco','tubo')
    b(0,.111,-.255,.391,.491,.159,porcelana,'fosco','almofada')
    b(0,.36,-.255,.074,.013,.055,metal,'metal','tubo')
  } else if(tipo==='chuveiro'){
    tubo(p,coord(0,.135,-.492),coord(0,.135,0),.026,metal)
    b(0,.068,0,.026,.154,.026,metal,'metal','tubo')
    b(0,0,0,.27,.038,.27,metal,'metal','tubo')
    b(0,-.022,0,.245,.012,.245,preto,'metal','tubo')
    for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)b(i*.036,-.03,j*.036,.01,.011,.01,metal)
  } else if(tipo==='torneira'){
    const sala=nivel.ambientes.find(a=>a.id===ponto.ambiente)
    const cozinha=/cozinha|copa|gourmet|lavanderia|bar/.test(sala?.id)
    const cor=cozinha?metal:bronze
    b(0,-.51,.134,.885,.618,.54,madeira,'madeira')
    for(const lado of [-1,1]){
      b(lado*.217,-.501,.403,.424,.586,.027,'#bf8a5a','madeira')
      b(lado*.037,-.447,.436,.017,.125,.039,preto,'metal')
    }
    b(0,-.177,.13,.913,.075,.58,'#dfd6c4','piso')
    b(0,-.073,.198,.505,.146,.337,'#f2efe5','louca','cuba')
    b(0,-.112,.198,.063,.012,.063,metal,'metal','tubo')
    b(0,-.104,.198,.046,.006,.046,'#615851','metal','tubo')
    // Bica de seção tubular em arco de meia volta e registro lateral.
    b(0,-.123,0,.064,.033,.064,cor,'metal','tubo')
    b(0,.021,0,.033,.295,.033,cor,'metal','tubo')
    for(let i=0;i<10;i++) {
      const arco=t=>coord(0,.168+Math.sin(Math.PI*t)*.095,.098-.098*Math.cos(Math.PI*t))
      tubo(p,arco(i/10),arco((i+1)/10),.024,cor)
    }
    b(0,.15,.196,.032,.045,.032,cor,'metal','tubo')
    b(0,.125,.196,.025,.008,.025,preto,'metal','tubo')
    b(.041,-.055,0,.065,.028,.028,cor,'metal')
    b(.072,-.026,0,.013,.089,.013,cor,'metal','tubo')
    if(cozinha){
      b(0,.705,.027,.879,.766,.334,madeira,'madeira')
      b(0,.316,.135,.834,.021,.096,'#ffde98','luz')
      b(0,.719,.2,.008,.762,.015,preto)
    } else {
      b(0,.54,-.138,.783,.902,.028,bronze,'metal')
      b(0,.54,-.118,.748,.87,.018,'#929fa5','metal')
      b(0,1.006,-.107,.751,.024,.038,'#ffdf9a','luz')
    }
  }
}

export function instalar(p,nivel,sistema,offset,tour) {
  if(!sistema)return
  for(const pt of sistema.pontos) {
    const [x,y,z]=pt.pos
    if(!nivel.rep||!tour)aparelho(p,pt,nivel,y+offset)
    const camada=['quadro','tomada','interruptor','luz'].includes(pt.tipo)?'eletrica':['vaso','ralo'].includes(pt.tipo)?'esgoto':'fria'
    const t=tour?.086:.245
    p(.63,x,y+offset,z,t,t,t,cores[camada],'rede','bola',0,{camada,ponto:pt})
  }
  for(const {tipo,caminho} of sistema.linhas) {
    const coords=caminho.map(([x,y,z])=>[x,y+offset,z])
    for(let j=1;j<coords.length;j++) {
      const espessura=tipo==='esgoto'?.105:tipo==='eletrica'?.038:.054
      tubo(p,coords[j-1],coords[j],tour?espessura:espessura*1.6,cores[tipo],{camada:tipo})
    }
  }
}
