const sheets=["https://www.bmw-motorrad.com.br/pt/models/naked-bike/f900r/technicaldata.html","https://www.bmw-motorrad.com.br/pt/models/adventure/r1300gs/technicaldata.html","https://www.bmw-motorrad.com.br/pt/models/adventure/r1250gs/technicaldata.html","https://www.bmw-motorrad.com.br/pt/models/adventure/f800gs/technicaldata.html","https://www.bmw-motorrad.com.br/pt/models/adventure/f900gs-adventure/technicaldata.html","https://www.bmw-motorrad.com.br/pt/models/urban/c400x/technicaldata.html"]
const boxer=['Motor boxer','Os cilindros se projetam para os dois lados da moto. A disposição horizontal mantém parte da massa perto do chão e ajuda no equilíbrio em manobras lentas.']
const parts=[
[[361,85,['Tanque de 13 litros','Acima do motor, o tanque da F 900 R inclui 3,5 litros de reserva. O nível de reserva ajuda a programar a parada.']],[311,151,['Garfo invertido','O garfo dianteiro tem 135 mm de curso e prende os tubos de maior diâmetro junto à direção. Essa montagem aumenta a rigidez do conjunto e favorece a precisão nas curvas.']]],
[[291,80,['Farol Matrix LED','Sob o para-brisa, o conjunto usa vários elementos de LED para distribuir a luz na pista. A assinatura em X identifica a R 1300 GS.']],[382,143,boxer]],
[[315,133,['Telelever','Entre a roda dianteira e o quadro, o braço do Telelever limita o mergulho nas frenagens. A suspensão tem 190 mm de curso.']],[385,153,boxer]],
[[368,83,['Tanque de 15 litros','À frente do banco, o tanque da F 800 GS inclui 4 litros de reserva para planejar a próxima parada.']],[380,161,['Motor bicilíndrico','Abaixo do tanque, os dois cilindros de 895 cm³ no total trabalham com oito válvulas. A entrega de torque em médias rotações facilita as retomadas.']]],
[[368,86,['Tanque Adventure','À frente do piloto, o tanque de 23 litros inclui 3,5 litros de reserva e amplia a autonomia em viagens.']],[354,141,['Protetor de motor','As barras contornam as laterais do motor. Em um tombamento em baixa velocidade, elas podem tocar o chão antes das tampas e reduzir danos.']],[273,178,['Rodas raiadas','Os raios ligam o cubo ao aro e distribuem as cargas dos impactos, uma vantagem em pisos irregulares.']]],
[[298,151,['Suspensão dianteira','Sobre a roda dianteira, o garfo oferece 110 mm de curso para absorver irregularidades do asfalto.']],[432,170,['Transmissão CVT','Na lateral da roda traseira, a transmissão varia a relação continuamente. No trânsito, você acelera e desacelera sem precisar trocar de marcha.']]]
]
const internals={
 1:['1.300 cm³','145 cv','149 Nm','Os cilindros opostos mantêm a massa mais baixa. O torque máximo chega a 6.500 rpm.'],
 2:['1.254 cm³','136 cv','143 Nm','O boxer distribui os cilindros dos dois lados do motor. O torque máximo chega a 6.250 rpm.'],
 3:['895 cm³','87 cv','91 Nm','O bicilíndrico de oito válvulas usa arrefecimento líquido. Entrega o torque máximo a 6.750 rpm.'],
 5:['CVT','Correia','350 cm³','As polias variam a relação de transmissão de forma contínua. A scooter dispensa trocas manuais.']
}
sheets.push(...["https://www.bmw-motorrad.com.br/pt/models/sport/s1000rr/technicaldata.html","https://www.bmw-motorrad.co.uk/en/models/m/m1000rr/technicaldata.html","https://www.press.bmwgroup.com/usa/article/attachment/T0276687EN_US/398830"])
const componentes={
 0:[2,'895 cm³','90 cv','93 Nm'],
 4:[3,'895 cm³','90 cv','93 Nm'],
 6:[1,'999 cm³','210 cv','113 Nm'],
 7:[1,'999 cm³','218 cv','113 Nm'],
 8:[1,'999 cm³','215 cv','120 Nm']
}
parts[0].push(
 [361,150,['Bicilíndrico em linha','Sob o tanque, os dois cilindros entregam 93 Nm a 6.750 rpm. O torque nessa faixa ajuda nas retomadas.']],
 [438,166,['Transmissão por corrente','Entre o pinhão e a coroa traseira, a corrente transmite o torque à roda e permite ajustar a folga.']],
 [403,98,['Banco da Roadster','Na configuração de referência, o assento fica a 815 mm do solo. A altura influencia o apoio dos pés nas paradas.']])
parts[1].push(
 [305,147,['EVO Telelever','Na dianteira, um elemento flexível separa parte do movimento da suspensão do guidão. O curso é de 190 mm.']],
 [443,163,['Eixo cardã','Dentro do braço traseiro, o eixo conduz o torque à roda e protege a transmissão de poeira e água.']],
 [352,83,['Tanque da GS','À frente do banco, o tanque comporta 19 litros, dos quais 4 litros compõem a reserva.']])
parts[2].push(
 [444,160,['Paralever','No braço traseiro de alumínio, o sistema limita as reações do cardã na aceleração. A suspensão tem 200 mm de curso.']],
 [346,88,['Tanque de viagem','À frente do piloto, a capacidade útil de 20 litros inclui cerca de 4 litros de reserva.']],
 [417,99,['Banco bipartido','A separação entre os assentos permite ajustar a posição do piloto sem alterar a do passageiro.']])
parts[3].push(
 [282,179,['Roda dianteira de 19″','O aro de 19 polegadas ajuda a vencer irregularidades e conserva a agilidade no asfalto.']],
 [440,165,['Coroa traseira','Na roda traseira, a coroa recebe a força da corrente. O conjunto permite regular a tensão conforme o desgaste.']],
 [417,104,['Banco baixo','A ficha brasileira indica 780 mm na configuração padrão e 760 mm com o kit baixo, que facilita o apoio no chão.']])
parts[4].push(
 [392,139,['Motor de 895 cm³','Atrás das barras de proteção, o bicilíndrico entrega 93 Nm a 6.750 rpm para as retomadas com bagagem.']],
 [441,165,['Corrente M Endurance','Na transmissão traseira, o revestimento dos roletes reduz o atrito e a necessidade de lubrificação.']])
parts[5].push(
 [399,102,['Assento urbano','O banco a 775 mm do solo facilita apoiar os pés ao parar no trânsito.']],
 [272,190,['Roda dianteira de 15″','O aro dianteiro de liga leve é uma polegada maior que o traseiro para ajudar a transpor irregularidades.']],
 [449,135,['Suspensão traseira','Abaixo do assento, a suspensão traseira oferece 112 mm de curso para absorver impactos com piloto e passageiro.']])
parts.push([
 [269,108,['Aletas da RR','Na frente da carenagem, as aletas geram carga sobre a roda dianteira. Elas reduzem a tendência de a frente levantar ao acelerar em alta velocidade.']],
 [355,135,['BMW ShiftCam','No cabeçote, o comando alterna os perfis de admissão para combinar torque em baixa e potência em alta rotação.']],
 [303,165,['Garfo dianteiro','À frente do motor, 120 mm de curso ajudam o pneu a acompanhar o asfalto durante frenagens.']],
 [365,77,['Tanque de 16,5 litros','Entre o guidão e o piloto, o tanque da RR inclui 4 litros de reserva para planejar a parada.']],
 [443,161,['Suspensão traseira','Na balança, a roda dispõe de 118 mm de curso para manter contato com o piso na saída de curva.']]
],[
 [264,108,['M Winglets 3.0','Nas laterais da dianteira, as aletas aumentam a carga aerodinâmica em 33% sobre a geração anterior.']],
 [359,141,['Válvulas de titânio','No cabeçote, quatro válvulas por cilindro reduzem a massa em movimento. O motor atinge a potência máxima a 14.500 rpm.']],
 [282,184,['Freio M dianteiro','Os dois discos de 320 mm trabalham com pinças fixas de quatro pistões para distribuir a pressão nas pastilhas.']],
 [447,159,['Rodas M de carbono','O carbono reduz a massa em rotação nas duas rodas, facilitando as mudanças de direção.']],
 [396,167,['Balança de alumínio','A ligação Full Floater Pro transmite o movimento da roda ao amortecedor, com ajustes de compressão e retorno.']]
],[
 [301,135,['Garfo Öhlins FGR','Na dianteira, o garfo derivado do Mundial de Superbike permite ajustar o amortecimento para cada pista.']],
 [365,152,['Motor de competição','O quatro-cilindros de 999 cm³ entrega 158 kW e 120 Nm. A calibração é para uso exclusivo em circuito.']],
 [276,195,['Brembo GP4 PR','Na roda dianteira, as pinças atuam sobre discos de 6,75 mm de espessura para manter consistência nas freadas.']],
 [444,167,['Rodas de carbono','Cada roda pesa 770 g a menos que a alternativa forjada comparada pela BMW. Menos inércia facilita inverter a inclinação.']],
 [389,99,['Quadro de carbono','Entre a coluna de direção e a balança, o quadro de carbono ajuda a limitar a massa a seco da HP4 RACE a 146 kg.']]
])

function markers(i){
 closePart()
 const stage=$('.stage')
 stage.style.setProperty('--light',['255 53 28','74 206 168','15 112 255','73 156 255','22 115 255','89 170 255','255 50 40','60 137 255','60 137 255'][i])
 $('#pins').replaceChildren()
 parts[i].forEach(([x,y,[title,desc]],j)=>{
 const pin=document.createElement('button')
 pin.className='pin'
 pin.style.left=x/5+'%'
 pin.style.top=y/2.5+'%'
 pin.textContent=j+1
 pin.setAttribute('aria-label',title)
 pin.setAttribute('aria-expanded','false')
 pin.onclick=()=>{
   const same=pin===selected
   closePart()
   if(same)return
   selected=pin
   pin.setAttribute('aria-expanded','true')
   card.innerHTML=`<button aria-label="Fechar detalhe" class="dismiss">×</button><div class="cut"><img src="${i}.webp" style="left:${50-x*.8}%;top:${50-y*1.28}%" alt=""></div><small>${bikes[i][0]} · 0${j+1}</small><h3>${title}</h3><p>${desc}</p>`
   const meta=componentes[i]
   const specs=meta?.[0]===j?[...meta.slice(1),desc]:j===1&&internals[i]
   card.classList.toggle('inside',!!specs)
   if(specs){
     card.querySelector('.cut').outerHTML='<img class="component" src="componente-'+i+'.webp" alt="Ilustração de '+title+'">'
     card.querySelector('p').textContent=specs[3]
     card.insertAdjacentHTML('beforeend','<div class="specs">'+specs.slice(0,3).map(v=>'<b>'+v+'</b>').join('')+'</div><div class="source">Ilustração por IA · <a target="_blank" rel="noopener" href="'+sheets[i]+'">Ficha BMW ↗</a></div>')
   }
   card.querySelector('button').onclick=()=>{pin.focus({preventScroll:true});closePart()}
   if(!specs)card.insertAdjacentHTML('beforeend','<div class=source><a target=_blank rel=noopener href='+sheets[i]+'>Ficha BMW ↗</a></div>')
   card.hidden=false
   placeCard()
 }
 $('#pins').append(pin)
 })
}
let selected
const hero=document.querySelector('.hero')
const card=document.createElement('aside')
card.id='partCard'
card.hidden=true
card.setAttribute('aria-live','polite')
hero.append(card)
function closePart(){
 selected?.setAttribute('aria-expanded','false')
 selected=null
 card.hidden=true
 connector.hidden=true
}
function placeCard(){
 if(!selected)return
 const box=hero.getBoundingClientRect()
 const pins=[...hero.querySelectorAll('.pin')].map(el=>el.getBoundingClientRect())
 const left=Math.min(...pins.map(p=>p.left))-box.left
 const top=Math.min(...pins.map(p=>p.top))-box.top
 const title=hero.querySelector("h1").getBoundingClientRect()
 const compact=left<350 || box.width<=box.height
 card.classList.toggle('compact',compact)
 const w=card.offsetWidth,h=card.offsetHeight
 const x=Math.max(12,left-w-40)
 card.style.left=(compact?(box.width-w)/2:x)+'px'
 card.style.top=(compact?Math.max(8,Math.min(top-h-24,box.height*.06-6)):Math.min(box.height-h-90,title.bottom-box.top+22))+'px'
 connectPin(box,compact)
}
window.addEventListener('resize',placeCard)
document.addEventListener('click',e=>{if(!card.contains(e.target)&&!e.target.closest('.pin'))closePart()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected){selected.focus({preventScroll:true});closePart()}})

const connector=document.createElement('div')
connector.id='partLine'
connector.setAttribute('aria-hidden','true')
hero.insertBefore(connector,card)
function connectPin(box,compact){
 const pin=selected.getBoundingClientRect()
 const px=pin.left+pin.width/2-box.left, py=pin.top+pin.height/2-box.top
 const x=card.offsetLeft, y=card.offsetTop
 const endX=x+(compact?card.offsetWidth/2:card.offsetWidth)
 const endY=y+(compact?card.offsetHeight:Math.max(18,Math.min(card.offsetHeight-18,py-y)))
 const angle=Math.atan2(endY-py,endX-px)
 const radius=pin.width/2
 Object.assign(connector.style,{
   left:(px+Math.cos(angle)*radius)+'px',
   top:(py+Math.sin(angle)*radius)+'px',
   width:Math.max(0,Math.hypot(endX-px,endY-py)-radius)+'px',
   transform:'rotate('+angle+'rad)'
 })
 connector.hidden=false
}
new ResizeObserver(placeCard).observe(card)
