// Potência combinada em cv, 0–100 km/h em segundos e máxima em km/h.
const base = 'https://www.lamborghini.com/en-en/models/'
export const modelos = [
  ['aventador','Aventador','LP 700-4','V12 aspirado',700,'2,9',350,'Uma década de linhas angulares','Apresentado em 2011, o primeiro Aventador combina um monocoque de fibra de carbono, tração integral e um V12 montado atrás dos bancos.','https://preowned.lamborghini.com/models/aventador-coupe'],
  ['temerario','Temerario','','V8 biturbo híbrido',920,'2,7',343,'O V8 que chega a 10 mil giros','Três motores elétricos acompanham o V8 biturbo. Na dianteira, dois deles distribuem a força entre as rodas para ajudar o carro a contornar cada curva.','temerario'],
  ['revuelto','Revuelto','','V12 híbrido','1.015','2,5','>350','Doze cilindros à vista','Sob a cobertura traseira, o V12 aspirado fica exposto entre duas linhas de luz em Y. Três motores elétricos completam o conjunto híbrido.','revuelto'],
  ['urus-se','Urus','SE','V8 biturbo híbrido',800,'3,4',312,'Um SUV com dois ritmos','O Urus SE combina um V8 biturbo com propulsão elétrica. A bateria recarregável permite circular em modo elétrico nos trajetos urbanos.','urus/urus-se'],
  ['huracan-sto','Huracán','STO','V10 aspirado',640,'3,0',310,'Da pista para a rua','A peça frontal reúne capô, para-lamas e para-choque. Atrás, a asa ajustável ajuda a manter o carro apoiado nas curvas rápidas.','huracan/huracan-sto'],
  ['huracan-sterrato','Huracán','Sterrato','V10 aspirado',610,'3,4',260,'Além do asfalto','Uma suspensão 44 mm mais alta que a do Huracán EVO e proteções nos arcos das rodas preparam o Sterrato para estradas de cascalho.','huracan/huracan-sterrato'],
  ['huracan-performante','Huracán','Performante','V10 aspirado',640,'2,9',325,'O ar muda de caminho','O sistema de aerodinâmica ativa altera a passagem de ar pela dianteira e pela asa traseira. Nas retas, abre os dutos para reduzir o arrasto.','https://preowned.lamborghini.com/models/huracan-performante'],
  ['urus-s','Urus','S','V8 biturbo',666,'3,5',305,'Altura sob medida','A suspensão pneumática adapta a altura da carroceria. No interior, a posição elevada de dirigir muda a perspectiva sobre a estrada.','urus/urus-s'],
  ['urus-performante','Urus','Performante','V8 biturbo',666,'3,3',306,'Mais perto do chão','Com molas de aço e elementos de fibra de carbono, o Performante assume uma postura mais baixa. O modo Rally foi desenvolvido para pisos de baixa aderência.','urus/urus-performante']
].map(([id,nome,versao,motor,cv,tempo,max,titulo,texto,link])=>({
  id,nome,versao,motor,cv,tempo,max,titulo,texto,
  ficha:link.startsWith('https')?link:base+link,
  completo:[nome,versao].filter(Boolean).join(' '),
  tipo:nome==='Urus'?'SUV':'Coupé',
  frente:'./fotos/'+id+'.webp',tras:'./fotos/'+id+'-tras.webp'
}))
