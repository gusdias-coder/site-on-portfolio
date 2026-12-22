# Site.on · Gustavo Dias

Portfólio estático em português, publicado pelo GitHub Pages a partir da raiz. Não há etapa de build, gerenciador de pacotes ou chave de API. Para testar localmente, execute `python3 -m http.server 8080` na raiz e abra [localhost:8080](http://localhost:8080/).

## Estrutura

- A página `index.html` traz todos os 17 artigos no HTML. Os quatro primeiros alimentam os destaques. Os títulos levam às páginas de detalhes e “Explorar projeto” abre a URL pública conferida. A rota antiga `projetos.html` encaminha à seção de destaques.
- `css/home.css` e as fontes locais em `fonts/` atendem à página inicial e às 17 páginas em `projetos/`. Os arquivos de licença estão junto às fontes.
- `js/gallery.js` controla filtros, navegação, apresentações, prévias e briefing. O formulário monta uma URL do WhatsApp após a ação do visitante. Os dados não são gravados pelo site. O envio é confirmado pelo visitante no WhatsApp.
- `js/sculpture.js` gera a malha da escultura e a iluminação em WebGL 2. A rotação pode ser controlada por arraste ou pelas setas. O desenho automático é suspenso com a seção fora da tela, em aba oculta e com diálogos abertos. O arquivo `img/knot.webp` serve como alternativa estática.
- `js/transition.js` faz a transição entre capturas no painel de destaques. Sem WebGL, a troca usa a imagem comum. As animações respeitam a preferência de movimento reduzido e há um botão de pausa.
- As prévias usam capturas reais do início das páginas. A largura do viewport original é 1360 em `img/live/` e 1200, 768 ou 390 em `img/devices/`. Os tamanhos de arquivo foram otimizados para exibição. A navegação circular no modo imersivo respeita a busca e os filtros.

## Reprodução automática

- A vitrine avança a cada sete segundos quando pelo menos 42% do painel está visível. A barra segmentada em `css/motion.css` controla o tempo de cada apresentação com `--duration`. Não há áudio.
- `js/motion.js` pausa a reprodução com a aba oculta, durante o toque, com o mouse sobre o painel, durante a navegação por teclado, ao abrir o menu móvel ou com diálogos abertos. O botão ao lado do contador e o da abertura alternam a preferência de movimento da página. A preferência inicial respeita o sistema.
- As faixas de projetos complementares aparecem só na galeria recolhida e sem filtros. Toque em uma miniatura para abrir o visualizador. Em Serviços, a animação percorre quatro capturas de Donuts Lovers.
- As demonstrações de rolagem são capturas reais de três telas de altura, não páginas incorporadas. Para substituir um destaque, inclua em `img/tours/` as versões `<nome-base>-wide.webp` e `<nome-base>-mobile.webp`, mantendo as proporções de 1360 × 2508 e 390 × 2532. Essas imagens só são solicitadas quando o painel está visível e em reprodução.
- Em aparelhos compatíveis, as esferas acompanham a inclinação. O site não pede permissão para sensores nem grava os dados. A experiência funciona sem o sensor.

## Conteúdo e manutenção

O catálogo foi selecionado entre 24 repositórios públicos. Donuts Lovers usa a versão com montagem de pedido, Coach Max reúne consultoria e treino presencial, Alfawali usa o catálogo de cotação e Fly Academia abre diretamente em `dist/`. Os dois estúdios JL ficam em cidades diferentes. A presença na galeria não indica vínculo comercial.

Para incluir um projeto, adicione um artigo seguindo os existentes, quatro capturas com o mesmo nome-base, uma página de detalhes e a URL canônica no sitemap. Se alterar os quatro destaques, revise o texto em `stories`, os estilos de cada slide e a imagem inicial. Atualize também os totais nos metadados e as referências dos serviços.

O endereço canônico é [gusdias-coder.github.io/site-on-portfolio/](https://gusdias-coder.github.io/site-on-portfolio/). Ao mudar de domínio, atualize as URLs absolutas do portfólio, os dados estruturados, o sitemap e o arquivo de robôs. O GitHub Pages serve este projeto em um subdiretório. A leitura de robots.txt pelos buscadores ocorre na raiz do host. Para facilitar a descoberta, o sitemap pode ser enviado ao Search Console.

## Verificação antes de publicar

1. Testar filtros combinados, busca sem acentos, estado vazio, restauração da lista e os quatro destaques.
2. Abrir as prévias, alternar entre os dispositivos e verificar setas, toque e Escape.
3. Conferir a referência e os recursos no briefing. A abertura do WhatsApp não deve enviar a mensagem automaticamente.
4. Conferir em tela estreita, desktop, movimento reduzido e com WebGL desativado.
5. Conferir links públicos, páginas internas e metadados de compartilhamento.
