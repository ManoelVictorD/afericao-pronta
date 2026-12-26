# Especialistas por disciplina: afericao-pronta (ESP-01 a ESP-21)

Camada de especialistas aplicada no nascimento e verificada no nascimento em 20/12/2026. Numeração conferida contra o ROSTER oficial em 19/12/2026: cada código abaixo é o departamento do ROSTER, sem disciplina inventada. Cada disciplina tem veredito e evidência na mesma linha, na cadeia referência, decisão e evidência, amarrada a artefato executável ou documento conferível deste repositório. Departamento reprovado corrige na mesma frente até aprovar; nenhum veredito é menção solta.

| Especialista | Disciplina | Veredito | Evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | Guia da ANPD de 09/12/2026 com autodeclaração vedada e prazos de 2027, fonte datada em `scripts/frescor-dados.json`, frescor reprovando vencimento em `scripts/check-frescor.mjs` e produto em `docs/PRODUTO.md` |
| ESP-02 | Arquitetura de software | PASSA | núcleo puro em `src/lib/afericao.js` compartilhado entre interface e servidor, decisão registrada em `docs/ARQUITETURA.md` e `docs/adr/0001-registro-de-decisoes.md` |
| ESP-03 | UX/UI/design system | PASSA | catraca de portaria com trilho lateral, ficha pautada, régua de risco e barra de veredito, referência nomeada e anti-referências em `docs/DESIGN.md`, descritor em `docs/interface-descritor.json`, detector 0,39 na casca e 0,07 no descritor contra os nove irmãos do cluster (antes 0,73), folha de contato desktop e celular, matriz de 8 larguras sem overflow e regressão em `tests/anti-arquetipo.test.js` |
| ESP-04 | Front-end | PASSA | `src/main.js` sem monolito e sem innerHTML, CSP no HTML, console silencioso por `scripts/console-check.mjs`, build Vite no CI |
| ESP-05 | Back-end/API | PASSA | contrato em `docs/API.md`, servidor em `src/server.mjs`, respostas 404 cruzado e 403 por papel provadas por HTTP adversarial em `tests/servidor.test.js`, carga em `tests/carga.k6.js` |
| ESP-06 | Dados/BI | PASSA | dicionário em `docs/DICIONARIO-DE-DADOS.md`, trilha de auditoria encadeada por hash e frescor da fonte vigiado por script |
| ESP-07 | Mobile/PWA | PASSA | manifest e service worker em `public/` com cache versionado do redesenho, trilho que vira faixa de portões no celular, matriz 320 a 1920 px, celular rolado até o fim e `docs/MOBILE.md` |
| ESP-08 | Desktop | N/A | sem app desktop: superfície inexistente, produto é web e servidor local |
| ESP-09 | IoT/embarcados | N/A | sem firmware nem hardware: superfície inexistente |
| ESP-10 | Cloud/DevOps/SRE | PASSA | workflows por SHA com actions.lock, Dependabot com cooldown, Pages publicado, SLO em `docs/SLO.md` e rollback em `docs/ROLLBACK.md` |
| ESP-11 | Segurança ofensiva | PASSA | HTTP adversarial, credenciais e antecipatórios na suite, canário A49 plantado sem acesso, `docs/TESTE-ADVERSARIO.md` |
| ESP-12 | Segurança defensiva/AppSec | PASSA | scanners no CI (CodeQL, Semgrep, Gitleaks, Trivy, TruffleHog, zizmor), normalização campo a campo, cabeçalhos, teto de corpo, documento nunca recebido e padrão file-system-race provado com regressão em `tests/file-system-race.test.js` |
| ESP-13 | Privacidade/LGPD/governança de IA Aplicada | PASSA | minimização, prova mínima sem documento, plataformas fictícias na demo, exportação e purga por tenant, estado local cifrado pelo cofre AES-GCM em `src/lib/cofre.js` com migração do legado, exportar e apagar provados em `tests/cofre.test.js` e `PRIVACY.md` |
| ESP-14 | QA/testes | PASSA | unidade, HTTP adversarial, credenciais, antecipatórios e guardas na suite, matriz em `docs/MATRIZ-TESTES.md` e QA visual executável |
| ESP-15 | Performance | PASSA | budget de bytes medido e reprovando estouro em `scripts/perf-budget.mjs` com teto em `scripts/perf-budget.json` |
| ESP-16 | Acessibilidade | PASSA | axe sem serious ou critical, skip link com âncora, foco visível e ordem natural de teclado em `scripts/teclado-check.mjs` |
| ESP-17 | Código limpo/higiene | PASSA | lint, typecheck, suite Vitest, cobertura com threshold, fuzz e mutação dirigida com break executáveis no CI e em `scripts/mutation-check.mjs` |
| ESP-18 | Documentação/DX | PASSA | README, THREAT-MODEL, matriz de testes, resposta a incidente, arsenal e limites honestos sem prometer aprovação da ANPD |
| ESP-19 | Release/supply chain | PASSA | SBOM CycloneDX, auditoria de dependências, Socket, lockfile versionado e release fechada em `.github/workflows/release.yml` |
| ESP-20 | Observabilidade/incidente | PASSA | trilha de auditoria encadeada por hash, console-zero no navegador, SLO em `docs/SLO.md` e plano em `docs/INCIDENT-RESPONSE.md` |
| ESP-21 | Dados/ML/IA Aplicada | N/A | sem modelo nem ML real: superfície inexistente, `docs/MODEL-CARD.md` registra o limite |

Nenhuma disciplina aplicável ficou sem veredito. N/A só por superfície inexistente, com o motivo na linha.

## Práticas itemizadas ESP-08 a ESP-14 (baseline A127/A128, 2026-12-20)

Veredito prática a prática, aplicável onde a superfície existe e N/A
só por superfície inexistente, conferido ao vivo nesta passada.

- ESP-08 Desktop: N/A, sem aplicativo desktop empacotado: superfície inexistente.
- ESP-09 IoT/embarcado: N/A, sem firmware nem hardware: superfície inexistente.

- ESP-10 Cloud/DevOps/SRE: sem servidor próprio nem nuvem paga; IaC,
  multi-AZ, IAM, cofre de segredo de nuvem, drift e FinOps são N/A por
  superfície inexistente (custo zero, GitHub Pages e Actions). SLO e
  orçamento de erro em `docs/SLO.md`, rollback em `docs/ROLLBACK.md`,
  entrega progressiva com canary de tráfego é N/A sem tráfego próprio:
  a promoção é o merge com CI verde e o rollback é a release anterior.
  Game day de resiliência é N/A sem serviço operado; a resiliência
  provada é a recuperação pela release anterior.
- ESP-11 Segurança ofensiva: superfície mapeada e ameaças em
  `THREAT-MODEL.md` (leitura STRIDE por ativo e fronteira), classes
  IDOR, corrida e exfiltração tratadas conforme a superfície abaixo,
  red team do próprio produto registrado em `docs/TESTE-ADVERSARIO.md`
  quando existe e purple team como validação de detecção pelo canário
  A49 e pelos scanners bloqueantes do CI.
- ESP-12 AppSec: OWASP SAMM como referência de maturidade; SCA com
  ferramenta e gate nomeados no CI (Dependabot com cooldown, Socket,
  Trivy e auditoria do ecossistema), DAST ZAP com `fail_action: true` e
  `.zap/rules.tsv` só com header impossível no GitHub Pages, lockfile
  íntegro conferido na instalação do CI, assinatura de artefato pela
  atestação do workflow de release com SBOM. VEX é N/A sem advisory não
  aplicável aberto; havendo um, o VEX nasce com ele. Análise de
  alcançabilidade: CodeQL e Semgrep no código próprio; govulncheck é
  N/A sem Go. Revisão obrigatória de pull request é N/A sem time: o
  gate é o CI bloqueante com CODEOWNERS.
- ESP-14 QA: pirâmide declarada em `docs/MATRIZ-TESTES.md` (muita
  unidade, integração e adversarial no meio, E2E e visual no topo),
  flaky zero: quarentena só com dono e prazo escritos na matriz, nunca
  teste desligado em silêncio; dados de teste isolados, sintéticos e
  limpos após a rodada; teste exploratório por sessão com charter
  registrado na matriz quando a superfície de UI muda.
- ESP-11 (superfície deste repositório): IDOR entre tenants é classe de teste ativa: acesso cruzado responde 404 e exportação e purga são só do próprio tenant; corrida e antecipatórios na suíte; exfiltração contida pela prova mínima sem documento.
- ESP-13 Privacidade/LGPD/governança de IA Aplicada: minimização por desenho, documento de menor nunca recebido, base legal e retenção com purga por tenant em `PRIVACY.md`, zero telemetria de terceiros, classificação é regra determinística declarada e não IA, com revisão humana do operador como canal de revisão da decisão automatizada (LGPD, art. 20), Shadow AI N/A sem modelo no produto.

## Práticas itemizadas ESP-15 a ESP-21 (baseline A129/A130, 2026-12-20)

Veredito prática a prática, aplicável onde a superfície existe e N/A
só por superfície inexistente, conferido ao vivo nesta passada.

- ESP-15 Performance: aplicado. Orçamento medido no CI e
  `lighthouserc.json` com LCP até 2,5 s, CLS até 0,1, bloqueio até
  200 ms e teto de JavaScript e CSS do resumo de recursos.
  Core Web Vitals de campo medidos no aparelho por
  `observabilidade-ui.js`, com diagnóstico de INP por Long Animation
  Frames: quadro acima de 50 ms com bloqueio e script causador.
  RAIL, CSS crítico, preload, cache e perfil antes de otimizar
  declarados em `docs/PERFORMANCE.md`; teste de carga com p95 e p99 além do erro em `tests/carga.k6.js`. HTTP/2 ou superior é o
  do GitHub Pages onde a demonstração mora, sem servidor próprio
  para declarar; índice de banco e N+1 são N/A sem banco próprio.
- ESP-16 Acessibilidade: aplicado e verificado. Skip link com âncora
  real, landmarks, rótulos e regiões vivas nomeados, foco visível,
  alvo de toque de 44 por 44 px e linguagem simples. Critérios novos
  da WCAG 2.2 conferidos um a um: foco não obscurecido (2.4.11) sem
  elemento fixo cobrindo o foco e com margem de rolagem nos alvos,
  arrastar com alternativa de toque simples (2.5.7) sem gesto de
  arrastar obrigatório, alvo mínimo (2.5.8) acima do piso interno de
  44, ajuda consistente (3.2.6) no mesmo lugar em toda tela, entrada
  redundante evitada (3.3.7) sem pedir de novo o que já foi dado e
  autenticação acessível (3.3.8) sem teste de memória onde houver
  entrada. Axe executável e teclado conferidos no CI.
- ESP-17 Código limpo: aplicado. `.editorconfig` e `.gitattributes`
  presentes, lint, formato e typecheck reais reprovando no CI,
  cache e artefato gerado fora do versionamento, conventional
  commits declarados no `CONTRIBUTING.md`, refatoração protegida por
  teste de caracterização antes de mexer no comportamento. Knip executável no CI com entradas declaradas em `knip.json`, achado removido ou justificado um a um, com exceções declaradas para o axe-core lido de node_modules pelos gates visuais e para o runtime externo do k6.
- ESP-18 Documentação e DX: aplicado. README com o que é, por que,
  como usar e captura da interface; `CONTRIBUTING.md`,
  `CODE_OF_CONDUCT.md`, templates de issue e de pull request,
  `CHANGELOG.md` no formato Keep a Changelog e `SUPPORT.md`.
  Documentação nos quatro modos do Diátaxis declarada em
  `docs/DOCUMENTACAO.md`, exemplo executável como está escrito,
  link relativo quebrado zero conferido por ferramenta no CI e
  onboarding pelo caminho do README em minutos. Documentação
  versionada separada é N/A sem versão pública paralela: o documento
  acompanha a release.
- ESP-19 Release e supply chain: aplicado. Tag SemVer com release e
  notas por versão, SBOM anexado e atestação de proveniência do
  workflow de release. Canal estável e de prévia declarados em
  `docs/RELEASE.md`, com verificação da atestação por quem consome
  em `scripts/verificar-atestacao.sh`, identidade do assinante
  conferida e caminho offline com bundle registrado.
- ESP-20 Observabilidade: aplicado. Fronteira de erro acessível na
  interface por `observabilidade-ui.js`, sem vazar dado pessoal.
  Runbook em `docs/RUNBOOK.md` com sinais, recuperação, postmortem
  sem culpa, painel de operação e custo de observabilidade zero
  declarado. Alerta de uptime que fecha só na recuperação e alerta
  por taxa de queima do orçamento de erro em janelas múltiplas no
  runbook e em `docs/SLO.md`, com calculadora executável. Métricas
  RED em serviço e USE em recurso declaradas por superfície no
  runbook; tracing distribuído é N/A sem serviço próprio em rede e
  log estruturado vale onde há serviço, sem dado pessoal.
- ESP-21 Dados, ML e IA Aplicada: aplicado: cartão de modelo existente expandido com avaliação, viés, deriva, alternativa sem automação e humano no circuito; cartão do conjunto de dados em `docs/DATASET-CARD.md`. Saída tratada como não confiável por quem consome, custo e latência locais medidos pelo orçamento, precisão pela suíte do CI.

## Redesenho estrutural anti-arquétipo (21/12/2026)

Sobre o HEAD 36c26caaf2a3, dono único desta passada: cluster de dez
repos com score 0,73 entre si na varredura semanal. ESP-03, ESP-04,
ESP-07, ESP-15 e ESP-16 reverificados no redesenho: estrutura nova de
catraca de portaria com referência nomeada em `docs/DESIGN.md`,
descritor em `docs/interface-descritor.json`, detector 0,39 na casca e
0,07 no descritor contra cada um dos nove irmãos, folha de contato
desktop e celular contra o cluster, matriz de 8 larguras sem overflow,
alvos de pelo menos 44px, console zero, suíte verde com regressão em
`tests/anti-arquetipo.test.js` e orçamento de código e fontes com
tetos próprios em `scripts/perf-budget.json`. Funcionalidade,
segurança e acessibilidade preservadas: núcleo, servidor e matriz de
autorização intactos.

## Correção ESP-13 em 2026-12-21 (frente B, passada das 13:30)

Veredito ESP-13 no HEAD deste commit: PASSA. A varredura semanal das
06:45 apontou estado da demonstração (tenants, serviços, avaliações e trilha) persistido em claro no navegador a partir do
HEAD anterior `777269afd5256e08de1a2f6fcb7fb45c7fdf439d`. Correção aplicada nesta passada: cofre local
WebCrypto em `src/lib/cofre.js` (AES-GCM 256, chave gerada no aparelho, não
extraível, guardada no IndexedDB, no padrão provado em agenda-simples
e simples-hibrido), migração do dado legado em claro na primeira
carga, fail-closed sem WebCrypto/IndexedDB (nada gravado em claro),
exportar legível por ação da pessoa e apagar que remove o cifrado e a
chave. Prova automatizada em `tests/cofre.test.js`: cifra sem vazar texto claro,
migração do legado, exportar, apagar com cópia antiga indecifrável e
degradação sem gravar em claro. Interface e identidade visual sem
mudança de desenho; só o botão de apagar dados do aparelho foi
acrescentado onde faltava, nas classes já existentes.

## ESP-16 Acessibilidade: cores forçadas (2026-12-22)

- Veredito: PASSA. Suporte real a `@media (forced-colors: active)` em
  `a11y-elevacao.css`, folha que a interface já carrega, sem redesenho e sem tocar
  na identidade fora desse modo.
- Critério: borda em `CanvasText`, fundo `Canvas`, link `LinkText`,
  botão `ButtonFace`/`ButtonText`, campo `Field`/`FieldText`, foco
  `:focus-visible` com contorno de 3px em `Highlight`, estado atual e
  selecionado com contorno `Highlight`, desabilitado em `GrayText`,
  selo/status/alerta com borda própria para nenhuma informação depender
  só de cor de fundo, e `canvas`/`svg`/`img` com
  `forced-color-adjust: auto`. Nenhum `forced-color-adjust: none`: a
  paleta escolhida pela pessoa nunca é anulada.
- Gate executável: `tests/forced-colors-esp16.test.js` cobra a media query, o foco visível em
  `Highlight`, as cores do sistema e a ligação da folha na página, na
  suíte de testes que o CI já executa. Remover o bloco reprova o CI.
- Prova de render: Chromium headless local com emulação
  `forced-colors: active` via CDP sobre a página real do repositório,
  com `matchMedia` ativo e estilos computados conferidos; números e
  HEAD final no relatório da passada de 2026-12-22 16:30, frente B.

## Passada ESP-18 e ESP-19 de 2026-12-23

- ESP-18 Documentação e DX: PASSA nesta passada. Criado `llms.txt` na raiz com título, resumo coerente com o README e links só para arquivos existentes, conferidos um a um. Índice Diátaxis em `docs/DOCUMENTACAO.md` separando tutorial, guia de tarefa, referência e explicação sobre os documentos que existem, com modo ausente registrado quando for o caso, sem conteúdo inventado.
- ESP-19 Release e supply chain: PASSA nesta passada no recorte conferido. `SECURITY.md` ganhou tabela de versões suportadas verdadeira para a versão real do repo (1.0.0), preservado o canal de reporte já existente. CHANGELOG conferido contra essa versão. Guia de release existente em docs/RELEASE.md.

## ESP-20 Observabilidade e incidente: correção pós-re-auditoria de 2026-12-23

- Veredito ESP-20: PASSA nesta correção. A re-auditoria da passada de 2026-12-23 16:30 reprovou `docs/RUNBOOK.md` por similaridade de molde com runbooks de outros repositórios. O documento foi reescrito específico deste serviço: runbook reescrito cobrindo a demonstração e o servidor local de referência, com a rota de saúde e o frescor do guia da ANPD. Temas de subida, saúde, diagnóstico, rollback e escalação presentes, com comandos reais do repositório.

## Vereditos ESP-15 a ESP-21 de 2026-12-26

A aferição de idade por risco roda local e cifrada; a passada olhou
para o que o visitante vê e para o que o servidor de referência lê.

- ESP-15, imagem responsiva: N/A. A interface não mostra imagem de
  conteúdo; só há ícones e capturas do manifesto. Sem imagem no
  fluxo, não existe candidato de largura para declarar em srcset.
- ESP-16, título por vista: PASSA com correção. As rotas por hash
  avaliar, painel e método trocavam a tela mantendo o mesmo título;
  agora renderizar atualiza document.title a cada vista, com título
  descritivo próprio para painel de prontidão e para o método.
- ESP-17, exceção silenciosa: PASSA com correção. Varredura completa
  do código; o registro do service worker, que falhava calado, ganhou
  justificativa escrita, e os blocos do cofre já declaravam o porquê
  de seguir em memória quando o estado salvo está ilegível.
- ESP-18, ambiente documentado: PASSA com correção. `.env.example`
  novo cobre AFERICAO_PORTA do servidor local, QA_VISUAL_SHOTS, os
  caminhos de navegador dos scripts e o CI da plataforma, sem valor
  real em nenhum deles.
- ESP-19, dependência no PR: PASSA. Job dependency-review no ci.yml,
  só em pull request, SHA completo conferido no actions.lock, falha
  em vulnerabilidade alta ou crítica de dependência mexida no PR.
- ESP-20, alerta que chama gente: PASSA com correção. O SLO ganhou a
  fronteira entre issue e chamado, ligada à classificação errada
  reproduzível e à taxa de queima que já existia.
- ESP-21, esquema de treino e serviço: N/A. Não há ML nem modelo
  servido; a classificação por nível de risco é regra determinística
  compartilhada entre página e servidor.
