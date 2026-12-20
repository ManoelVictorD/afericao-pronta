# THREAT-MODEL: Aferição Pronta

## Ativos

Serviços classificados por tenant, fila de avaliações, vereditos e sinais, provas mínimas, trilha de auditoria, sessões e senhas dos usuários do servidor local. Na demonstração pública, tudo é fictício e fica no navegador. Nenhum documento, imagem ou dado de menor é ativo deste produto, por desenho.

## Ameaças e controles

| Ameaça | Controle | Teste ou evidência |
|---|---|---|
| Autodeclaração onde é vedada | Conteúdo proibido a menores classifica crítico, veda autodeclaração e acende não conforme | `tests/afericao.test.js` |
| Depósito de documento de menor | Guardar documento ou imagem acende sinal grave; prova mínima é só resultado, método, instante e hash | testes de fluxo, fuzz |
| Coleta além do necessário | Dados excessivos nomeados acendem sinal de minimização | testes de fluxo |
| Menor ou inconclusivo liberado | Resultado menoridade ou inconclusivo com liberação em conteúdo restrito é não conforme | testes de fluxo |
| Vazamento entre tenants | Usuário pertence a um tenant, acesso cruzado responde 404, exportação e purga só do próprio tenant | `tests/servidor.test.js`, fuzz |
| Escalada de papel | Matriz única `pode()`, operador não exporta, não audita, não exclui (403) | testes HTTP e de matriz |
| Força bruta de login | scrypt, comparação em tempo constante, custo uniforme sem enumeração, bloqueio após 5 falhas | `tests/credenciais.test.js` |
| Abuso da rota pública | Limite por IP e tenant com 429 e Retry-After, tetos de serviços e avaliações | testes de limite |
| Adulteração da auditoria | Trilha encadeada por hash SHA-256, verificação de elo e hash | testes de auditoria |
| XSS por dado informado | Sem innerHTML, estrutura com createElement e textContent, lint proíbe | guarda de elevação, ESLint |
| Segredo no repositório | Gitleaks, TruffleHog, secret scanning com push protection, senhas só por ambiente | CI e settings |
| Dependência ou action comprometida | Lockfile, Dependabot com cooldown de 7 dias, actions por SHA com actions.lock, zizmor, Socket, Trivy, Semgrep, CodeQL | CI |

## Cobertura por catálogo (A57-A64)

- A57 injeção: entrada normalizada campo a campo, sem SQL, sem HTML de dado, sem comando de shell com entrada.
- A58 autenticação: senha por usuário, papel e tenant, scrypt, sessão com expiração e revogação, fail-closed em produção.
- A59 autorização e isolamento: matriz no servidor, 404 cruzado, 403 de papel, provado por HTTP adversarial.
- A60 exposição de dados: saúde mínima sem contagens, auditoria só do tenant, exportação só do tenant, minimização na normalização e prova mínima sem documento.
- A61 SSRF: servidor e núcleo sem fetch para endereço informado, nenhuma URL de entrada é acessada.
- A62 abuso e negação de serviço: teto de corpo, limites por IP e tenant, tetos de fila e cadastro, timeouts nos workflows.
- A63 cadeia de suprimentos: lockfile, cooldown, SHA pinning, SBOM, scanners e Scorecard no CI.
- A64 registro e resposta: trilha encadeada, exportação, purga com retenção e plano em `docs/INCIDENT-RESPONSE.md`.

## Superfícies inexistentes (N/A justificado)

Sem pagamento real, sem envio de mensagem, sem consulta externa, sem upload de arquivo, sem banco na demonstração, sem documento ou imagem de menor e sem dado pessoal real. Cada N/A vale pela superfície inexistente, nunca por improbabilidade.

## Canário A49

- **Canary token plantado:** https://4uud3xsxc00jdub92rclwph15.canarytokens.com/, tripwire de detecção (web bug, memo conforme o repositório). Nunca acessada por nós. A trava `canary-trava` confere a presença aqui e no README sem acessar a URL.
