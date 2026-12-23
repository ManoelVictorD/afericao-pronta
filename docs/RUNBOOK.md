# Runbook da Aferição Pronta

Duas superfícies para operar: a demonstração pública no GitHub Pages e
o servidor local de referência em `src/server.mjs`, que escuta só em
127.0.0.1 na porta definida por `AFERICAO_PORTA` (4174 por padrão). A
classificação de risco por idade mora em `src/lib/afericao.js` e roda
sem rede; o cofre e o hash de evidência ficam em `src/lib/cofre.js` e
`src/lib/hash.js`. Regra que nunca se quebra em incidente: este sistema
não vira depósito de documento de menor, nem para depurar.

## Ligar e conferir em dois minutos

```bash
npm run server
curl -s http://127.0.0.1:4174/api/saude
```

A rota de saúde responde o estado do processo local. Para a
demonstração, `npm run build` seguido de `npm run preview` serve a
mesma interface que vai ao Pages. Se a porta estiver ocupada, suba com
outra: `AFERICAO_PORTA=4180 npm run server` e ajuste o curl.

## O que a saúde significa aqui

O SLO em `docs/SLO.md` pede 99% das verificações horárias da
demonstração no mês, com alerta por taxa de queima em janelas curta e
longa. Mas disponibilidade é só metade: a outra metade é a regra estar
de acordo com o Guia de Aferição de Idade da ANPD de 09/12/2026. O
campo `fonteData` em `src/lib/afericao.js` marca a data da fonte, e
`scripts/check-frescor.mjs` com `scripts/frescor-dados.json` reprova o
CI quando essa conferência vence. Frescor vermelho perto de
17/03/2027, fim da adaptação, é incidente de conformidade, não ruído.

## Sintomas e diagnóstico

- Classificação devolve nível inesperado para um cenário: monte o caso
  mínimo, rode `npm test` e leia a trilha de decisão de
  `src/lib/afericao.js`. Autodeclaração sozinha nunca aprova conteúdo
  proibido a menores; se aprovar, é defeito grave, pare a divulgação
  da demonstração até corrigir.
- Servidor local não sobe: confira porta ocupada, versão do Node e se
  o processo anterior ficou pendurado. Ele só escuta em loopback por
  desenho; expor na rede para testar é proibido.
- Erro de entrada sem motivo: o contrato é responder com motivo
  nomeado, nunca falha silenciosa. Reproduza com a entrada exata e
  corrija a validação, não a mensagem.
- Demonstração fora do ar com CI verde: olhe `uptime.yml` e a última
  execução de `pages.yml` antes de mexer em código.

## Mitigação e volta

Correção de regra sai com teste novo cobrindo o cenário que falhou.
Se uma publicação piorar a classificação, rollback pela release
anterior conforme `docs/ROLLBACK.md`, sem reescrever tag. Evidência
guardada pelo cofre não é apagada em reversão: ela é registro do que
foi decidido, e apagar registro em incidente destrói a auditoria.

## Escalação e contatos

O responsável é o mantenedor do repositório. Escala imediata, por
issue de alerta, quando: a regra aprova o que o guia veda, a fonte da
ANPD muda, ou aparece relato de dado de menor exposto. Este último
também abre o canal privado de `SECURITY.md` e a contenção vem antes
de qualquer explicação pública. Quem integra a aferição em produto
próprio recebe resposta com o cenário reproduzido, nunca com pedido de
documento real de criança ou adolescente para teste.
