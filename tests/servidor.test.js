import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { criarServidor } from '../src/server.mjs';

// Integração HTTP real (porta efêmera em loopback): isolamento
// multi-tenant adversarial e autorização imposta no servidor.
const SENHAS = {
  'admin-alfa': 'senha-admin-alfa-teste',
  'operador-alfa': 'senha-operador-alfa-teste',
  'admin-beta': 'senha-admin-beta-teste',
};
const FLUXO_RUIM = {
  metodo: 'autodeclaracao', resultado: 'maioridade', liberouAcesso: true,
  guardouDocumento: false, guardouImagem: false, registrouProvaMinima: false,
  dadosColetados: ['data-nascimento-declarada'],
};
let base; let servidor;
beforeAll(async () => {
  ({ servidor } = criarServidor({ senhas: SENHAS }));
  await new Promise((resolve) => servidor.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${servidor.address().port}`;
});
afterAll(() => new Promise((resolve) => servidor.close(resolve)));
async function chamar(metodo, rota, { token, corpo } = {}) {
  const resposta = await fetch(`${base}${rota}`, {
    method: metodo,
    headers: { 'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  return { status: resposta.status, dados: await resposta.json(), cabecalhos: resposta.headers };
}
async function login(usuario) {
  const r = await chamar('POST', '/api/login', { corpo: { usuario, senha: SENHAS[usuario] } });
  expect(r.status).toBe(200);
  return r.dados.token;
}

describe('servidor SaaS público', () => {
  it('saúde mínima sem contagens e página pública do tenant', async () => {
    const saude = await chamar('GET', '/api/saude');
    expect(saude.dados).toEqual({ ok: true, servico: 'afericao-pronta' });
    const pub = await chamar('GET', '/api/publico/plataforma-alfa');
    expect(pub.status).toBe(200);
    expect(pub.cabecalhos.get('x-frame-options')).toBe('DENY');
    expect((await chamar('GET', '/api/publico/nao-existe')).status).toBe(404);
  });
  it('classifica e avalia sem autenticação e sem receber documento', async () => {
    const v = await chamar('POST', '/api/publico/classificar', {
      corpo: { tenantId: 'plataforma-alfa', servicoId: 'area-adulta-exemplo', fluxo: FLUXO_RUIM },
    });
    expect(v.status).toBe(200);
    expect(v.dados.veredito).toBe('nao-conforme');
    const cruzado = await chamar('POST', '/api/publico/classificar', {
      corpo: { tenantId: 'jogo-beta', servicoId: 'area-adulta-exemplo', fluxo: FLUXO_RUIM },
    });
    expect(cruzado.status).toBe(404);
  });
  it('login errado e rota protegida sem token', async () => {
    const errado = await chamar('POST', '/api/login', { corpo: { usuario: 'admin-alfa', senha: 'errada' } });
    expect(errado.status).toBe(401);
    expect((await chamar('GET', '/api/tenant/plataforma-alfa/avaliacoes')).status).toBe(401);
  });
});

describe('isolamento entre tenants (adversarial)', () => {
  it('admin de um tenant recebe 404 em tudo do outro', async () => {
    const token = await login('admin-alfa');
    for (const rota of ['servicos', 'avaliacoes', 'auditoria', 'exportar', 'relatorio']) {
      expect((await chamar('GET', `/api/tenant/jogo-beta/${rota}`, { token })).status).toBe(404);
    }
    expect((await chamar('DELETE', '/api/tenant/jogo-beta/excluir', { token })).status).toBe(404);
    expect((await chamar('POST', '/api/tenant/jogo-beta/servicos',
      { token, corpo: { nome: 'Invasor' } })).status).toBe(404);
    expect((await chamar('POST', '/api/tenant/jogo-beta/avaliacoes',
      { token, corpo: { servicoId: 'loja-do-jogo-exemplo', fluxo: FLUXO_RUIM } })).status).toBe(404);
  });
  it('operador lista e cria, mas não exporta, audita nem exclui', async () => {
    const token = await login('operador-alfa');
    expect((await chamar('GET', '/api/tenant/plataforma-alfa/avaliacoes', { token })).status).toBe(200);
    expect((await chamar('GET', '/api/tenant/plataforma-alfa/exportar', { token })).status).toBe(403);
    expect((await chamar('GET', '/api/tenant/plataforma-alfa/auditoria', { token })).status).toBe(403);
    expect((await chamar('DELETE', '/api/tenant/plataforma-alfa/excluir', { token })).status).toBe(403);
  });
  it('fluxo completo: serviço, avaliação, conclusão, relatório, exportação', async () => {
    const token = await login('admin-alfa');
    const servico = await chamar('POST', '/api/tenant/plataforma-alfa/servicos',
      { token, corpo: { nome: 'Fórum Novo (fictício)', publicoProvavel: 'adolescentes', interacaoSocial: true } });
    expect(servico.status).toBe(201);
    const aval = await chamar('POST', '/api/tenant/plataforma-alfa/avaliacoes',
      { token, corpo: { servicoId: servico.dados.servico.id, fluxo: FLUXO_RUIM } });
    expect(aval.status).toBe(201);
    const fim = await chamar('POST', '/api/tenant/plataforma-alfa/avaliacoes/concluir',
      { token, corpo: { id: aval.dados.avaliacao.id } });
    expect(fim.dados.avaliacao.estado).toBe('concluida');
    const rel = await chamar('GET', '/api/tenant/plataforma-alfa/relatorio', { token });
    expect(rel.status).toBe(200);
    expect(rel.dados.prazoAdaptacao).toBe('2027-03-17');
    expect(rel.dados.fonteData).toBe('2026-12-09');
    const exp = await chamar('GET', '/api/tenant/plataforma-alfa/exportar', { token });
    expect(exp.dados.tenant.id).toBe('plataforma-alfa');
    const aud = await chamar('GET', '/api/tenant/plataforma-alfa/auditoria', { token });
    expect(aud.dados.integridade.ok).toBe(true);
    expect(aud.dados.trilha.every((r) => r.tenantId === 'plataforma-alfa')).toBe(true);
  });
  it('logout revoga a sessão na hora', async () => {
    const token = await login('operador-alfa');
    expect((await chamar('POST', '/api/logout', { token })).status).toBe(200);
    expect((await chamar('GET', '/api/tenant/plataforma-alfa/avaliacoes', { token })).status).toBe(401);
  });
  it('corpo gigante e JSON inválido não derrubam o servidor', async () => {
    const grande = await fetch(`${base}/api/publico/classificar`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ tenantId: 'x', fluxo: '9'.repeat(70_000) }),
    });
    expect([400, 413]).toContain(grande.status);
    const invalido = await fetch(`${base}/api/publico/classificar`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: '{quebrado',
    });
    expect(invalido.status).toBe(400);
    expect((await chamar('GET', '/api/saude')).status).toBe(200);
  });
});

describe('purga isolada e limite público', () => {
  let relogio = Date.parse('2026-12-19T12:00:00-03:00');
  let base2; let servidor2; let estado2;
  beforeAll(async () => {
    ({ servidor: servidor2, estado: estado2 } = criarServidor({ senhas: SENHAS, agora: () => relogio }));
    await new Promise((resolve) => servidor2.listen(0, '127.0.0.1', resolve));
    base2 = `http://127.0.0.1:${servidor2.address().port}`;
  });
  afterAll(() => new Promise((resolve) => servidor2.close(resolve)));
  async function chamar2(metodo, rota, { token, corpo } = {}) {
    const resposta = await fetch(`${base2}${rota}`, {
      method: metodo,
      headers: { 'content-type': 'application/json',
        ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });
    return { status: resposta.status, dados: await resposta.json(), cabecalhos: resposta.headers };
  }
  it('purga de um tenant não apaga avaliação antiga do outro', async () => {
    const antiga = relogio - 400 * 86_400_000;
    for (const tenantId of ['plataforma-alfa', 'jogo-beta']) {
      estado2.avaliacoes.push({ id: `antiga-${tenantId}`, tenantId, ultimaEm: antiga, estado: 'pendente' });
    }
    const loginAlfa = await chamar2('POST', '/api/login', { corpo: { usuario: 'admin-alfa', senha: SENHAS['admin-alfa'] } });
    const purga = await chamar2('POST', '/api/tenant/plataforma-alfa/purgar', { token: loginAlfa.dados.token });
    expect(purga.dados.removidas).toBe(1);
    expect(estado2.avaliacoes.map((c) => c.id)).toContain('antiga-jogo-beta');
  });
  it('classificar tem teto por IP e tenant com Retry-After', async () => {
    let ultimo;
    for (let i = 0; i < 61; i += 1) {
      ultimo = await chamar2('POST', '/api/publico/classificar', {
        corpo: { tenantId: 'jogo-beta', servicoId: 'loja-do-jogo-exemplo', fluxo: FLUXO_RUIM },
      });
      if (i < 60) expect(ultimo.status).toBe(200);
    }
    expect(ultimo.status).toBe(429);
    expect(Number(ultimo.cabecalhos.get('retry-after'))).toBeGreaterThan(0);
    relogio += 61_000;
    const depois = await chamar2('POST', '/api/publico/classificar', {
      corpo: { tenantId: 'jogo-beta', servicoId: 'loja-do-jogo-exemplo', fluxo: FLUXO_RUIM },
    });
    expect(depois.status).toBe(200);
  });
});
