# Contribuindo

Rode lint, typecheck, testes, cobertura, fuzz e mutação antes de propor mudança. Toda regra nova entra com teste. Nunca inclua documento, imagem ou dado real de menor em teste ou issue.

## Mensagens de commit

Conventional Commits em português: `feat:`, `fix:`, `docs:`,
`test:`, `refactor:`, `chore:` e `perf:`, com escopo quando ajudar,
por exemplo `fix(interface): foco visível no botão principal`.
Mudança que quebra compatibilidade marca `!` e explica no corpo.
Refatoração de comportamento existente nasce protegida por teste de
caracterização que fixa o comportamento atual antes da mudança.
