# Produto

Para plataforma, jogo, rede social pequena e e-commerce com acesso provável de criança e adolescente que precisam aferir idade pelo nível de risco até 17/03/2027, conforme o Guia da ANPD de 09/12/2026. Classificação por serviço, fluxo proporcional, prova mínima sem guardar documento, fila de avaliações, relatório de prontidão com fonte e data e auditoria. Não guarda documento, não decide pela ANPD e não substitui parecer jurídico.

## Produto, persona e métricas (ESP-01)

Jobs-to-be-done (JTBD): Quando preciso adequar o serviço ao Guia da ANPD, quero classificar o risco e aplicar a prova mínima proporcional, para ficar pronto sem guardar documento de ninguém.

Métrica North Star: Serviços classificados com fluxo proporcional e relatório de prontidão gerado com fonte e data.

Métrica de guarda: Nenhum documento é guardado e nenhuma decisão substitui a ANPD ou parecer jurídico.

Critério de aceite: fluxo principal funciona como documentado, com estados de erro claros, acessível por teclado com foco visível e movimento reduzido, e regressão coberta por teste automatizado no CI.

## Árvore de oportunidade e solução (ESP-01, baseline A131)

Método de Teresa Torres (Product Talk): resultado mensurável no topo, oportunidades do cliente no meio, soluções comparadas embaixo e teste de suposição antes de construir a próxima evolução.

Resultado: aumentar os serviços classificados com fluxo proporcional e relatório de prontidão gerado com fonte e data, que é a North Star registrada acima, antes do prazo de adaptação de 17/03/2027.

Oportunidades derivadas da dor documentada no README:

- Quem hoje usa só o checkbox de idade precisa de fluxo proporcional ao risco, e autodeclaração para conteúdo proibido a menores é vedada pelo Guia da ANPD.
- A saída fácil, pedir documento de todo mundo, transforma o serviço em depósito de documento de menor e cria o risco que a regra quer evitar.
- Cada serviço tem risco diferente, e tratar jogo, rede social pequena e e-commerce com a mesma régua erra nos dois sentidos.
- Sem relatório com fonte, data e distância até o prazo, a prontidão vira opinião em reunião, não evidência.

Soluções comparadas:

| Solução | Como ataca a oportunidade | Custo e risco | Decisão |
|---|---|---|---|
| Classificação por nível de risco com fluxo proporcional, prova mínima sem guardar documento e relatório de prontidão | Cada serviço recebe método aceito e vedado pelo seu risco, guardando só resultado, método, instante e hash | Métodos por nível são desenho deste produto, não exigência citada da ANPD; limite declarado | Adotada: prontidão proporcional sem virar depósito de documento |
| Checkbox de autodeclaração para todos os serviços | Zero fricção para o usuário | Vedado para conteúdo proibido a menores e acende não conforme na avaliação | Descartada: é o estado atual que o Guia reprova |
| Documento de identidade de todos os usuários, guardado no serviço | Prova forte para qualquer nível | Coleta além do necessário, guarda documento de menor e concentra risco de vazamento | Descartada: resolve aferição criando exposição maior que a dor |
| Parecer jurídico sob medida para cada serviço, sem ferramenta | Decisão humana especializada caso a caso | Não escala para fila de serviços, não gera trilha comparável e demora até o prazo | Descartada como rota única: parecer continua bem-vindo sobre o relatório, não no lugar dele |

Teste de suposição da próxima evolução (banco com isolamento por tenant em produção, hoje o servidor guarda estado em memória): hipótese declarada de que quem classifica vários serviços precisa da fila e do relatório sobrevivendo ao reinício para conduzir a adaptação até 17/03/2027 dentro do produto. Método barato antes de construir: acompanhar um serviço piloto classificando seus fluxos e registrar quantas avaliações ele refaz por perda de estado e quantas vezes pede o relatório anterior. Limiar declarado antes, como hipótese e não como fato: só priorizar o banco antes de qualquer método novo de aferição se a perda de estado fizer o piloto refazer avaliação ou abandonar a fila em uma semana de uso. Sem esse sinal, método e sinal novos valem mais.

## Classificação de Kano das funcionalidades (ESP-01, baseline A158)

Método de Kano e outros (1984): cada funcionalidade é classificada pelo efeito assimétrico de presença e ausência sobre a satisfação. Origem desta classificação: hipótese registrada com evidência do uso documentado no README, sem amostra de plataformas ou jogos; por isso nenhum coeficiente de satisfação ou de insatisfação é afirmado. Quando houver amostra, aplica-se o par de perguntas funcional e disfuncional e registram-se os coeficientes.

| Funcionalidade | Situação | Classe | Justificativa |
|---|---|---|---|
| Autodeclaração vedada acendendo não conforme em conteúdo proibido a menores | Existente | Obrigatória | Deixar passar o fluxo vedado pelo Guia reprova o produto no seu objeto central |
| Prova mínima sem guardar documento nem imagem | Existente | Obrigatória | Guardar documento de menor fere a guarda e cria o risco que a aferição proporcional evita |
| Classificação por nível de risco com motivos nomeados | Existente | Desempenho | Quanto mais claro o motivo de cada nível, mais defensável a decisão de fluxo |
| Relatório de prontidão com fonte, data e distância até 17/03/2027 | Existente | Desempenho | Quanto mais pronto para mostrar a quem cobra prontidão, menos retrabalho de evidência |
| Fila de avaliações por serviço com deduplicação | Existente | Atrativa | Quem classifica um serviço espera veredito; conduzir a fila inteira sem repetir avaliação surpreende |
| Trilha de auditoria encadeada por hash e exportação do tenant | Existente | Desempenho | Valor cresce com a completude da trilha quando a fiscalização perguntar |
| Isolamento entre tenants imposto no servidor | Existente | Obrigatória | Serviço de um tenant aparecendo para outro é vazamento inaceitável |
| Banco com isolamento por tenant e HTTPS em produção | Candidata | Obrigatória | Sem persistência, fila e relatório somem no reinício; incompleta, reprova o uso real em produção, conforme o teste de suposição acima |
| Novos métodos e sinais conforme o Guia e a fiscalização evoluírem | Candidata | Desempenho | Cada método real coberto melhora a proporcionalidade; entra com fonte e data |
| Alerta de prazo conforme a distância até 17/03/2027 encurta | Candidata | Atrativa | Agrada quem conduz a adaptação, sem ser esperado de um classificador |
| Selo de aprovado pela ANPD para exibir no serviço | Candidata | Reversa | Nenhum veredito é aprovação da ANPD; selo assim engana usuário e fiscalização; fora sem justificativa registrada |
| Tema visual do relatório por tenant | Candidata | Indiferente | Não muda risco, fluxo nem prontidão; fora do plano sem justificativa registrada |

Regra de decisão: funcionalidade obrigatória incompleta reprova o lançamento, mesmo com atrativas prontas. Indiferente e reversa não entram sem justificativa registrada neste documento.
