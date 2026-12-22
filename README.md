# Site.on — portfólio de Gustavo Dias

Site estático para GitHub Pages. Sirva a raiz com `python3 -m http.server 8080` e abra `http://localhost:8080/`. Dispensa build.

## Manutenção

- Os 17 exemplos estão em `index.html`. A ordem dos artigos define a ordem da vitrine. Os quatro primeiros alimentam os destaques. Ao trocar o primeiro, atualize também a prévia e a legenda iniciais.
- Cada artigo inclui o nicho em `data-category`, a captura real em `img/live/`, texto, recursos e links públicos. Atualize os dois links do artigo juntos. Use WebP de 1020 × 627 px.
- A busca em `js/gallery.js` combina palavras sem diferenciar acentos ou maiúsculas. As categorias vêm dos próprios artigos. Estilos da página inicial em `css/home.css`.
- `projetos.html` encaminha para a galeria principal. As páginas antigas em `projetos/` continuam disponíveis e usam `css/style.css` e `js/main.js`.

## Curadoria

Foram revisados 24 repositórios públicos. A seleção prioriza identidade visual, clareza da oferta e recursos que o visitante pode experimentar. Nenhum exemplo implica vínculo comercial.

Donuts Lovers usa a versão com montagem de pedido. Coach Max reúne consultoria e personal em uma única entrada, sem repetir a campanha Desafio 60 Max ou incluir a versão presencial sem Pages. Alfawali usa o catálogo com cotação. A Fly Academia abre diretamente em `dist/`. Os dois estúdios JL têm localizações e serviços distintos.

Ficaram fora da galeria o próprio portfólio, a página comercial da Site.on e a ferramenta de prospecção.
