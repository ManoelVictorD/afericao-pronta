# Design: catraca de portaria

## Por que redesenhar

A varredura semanal de 21/12/2026 mediu score de semelhança 0,73
(REPROVA, limiar 0,70) deste repo contra cada um dos nove irmãos do
cluster: agente-paga-conta, alvara-oficial, cadunico-em-dia,
canal-oficial, idade-pronta, ipva-certo, jornada-confere,
pix-automatico-pronto e temporada-segura. O molde era cabeçalho no
topo com navegação horizontal, grade de cartões com sombra e raio
grande, carimbo inclinado de veredito e tipografia genérica de
sistema, só recolordido entre irmãos. A correção é estrutural, conforme
a baseline A140 a A147: recolorir não fecha, velocidade nunca justifica
molde e nenhum padrão de inteligência artificial é aceito.

## Identidade

O objeto assinatura é a catraca da portaria, porque o produto decide
quem passa, com qual prova e sem guardar documento. A estrutura nasce
desse objeto, não de um molde de página:

- Trilho lateral escuro e fixo no desktop, como o poste da catraca,
  com placa, desenho de três braços e os três portões numerados
  (01 Avaliar fluxo, 02 Painel da plataforma, 03 Método e fontes).
  No celular o trilho vira faixa superior com os três portões lado a
  lado, sem esconder navegação atrás de menu.
- Palco de vidro claro com ficha pautada contínua. Não há grade de
  cartões: o formulário é uma ficha com linhas de registro, rótulo de
  sinalização à esquerda e controle à direita no desktop.
- Régua de risco em quatro degraus crescentes (baixo, médio, alto,
  crítico) com ponteiro no nível do serviço escolhido. É o gráfico do
  produto: proporcionalidade visível antes de avaliar.
- Serviços como faixas de catraca, cada pista com barra lateral na cor
  do nível, nome em sinalização e métodos aceitos.
- Veredito como barra da catraca: abre a 34 graus em menta quando
  conforme, entreabre a 13 graus em alerta quando há risco e bloqueia
  na horizontal com listras quando não conforme ou inválido. A frase
  ao lado diz o que a barra fez, para o veredito não depender de cor.
- Painel com contador mecânico de catraca em faixa escura, tabelas
  como livro de registro e método como índice de capítulos numerados.

Tokens versionados em `src/styles.css`, sem hex fora de `:root`:
trilho ameixa `#24102e`, vidro `#e9ede8`, ficha `#fbfcf9`, coral de
sinal `#d64524`, menta de passagem `#14705f`, raio de 3px, sem sombra,
ritmo de 28px e palco de 1180px.

Tipografia auto-hospedada em subset latino, licença SIL Open Font
License 1.1, atribuição em `src/fonts/FONTES.md`: Noto Sans Display
Condensed ExtraBold para sinalização, títulos e números de portão;
Noto Serif para o corpo da ficha. O par inverte a hierarquia comum de
título serifado com corpo sem serifa dos irmãos e lê como placa de
portaria sobre ficha de registro. Fontes somam 49.096 bytes em três
arquivos woff2, abaixo do teto de 100 KB, com `font-display: swap` e
pilha de reserva declarada.

## Referências nomeadas e decisão por referência

Baseline A140 a A143. Referência sem licença declarada é repertório
visual e de estrutura, nunca cópia de código, texto ou composição.

| Referência | Decisão | Onde aparece |
| --- | --- | --- |
| David Heckhoff | Adaptado: objeto assinatura navegável, aqui a catraca como estrutura e não enfeite | Trilho, portões, barra de veredito |
| Ines Cherif | Adaptado: capítulos guiados curtos com cor como sistema de estado | Três portões, cores de nível e da barra |
| Henry Desroches | Adaptado: índice numerado e ritmo editorial de leitura | Portões 01 a 03 e capítulos do método |
| Bruno Arizio | Adaptado: tipografia como protagonista | Sinalização condensada em caixa alta, números grandes |
| Naresh Khatri | Adaptado: respiro e grade disciplinada sem cartão repetido | Ficha pautada e faixas com alinhamento único |
| Jay Perry | Rejeitado: narrativa longa de rolagem não serve a verificador de tarefa curta | Fluxo completo em uma ficha |
| Luis Bizarro | Rejeitado para este tipo: campo visual imersivo competiria com a decisão de risco | Sem cena decorativa |
| ITom | Adaptado: microinteração com retorno imediato e função | Barra gira ao avaliar, ponteiro da régua ao trocar serviço |
| GSAP ScrollTrigger | Rejeitado: sem rolagem narrativa, CSS basta e pesa menos | Transição da barra em CSS |
| Lenis | Rejeitado: rolagem suave artificial atrapalha ficha e tabela | Rolagem nativa |
| Three.js e OGL | Rejeitados: sem objeto 3D com função, WebGL seria peso sem retorno no celular | Desenho da catraca em SVG |
| oil-ui, superdesign-skill, ui-craft, designtaste | Consultadas como repertório; a skill interna de auditoria de interface manda sobre as externas | Este documento e os gates visuais |

Anti-referências: cabeçalho no topo com navegação horizontal, grade de
cartões KPI, carimbo inclinado, papel creme com Georgia, gradiente
roxo de produto de inteligência artificial, botão em pílula, sombra
suave de cartão, paleta Armadaine fora da Armadaine e qualquer molde
recolorido dos irmãos do cluster.

## Detector e folha de contato

Descritor versionado em `docs/interface-descritor.json`, no esquema do
detector `design-semelhanca-arquetipo` (A145), conferido contra a
interface entregue pela regressão `tests/anti-arquetipo.test.js`.

Scores medidos em 21/12/2026 contra os nove irmãos do cluster, todos
idênticos entre si por compartilharem o mesmo molde:

| Medição | Antes | Depois | Veredito |
| --- | --- | --- | --- |
| Casca extraída do HTML (`--irmaos`) | 0,73 | 0,39 | PASSA, abaixo da meta 0,55 |
| Descritor versionado contra cada irmão | sem descritor | 0,07 | PASSA |
| Sinais de padrão de IA no texto visível | PASSA | PASSA | sem travessão, sem clichê |

Folha de contato desktop e celular contra o cluster foi montada e
olhada como espectador na mesma passada: os irmãos abrem com faixa no
topo e cartões, este abre com trilho lateral escuro, título de
sinalização, régua em degraus e ficha pautada. Celular rolado até o
fim com captura do rodapé, sem tela vazia, corte ou sobreposição.
Evidência amarrada ao commit do redesenho; capturas versionadas em
`tests/visual-baselines/` e `public/screenshots/` atualizadas do mesmo
build.

## Responsividade, acessibilidade e estados

Matriz de larguras 320, 390, 430, 768, 1024, 1280, 1440 e 1920 px
executada no navegador real: zero rolagem horizontal, console zero e
nenhum alvo interativo abaixo de 44px, incluindo as caixas de marcação
de 44px como interruptores de portaria. Abaixo de 760px o trilho vira
faixa superior, a ficha empilha rótulo sobre controle e as faixas vão
para baixo da ficha, na ordem da tarefa.

Contraste AA nos textos, foco visível de 3px, skip link, portão atual
com `aria-current`, régua com `role="img"` e rótulo do nível, barra do
veredito decorativa com frase equivalente em texto, movimento reduzido
respeitado e conteúdo completo sem WebGL. Estados de carregando (barra
listrada com texto), vazio, erro e sucesso presentes e exercitados
pelos gates visuais. Sem travessão nem meia-risca no material visível,
com regressão executável.

## Orçamento

JavaScript e CSS do build dentro dos tetos do Lighthouse CI; fontes
auto-hospedadas de 49.096 bytes declaradas acima. O orçamento de bytes
de `scripts/perf-budget.json` separa código e fontes com tetos
próprios e reprova estouro em qualquer grupo, sem esconder custo fora
da medição.
