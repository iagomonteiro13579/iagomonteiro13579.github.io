const tecnicas={
 temerario:['3.995',8,'Integral','O ar atravessa os canais junto às luzes hexagonais e ajuda a resfriar os freios dianteiros.'],
 revuelto:['6.498',8,'Integral','A asa traseira ativa muda de posição para reduzir a resistência em reta ou aumentar a carga nas rodas.'],
 'urus-se':['3.996',8,'Integral','O spoiler no teto e o difusor traseiro controlam a saída do ar e aumentam a carga na traseira em relação ao Urus S.'],
 'huracan-sto':['5.204',7,'Traseira','A barbatana sobre o motor ajuda a estabilizar o carro em curvas rápidas. A asa permite ajustar a carga em três posições.'],
 aventador:['6.498',7,'Integral','A asa traseira retrátil muda de inclinação conforme a velocidade para equilibrar resistência ao avanço e estabilidade.'],
 'huracan-sterrato':['5.204',7,'Integral','A entrada de ar no teto fica acima da poeira levantada pelas rodas. O duto alimenta o V10. Na traseira, o desenho do difusor reduz o acúmulo de poeira.'],
 'huracan-performante':['5.204',7,'Integral','Em reta, o sistema ALA abre os canais da asa para reduzir o arrasto. Em curva, pode alterar a carga entre os lados.'],
 'urus-s':['3.996',8,'Integral','As saídas no capô de carbono deixam o ar aquecido escapar do compartimento do V8.'],
 'urus-performante':['3.996',8,'Integral','As aletas nas extremidades do spoiler de teto orientam o ar e aumentam a carga aerodinâmica no eixo traseiro.']
}
export function ficha(m){
 const [cc,gears,drive,air]=tecnicas[m.id]
 const block=document.querySelector('#tecnica')
 block.innerHTML=`<dl>${[['Motor',m.motor],['Cilindrada',cc+' cm³'],['Câmbio',gears+' marchas'],['Tração',drive],['Potência',m.cv+' cv'],['0–100 km/h',m.tempo+' s'],['Velocidade máxima',m.max+' km/h']].map(([key,value])=>`<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl>
 <button aria-expanded="false" aria-controls="fluxo">Caminho do ar ＋</button>
 <p id="fluxo" hidden>${air}<br><small>Traçado ilustrativo do fluxo externo</small></p>`
 if(m.id==='huracan-sterrato'){
  block.insertAdjacentHTML('beforeend','<a target="_blank" rel="noopener" href="https://www.lamborghini.com/original/DAM/lamborghini/facelift_2019/model_detail/huracan/sterrato/2024/06_24_brochure/HURACAN%20STERRATO_DIGITAL_BROCHURE_CN_2024.pdf#page=4">Sterrato em estrada de terra · PDF ↗</a>')
 }
 const toggle=block.querySelector('button')
 toggle.onclick=()=>{
  const open=toggle.getAttribute('aria-expanded')==='false'
  toggle.setAttribute('aria-expanded',open)
  toggle.textContent='Caminho do ar '+(open?'−':'＋')
  block.querySelector('p').hidden=!open
  if(open)document.querySelector('#vistas button').click()
  document.querySelector('.foto').classList.toggle('ar',open)
 }
}
