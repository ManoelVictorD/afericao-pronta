// Fuzzing (A46): entrada hostil nunca quebra, nunca fura a minimização
// e nunca faz autodeclaração vedada virar "conforme".
import {
  avaliarFluxo, estadoDemo, exportarTenant, normalizarFluxo,
  normalizarServico, normalizarTenant, registrarAuditoria,
  registrarAvaliacao, validarImportacao, verificarTrilha,
} from '../src/lib/afericao.js';
let seed = 20261220;
const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const ALF = 'abc019 .-/()@<>"\'\u0000áéç=+-';
const lixo = (m = 80) => Array.from({ length: Math.floor(rand() * m) }, () => ALF[Math.floor(rand() * ALF.length)]).join('');
const valor = () => {
  const r = rand();
  return r < 0.5 ? lixo() : r < 0.65 ? Math.floor(rand() * 1e9) - 5e8 : r < 0.75 ? null : r < 0.85 ? { nome: lixo(8) } : [lixo(8)];
};
let falhas = 0;
for (let i = 0; i < 2000; i += 1) {
  try {
    const estado = estadoDemo(1_765_000_000_000);
    const tenant = normalizarTenant({ id: lixo(20), nome: lixo(30), tipo: lixo(10), senha: lixo(12), token: lixo(20) });
    if (tenant && JSON.stringify(tenant).match(/senha|token/)) throw new Error('campo proibido no tenant');
    const servico = normalizarServico({ nome: lixo(30), publicoProvavel: lixo(10), senha: lixo(8) });
    if (servico && JSON.stringify(servico).match(/senha/)) throw new Error('campo proibido no serviço');
    const alvo = estado.servicos['plataforma-alfa'][0];
    const fluxo = {
      metodo: ['autodeclaracao', 'estimativa-sem-guardar', 'conta-verificada', 'cartao-titular'][i % 4],
      resultado: ['maioridade', 'menoridade', 'inconclusivo'][i % 3],
      liberouAcesso: rand() < 0.5, guardouDocumento: rand() < 0.3,
      guardouImagem: rand() < 0.3, registrouProvaMinima: rand() < 0.5,
      dadosColetados: [lixo(16), lixo(16)],
    };
    const resultado = avaliarFluxo(alvo, fluxo);
    if (fluxo.metodo === 'autodeclaracao' && resultado.veredito === 'conforme') {
      throw new Error('autodeclaração vedada virou conforme');
    }
    if (resultado.pontuacao >= 5 && resultado.veredito !== 'nao-conforme') {
      throw new Error('pontuação alta sem nao-conforme');
    }
    normalizarFluxo(valor());
    registrarAvaliacao(estado, 'plataforma-alfa', alvo.id, fluxo, 1_765_000_000_000 + i);
    registrarAvaliacao(estado, lixo(12), alvo.id, fluxo, 1_765_000_000_000);
    registrarAuditoria(estado.auditoria, { ator: lixo(20), acao: lixo(20), tenantId: 'plataforma-alfa', detalhe: lixo(80) }, 1_765_000_000_000 + i);
    if (!verificarTrilha(estado.auditoria).ok) throw new Error('trilha quebrou no fuzz');
    const exp = JSON.stringify(exportarTenant(estado, 'plataforma-alfa'));
    if (exp.includes('"senha"') || exp.includes('"token"')) throw new Error('exportou campo proibido');
    if (exp.includes('jogo-beta')) throw new Error('exportação vazou outro tenant');
    validarImportacao(valor());
    validarImportacao(lixo(300));
  } catch (e) { falhas += 1; console.error('FUZZ FALHOU:', e.message); }
}
if (falhas) { console.error(`FUZZ: ${falhas} falha(s)`); process.exit(1); }
console.log('FUZZ OK: 2000 iterações sem crash, sem furo de minimização e sem veredito indevido.');
