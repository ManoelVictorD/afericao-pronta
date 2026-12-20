# Arquitetura

Núcleo puro em `src/lib/afericao.js` com classificação, avaliação, fila, relatório, auditoria e LGPD, e hash SHA-256 puro em `src/lib/hash.js`. Interface em `src/main.js` roda a mesma lógica no navegador com dados fictícios. Servidor em `src/server.mjs` impõe autenticação, papel e isolamento por tenant. Sem dependência de runtime, sem chamada externa e sem receber documento ou imagem.
