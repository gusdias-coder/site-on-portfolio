# Site.on · Gustavo Dias

[Abrir Site.on](https://gusdias-coder.github.io/site-on-portfolio/)

## Como revisar

Execute `python3 -m http.server 8080` no diretório que contém a pasta `site-on-portfolio`. Abra [a versão local](http://localhost:8080/site-on-portfolio/). HTML, CSS, JavaScript e fontes locais funcionam sem instalação ou compilação.

## Seleção de projetos

A abertura recupera o azul elétrico, a escultura 3D e os temas claro/escuro com Space Grotesk e Manrope. A escolha de tema fica no cabeçalho e respeita a preferência salva ou do sistema. A galeria combina busca, segmento e objetivo. A presença na galeria não comprova contratação.

| Projeto | Recurso observado na demonstração pública |
| --- | --- |
| NÍTIDO | Seleção do pacote frontal no simulador de película |
| Thais Lacreta Cakes | Catálogo com filtros e salvamento de uma inspiração confirmado no navegador |
| Mesa Pizza Bar | Página da Margherita com opções de quantidade e ação de adicionar à sacola de demonstração |
| Donuts Lovers | Cardápio, controles de sabores e quantidades |
| Aliane Nail Designer | Serviços, escolha de procedimento e solicitação de horário |

A curadoria conserva os outros quinze exemplos com seus endereços originais. Para estes, a verificação externa foi de disponibilidade HTTP. Não foram realizados pedidos, agendamentos ou envios de mensagens.

## Arquivos e manutenção

- `index.html`: abertura 3D, quatro destaques animados e atalhos comerciais; `projetos.html`: galeria completa de vinte projetos com filtro e prévias; `servicos.html`: nove serviços e exemplos; `planos.html`: três planos, recomendador, simulador e comparativo; `sobre.html`: processo e apresentação; `duvidas.html`: FAQ pesquisável. Os estudos permanecem em `projetos/<slug>/`. As antigas âncoras redirecionam para as novas páginas.
- `css/home.css`, `css/theme.css`, `css/motion.css`, `css/pages.css` e `css/pricing.css` definem estrutura, temas, animações, páginas e preços. As licenças das fontes estão em `fonts/`.
- `js/gallery.js` controla busca, filtros, prévias, navegação e orçamento. A referência é sugerida localmente. Ao continuar, o navegador abre o WhatsApp com os dados em uma URL. O usuário revisa e confirma o envio no WhatsApp. O site não grava o formulário.
- A abertura carrega `js/transition.js`, `js/motion.js` e `js/sculpture.js`. As outras páginas carregam apenas os comportamentos aplicáveis.
- Capturas de desktop em `img/live/` usam viewport original de 1360 ou 1440 px. Em `img/devices/`, use o mesmo nome-base seguido de -1200, -768 e -390.
- Ao adicionar um projeto, atualizar o artigo, o estudo individual, as capturas e o sitemap. Preservar as maiúsculas das URLs externas. O endereço histórico de Aliane continua em `projetos/aliane-nail-atelier/`.

## Orçamento e galeria

O cabeçalho abre o orçamento rápido. Os planos e o visualizador abrem o formulário completo. Os dois modos compartilham tipo e segmento. A prévia e o link do WhatsApp usam a mesma função, sem enviar automaticamente. Os filtros combinam segmento, objetivo principal (atributo data-goal) e busca. Cada estudo inclui o recurso principal. Conceitos e demonstrações não representam contratos. A prévia em Serviços usa a captura original de Donuts Lovers e o seletor de dispositivos. Os metadados dos modelos nas páginas sem galeria ficam no template inerte `project-data`.

## Verificações históricas (versão de 30/12 anterior à restauração)

- Chromium em 320, 390, 768 e 1440 px, com conferência adicional em 1024 px. Menu móvel, troca de projeto, busca sem acentos, expansão para vinte projetos, quatro dispositivos no diálogo, Escape, tema e plano pré-selecionado. O teste interceptou a URL do WhatsApp e conferiu a codificação dos campos.
- Revisão visual da abertura, serviços, galeria, destaques, preços, formulário e página de projeto. As vinte páginas individuais abriram em 320 e 1440 px sem exceder o viewport. Sem erros de console nos fluxos locais verificados.
- Validação de 337 referências internas, vinte conjuntos de capturas, URL canônica, título principal, descrição e sitemap nas 21 páginas indexáveis. Todos os scripts passaram em `node --check`. As vinte URLs de demonstração responderam HTTP 200.
- axe-core na página inicial em 320 e 1440 px com movimento reduzido e tema padrão, sem violações detectadas após os ajustes dos nomes acessíveis. No tema escuro, a página e o formulário aberto também passaram em 390 px. Os nove acionadores de exemplos abriram o projeto correto. Isso não substitui uma auditoria manual com tecnologias assistivas.
- Cerca de 466 kB e 751 kB transferidos em recursos na abertura local nas amostras de 390 e 1440 px, respectivamente. Medição via Resource Timing em servidor local, sem contar o documento principal. Rede, cache e compressão em produção variam. Ainda não há medidas de campo, teste físico em Safari/iOS ou validação de conversão.

## Planos, simulação e dúvidas comerciais

A página planos.html usa os três artigos existentes. Ao alterar preços, atualize os atributos data-initial e data-month em centavos, o texto dos cartões, a tabela, a simulação inicial do Profissional e as respostas correspondentes. A conta em js/pricing.js soma criação e 12 mensalidades, sem despesas externas. Os totais são R$ 1.755,80, R$ 2.735,80 e R$ 4.155,80. A contagem de 2,6 s apresenta a composição do custo. O valor real fica no HTML. O seletor de necessidades sugere um plano e a calculadora permite comparar qualquer plano independentemente.

A FAQ tem 19 perguntas em três temas. A proposta deve especificar limites e prazo de suporte, domínio e hospedagem, eventuais tarifas por pedido, meios e datas de pagamento, cancelamento, prazo de entrega, revisões, responsabilidades pelos materiais, titularidade e entrega de arquivos. Confirmar essas condições com Gustavo antes de publicar.

Validação histórica local no caminho /site-on-portfolio/ em Chromium nas larguras 320, 390, 768, 1024 e 1440 px. Foram verificados os três totais, a pré-seleção, os cinco objetivos, a orientação personalizada, a busca da FAQ, o teclado, a prévia e a URL interceptada do WhatsApp. Sem envio, erros de console ou transbordamento horizontal da página. A tabela permite rolagem própria. O contador não repetiu ao voltar à seção e parou ao ativar movimento reduzido. Axe-core não encontrou violações nas seções de planos e dúvidas em 320 e 1440 px. O script adicional transferiu aproximadamente 6,7 kB no servidor local, sem biblioteca externa. Medições de produção dependem da publicação.

## Restauração visual e navegação

A identidade cromática, fontes e animações do commit f4bdcbd foram recuperadas. A galeria conserva os 20 projetos e o briefing rápido/completo da versão comercial. Cada página tem canonical próprio e é listada no sitemap. A calculadora anima o valor anual real até o custo de desenvolvimento em 2,6 s, sem sugerir desconto fictício. Respeita a preferência por movimento reduzido.

### Validação desta restauração

- Chromium: 6 páginas principais x 5 larguras (320, 390, 768, 1024, 1440) x 2 temas = 60 verificações, sem transbordamento horizontal ou exceção JavaScript.
- Interações verificadas: carrossel, prévias de projetos e serviços, busca, recomendação de plano, contagem descendente, cálculo, formulário com plano pré-selecionado, FAQ, navegação móvel, redirecionamento de âncora e preferência de movimento reduzido.
- Validação das referências locais e IDs nas 26 páginas, sem links locais ausentes ou IDs duplicados. O teste não envia pedidos reais ao WhatsApp.
- Ao atualizar preços, preservar os valores de referência e a separação entre desenvolvimento, manutenção e despesas externas. Não prometer desconto nem retorno financeiro sem evidência.

### Correção de execução das animações (30/12)

- A escultura 3D inicia diretamente na abertura, como no código original. O canvas oculto antes era observado por IntersectionObserver, mas nunca entrava no viewport.
- Os arquivos CSS e JS passaram a usar a mesma versão na URL para evitar a combinação de scripts antigos com o HTML multipágina.
- CSS de animação original preservado integralmente; WebGL real validado com contagem de frames e poses em desktop e mobile. A troca de destaques avançou automaticamente, as capturas rolantes carregaram nos dois dispositivos e os loops de galeria, etapas e retrato animaram.
- O site continua a respeitar a preferência do dispositivo por reduzir movimento. Sem WebGL, mantém o pôster animado original.

### Preferências de movimento

O site respeita o sistema até o visitante escolher uma preferência própria. O aviso **Ativar animações** aparece quando há redução de movimento; a opção é guardada apenas para o portfólio, sem modificar o dispositivo. O link `?motion=on` ativa, `?motion=off` reduz, e `?motion=system` restaura a configuração original. Os controles no rodapé permitem alternar.
