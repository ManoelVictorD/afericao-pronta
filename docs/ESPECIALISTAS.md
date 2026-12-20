# Especialistas por disciplina: afericao-pronta (ESP-01 a ESP-21)

Camada de especialistas aplicada no nascimento e verificada no nascimento em 20/12/2026. Numeração conferida contra o ROSTER oficial em 19/12/2026: cada código abaixo é o departamento do ROSTER, sem disciplina inventada. Cada disciplina tem veredito e evidência na mesma linha, na cadeia referência, decisão e evidência, amarrada a artefato executável ou documento conferível deste repositório. Departamento reprovado corrige na mesma frente até aprovar; nenhum veredito é menção solta.

| Especialista | Disciplina | Veredito | Evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | Guia da ANPD de 09/12/2026 com autodeclaração vedada e prazos de 2027, fonte datada em `scripts/frescor-dados.json`, frescor reprovando vencimento em `scripts/check-frescor.mjs` e produto em `docs/PRODUTO.md` |
| ESP-02 | Arquitetura de software | PASSA | núcleo puro em `src/lib/afericao.js` compartilhado entre interface e servidor, decisão registrada em `docs/ARQUITETURA.md` e `docs/adr/0001-registro-de-decisoes.md` |
| ESP-03 | UX/UI/design system | PASSA | identidade de portaria de idade com tokens em `src/styles.css`, estados nomeados em `docs/DESIGN.md`, screenshots desktop, tablet e celular com baseline versionada e zero overflow |
| ESP-04 | Front-end | PASSA | `src/main.js` sem monolito e sem innerHTML, CSP no HTML, console silencioso por `scripts/console-check.mjs`, build Vite no CI |
| ESP-05 | Back-end/API | PASSA | contrato em `docs/API.md`, servidor em `src/server.mjs`, respostas 404 cruzado e 403 por papel provadas por HTTP adversarial em `tests/servidor.test.js`, carga em `tests/carga.k6.js` |
| ESP-06 | Dados/BI | PASSA | dicionário em `docs/DICIONARIO-DE-DADOS.md`, trilha de auditoria encadeada por hash e frescor da fonte vigiado por script |
| ESP-07 | Mobile/PWA | PASSA | manifest e service worker em `public/`, viewport celular 390x844 no QA visual e `docs/MOBILE.md` |
| ESP-08 | Desktop | N/A | sem app desktop: superfície inexistente, produto é web e servidor local |
| ESP-09 | IoT/embarcados | N/A | sem firmware nem hardware: superfície inexistente |
| ESP-10 | Cloud/DevOps/SRE | PASSA | workflows por SHA com actions.lock, Dependabot com cooldown, Pages publicado, SLO em `docs/SLO.md` e rollback em `docs/ROLLBACK.md` |
| ESP-11 | Segurança ofensiva | PASSA | HTTP adversarial, credenciais e antecipatórios na suite, canário A49 plantado sem acesso, `docs/TESTE-ADVERSARIO.md` |
| ESP-12 | Segurança defensiva/AppSec | PASSA | scanners no CI (CodeQL, Semgrep, Gitleaks, Trivy, TruffleHog, zizmor), normalização campo a campo, cabeçalhos, teto de corpo, documento nunca recebido e padrão file-system-race provado com regressão em `tests/file-system-race.test.js` |
| ESP-13 | Privacidade/LGPD/governança de IA Aplicada | PASSA | minimização, prova mínima sem documento, plataformas fictícias na demo, exportação e purga por tenant em `PRIVACY.md` e `tests/servidor.test.js` |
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
