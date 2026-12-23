# Auditoria especializada: Aferição Pronta (AUD-01 a AUD-09)

Auditoria de nascimento do lote de 20/12/2026, aprovado em 19/12/2026. Cada auditor reprova corrigindo na mesma passada e re-verificando. Veredito e evidência ficam na mesma linha da tabela, amarrados a artefato, teste, screenshot ou relatório executável deste repositório, nunca a menção solta.

| Auditor | Veredito | Evidência conferida |
|---|---|---|
| AUD-01 design e personalidade | PASSA | evidência: catraca de portaria redesenhada em 21/12/2026 contra o cluster de score 0,73: trilho lateral com portões numerados, ficha pautada sem cartões, régua de risco, barra de veredito, tipografia auto-hospedada OFL, referência nomeada em `docs/DESIGN.md`, detector 0,39 na casca e 0,07 no descritor contra os nove irmãos, folha de contato e matriz de 8 larguras olhadas, regressão em `tests/anti-arquetipo.test.js` |
| AUD-02 layout visual | PASSA | evidência: screenshot desktop 1440x900, tablet 768x1024 e celular 390x844 em `tests/visual-baselines/`, regressão visual com baseline versionada em `scripts/qa-visual.mjs` e `scripts/a11y-visual-check.mjs`, zero overflow horizontal e zero sobreposição ou corte nas telas-chave |
| AUD-03 UX e navegação | PASSA | evidência: roteiro de teclado em `scripts/teclado-check.mjs` verde com skip link, foco visível, movimento reduzido e ordem natural de tabulação; estados carregando, vazio, erro e sucesso exercitados no QA visual e nomeados em `docs/DESIGN.md` |
| AUD-04 acessibilidade e performance | PASSA | evidência: axe sem violação serious ou critical nos três viewports pelo gate `scripts/qa-visual.mjs`, contraste AA registrado em `docs/DESIGN.md` e budget de performance executável em `scripts/perf-budget.mjs` com teto em `scripts/perf-budget.json` reprovando estouro |
| AUD-05 front-end e código | PASSA | evidência: `src/main.js` abaixo do teto de monolito, sem innerHTML dinâmico com proibição no `eslint.config.mjs`, console silencioso provado por `scripts/console-check.mjs` com escuta de console e pageerror, suite Vitest e typecheck no CI |
| AUD-06 back-end e segurança | PASSA | evidência: servidor Node sem dependência de runtime em `src/server.mjs` com isolamento multi-tenant no servidor (cruzado responde 404, papel sem permissão responde 403), scrypt, comparação em tempo constante, sessão expirável e revogável, testes HTTP adversariais em `tests/servidor.test.js` e `tests/credenciais.test.js` |
| AUD-07 full-stack e contratos | PASSA | evidência: mesma lógica pura de `src/lib/afericao.js` roda na interface e no servidor, contrato em `docs/API.md`, testes de domínio, HTTP adversarial, credenciais e antecipatórios na suite, cobertura com threshold bloqueante e mutação dirigida com break em `scripts/mutation-check.mjs` |
| AUD-08 arsenal aplicado | PASSA | evidência: cadeia referência, decisão e evidência registrada em `docs/ARSENAL-2026-12-19.md` e na matriz de cobertura abaixo, com OWASP ASVS, NIST SP 800-63B, LGPD, WCAG 2.2 AA e hardening de GitHub Actions aplicados em código e teste, não só citados |
| AUD-09 revisão cética | PASSA | evidência: refutação conferida item a item contra o HEAD, limites honestos no README e em `docs/THREAT-MODEL.md` sem prometer aprovação da ANPD, documento e imagem nunca recebidos nem guardados, canário A49 plantado sem acesso e padrão file-system-race herdado e provado em `tests/file-system-race.test.js` |

## Matriz de cobertura do estudo diário

Cadeia referência -> decisão -> evidência de cada item do estudo aplicado a este repositório. Item contemplado já existia com prova; item inserido agora entrou nesta correção com código, teste e evidência na mesma passada. Nenhum item aplicável fica pulado: o que não se aplica é N/A por superfície inexistente, com motivo escrito.

| Referência estudada | Decisão neste repo | Evidência | Estado |
|---|---|---|---|
| CodeQL js/file-system-race (CWE-367, alerta 7 em `scripts/format-check.mjs`) | leitura só por descritor: openSync, fstatSync(fd), readFileSync(fd), closeSync, árvore com Dirent, sem checagem de nome antes de operar, em todos os scripts com o mesmo padrão | `tests/file-system-race.test.js` reprova qualquer checagem prévia por nome e executa format-check e zap-check de verdade | inserido agora |
| OWASP ASVS e Cheat Sheets (autenticação, sessão, autorização) | scrypt, sessão expirável e revogável, matriz de papéis e isolamento por tenant no servidor, fail-closed fora da demo | `tests/credenciais.test.js` e `tests/servidor.test.js` | contemplado |
| OWASP Top 10 (acesso quebrado, injeção, SSRF) | documento e imagem nunca recebidos, normalização campo a campo, sem innerHTML dinâmico, CSP e cabeçalhos | `tests/afericao.test.js`, `tests/elevacao-guard.test.js`, `eslint.config.mjs` | contemplado |
| NIST SP 800-63B (senhas e limitação de tentativas) | senha longa sem regra arbitrária de composição, limitação de tentativas e comparação em tempo constante | `tests/credenciais.test.js`, `src/server.mjs` | contemplado |
| LGPD, Lei 13.709/2018 (minimização, exportação, exclusão) | plataformas fictícias na demo, exportação e purga por tenant, minimização e prova mínima sem documento | `PRIVACY.md`, `tests/servidor.test.js` | contemplado |
| Guia de Aferição de Idade da ANPD (09/12/2026) | autodeclaração vedada em conteúdo proibido a menores, prazos 17/03/2027 e 18/03/2027 com frescor vigiado | `src/lib/afericao.js`, `tests/afericao.test.js`, `scripts/check-frescor.mjs` | contemplado |
| WCAG 2.2 AA (contraste, foco, teclado) | skip link, foco visível, movimento reduzido, axe reprovando serious e critical | `scripts/teclado-check.mjs`, `scripts/qa-visual.mjs` | contemplado |
| GitHub Actions hardening (SHA, permissões mínimas, cooldown) | actions fixadas por SHA com actions.lock, Dependabot com cooldown, scanners no CI | workflows do repositório e CI verde no HEAD | contemplado |
| Canarytokens (tripwire A49) | URL https do canário idêntica no README e no THREAT-MODEL, nunca acessada | trava canary-trava verde no CI | contemplado |
| ECA Digital, multa de até 10% com teto de R$ 50 milhões (análise de mercado de 18/12/2026) | fato datado no relatório de prontidão, sem inventar número além da fonte | `src/lib/afericao.js`, `docs/PRODUTO.md` | contemplado |

## Nascimento

Documento escrito no nascimento já no formato verificável: identificador do auditor, veredito e evidência na mesma linha, com a matriz de cobertura acima. O padrão contra file-system-race veio do modelo do mesmo tipo e é provado por regressão neste repositório.

## Correção AUD-04 de 2026-12-23: CLS do estado inicial

Erro encontrado pela auditoria especializada das 05:30: CLS acima do orçamento de 0,1 em nove das dez larguras, com fontes DIV.palco, FOOTER.registro e NAV.portoes. Causa raiz provada servindo o snapshot local: o HTML inicial trazia só um aviso de carregamento dentro do palco e a página inteira nascia depois, pelo JavaScript, empurrando o rodapé; a troca das fontes auto-hospedadas somava deslocamento menor. Correção na causa, sem mudar a identidade: estado inicial pré-renderizado no HTML com o mesmo conteúdo da rota inicial da demonstração, carregando como sobreposição fixa fora do fluxo removida no primeiro render, fontes principais pré-carregadas e folha `public/sem-js.css` para o conteúdo aparecer sem JavaScript. Regressão nomeada pelo erro em `tests/cls-estado-inicial.test.js`. Orçamento de bytes remedido e registrado em `scripts/perf-budget.json`, porque o HTML inicial maior troca bytes por estabilidade de layout.

CLS antes, pela evidência da auditoria, e depois, remedido localmente servindo a pasta da interface nas dez larguras: 320 px de 0,714 para 0,000; 390 px de 0,746 para 0,000; 430 px de 0,826 para 0,000; 768 px de 0,146 para 0,000; 1024 px de 0,145 para 0,000; 1280 px de 0,134 para 0,000; 1440 px de 0,079 para 0,000; 1920 px de 0,106 para 0,000; celular em paisagem de 0,315 para 0,000; tablet em paisagem de 0,150 para 0,000. Na mesma medição: overflow horizontal zero nas dez larguras, axe sem violação critical ou serious em 390, 768 e 1440 px, console sem erro real e conteúdo inicial presente sem JavaScript. AUD-04 volta a PASSA nesta correção.
