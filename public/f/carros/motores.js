// Coordenadas em porcentagem da prancha original. A escala controla o enquadramento de cada peça.
export const motores = {
  temerario: {
    titulo: 'Como o V8 chega a 10.000 rpm',
    resumo: 'A 10.000 rpm, o virabrequim completa quase 167 voltas por segundo. No V8 de 4,0 litros do Temerario, a massa das peças móveis e a sequência dos pulsos de escape fazem diferença nesse ritmo.',
    fontes: [['Engenharia do Temerario','https://www.lamborghini.com/cn-en/%E6%96%B0%E9%97%BB/lamborghini-temerario-a-mechanical-masterpiece']],
    pecas: [
      ['Turbocompressor','Dois turbos entre as bancadas','O rotor visível comprime o ar que entra no motor. No outro lado do eixo, uma turbina aproveita a energia dos gases de escape. A Lamborghini alojou os dois turbos no espaço entre as fileiras de cilindros do V8, encurtando o caminho dos gases até as turbinas.',20,50,1.64,0,39],
      ['Biela de titânio','Menos massa em vaivém','A extremidade menor acompanha o pistão e a maior gira no virabrequim. A cada volta, o pistão inverte o sentido duas vezes. O titânio reduz a massa que precisa mudar de direção e ajuda a limitar as forças de inércia em altas rotações.',49,46,1.44,39,59],
      ['Virabrequim plano','Um intervalo regular entre pulsos','As manivelas ficam no mesmo plano, defasadas em 180°. A ordem de ignição alterna as duas bancadas. Cada lado recebe pulsos de escape regulares, o que favorece o fluxo de gases e dá ao V8 parte do seu timbre característico.',80,49,1.68,59,100]
    ]
  },
  revuelto: {
    titulo: 'O V12 respira a 9.250 rpm',
    resumo: 'O V12 de 6,5 litros do Revuelto entrega 825 cv a 9.250 rpm por conta própria. Os três motores elétricos elevam a potência combinada a 1.015 cv. Acompanhe uma passagem de ar pelo motor aspirado.',
    fontes: [['V12 do Revuelto','https://www.lamborghini.com/original/DAM/lamborghini/0_facelift_2025/model_details/revuelto/2026/brochure/03_05/Lamborghini_REVUELTO_DIGITAL_BROCHURE_EN_2026_WCAG.pdf#page=16'],['Dados do motor','https://www.lamborghini.com/original/DAM/lamborghini/0_facelift_2025/model_details/revuelto/2026/brochure/03_05/Lamborghini_REVUELTO_DIGITAL_BROCHURE_EN_2026_WCAG.pdf#page=33']],
    pecas: [
      ['Coletor de admissão','Ar para doze cilindros','O coletor distribui o ar pelos dutos que alimentam as duas bancadas do V12. Sem um turbo para empurrar o ar, o desenho dessas passagens é decisivo. No Revuelto, a Lamborghini reviu os dutos para melhorar o enchimento dos cilindros e favorecer torque e potência.',19,50,1.98,0,36],
      ['Pistão','Uma taxa de 12,6 para 1','Ao subir com as válvulas fechadas, o pistão comprime a carga. No V12 do Revuelto, o volume máximo dentro do cilindro equivale a 12,6 vezes o volume mínimo. Após a ignição, a pressão dos gases empurra o pistão para baixo e a biela transmite a força ao virabrequim.',50,50,2.15,36,64],
      ['Coletor de escape','Uma saída com menos resistência','Os tubos reúnem os pulsos que saem dos cilindros e os conduzem ao restante do escape. Em alta rotação, o V12 precisa expulsar muito gás em pouco tempo. A redução da contrapressão no novo sistema diminui o trabalho que os pistões fazem para esvaziar os cilindros.',82,50,1.98,64,100]
    ]
  },
  'urus-se': {
    titulo: 'Duas fontes de força, um câmbio',
    resumo: 'No Urus SE, o motor elétrico fica dentro da transmissão. A imagem separa os componentes para mostrar como o SUV consegue rodar em modo elétrico e combinar as duas fontes de torque quando o motorista acelera.',
    fontes: [['Sistema híbrido do Urus SE','https://www.lamborghini.com/de-en/nachrichten/lamborghini-urus-se-debuts-in-us'],['Dados do conjunto','https://www.lamborghini.com/original/DAM/lamborghini/facelift_2019/model_detail/gateway_urus/se/2024/brochure/URUS_SE_DIGITAL_BROCHURE_EN_2024.pdf#page=14']],
    pecas: [
      ['Turbocompressor','Mais ar para o V8','Um dos dois turbos do V8 de 4,0 litros usa a energia do escape para comprimir o ar de admissão. Isso permite queimar mais combustível por ciclo quando há demanda de potência. No SE, a assistência elétrica pode fornecer torque enquanto a pressão dos turbos aumenta.',16,49,1.95,0,31],
      ['Motor elétrico','Torque mesmo com o V8 desligado','As bobinas do estator criam um campo magnético girante que movimenta o rotor de ímãs permanentes. A bateria alimenta esse motor para conduzir o Urus em modo elétrico. Quando o V8 entra em ação, os dois podem trabalhar juntos e o conjunto chega a 800 cv.',46,49,1.96,31,61],
      ['Câmbio automático','Oito marchas para as duas fontes','A transmissão abriga a máquina elétrica e leva o torque às rodas por meio de oito relações. Uma marcha curta multiplica a força na arrancada. Em velocidade de cruzeiro, uma relação longa permite manter a velocidade com menos rotações na entrada do câmbio.',81,50,2.05,61,100]
    ]
  },
  'huracan-sto': {
    titulo: 'O V10 em ritmo de pista',
    resumo: 'O STO entrega 640 cv a 8.000 rpm. Em uma sequência de voltas rápidas, o V10 aspirado de 5,2 litros precisa dissipar calor, dosar o combustível e suportar milhares de inversões de movimento por minuto.',
    fontes: [['Refrigeração do STO','https://www.lamborghini.com/en-en/models/huracan/huracan-sto'],['Especificações do V10','https://new.lamborghinigeneve.ch/en/models/huracan/huracan-sto/']],
    pecas: [
      ['Tomada de ar superior','Ar fresco sobre o motor','A abertura sobre a tampa traseira conduz ar para o compartimento do V10. A circulação ajuda a retirar o calor acumulado ao redor do conjunto. No Sterrato, uma abertura em posição semelhante tem outra função principal, captar ar limpo para a admissão.',22,58,2,0,45],
      ['Injetor direto','Duas formas de dosar gasolina','O STO combina injetores nos dutos de admissão com injetores que pulverizam combustível diretamente na câmara. O segundo tipo aparece aqui. O controle eletrônico combina as duas vias conforme a condição de funcionamento para ajustar a formação da mistura.',54,44,1.58,45,68],
      ['Pistão e biela','Quase 25 metros por segundo','O pistão percorre 92,8 mm do alto até a base do curso e volta a cada giro. A 8.000 rpm, a distância percorrida em um segundo chega a 24,7 metros. Essa velocidade média ajuda a entender a carga que a biela enfrenta a cada mudança de direção.',82,44,1.39,68,100]
    ]
  },
  aventador: {
    titulo: 'O V12 que estreou no Aventador',
    resumo: 'No LP 700-4, o motor L539 de 6,5 litros entrega 700 cv a 8.250 rpm. O projeto combina um virabrequim forjado, pistões de curso curto e uma lubrificação que permite instalar o conjunto mais perto do chão.',
    fontes: [['Projeto do L539','https://www.ausmotive.com/downloads/Lamborghini/Aventador-full-release-Mar2011.pdf#page=13'],['Museu de Motores de Palermo','https://museomotori.unipa.it/scheda.php?id=97&lang=en']],
    pecas: [
      ['Virabrequim forjado','24,6 kg em rotação','O virabrequim recebe pelas bielas a força dos doze pistões e a transforma em rotação. A Lamborghini usou uma peça forjada com tratamento de nitretação. O processo endurece a superfície que trabalha em contato com os mancais, preservando a resistência do núcleo.',20,49,1.95,0,38],
      ['Pistão','Um curso de 76,4 mm','Cada cilindro tem 95 mm de diâmetro e o pistão percorre 76,4 mm entre os dois extremos. Um curso mais curto reduz a distância percorrida por volta em comparação com um curso longo na mesma rotação. Isso ajuda o V12 a atingir a faixa de potência máxima.',50,50,2.18,38,65],
      ['Bomba de óleo','Por que o cárter é seco','Bombas recolhem o óleo na parte baixa do motor e o enviam a um reservatório separado. Outra etapa alimenta os pontos de lubrificação sob pressão. Essa solução mantém óleo disponível nas curvas e dispensa uma cuba profunda sob o V12, permitindo baixar sua posição.',82,49,2.05,65,100]
    ]
  },
  'huracan-sterrato': {
    titulo: 'Como o V10 respira na poeira',
    resumo: 'Em uma estrada de terra, as rodas levantam partículas perto das laterais do carro. No Sterrato de 610 cv, a Lamborghini fechou as entradas laterais que alimentavam os filtros e buscou ar acima do teto.',
    fontes: [['Admissão do Sterrato','https://www.lamborghini.com/original/DAM/lamborghini/facelift_2019/model_detail/huracan/sterrato/2024/06_24_brochure/HURACAN%20STERRATO_DIGITAL_BROCHURE_EN_2024.pdf#page=14']],
    pecas: [
      ['Entrada elevada','Captar ar acima da poeira','A tomada elevada muda o ponto de captação do ar que segue até os filtros do V10. Ao afastar a abertura da nuvem de poeira junto às rodas, o sistema reduz a quantidade de partículas que precisa reter antes da combustão.',17,54,2.12,0,33],
      ['Filtro de ar','Uma barreira dobrada em pregas','O ar atravessa um material poroso que retém partículas antes que elas cheguem aos cilindros. As pregas ampliam a área de filtragem dentro de uma caixa compacta. A entrada elevada reduz o trabalho do filtro, que continua essencial para proteger o motor.',50,53,2.12,33,67],
      ['Corpo de borboleta','Quanto ar passa para o V10','Depois da filtragem, a placa circular gira no interior do duto. Quanto mais aberta, maior a passagem de ar. O controle eletrônico ajusta essa abertura de acordo com a solicitação de torque, uma função especialmente perceptível ao dosar o acelerador sobre cascalho.',82,51,2.06,67,100]
    ]
  },
  'huracan-performante': {
    titulo: 'O caminho do ar no V10',
    resumo: 'Para extrair 640 cv do V10 aspirado de 5,2 litros, a Lamborghini trabalhou nas duas pontas do fluxo. O ar encontra menos resistência para entrar e os gases queimados saem por um escape mais leve.',
    fontes: [['Engenharia do Performante','https://www.motorshow.me/uploadImages/GalleryDocs/Doc6574.pdf#page=5']],
    pecas: [
      ['Coletor de admissão','O que há sob o acabamento bronze','O acabamento bronze da cobertura identifica esta versão do V10. Abaixo dela, os dutos distribuem ar entre os cilindros. A Lamborghini reduziu as perdas na admissão para que o motor responda mais depressa quando o motorista abre o acelerador.',20,49,1.7,0,37],
      ['Válvulas de titânio','Uma abertura maior a cada ciclo','O comando afasta a cabeça da válvula da sede e abre uma passagem para os gases. O titânio reduz a massa em movimento. No Performante, isso permitiu aumentar o levantamento das válvulas, ampliando a passagem em cada ciclo do motor.',50,49,1.83,37,62],
      ['Escape de saída alta','Menos contrapressão','O escape redesenhado pesa menos e oferece menor resistência à saída dos gases. As duas ponteiras ficam mais altas e próximas do centro da traseira. A posição é uma pista visual que permite reconhecer o Performante mesmo sem ver o emblema.',80,52,1.92,62,100]
    ]
  },
  'urus-s': {
    titulo: 'A força do V8 em baixa rotação',
    resumo: 'O motor de 4,0 litros do Urus S mantém 850 Nm de torque entre 2.300 e 4.500 rpm. Para sustentar essa faixa, o V8 combina ar pressurizado, ajuste dos comandos e dosagem direta de combustível.',
    fontes: [['Ficha do Urus S','https://www.lamborghini.com/original/DAM/lamborghini/facelift_2019/model_detail/gateway_urus/s/2024/brochure/07_24/URUS%20S_DIGITAL_BROCHURE_WCAG_EN_2024.pdf#page=28'],['Injeção direta do Urus S','https://www.caranddriver.com/lamborghini/urus/specs/2024/lamborghini_urus_lamborghini-urus_2024']],
    pecas: [
      ['Turbocompressor','O que dá força às retomadas','Os gases de escape movem a turbina, ligada pelo eixo ao compressor visível na imagem. Os dois turbos ajudam o V8 a admitir mais ar por ciclo. O resultado aparece nas retomadas, quando o torque máximo já está disponível a 2.300 rpm.',20,48,1.66,0,35],
      ['Comando de válvulas','A hora de abrir e fechar','Os ressaltos do eixo comandam a abertura das válvulas. O Urus S ajusta continuamente a fase dos comandos de admissão e escape. Assim, os instantes de abertura e fechamento podem mudar conforme a carga e a rotação para favorecer o enchimento dos cilindros.',55,48,1.65,40,72],
      ['Injetor de gasolina','Combustível dentro do cilindro','Na injeção direta, a ponta do injetor pulveriza gasolina na câmara de combustão. A central controla o instante e a duração do pulso. Quando a pressão dos turbos muda, essa precisão ajuda a acompanhar a nova quantidade de ar admitida.',88,47,1.68,78,100]
    ]
  },
  'urus-performante': {
    titulo: 'A voz do V8 biturbo',
    resumo: 'O Urus Performante tem os mesmos 666 cv do Urus S. Para entender o que muda na resposta e no som, acompanhe os gases desde os cilindros até o sistema de escape em titânio.',
    fontes: [['V8 do Performante','https://www.lamborghini.com/en-en/history/urus-performante'],['Escape em titânio','https://www.lamborghini.com/original/DAM/lamborghini/facelift_2019/model_detail/gateway_urus/performante/2024/brochure/URUS%20PERFORMANCE_DIGITAL_BROCHURE_WCAG_EN_2024.pdf#page=14']],
    pecas: [
      ['Turbocompressor','Resposta ao acelerador','A energia dos gases movimenta a turbina, que aciona o compressor no lado da admissão. A Lamborghini ajustou o Performante para desenvolver pressão de sobrealimentação mais rapidamente. É uma diferença que se percebe antes de chegar à potência máxima.',17,48,1.87,0,31],
      ['Coletor de escape','Quatro cilindros por bancada','Depois da combustão, cada cilindro libera um pulso de gases quentes. Os canais do coletor reúnem esses pulsos e os encaminham à turbina. O caminho que eles percorrem influencia a energia que chega ao turbo e a rapidez com que ele ganha velocidade.',49,50,1.99,31,66],
      ['Escape de titânio','Menos peso e um som próprio','Na parte traseira, o silencioso trabalha com as ondas de pressão que chegam pelo escapamento. O sistema de titânio reduz a massa do conjunto. A geometria interna e o percurso dos gases também participam do timbre grave que distingue o Performante.',82,50,1.94,66,100]
    ]
  }
}

