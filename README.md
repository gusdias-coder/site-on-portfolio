# Site.on · Gustavo Dias

[Abrir Site.on](https://gusdias-coder.github.io/site-on-portfolio/)

## Como revisar

Execute `python3 -m http.server 8080` no diretório que contém a pasta `site-on-portfolio`. Abra [a versão local](http://localhost:8080/site-on-portfolio/). HTML, CSS, JavaScript e fontes locais funcionam sem instalação ou compilação.

## Seleção de projetos

A página abre em branco quente e grafite, com Manrope e Instrument Serif. A escolha de tema fica no rodapé e respeita a preferência salva. Uma única galeria combina busca e filtro por segmento. A presença na galeria não comprova contratação.

| Projeto | Recurso observado na demonstração pública |
| --- | --- |
| NÍTIDO | Seleção do pacote frontal no simulador de película |
| Thais Lacreta Cakes | Catálogo com filtros e salvamento de uma inspiração confirmado no navegador |
| Mesa Pizza Bar | Página da Margherita com opções de quantidade e ação de adicionar à sacola de demonstração |
| Donuts Lovers | Cardápio, controles de sabores e quantidades |
| Aliane Nail Designer | Serviços, escolha de procedimento e solicitação de horário |

A curadoria conserva os outros quinze exemplos com seus endereços originais. Para estes, a verificação externa foi de disponibilidade HTTP. Não foram realizados pedidos, agendamentos ou envios de mensagens.

## Arquivos e manutenção

- `index.html` contém os nove serviços, vinte artigos, planos, processo, FAQ e formulário. Os cinco primeiros artigos alimentam a abertura. Os títulos levam aos estudos em `projetos/`. A rota anterior `projetos.html` permanece disponível.
- `css/home.css`, `css/theme.css` e `css/studio.css` definem estrutura, temas, animações e ajustes comerciais. As licenças das fontes estão em `fonts/`.
- `js/gallery.js` controla busca, filtros, prévias, navegação e orçamento. A referência é sugerida localmente. Ao continuar, o navegador abre o WhatsApp com os dados em uma URL. O usuário revisa e confirma o envio no WhatsApp. O site não grava o formulário.
- O pacote de publicação contém apenas os arquivos usados. Os scripts antigos de animação não são carregados.
- Capturas de desktop em `img/live/` usam viewport original de 1360 ou 1440 px. Em `img/devices/`, use o mesmo nome-base seguido de -1200, -768 e -390.
- Ao adicionar um projeto, atualizar o artigo, o estudo individual, as capturas e o sitemap. Preservar as maiúsculas das URLs externas. O endereço histórico de Aliane continua em `projetos/aliane-nail-atelier/`.

## Orçamento e galeria

O cabeçalho abre o orçamento rápido. Os planos e o visualizador abrem o formulário completo. Os dois modos compartilham tipo e segmento. A prévia e o link do WhatsApp usam a mesma função, sem enviar automaticamente. Os filtros combinam segmento, objetivo principal (atributo data-goal) e busca. Cada estudo inclui o recurso principal. Conceitos e demonstrações não representam contratos. A prévia móvel de Serviços usa a captura longa de Donuts Lovers em img/tours.

## Verificações

- Chromium em 320, 390, 768 e 1440 px, com conferência adicional em 1024 px. Menu móvel, troca de projeto, busca sem acentos, expansão para vinte projetos, quatro dispositivos no diálogo, Escape, tema e plano pré-selecionado. O teste interceptou a URL do WhatsApp e conferiu a codificação dos campos.
- Revisão visual da abertura, serviços, galeria, destaques, preços, formulário e página de projeto. As vinte páginas individuais abriram em 320 e 1440 px sem exceder o viewport. Sem erros de console nos fluxos locais verificados.
- Validação de 337 referências internas, vinte conjuntos de capturas, URL canônica, título principal, descrição e sitemap nas 21 páginas indexáveis. Todos os scripts passaram em `node --check`. As vinte URLs de demonstração responderam HTTP 200.
- axe-core na página inicial em 320 e 1440 px com movimento reduzido e tema padrão, sem violações detectadas após os ajustes dos nomes acessíveis. No tema escuro, a página e o formulário aberto também passaram em 390 px. Os nove acionadores de exemplos abriram o projeto correto. Isso não substitui uma auditoria manual com tecnologias assistivas.
- Cerca de 466 kB e 751 kB transferidos em recursos na abertura local nas amostras de 390 e 1440 px, respectivamente. Medição via Resource Timing em servidor local, sem contar o documento principal. Rede, cache e compressão em produção variam. Ainda não há medidas de campo, teste físico em Safari/iOS ou validação de conversão.

## Planos, simulação e dúvidas comerciais

A seção #planos usa os três artigos existentes. Ao alterar preços, atualize os atributos data-initial e data-month em centavos, o texto dos cartões, a tabela, a simulação inicial do Profissional e as respostas correspondentes. A conta em js/pricing.js soma criação e 12 mensalidades, sem despesas externas. Os totais são R$ 1.755,80, R$ 2.735,80 e R$ 4.155,80. A contagem de 1,7 s apresenta a composição do custo. O valor real fica no HTML. O seletor de necessidades sugere um plano e a calculadora permite comparar qualquer plano independentemente.

A FAQ tem 19 perguntas em três temas. A proposta deve especificar limites e prazo de suporte, domínio e hospedagem, eventuais tarifas por pedido, meios e datas de pagamento, cancelamento, prazo de entrega, revisões, responsabilidades pelos materiais, titularidade e entrega de arquivos. Confirmar essas condições com Gustavo antes de publicar.

Validação local no caminho /site-on-portfolio/ em Chromium nas larguras 320, 390, 768, 1024 e 1440 px. Foram verificados os três totais, a pré-seleção, os cinco objetivos, a orientação personalizada, a busca da FAQ, o teclado, a prévia e a URL interceptada do WhatsApp. Sem envio, erros de console ou transbordamento horizontal da página. A tabela permite rolagem própria. O contador não repetiu ao voltar à seção e parou ao ativar movimento reduzido. Axe-core não encontrou violações nas seções de planos e dúvidas em 320 e 1440 px. O script adicional transferiu aproximadamente 6,7 kB no servidor local, sem biblioteca externa. Medições de produção dependem da publicação.
