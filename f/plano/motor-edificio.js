import { mobiliar } from './motor-espacos.js'
import * as T from './vendor/three/three.module.min.js'
import { instalar } from './motor-redes.js'
import { semente } from './motor-materiais.js'

const externo = a => ['jardim','externo','piscina','vazio'].includes(a.tipo)
const fechado = a => !externo(a) && a.tipo !== 'varanda'
const pedra='#d7cdbf', concreto='#c6bbae', madeira='#a5683d', metal='#39322b', agua='#59b5bb'
const arred = v => Math.round(v*1000)/1000

function plantaParedes(n,p) {
  // Quebra segmentos coincidentes só nas extremidades de cômodos e de vãos.
  const linhas=new Map()
  function linha(vertical,k,l,h,vao) {
    const id=vertical+':'+arred(k)
    if(!linhas.has(id)) linhas.set(id,{vertical,k,trechos:[],cortes:new Set()})
    const {trechos,cortes}=linhas.get(id)
    cortes.add(arred(l)); cortes.add(arred(h))
    trechos.push({l,h,vao})
  }
  for(const a of n.ambientes) if(fechado(a)){
    const [x,z,w,d]=a.rect
    for(const u of [x,x+w]) linha(true,u,z,z+d)
    for(const v of [z,z+d]) linha(false,v,x,x+w)
  }
  for(const {a,b,tipo} of n.vaos) {
    const vertical=a[0]===b[0], i=vertical?1:0
    linha(vertical,a[1-i],Math.min(a[i],b[i]),Math.max(a[i],b[i]),tipo)
  }
  const H=n.altura-.28
  for(const {vertical,k,trechos,cortes} of linhas.values()) {
    const a=[...cortes].sort((a,b)=>a-b)
    for(let i=1;i<a.length;i++) {
      const e=a[i-1],d=a[i], meio=(e+d)/2, comp=d-e
      const itens=trechos.filter(t=>t.l<meio&&t.h>meio)
      if(!itens.length)continue
      const vao=itens.find(t=>t.vao)?.vao
      const ext=itens.filter(t=>!t.vao).length<2
      function segmento(f,y,h,prof,cor,m='fosco',u=meio,t=comp) {
        p(f,vertical?k:u,n.y+y+h/2,vertical?u:k,t,h,prof,cor,m,'cubo',vertical?Math.PI/2:0)
      }
      function parede(y,h) {
        segmento(.34,y,h,ext?.18:.128,ext?'#ded6cc':'#eee6d8',ext?'concreto':'fosco')
        if(!y)segmento(.63,0,.075,ext?.19:.139,'#978778','madeira')
      }
      if(!vao) { parede(0,H); continue }
      if(vao==='livre') continue
      const base=vao==='janela'?1.08:0, topo=vao==='porta'?2.44:vao==='janela'?2.38:H
      if(base)parede(0,base)
      if(topo<H)parede(topo,H-topo)
      const altura=topo-base
      if(vao==='porta'){
        for(const u of [e+.027,d-.027])segmento(.52,0,altura,.181,'#765038','madeira',u,.054)
        segmento(.52,altura-.06,.06,.181,'#765038','madeira')
      } else {
        segmento(.52,base,altura,.016,ext?'#89acb6':'#b4ced1','vidro')
        const q=Math.max(1,Math.round(comp/1.42))
        for(let j=0;j<=q;j++)segmento(.5,base,altura,.082,metal,'fosco',e+.027+(comp-.054)*j/q,.054)
        for(const v of [base,topo-.054])segmento(.5,v,.054,.095,metal)
        if(vao==='correr')segmento(.54,1.02,.48,.135,metal,'fosco',meio,.026)
      }
    }
  }
}

function escada(n,a,p,final) {
  const [x,z,w,d]=a.rect,H=n.altura
  const l=(w-.47)/2
  const patamar=1.12
  p(.27,x+w/2,n.y+.02,z+.58,w-.12,.065,1.16,'#aa8561','madeira')
  if(final)return
  const N=Math.ceil(H/.36),avanco=(d-2*patamar)/N
  p(.27,x+w/2,n.y+H/2-.09,z+d-.62,w-.12,.18,patamar,concreto,'concreto')
  for(let j=0;j<N;j++) for(let k=0;k<2;k++){
    const y=n.y+H*(k*N+j+1)/(2*N)
    const u=k?x+w-.15-l/2:x+.15+l/2
    const v=z+patamar+(k?N-j-.5:j+.5)*avanco
    p(.26,u,y-.113,v,l,.18,avanco,concreto,'concreto')
    p(.27,u,y-.022,v,l+.04,.044,avanco+.02,madeira,'madeira')
    p(.54,x+w/2+(k?1:-1)*.112,y+.46,v,.028,.96,.028,metal)
    p(.54,x+w/2+(k?1:-1)*.112,y+.94,v,.051,.065,avanco+.01,metal)
  }
}

function jardim(a,n,p,r,tour){
  const [x,z,w,d]=a.rect
  const cores=['#6d7847','#9c9f65','#888d52','#566845','#374f39']
  const t=Math.min(1,Math.min(w,d)/3.75)
  const frente=z<3
  const q=Math.min(18,Math.max(1,Math.round(w*d/(frente?58:46))))
  const arvore=(u,v,h)=>{
    p(.818,u,n.y+h*.32,v,.049*h,h*.68,.049*h,'#74553c','madeira','tubo')
    if(tour) for(let j=0;j<6;j++) {
      const rot=j*2.4, dir=new T.Vector3(Math.cos(rot)*.55,.82,-Math.sin(rot)*.55).normalize()
      const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir)
      p(.815,u+dir.x*h*.155,n.y+h*(.49+.033*j),v-dir.z*h*.155,.019*h,h*.38,.019*h,'#61432e','madeira','tubo',0,{rot:q})
    }
    for(let j=0;j<11;j++){
      const ang=j*2.4, tam=h*(.31+r()*.3)
      const k=Math.sqrt(j/11)
      p(.82,u+Math.cos(ang)*k*h*.25,n.y+h*(.9-k*.31),v+Math.sin(ang)*k*h*.25,tam,tam*.87,tam,cores[(j+Math.floor(h))%cores.length],'copa','folha',ang)
    }
  }
  for(let i=0;i<q;i++){
    const u=x+w*(w>d?(i+.5)/q:.2+r()*.6)
    const v=z+d*(d>w?(i+.5)/q:.2+r()*.6)
    if(Math.hypot(u-a.camera[0],v-a.camera[2])>2.8)arvore(u,v,(frente?2+r()*1.85:2.5+r()*3.9)*t)
  }
  for(let i=0;i<Math.min(72,Math.ceil(w*d*.8));i++) {
    const u=x+.28+r()*(w-.56),v=z+.28+r()*(d-.56), h=.18+r()*.68
    p(.8,u,n.y+h*.34,v,h*1.45,h,h*1.5,cores[i%5],'copa','folha',i*.42)
  }
}

function fachada(item,p) {
  const {de:[x,y,z],ate:[X,,Z],tipo,altura:h}=item
  const L=Math.hypot(X-x,Z-z),ang=Math.atan2(Z-z,X-x)
  if(tipo==='guarda-corpo'){
    p(.563,(x+X)/2,y+h/2,(z+Z)/2,L,h,.032,'#94acab','vidro','cubo',ang)
    p(.572,(x+X)/2,y+h,(z+Z)/2,L,.052,.046,metal,'fosco','cubo',ang)
  } else if(tipo==='ripado'||tipo==='brise'){
    const N=Math.ceil(L/.142)
    for(let j=0;j<N;j++){
      const f=(j+.5)/N
      p(.59,x+(X-x)*f,y+h/2,z+(Z-z)*f,.064,h,.155,j%3?madeira:'#925933','madeira','cubo',ang+.15)
    }
  } else {
    const cor=tipo==='vidro'?'#9eb6bb':tipo==='luz'?'#ffdd96':tipo==='painel'?'#c19f77':concreto
    const mat=tipo==='luz'?'luz':tipo==='vidro'?'vidro':'concreto'
    const e=tipo==='luz'?.045:tipo==='vidro'?.022:.298
    p(tipo==='pilar'?.16:tipo==='viga'?.24:.63,(x+X)/2,y+h/2,(z+Z)/2,L,h,e,cor,mat,'cubo',ang)
  }
}

export function geometria(projeto,tour,sistemas) {
  const r=semente(1734), [W,D]=projeto.lote, andares=[]
  projeto.niveis.forEach((n,index)=>{
    const rep=n.repeticoes||1
    for(let i=0;i<rep;i++)andares.push({...n,y:n.y+i*n.altura,index,rep:i})
  })
  const topo=andares.at(-1).y+andares.at(-1).altura
  const pecas=[]
  let andar=0,teto=false,movel=false,vedacao=false
  function p(f,x,y,z,w,h,d,cor,mat='fosco',forma='cubo',angulo=0,extra) {
    if(!(w>0&&h>0&&d>0))return
    // Fases com pequenos atrasos espaciais, para ler o encaixe de cada módulo.
    const t = f<0 ? -1 : f+.074*(x/W+z/D)/2+.043*r()
    pecas.push({x,y,z:-z,w,h,d,cor,mat,forma,angulo,andar,t,teto,movel,vedacao,...extra})
  }
  p(-1,W/2,-.42,D/2,W,.65,D,'#b5a896','concreto')
  p(-1,W/2,-.10,D/2,W,.076,D,'#aeb982','grama')
  if(!tour)p(-1,W/2,-.78,D/2,W*1.36,.01,D*1.36,'#ffffff','sombra','plano')
  if(tour){
    // Cinturão verde além da divisa. Não faz parte da maquete do lote.
    const mata=semente(335)
    for(let i=0;i<105;i++){
      const a=2*Math.PI*i/105,dist=1/Math.max(Math.abs(Math.sin(a))/W,Math.abs(Math.cos(a))/D)/2+9+mata()*22
      const u=W/2+Math.sin(a)*dist,v=D/2+Math.cos(a)*dist
      const faixa=Math.abs(Math.sin(a))<.48&&Math.cos(a)>0?.28:.79
      const raio=(1.7+mata()*4.8)*faixa
      const verde=['#8b984d','#668252','#939857','#5d7553'][i%4]
      p(-1,u,raio*.28-.57,v,raio,raio*(.66+mata()*.69),raio,verde,'copa','folha',a)
      for(let j=0;j<3;j++){
        const gr=raio*(.51+mata()*.36)
        p(-1,u+Math.cos(2*j)*raio*.32,raio*(.34+mata()*.29)-.57,v+Math.sin(2*j)*raio*.32,gr,gr*.91,gr,verde,'copa','folha',a+j*2.33)
      }
      if(projeto.id==='prisma'&&i%3===0) {
        const h=10+mata()*53,U=u*2-W/2,V=v*2-D/2
        p(-1,U,h/2,V,9,h,9,'#b1ada6','concreto')
        for(let y=3;y<h;y+=3.3) {
          p(-1,U,y,V,9.12,1.72,9.12,'#707a7b')
          p(-1,U,y-.81,V,9.69,.17,9.69,'#d8d6cd')
        }
        for(let k=-3;k<=3;k+=2) {
          p(-1,U+k,h/2,V,.23,h,9.17,pedra)
          p(-1,U,h/2,V+k,9.17,h,.23,pedra)
        }
      }
    }
    // Relevo distante com várias linhas de vegetação de baixa altura.
    const morros=semente(48)
    for(let j=0;j<52;j++){
      const a=2*Math.PI*j/52,t=71+morros()*38
      const h=projeto.id==='prisma'?61+morros()*39:6+morros()*16
      p(-1,W/2+Math.sin(a)*t,-1,D/2+Math.cos(a)*t,42+morros()*26,h,46,
        ['#5e775b','#49695a','#728763'][j%3],'fosco','folha',a)
      for(let b=0;b<3;b++) {
        const t=47+morros()*26,gr=6+morros()*10
        p(-1,W/2+Math.sin(a+b*.032)*t,-1,D/2+Math.cos(a+b*.032)*t,gr,gr*.51,gr,
          ['#72875a','#64784d','#85945c'][b],'copa','folha',a)
      }
    }
  }
  for(const [i,n] of andares.entries()){
    andar=i
    const {y,altura:H}=n
    const sistema=sistemas?.niveis?.find(a=>a.id===n.id)
    const laje=i?.088+.08*i/andares.length:.006
    const pilar=.132+.08*i/andares.length
    const pilares=new Set()
    for(const a of n.ambientes){
      const [x,z,w,d]=a.rect,u=x+w/2,v=z+d/2
      if(a.tipo==='vazio')continue
      if(a.tipo==='piscina'){
        p(.08,u,y-.206,v,w,.37,d,pedra,'piso')
        p(.8,u,y-.008,v,w-.26,.036,d-.26,agua,'agua')
        for(const k of [-1,1]){
          p(.6,u,y+.046,v+k*(d/2-.09),w,.104,.18,'#ece3d7','piso')
          p(.6,u+k*(w/2-.09),y+.046,v,.18,.104,d-.36,'#ece3d7','piso')
        }
      } else if(a.tipo==='jardim'){
        p(.06,u,y-.06,v,w,.113,d,'#a5b67d','grama')
        jardim(a,n,p,r,tour)
      } else if(a.tipo==='externo'){
        const deck=/deck|praia|solário/i.test(a.nome)
        p(.12,u,y-.1,v,w,.19,d,deck?'#c08a5b':pedra,deck?'madeira':'piso')
      } else {
        if(a.tipo!=='escada'||!i){
          p(laje,u,y-.148,v,w,.255,d,concreto,'concreto')
          const madeiraPiso=a.tipo==='intimo'||a.tipo==='varanda'||a.id.includes('sauna')
          p(.43,u,y-.008,v,w,.036,d,madeiraPiso?'#c89765':'#e3d9c9',madeiraPiso?'madeira':'piso')
        }
        if(a.tipo==='escada'){
          escada(n,a,p,!n.escadas?.length&&i===andares.length-1)
        }
        for(const X of [x,x+w]) for(const Z of [z,z+d]){
          const key=X+':'+Z
          if(pilares.has(key)||w<1.5||d<1.5)continue
          const emVao=n.vaos.some(({a,b})=>X>=Math.min(a[0],b[0])-.01&&X<=Math.max(a[0],b[0])+.01&&Z>=Math.min(a[1],b[1])-.01&&Z<=Math.max(a[1],b[1])+.01)
          if(!emVao)p(pilar,X,y+(H-.28)/2,Z,.218,H-.28,.218,concreto,'concreto')
          pilares.add(key)
        }
        if(a.tipo==='varanda' && y>0) {
          for(const dir of [-1,1]) {
            const q=v+dir*(d/2-.075)
            if(!n.vaos.some(({a,b})=>Math.abs(a[1]-q)<.12&&a[1]===b[1]&&a[0]<x+w&&b[0]>x)){
              p(.58,u,y+.55,q,w,1.1,.031,'#8caaa9','vidro')
              p(.58,u,y+1.1,q,w,.043,.056,metal)
            }
          }
        }
        teto=true
        if(a.tipo!=='escada'||i===andares.length-1){
          p(.3+.025*i/andares.length,u,y+H-.267,v,w,.03,d,'#e2d3bd','madeira')
          // Laje de cobertura só onde não há outro pavimento sobre o cômodo.
          let livre=[[x,z,w,d]]
          for(const vizinho of andares[i+1]?.ambientes||[]) {
            const [a,b,c,e]=vizinho.rect
            livre=livre.flatMap(([x,z,w,d])=>{
              const l=Math.max(a,x),r=Math.min(a+c,x+w),f=Math.max(b,z),t=Math.min(b+e,z+d)
              if(r<=l||t<=f)return [[x,z,w,d]]
              return [[x,z,l-x,d],[r,z,x+w-r,d],[l,z,r-l,f-z],[l,t,r-l,z+d-t]].filter(q=>q[2]>.001&&q[3]>.001)
            })
          }
          for (const [x,z,w,d] of livre)p(.32,x+w/2,y+H-.12,z+d/2,w,.258,d,'#c4bcb1','concreto')
        }
        teto=false
      }
      // O pavimento tipo é mobiliado em sua ocorrência navegável.
      if(!n.rep){
        movel=true
        mobiliar(a,n,p,.694,r,sistema?.pontos?.filter(pt=>pt.ambiente===a.id))
        movel=false
      }
    }
    vedacao=true
    plantaParedes(n,p)
    vedacao=false
    instalar(p,n,sistema,n.rep*H,tour)
  }
  vedacao=true
  for (const item of projeto.fachada||[]) {
    andar=Math.max(0,andares.findLastIndex(n=>n.y<=item.de[1]+.001))
    fachada(item,p)
  }
  if(tour){
    for(const o of pecas.slice()) {
      const n=andares[o.andar]
      if(o.mat==='rede'||o.mat==='sombra'||o.teto)continue
      const base=o.y-o.h/2-n.y
      if(base>.34||base<-.105||o.h<.12)continue
      if(o.w*o.d<.015)continue
      if(!o.movel&&!o.vedacao&&o.mat!=='copa'&&o.mat!=='madeira')continue
      andar=o.andar
      movel=o.movel
      const penumbra=o.vedacao?.32:.195+Math.max(0,base)*.47
      p(.67,o.x,n.y+.019,-o.z,(o.w+penumbra)*1.28,.001,(o.d+penumbra)*1.28,
        '#ffffff','sombra','plano',o.angulo)
    }
  }
  return {pecas,andares,topo}
}
