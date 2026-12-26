# SLO

Demonstração pública disponível no GitHub Pages com monitoramento de uptime. Classificação local responde sem rede. Erro de entrada responde com motivo nomeado, nunca com falha silenciosa.

## Alerta por taxa de queima

Objetivo de disponibilidade da demonstração: 99% das verificações
horárias no mês, orçamento de erro de 1%. Queima de 6 ou mais em
janela longa de 24 h com janela curta de 1 h é incidente; 3 ou mais
em 72 h com 6 h é correção priorizada; 1 ou mais em 30 dias com 72 h
revisa o orçamento. Cálculo executável em `scripts/taxa-de-queima.mjs` e regra completa
em `docs/RUNBOOK.md`.

## Alerta que chama gente, e o que não chama (2026-12-26)

Neste produto, pessoa só é acionada quando a demonstração pública cai
ou classifica errado de forma reproduzível, com impacto direto em quem
está aferindo a idade por nível de risco e uma correção ao alcance
(rollback ou ajuste da regra). A taxa de queima acima já marca o
incidente; este critério marca o chamado: queima rápida mais erro
visível para o visitante. Já falha única do uptime, guia da ANPD fora
do ar na fonte ou divergência visual menor viram issue registrada e
aguardam a revisão do orçamento, sem escalar para ninguém na hora.
Alerta sem ação nomeada não é alerta, é ruído.
