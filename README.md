# Portfólio

**Full Stack | Engenheiro de Software e Dados | Back-end, Sistemas Distribuídos, Automação e Inteligência Artificial**

[Explorar o portfólio](https://iagomonteiro13579.github.io/) · [Ver o currículo](https://iagomonteiro13579.github.io/curriculo/) · [Abrir a coleção Forma](https://iagomonteiro13579.github.io/f/)

Como reservar o último ingresso sem vender a mesma vaga duas vezes? Como manter o contexto quando uma pessoa assume uma conversa iniciada por IA? Esses são dois dos problemas que exploro nos meus projetos.

## ÁureaOS · Automação e inteligência artificial

No piloto do ÁureaOS, trabalhei na integração do WhatsApp e do Instagram com um painel web de atendimento. A IA auxilia nas respostas a dúvidas frequentes e na consulta de horários. Quando alguém da equipe assume a conversa, recebe um resumo do que já foi discutido. O PostgreSQL organiza os atendimentos e os agendamentos.

## Projetos públicos

| Interesse | Por onde começar |
| --- | --- |
| Sistemas distribuídos | [LastTicket](https://github.com/iagomonteiro13579/LastTicket) acompanha uma reserva até a conciliação financeira. O laboratório simula a disputa pela última vaga e a interrupção da entrega de eventos. |
| Software para dispositivos | [Celular Periférico](https://github.com/iagomonteiro13579/celular-periferico) mostra como um telefone controla o teclado e o ponteiro de um PC na rede local. |
| Dados e conteúdo | Participei da equipe que desenvolveu o projeto digital do Museu Histórico de São José. A [demonstração pública](https://iagomonteiro13579.github.io/museu/) apresenta uma seleção do acervo. |
| Regras de catálogo | [TEKOHÁ](https://github.com/iagomonteiro13579/tekoha-loja-de-produtos-artesanais) trata filtros combinados e preços por unidade ou lote. |
| Interfaces | A [coleção Forma](https://iagomonteiro13579.github.io/f/) reúne sete demonstrações, entre elas uma vitrine de veículos, um cardápio e visitas virtuais. |

### Vitrine de motos

Na [loja fictícia de motos](https://iagomonteiro13579.github.io/f/motos/), experimente salvar um favorito, adicionar um produto ao carrinho e recarregar a página. As escolhas ficam no navegador. O login é simulado e a vitrine não realiza vendas. A loja e os preços são fictícios. Marcas e produtos reais servem de referência, e parte do áudio vem de fontes externas.

A demonstração usa HTML, CSS e JavaScript e salva favoritos e carrinho no `localStorage`. Para vendas reais, eu usaria uma API em Node.js com TypeScript, PostgreSQL para reservar estoque e registrar pedidos na mesma transação e um provedor de pagamentos para confirmar as cobranças.

## Como o site foi construído

Usei React para reutilizar a estrutura dos cartões e TypeScript para definir os dados de cada projeto. O Vite gera os arquivos estáticos para o GitHub Pages. As demonstrações em `public/` podem ser abertas por endereço próprio, o que facilita compartilhar uma interface específica.

## Executar no computador

Com Node.js e npm instalados, abra um terminal na raiz do projeto.

```sh
npm ci
npm run dev
```

Acesse o endereço local que o Vite exibir no terminal. Abra a área de projetos, siga um cartão e volte para conferir o currículo. As demonstrações também têm caminhos próprios em `/f/` e `/museu/`.

## Onde editar

- [Página inicial](src/pages/Index.tsx) reúne as seções do portfólio em React e TypeScript.
- [Projetos](src/components/ProjectsSection.tsx) associa cada cartão à sua descrição, tecnologias e destinos.
- O [currículo](public/curriculo/index.html), a [coleção Forma](public/f/) e a demonstração do museu têm arquivos estáticos em `public/`. Uma alteração em um cartão não atualiza automaticamente o currículo.

## Publicação e manutenção

Execute `npm test` para os testes com Vitest e Testing Library. Os [testes dos projetos](src/test/projects.test.tsx) conferem os links dos cartões e os [testes do currículo](src/test/curriculo.test.tsx) conferem os acessos ao documento.

Depois, execute `npm run build` e `npm run preview` para conferir a versão compilada em `dist/`. A publicação no GitHub Pages usa a branch `gh-pages`. Ao trocar um projeto, confira também se o destino abre em uma janela sem sessão do GitHub.

Para este portfólio, eu manteria a hospedagem estática. O currículo e as demonstrações podem ser entregues diretamente ao navegador. Em produção, automatizaria a verificação dos links e mediria o tempo de carregamento das galerias em uma conexão móvel. Uma página inicial rápida ainda pode levar o visitante a uma demonstração pesada ou a um endereço desatualizado.
