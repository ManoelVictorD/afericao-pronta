import { describe, expect, it } from 'vitest';
import {
  avaliarFluxo, classificarRisco, estadoDemo, registrarAvaliacao,
} from '../src/lib/afericao.js';

// Antecipatórios: metamórfico, fronteira de pontuação, concorrência
// lógica na fila e dados extremos.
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

describe('antecipatórios', () => {
  it('metamórfico: acrescentar coleta mínima não muda o veredito conforme', () => {
    for (const dados of [[], ['faixa-etaria'], ['faixa-etaria', 'metodo']]) {
      expect(avaliarFluxo(RESTRITO, { ...BOM, dadosColetados: dados }).veredito).toBe('conforme');
    }
  });
  it('fronteira exata: 4 pontos risco, 5 não conforme', () => {
    const quatro = avaliarFluxo(RESTRITO, { ...BOM, guardouDocumento: true });
    expect(quatro.pontuacao).toBe(4);
    expect(quatro.veredito).toBe('risco');
    const cinco = avaliarFluxo(RESTRITO, { ...BOM, resultado: 'inconclusivo' });
    expect(cinco.pontuacao).toBe(5);
    expect(cinco.veredito).toBe('nao-conforme');
  });
  it('avaliações simultâneas iguais geram uma pendente com ocorrências', () => {
    const estado = estadoDemo(AGORA);
    const resultados = Array.from({ length: 10 }, (_, i) =>
      registrarAvaliacao(estado, 'plataforma-alfa', 'comunidade-exemplo', BOM, AGORA + i));
    expect(resultados.filter((r) => !r.duplicada)).toHaveLength(1);
    expect(resultados[9].avaliacao.ocorrencias).toBe(10);
  });
  it('dados extremos: texto gigante recusado, coleta gigante cortada', () => {
    expect(classificarRisco({ nome: 'x'.repeat(5000) }).nivel).toBe('invalido');
    const r = avaliarFluxo(RESTRITO, {
      ...BOM, dadosColetados: Array.from({ length: 500 }, (_, i) => `dado-${i}`),
    });
    expect(r.fluxo.dadosColetados.length).toBeLessThanOrEqual(12);
  });
  it('isolamento: mesmo fluxo em tenants diferentes não mistura filas', () => {
    const estado = estadoDemo(AGORA);
    registrarAvaliacao(estado, 'plataforma-alfa', 'comunidade-exemplo', BOM, AGORA);
    registrarAvaliacao(estado, 'jogo-beta', 'loja-do-jogo-exemplo', BOM, AGORA);
    expect(estado.avaliacoes.filter((a) => a.tenantId === 'plataforma-alfa')).toHaveLength(2);
    expect(estado.avaliacoes.filter((a) => a.tenantId === 'jogo-beta')).toHaveLength(1);
  });
});
