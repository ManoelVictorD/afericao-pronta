import { describe, expect, it } from 'vitest';
import {
  FONTE, avaliarFluxo, cadastrarServico, classificarRisco, concluirAvaliacao,
  estadoDemo, excluirTenant, exportarTenant, iguaisSeguro, normalizarFluxo,
  normalizarServico, normalizarTenant, pode, provaMinima, purgarAvaliacoesAntigas,
  registrarAuditoria, registrarAvaliacao, relatorioProntidao, resumo, sha256Hex,
  validarImportacao, verificarTrilha,
} from '../src/lib/afericao.js';

const AGORA = Date.parse('2026-12-20T12:00:00-03:00');
const RESTRITO = {
  nome: 'Área Restrita (fictícia)', publicoProvavel: 'misto',
  conteudoProibidoMenores: true, interacaoSocial: true,
};
const BOM = {
  metodo: 'estimativa-sem-guardar', resultado: 'maioridade', liberouAcesso: true,
  guardouDocumento: false, guardouImagem: false, registrouProvaMinima: true,
  dadosColetados: ['faixa-etaria'],
};

describe('fonte e classificação por risco', () => {
  it('fonte ANPD datada com prazos do Guia', () => {
    expect(FONTE.fonteData).toBe('2026-12-09');
    expect(FONTE.prazoAdaptacao).toBe('2027-03-17');
    expect(FONTE.inicioFiscalizacao).toBe('2027-03-18');
    expect(FONTE.fato).toContain('10%');
    expect(FONTE.fato).toContain('R$ 50 milhões');
  });
  it('conteúdo proibido a menores é crítico e veda autodeclaração', () => {
    const c = classificarRisco(RESTRITO);
    expect(c.nivel).toBe('critico');
    expect(c.metodosVedados).toEqual(['autodeclaracao']);
    expect(c.metodosAceitos).not.toContain('autodeclaracao');
    expect(c.motivos[0].codigo).toBe('conteudo-proibido');
  });
  it('níveis baixo, médio e alto por pontuação', () => {
    expect(classificarRisco({ nome: 'Blog', publicoProvavel: 'adultos' }).nivel).toBe('baixo');
    expect(classificarRisco({ nome: 'Fórum', publicoProvavel: 'adolescentes' }).nivel).toBe('medio');
    expect(classificarRisco({
      nome: 'Rede', publicoProvavel: 'adolescentes', interacaoSocial: true, dadoSensivel: true,
    }).nivel).toBe('alto');
    expect(classificarRisco(null).nivel).toBe('invalido');
    expect(classificarRisco({ nome: '' }).nivel).toBe('invalido');
  });
  it('normalização descarta campo sensível e limita texto', () => {
    const t = normalizarTenant({ nome: 'Plataforma X', tipo: 'jogo', senha: 'segredo', token: 'abc' });
    expect(JSON.stringify(t)).not.toMatch(/senha|token/);
    expect(normalizarTenant(null)).toBeNull();
    expect(normalizarTenant({ nome: 'x'.repeat(200) })).toBeNull();
    expect(normalizarServico({ nome: 'S', publicoProvavel: 'inventado' }).publicoProvavel).toBe('misto');
    expect(normalizarServico(null)).toBeNull();
    expect(normalizarFluxo({ metodo: 'magia', resultado: 'maioridade' })).toBeNull();
    expect(normalizarFluxo({ metodo: 'autodeclaracao', resultado: 'talvez' })).toBeNull();
    expect(normalizarFluxo(null)).toBeNull();
  });
});

describe('avaliação de fluxo', () => {
  it('autodeclaração em conteúdo proibido é não conforme', () => {
    const r = avaliarFluxo(RESTRITO, { ...BOM, metodo: 'autodeclaracao' });
    expect(r.veredito).toBe('nao-conforme');
    expect(r.sinais.map((s) => s.codigo)).toContain('autodeclaracao-vedada');
  });
  it('fluxo proporcional com prova mínima é conforme, sem prometer aprovação', () => {
    const r = avaliarFluxo(RESTRITO, BOM);
    expect(r.veredito).toBe('conforme');
    expect(r.roteiro.join(' ')).toContain('não é aprovação da ANPD');
  });
  it('guardar documento e imagem e coletar excesso viram risco ou pior', () => {
    const r = avaliarFluxo(RESTRITO, {
      ...BOM, guardouDocumento: true, guardouImagem: true, dadosColetados: ['cpf', 'rg'],
    });
    expect(r.veredito).toBe('nao-conforme');
    expect(r.sinais.map((s) => s.codigo)).toEqual(
      expect.arrayContaining(['documento-guardado', 'imagem-guardada', 'coleta-excessiva']));
  });
  it('inconclusivo liberado e menor liberado são graves', () => {
    expect(avaliarFluxo(RESTRITO, { ...BOM, resultado: 'inconclusivo' }).veredito).toBe('nao-conforme');
    expect(avaliarFluxo(RESTRITO, { ...BOM, resultado: 'menoridade' }).veredito).toBe('nao-conforme');
    expect(avaliarFluxo(RESTRITO, { ...BOM, resultado: 'menoridade', liberouAcesso: false }).veredito).toBe('conforme');
  });
  it('sem prova mínima e método fora do fluxo somam risco', () => {
    const r = avaliarFluxo(RESTRITO, { ...BOM, metodo: 'cartao-titular', registrouProvaMinima: false });
    expect(r.veredito).toBe('risco');
    expect(avaliarFluxo(null, BOM).veredito).toBe('invalida');
    expect(avaliarFluxo(RESTRITO, null).veredito).toBe('invalida');
  });
  it('autodeclaração fraca em risco alto sem conteúdo proibido', () => {
    const alto = { nome: 'Rede', publicoProvavel: 'adolescentes', interacaoSocial: true, dadoSensivel: true };
    const r = avaliarFluxo(alto, { ...BOM, metodo: 'autodeclaracao' });
    expect(r.sinais.map((s) => s.codigo)).toContain('autodeclaracao-fraca');
  });
  it('prova mínima é hash estável sem dado pessoal', () => {
    const p = provaMinima('plataforma-alfa', 'area', BOM, AGORA);
    expect(p).toHaveLength(16);
    expect(p).toBe(provaMinima('plataforma-alfa', 'area', BOM, AGORA));
    expect(sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    expect(iguaisSeguro('abc', 'abc')).toBe(true);
    expect(iguaisSeguro('abc', 'abd')).toBe(false);
    expect(iguaisSeguro('', '')).toBe(true);
  });
});

describe('fila, isolamento e LGPD', () => {
  it('matriz de papéis', () => {
    expect(pode('admin', 'auditoria:ler')).toBe(true);
    expect(pode('operador', 'auditoria:ler')).toBe(false);
    expect(pode('publico', 'afericao:classificar')).toBe(true);
    expect(pode('publico', 'avaliacao:listar')).toBe(false);
    expect(pode('admin', 'acao-inventada')).toBe(false);
  });
  it('cadastro, duplicidade, avaliação, deduplicação e conclusão', () => {
    const estado = estadoDemo(AGORA);
    expect(cadastrarServico(estado, 'nao-existe', { nome: 'X' }).ok).toBe(false);
    expect(cadastrarServico(estado, 'plataforma-alfa', { nome: '' }).ok).toBe(false);
    const novo = cadastrarServico(estado, 'plataforma-alfa', { nome: 'Fórum Novo (fictício)' });
    expect(novo.ok).toBe(true);
    expect(cadastrarServico(estado, 'plataforma-alfa', { nome: 'Fórum Novo (fictício)' }).motivo)
      .toBe('servico-duplicado');
    expect(registrarAvaliacao(estado, 'nao-existe', 'x', BOM, AGORA).ok).toBe(false);
    expect(registrarAvaliacao(estado, 'plataforma-alfa', 'nao-existe', BOM, AGORA).ok).toBe(false);
    // Serviço que só existe no outro tenant nunca é alcançável daqui.
    expect(registrarAvaliacao(estado, 'plataforma-alfa', 'loja-do-jogo-exemplo', BOM, AGORA).ok).toBe(false);
    expect(registrarAvaliacao(estado, 'jogo-beta', 'area-adulta-exemplo', BOM, AGORA).ok).toBe(false);
    expect(registrarAvaliacao(estado, 'plataforma-alfa', novo.servico.id, null, AGORA).ok).toBe(false);
    const a1 = registrarAvaliacao(estado, 'plataforma-alfa', novo.servico.id, BOM, AGORA);
    const a2 = registrarAvaliacao(estado, 'plataforma-alfa', novo.servico.id, BOM, AGORA + 1);
    expect(a1.duplicada).toBe(false);
    expect(a2.duplicada).toBe(true);
    expect(a2.avaliacao.ocorrencias).toBe(2);
    expect(concluirAvaliacao(estado, 'jogo-beta', a1.avaliacao.id, AGORA).ok).toBe(false);
    expect(concluirAvaliacao(estado, 'plataforma-alfa', a1.avaliacao.id, AGORA).ok).toBe(true);
    expect(concluirAvaliacao(estado, 'plataforma-alfa', 'aval-nao-existe', AGORA).ok).toBe(false);
  });
  it('relatório de prontidão com fonte, prazo e pendências', () => {
    const estado = estadoDemo(AGORA);
    const rel = relatorioProntidao(estado, 'plataforma-alfa', AGORA);
    expect(rel.fonteData).toBe('2026-12-09');
    expect(rel.diasAtePrazo).toBeGreaterThan(80);
    expect(rel.porNivel.critico).toBe(1);
    expect(rel.porVeredito['nao-conforme']).toBe(1);
    expect(rel.servicosSemAvaliacao).toContain('comunidade-exemplo');
    expect(relatorioProntidao(estado, 'nao-existe', AGORA)).toBeNull();
    expect(resumo(estado).naoConformes).toBe(1);
  });
  it('exportação isolada, exclusão e purga por tenant', () => {
    const estado = estadoDemo(AGORA);
    const exp = exportarTenant(estado, 'plataforma-alfa');
    expect(JSON.stringify(exp)).not.toContain('jogo-beta');
    expect(exportarTenant(estado, 'nao-existe')).toBeNull();
    estado.avaliacoes.push({ id: 'velha-beta', tenantId: 'jogo-beta', ultimaEm: AGORA - 400 * 86_400_000 });
    const removidas = purgarAvaliacoesAntigas(estado, AGORA, { tenantId: 'plataforma-alfa' });
    expect(removidas).toBe(0);
    expect(estado.avaliacoes.some((a) => a.id === 'velha-beta')).toBe(true);
    expect(purgarAvaliacoesAntigas(estado, AGORA, 365)).toBe(1);
    expect(excluirTenant(estado, 'jogo-beta')).toBe(true);
    expect(excluirTenant(estado, 'jogo-beta')).toBe(false);
  });
  it('trilha encadeada detecta adulteração', () => {
    const trilha = [];
    registrarAuditoria(trilha, { ator: 'admin', acao: 'x', tenantId: 'plataforma-alfa', detalhe: 'd' }, AGORA);
    registrarAuditoria(trilha, { ator: 'admin', acao: 'y', tenantId: 'plataforma-alfa', detalhe: 'e' }, AGORA + 1);
    expect(verificarTrilha(trilha)).toEqual({ ok: true, registros: 2 });
    trilha[0].detalhe = 'adulterado';
    expect(verificarTrilha(trilha).ok).toBe(false);
    expect(verificarTrilha('não é lista').ok).toBe(false);
    expect(verificarTrilha([])).toEqual({ ok: true, registros: 0 });
  });
  it('importação valida e reavalia, recusando trilha quebrada', () => {
    const estado = estadoDemo(AGORA);
    const exp = exportarTenant(estado, 'plataforma-alfa');
    const imp = validarImportacao(JSON.stringify({
      tenants: [exp.tenant], servicos: { 'plataforma-alfa': exp.servicos },
      avaliacoes: exp.avaliacoes, auditoria: [],
    }));
    expect(imp.tenants).toHaveLength(1);
    expect(imp.avaliacoes[0].veredito).toBe('nao-conforme');
    expect(validarImportacao('{quebrado')).toBeNull();
    expect(validarImportacao('x'.repeat(200_001))).toBeNull();
    expect(validarImportacao({ tenants: [] })).toBeNull();
    expect(validarImportacao(null)).toBeNull();
    expect(validarImportacao({
      tenants: [exp.tenant, exp.tenant],
    })).toBeNull();
    const trilha = [];
    registrarAuditoria(trilha, { ator: 'a', acao: 'b', tenantId: null, detalhe: 'c' }, AGORA);
    trilha[0].hash = 'f'.repeat(64);
    expect(validarImportacao({ tenants: [exp.tenant], auditoria: trilha })).toBeNull();
  });
  it('limites por tenant', () => {
    const estado = estadoDemo(AGORA);
    estado.servicos['plataforma-alfa'] = Array.from({ length: 200 }, (_, i) => ({ id: `s${i}`, nome: `S${i}` }));
    expect(cadastrarServico(estado, 'plataforma-alfa', { nome: 'Extra' }).motivo).toBe('limite-servicos');
    const estado2 = estadoDemo(AGORA);
    estado2.avaliacoes = Array.from({ length: 1000 }, (_, i) => ({
      id: `a${i}`, tenantId: 'plataforma-alfa', chave: `c${i}`, estado: 'concluida', ultimaEm: AGORA,
    }));
    expect(registrarAvaliacao(estado2, 'plataforma-alfa', 'comunidade-exemplo', BOM, AGORA).motivo)
      .toBe('limite-avaliacoes');
  });
});
