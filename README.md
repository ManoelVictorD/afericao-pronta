# Aferição Pronta

![Tela inicial em desktop, baseline visual versionada](tests/visual-baselines/desktop.png)

SaaS de aferição de idade por nível de risco para plataformas, jogos, redes sociais pequenas e e-commerces com acesso provável de criança e adolescente. Checkbox de idade não é aferição.

Demonstração: https://manoelvictord.github.io/afericao-pronta/

## A dor real (fonte e data)

O Guia de Aferição de Idade da ANPD, de 09/12/2026, veda a autodeclaração para conteúdo proibido a menores. A adaptação vai até 17/03/2027, a fiscalização começa em 18/03/2027 e a multa do ECA Digital chega a 10% do faturamento, com teto de R$ 50 milhões (`fonteData: '2026-12-09'` em `src/lib/afericao.js`, com frescor vigiado por `scripts/check-frescor.mjs`). Quem usa hoje só o checkbox "tenho mais de 18 anos" precisa de fluxo proporcional ao risco, sem virar depósito de documento de menor.

## O que o produto faz

- Classificação de cada serviço por nível de risco (crítico, alto, médio, baixo): conteúdo proibido a menores, público provável, interação social, compras e dado sensível, com motivos nomeados.
- Fluxo proporcional ao nível, com métodos aceitos e vedados. Autodeclaração em conteúdo proibido a menores é vedada e acende não conforme.
- Avaliação do fluxo em uso: método, resultado, retenção de documento e imagem e coleta além do necessário viram veredito conforme, risco ou não conforme, com sinais e peso.
- Prova mínima sem guardar documento: resultado, método, instante e hash. Documento e imagem nunca ficam armazenados.
- Fila de avaliações por serviço, com deduplicação e conclusão registrada, relatório de prontidão com fonte e data e distância até 17/03/2027.
- Trilha de auditoria encadeada por hash, exportação dos dados do tenant e retenção com purga isolada por tenant.
- Isolamento entre tenants imposto no servidor e provado em teste adversarial HTTP: admin de um tenant recebe 404 em tudo do outro.
- Nenhum veredito é aprovação da ANPD nem parecer jurídico. Releia o Guia e documente as decisões.

## Como rodar

```bash
npm ci
npm run dev        # interface local em 127.0.0.1
npm run server     # servidor SaaS local em http://127.0.0.1:4174/api/saude
```

No servidor, cada usuário tem senha própria por papel e tenant (`AFERICAO_SENHA_ADMIN_ALFA`, `AFERICAO_SENHA_OPERADOR_ALFA`, `AFERICAO_SENHA_ADMIN_BETA`). Na demonstração local sem variáveis, três senhas efêmeras distintas são geradas e mostradas no terminal. Produção e homologação são fail-closed sem as três variáveis.

## Testes e gates

```bash
npm run lint
npm run typecheck
npm test
npm run test:coverage
npm run fuzz
npm run mutation
npm run build
npm run perf-budget
npm run check:frescor
```

Console silencioso, axe e regressão visual em três viewports rodam no CI e pelos scripts `console-check`, `a11y-visual` e `qa:visual`.

## Segurança

Autorização por papel e isolamento por tenant no servidor, senha com scrypt e comparação em tempo constante, sessão com expiração e revogação, limite de tentativas de login e de classificação pública, corpo com teto, cabeçalhos de segurança, CSP, `security.txt`, Dependabot com cooldown, workflows com actions fixadas por SHA e `actions.lock`, Gitleaks e demais scanners no CI. Modelo de ameaças em `THREAT-MODEL.md`, matriz em `docs/MATRIZ-TESTES.md`, resposta a incidente em `docs/INCIDENT-RESPONSE.md`.

- **Canary token (A49):** https://4uud3xsxc00jdub92rclwph15.canarytokens.com/, tripwire de detecção (web bug, memo conforme o repositório). Se alguém acessar, o alerta chega ao e-mail do mantenedor. Nunca acessada por nós. A trava `canary-trava` confere a presença aqui e no THREAT-MODEL sem acessar a URL.

## Limites honestos

A página pública é demonstração com plataformas fictícias e estado no navegador. O servidor guarda estado em memória: produção pede banco com isolamento por tenant, HTTPS e senhas por ambiente. Os métodos sugeridos por nível são desenho deste produto, não exigência citada da ANPD. Nenhum documento, imagem ou dado de menor é recebido ou guardado.

## Licença

MIT. Veja `LICENSE`.

## Documentação

[como a documentação se organiza](docs/DOCUMENTACAO.md), [performance e orçamento](docs/PERFORMANCE.md), [runbook de operação](docs/RUNBOOK.md), [release e verificação de atestação](docs/RELEASE.md), [cartão do conjunto de dados](docs/DATASET-CARD.md) e [cartão do modelo](docs/MODEL-CARD.md).
