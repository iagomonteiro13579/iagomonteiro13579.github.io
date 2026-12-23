import {abrirPeca} from './motor.js?v=gt34'
const adicionais={
 temerario:[[270,103,'Entrada lateral','O canal atrás da porta conduz ar para o conjunto de arrefecimento do V8 central.'],[298,103,'Roda traseira de 21″','O Temerario usa aros de 20 × 9 na frente e 21 × 11,5 atrás. A largura maior acomoda os pneus do eixo que recebe a força do V8.','https://lamborghini.com/original/DAM/lamborghini/facelift_2019/model_detail/temerario/temerario/brochure/12_19/Lamborghini%20Temerario_EN.pdf#page=32']],
 revuelto:[[198,83,'Assinatura em Y','A luz diurna em Y acompanha a borda do para-choque e identifica a dianteira do Revuelto.'],[272,102,'Duto lateral','A tomada atrás da porta direciona o ar para os radiadores laterais do conjunto híbrido.']],
 'urus-se':[[196,91,'Faróis Matrix LED','Os módulos na dianteira ajustam a distribuição do facho conforme as condições de circulação.'],[146,116,'Para-choque do SE','A abertura inferior redesenhada favorece a passagem de ar pelos radiadores do conjunto híbrido.']],
 'huracan-sto':[[239,109,'Freios CCM-R','Na roda dianteira, os discos de carbono-cerâmica CCM-R resistem a frenagens repetidas em circuito.'],[286,92,'V10 aspirado','Atrás dos bancos, o V10 de 5,2 litros entrega 640 cv às rodas traseiras.']],
 aventador:[[237,74,'Portas em tesoura','A articulação na base da coluna dianteira permite abrir a porta para cima e reduz o espaço lateral necessário.'],[298,104,'Roda traseira de 20″','O LP 700-4 combina rodas traseiras de 20 polegadas e dianteiras de 19. Os pneus mais largos atrás ajudam a transmitir o torque ao solo.']],
 'huracan-sterrato':[[278,80,'V10 de 5,2 litros','Atrás da cabine, o V10 aspirado entrega 610 cv e trabalha com tração integral para distribuir a força em pisos soltos.']],
 'huracan-performante':[[235,108,'Freio carbono-cerâmico','Na dianteira, o disco de 380 mm trabalha com uma pinça de seis pistões para distribuir a pressão de frenagem.'],[194,119,'Spoiler de compósito forjado','Na borda inferior do para-choque, a Lamborghini usa Forged Composites® para formar o spoiler leve que abriga os canais da aerodinâmica ativa.','https://www.lamborghini.com/en-en/history/huracan-performante']],
 'urus-s':[[297,106,'Direção traseira','Em baixa velocidade, as rodas traseiras viram no sentido oposto ao das dianteiras, reduzindo o espaço de manobra.'],[204,74,'Capô de carbono','As saídas integradas ao capô do Urus S permitem que o ar quente saia do compartimento do motor.']],
 'urus-performante':[[136,111,'Cortinas de ar','Os canais laterais do para-choque conduzem o fluxo ao redor das rodas dianteiras para reduzir a turbulência.'],[297,111,'Direção traseira','A calibração da direção traseira complementa a suspensão mais baixa e melhora a resposta nas mudanças de direção.']]
}
const internos={
 temerario:['motor-0','motor-5'],
 revuelto:['motor-1','motor-5'],
 'urus-se':['motor-2','urus-se-peca-2','motor-6'],
 'huracan-sto':[null,null,null,null,'motor-3'],
 aventador:['motor-4',null,'motor-7'],
 'huracan-sterrato':[null,null,null,null,'motor-3'],
 'huracan-performante':[null,'motor-3'],
 'urus-s':['motor-2'],
 'urus-performante':['motor-2']
}
const coords={
 temerario:[
 [277,78,'V8 biturbo','Atrás da cabine, o V8 de 4 litros usa bielas de titânio para reduzir a massa em movimento e alcançar 10.000 rpm.'],
 [218,107,'Eixo elétrico dianteiro','Dois motores na frente dosam o torque de cada roda para ajudar o carro a entrar na curva.'],
 [141,114,'Luzes hexagonais','As luzes diurnas emolduram passagens de ar no para-choque que ajudam a resfriar os freios.']],
 revuelto:[
 [278,72,'V12 aspirado','O V12 de 6,5 litros fica atrás dos bancos. Girado 180° em relação ao Aventador, libera espaço para a bateria no túnel central.'],
 [224,103,'Tração elétrica dianteira','Um motor elétrico por roda dianteira permite variar o torque entre os lados durante a curva.'],
 [145,92,'Estrutura dianteira de carbono','Sob o capô, a estrutura de compósito absorve energia de impacto com menos massa que a dianteira de alumínio do Aventador.']],
 'urus-se':[
 [170,75,'V8 híbrido plug-in','Sob o capô, o V8 biturbo trabalha com um motor elétrico. Juntos entregam 800 cv para acelerar o SUV.'],
 [231,99,'Motor elétrico','Integrado ao câmbio de 8 marchas atrás do V8, move o carro com o motor a gasolina desligado.'],
 [287,87,'Bateria de tração','Sob o piso do porta-malas, a bateria de 25,9 kWh armazena energia da tomada e das frenagens para o modo elétrico.']],
 'huracan-sto':[
 [168,85,'Cofango','Capô, para-lamas e para-choque formam uma só peça de carbono. A integração reduz massa e facilita o acesso à dianteira.'],
 [242,49,'Tomada de teto','Acima da cabine, o duto leva ar até o V10 aspirado de 640 cv para manter a alimentação em alta velocidade.'],
 [291,55,'Asa ajustável','Na traseira, três posições de ajuste manual permitem equilibrar pressão aerodinâmica e resistência ao ar.']],
 aventador:[
 [269,75,'V12 de 6,5 litros','Atrás dos bancos, o V12 aspirado de 700 cv responde ao acelerador sem esperar pela pressurização de turbos.'],
 [222,103,'Suspensão push-rod','Na dianteira, hastes transferem o movimento das rodas aos amortecedores internos. Isso reduz a massa que acompanha as rodas.'],
 [201,75,'Câmbio ISR','No túnel entre os bancos, hastes independentes sobrepõem etapas das trocas entre as 7 marchas para reduzir o intervalo sem tração.']],
 'huracan-sterrato':[
 [239,47,'Admissão elevada','A entrada no teto alimenta o V10 de 610 cv com ar captado longe da poeira levantada pelas rodas.'],
 [239,108,'Suspensão elevada','Nos dois eixos, a suspensão aumenta o vão livre em 44 mm sobre o Huracán EVO para transpor irregularidades.'],
 [300,99,'Bridgestone Dueler AT002','Nos dois eixos, pneus desenvolvidos para o Sterrato combinam sulcos para pisos soltos com estrutura run-flat. A banda de rodagem mantém a tração em superfícies variadas.','https://www.lamborghini.com/original/DAM/lamborghini/facelift_2019/model_detail/revuelto/2023/12_20_brochure_banner/STERRATO_DIGITAL_BROCHURE_CN.pdf#page=19'],
 [151,117,'Proteção inferior','Sob a dianteira, uma placa de alumínio protege a parte baixa contra pedras e contato com o solo.']],
 'huracan-performante':[
 [151,115,'ALA dianteira','No spoiler dianteiro, abas móveis abrem canais para reduzir o arrasto nas retas e fecham para aumentar a carga nas curvas.'],
 [278,82,'V10 de 640 cv','Atrás da cabine, válvulas de admissão de titânio reduzem a massa que o comando movimenta em alta rotação.'],
 [294,58,'Asa ALA','Dutos nos suportes da asa controlam o fluxo em cada metade. Isso permite aplicar mais carga à roda interna em curva.']],
 'urus-s':[
 [160,76,'V8 biturbo','Sob o capô, o V8 de 4 litros entrega os mesmos 666 cv do Performante. Os 850 Nm ajudam nas retomadas.'],
 [231,105,'Suspensão pneumática','Junto às rodas, bolsas de ar permitem variar a altura para ganhar vão livre em pisos irregulares.'],
 [149,118,'Proteção de aço','Na base do para-choque redesenhado do Urus S, a chapa de aço inoxidável protege a borda inferior da dianteira.']],
 'urus-performante':[
 [173,74,'V8 e escape de titânio','O V8 dianteiro de 666 cv compartilha a potência do Urus S. A linha de escape Akrapovič de titânio reduz o peso e muda o timbre.'],
 [233,108,'Molas de aço','Nos dois eixos, as molas de aço deixam o SUV 20 mm mais baixo que o Urus original e reduzem o centro de gravidade.'],
 [286,60,'Spoiler de teto','Na borda traseira do teto, as aletas laterais de carbono orientam o ar para aumentar a carga no eixo traseiro.']]
}
const hero=document.querySelector('#inicio')
const overlay=document.createElement('div')
overlay.className='pontos'
hero.append(overlay)
const card=document.createElement('aside'),line=document.createElement('div')
card.className='peca';line.className='fio'
card.setAttribute('aria-live','polite')
hero.append(card,line)
let current,photo,points
function close(){
 current?.setAttribute('aria-expanded','false')
 current=null
 card.hidden=line.hidden=true
}
function place(){
 const {width:w,height:h}=photo
 const rect=hero.getBoundingClientRect()
 const cover=getComputedStyle(photo).objectFit==='cover'
 const scale=Math.max(w/photo.naturalWidth,h/photo.naturalHeight)
 const W=cover?photo.naturalWidth*scale:w,H=cover?photo.naturalHeight*scale:h
 const r=photo.getBoundingClientRect()
 points.forEach(({btn,x,y})=>{
 btn.style.left=r.left-rect.left+(w-W)/2+x*W/320+'px'
 btn.style.top=r.top-rect.top+(h-H)/2+y*H/180+'px'
 })
 if(!current)return
 const x=parseFloat(current.style.left),y=parseFloat(current.style.top)
 const compact=rect.width<820||rect.width<rect.height
 const topEdge=Math.min(...points.map(p=>parseFloat(p.btn.style.top)))
 const up=compact||topEdge>card.offsetHeight+130
 card.style.maxHeight=(compact?Math.max(144,topEdge-30):rect.height-145)+'px'
 const l=up?(compact?(rect.width-card.offsetWidth)/2:rect.width*.43):Math.max(16,Math.min(...points.map(p=>parseFloat(p.btn.style.left)))-card.offsetWidth-55)
 const t=up?Math.max(10,topEdge-card.offsetHeight-25):Math.max(90,Math.min(rect.height-card.offsetHeight-12,y-card.offsetHeight/2))
 card.style.left=l+'px';card.style.top=t+'px'
 const dx=l+card.offsetWidth*(up?.5:1)-x,dy=t+card.offsetHeight*(up?1:.5)-y
 const a=Math.atan2(dy,dx)
 Object.assign(line.style,{left:x+14*Math.cos(a)+'px',top:y+14*Math.sin(a)+'px',width:Math.max(0,Math.hypot(dx,dy)-14)+'px',transform:'rotate('+a+'rad)'})
}
const observer=new ResizeObserver(()=>place())
export function detalhes(modelo,img){
 close()
 photo=img
 observer.disconnect()
 overlay.replaceChildren()
 const data=coords[modelo.id].concat(adicionais[modelo.id])
 points=data.map(([x,y,name,description,source],i)=>{
 const btn=document.createElement('button')
 btn.textContent=i+1
 btn.setAttribute('aria-label',name)
 btn.setAttribute('aria-expanded','false')
 overlay.append(btn)
 btn.onclick=()=>{
 const was=current===btn
 close()
 if(was)return
 current=btn
 btn.setAttribute('aria-expanded','true')
 card.hidden=line.hidden=false
 abrirPeca(card,modelo,data[i],i+1,internos[modelo.id][i],place)
 }
 return {x,y,btn}
 })
 observer.observe(img);observer.observe(hero)
 place()
 overlay.getAnimations().forEach(a=>a.cancel())
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)overlay.animate([{opacity:0},{opacity:0,offset:.72},{opacity:1}],850).finished.then(place).catch(()=>{})
}
document.addEventListener('click',e=>{if(!overlay.contains(e.target)&&!card.contains(e.target))close()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})
window.addEventListener('resize',()=>{if(photo)place()})
