# Site.on · plano e inventário
Base e restauração em 4aff20c, branch codex/siteon-motion-refresh. Comparação com f4bdcbd e inspeção pública em 390 e 1440. Preservar páginas, contatos, preços e prévias. Aceite em Chromium entre 320 e 1920, navegação por teclado, zero falhas essenciais, movimento opcional e imagens comparáveis. Medir Lighthouse mobile antes e depois e conferir Pages.

## Base
- Ao entrar, logo 850 ms, título 860 ms e brilho 5 s, luz 8 s, órbita 9 s e pôster 8 s via CSS. WebGL usa RAF, arraste e setas, com limite de 15 ou 32 quadros/s.
- Carrossel em 42% de visibilidade, relógio CSS e tour 7 s, troca líquida WebGL2 770 ms, flutuação 5 s, vapor 5 s, inclinação 6 s, faixa 42 s. Foco e ponteiro interrompem avanço, faltava pausa permanente.
- Botões com reflexo 5,5 s e onda 600 ms. Revelação única por IntersectionObserver 680 ms, retrato 1 s, filtros por deslocamento, progresso por scroll, valores descendentes 1,7 s e mensagem do formulário por Web Animations.
- Menu 280 ms sem contenção de foco. Indicador fixo. Preferência local em motion-preference.js.

## Intervenções previstas
Sequenciar palavras e cards, suavizar navegação e FAQ, compactar cabeçalho, permitir pausa e rolagem horizontal, modular luz e profundidade pelo ponteiro, reduzir trabalho fora da tela, ajustar resolução e cadência. Transições de página nativas onde suportadas. Validar o modo reduzido e o retorno à galeria.

## Implementação e medidas
- Palavras do hero 540 ms, intervalo de 65 ms. Profundidade da arte até 6% durante a saída em navegadores com timeline de rolagem.
- Navegação com marcador de 320 ms, cabeçalho compacto após 48 px, menu com foco contido, Escape e fechamento externo. Transição nativa entre documentos de 180 ms.
- Cards e chamadas entram uma vez em 440 ms, intervalo de 55 ms. Mouse controla luz e rotação até 2 graus. Faixa de projetos recentes usa roda, teclado ou toque. Filtros em 260 ms.
- Pausa dos destaques independente de hover e foco. Cálculo com troca em 220 ms, FAQ de 320 ms onde houver suporte a interpolate-size, feedback de campos em 180 ms. Preferência reduzida desliga as transições.
- Malha WebGL adaptativa, teto de 380 ou 1024 px e intervalo mínimo de 65 ou 15 ms. O intervalo não garante FPS.
- Lighthouse mobile no Chromium local com SwiftShader, execução única por versão. Performance 44 → 58, acessibilidade 100 → 100, LCP 4,36 → 4,36 s, CLS 0,0004 → 0,0067. Tempos de bloqueio variaram muito, com tarefas longas na galeria e na escultura. Metas de LCP e desempenho pendentes. Sem INP de campo.
