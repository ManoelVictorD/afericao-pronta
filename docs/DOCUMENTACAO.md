# Como a documentação se organiza: Aferição Pronta

Quatro modos, sem misturar modos na mesma página, no espírito do
Diátaxis. Cada documento existente mora em um modo só.

## Tutorial: aprender fazendo

O caminho de primeira vez do `README.md`: instalar ou abrir a
demonstração e ver o resultado em minutos. Quem segue o tutorial não
precisa decidir nada no caminho.

## Guia de tarefa: fazer uma coisa

Guias curtos por tarefa em `docs/`, como operação em
`docs/RUNBOOK.md`, recuperação em `docs/ROLLBACK.md` e publicação em
`docs/RELEASE.md`. Cada guia resolve uma tarefa e para.

## Referência: consultar o fato

Contratos, dicionário de dados, matriz de testes e decisões em
`docs/`, mais `CHANGELOG.md` no formato Keep a Changelog e
`SUPPORT.md` para onde pedir ajuda. Referência descreve, não ensina.

## Explicação: entender o porquê

Produto, arquitetura, modelo de ameaças e especialistas por
disciplina em `docs/`: o raciocínio por trás das escolhas, com fonte
e data quando a regra vem de fora.

## Regras da casa

Exemplo citado precisa rodar como está escrito. Link relativo
quebrado reprova no CI pela conferência de links. Captura de tela da
interface mora no `README.md` e é refeita quando a interface muda.
Documentação acompanha a versão publicada: mudança de comportamento
sem mudança de documento é defeito.

## Índice Diátaxis dos documentos existentes (2026-12-23)

Cada documento abaixo existe neste repositório e mora em um modo só. Modo sem documento próprio fica registrado como ausente, sem conteúdo inventado para preencher.

### Tutorial

- [README.md](../README.md)

### Guia de tarefa

- [CONTRIBUTING.md](../CONTRIBUTING.md)
- [SUPPORT.md](../SUPPORT.md)
- [docs/MOBILE.md](MOBILE.md)
- [docs/RELEASE.md](RELEASE.md)
- [docs/ROLLBACK.md](ROLLBACK.md)
- [docs/RUNBOOK.md](RUNBOOK.md)

### Referência

- [CHANGELOG.md](../CHANGELOG.md)
- [SECURITY.md](../SECURITY.md)
- [PRIVACY.md](../PRIVACY.md)
- [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md)
- [docs/API.md](API.md)
- [docs/ARQUITETURA.md](ARQUITETURA.md)
- [docs/DATASET-CARD.md](DATASET-CARD.md)
- [docs/DESIGN.md](DESIGN.md)
- [docs/DICIONARIO-DE-DADOS.md](DICIONARIO-DE-DADOS.md)
- [docs/DOCUMENTACAO.md](DOCUMENTACAO.md)
- [docs/MATRIZ-TESTES.md](MATRIZ-TESTES.md)
- [docs/MODEL-CARD.md](MODEL-CARD.md)
- [docs/PERFORMANCE.md](PERFORMANCE.md)
- [docs/SLO.md](SLO.md)
- [docs/TESTES-ADVERSARIAIS-IA.md](TESTES-ADVERSARIAIS-IA.md)
- [docs/TESTES.md](TESTES.md)
- [docs/architecture.md](architecture.md)

### Explicação

- [THREAT-MODEL.md](../THREAT-MODEL.md)
- [docs/ARSENAL-2026-12-19.md](ARSENAL-2026-12-19.md)
- [docs/AUDITORIA-ESPECIALIZADA.md](AUDITORIA-ESPECIALIZADA.md)
- [docs/ESPECIALISTAS.md](ESPECIALISTAS.md)
- [docs/INCIDENT-RESPONSE.md](INCIDENT-RESPONSE.md)
- [docs/MODELO-DE-AMEACAS.md](MODELO-DE-AMEACAS.md)
- [docs/PRODUTO.md](PRODUTO.md)
- [docs/TESTE-ADVERSARIO.md](TESTE-ADVERSARIO.md)
- [docs/adr/0001-registro-de-decisoes.md](adr/0001-registro-de-decisoes.md)
