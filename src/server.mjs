// server.mjs: servidor SaaS local do Aferição Pronta (Node puro, sem
// dependência de runtime). Multi-tenant com isolamento no servidor:
// cada usuário autenticado pertence a UM tenant e um papel
// (admin/operador); o público só lê a página do tenant e classifica
// risco. Autorização é decidida AQUI, nunca só no cliente. Nenhum
// documento ou imagem é recebido ou guardado por este servidor.
//
// Uso: npm run server   (http://127.0.0.1:4174)
// Credencial POR USUÁRIO (papel + tenant), senhas DISTINTAS: demo
// local gera três efêmeras distintas; produção/homologação é
// fail-closed sem AFERICAO_SENHA_* (12+ caracteres, distintas), atrás
// de HTTPS. AFERICAO_ADMIN_SENHA compartilhada é recusada.
import { createServer } from 'node:http';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import {
  avaliarFluxo, cadastrarServico, classificarRisco, concluirAvaliacao, estadoDemo,
  excluirTenant, exportarTenant, normalizarTenant, pode,
  purgarAvaliacoesAntigas, registrarAuditoria, registrarAvaliacao, relatorioProntidao,
  verificarTrilha,
} from './lib/afericao.js';

const LIMITES_PUBLICOS = { classificar: { max: 60, janelaMs: 60_000 } };
const PORTA = Number(process.env.AFERICAO_PORTA ?? 4174);
const SESSAO_MS = 8 * 60 * 60 * 1000;
const LIMITE_CORPO = 64 * 1024;
const SENHA_MINIMA = 12;

export const USUARIOS = [
  { usuario: 'admin-alfa', papel: 'admin', tenantId: 'plataforma-alfa', variavel: 'AFERICAO_SENHA_ADMIN_ALFA' },
  { usuario: 'operador-alfa', papel: 'operador', tenantId: 'plataforma-alfa', variavel: 'AFERICAO_SENHA_OPERADOR_ALFA' },
  { usuario: 'admin-beta', papel: 'admin', tenantId: 'jogo-beta', variavel: 'AFERICAO_SENHA_ADMIN_BETA' },
];

/** @type {Map<string, string>} */
const AMBIENTES = new Map();
for (const apelido of ['producao', 'produção', 'production', 'prod', 'prd']) AMBIENTES.set(apelido, 'producao');
for (const apelido of ['homologacao', 'homologação', 'staging', 'qa', 'hml']) AMBIENTES.set(apelido, 'homologacao');
for (const apelido of ['desenvolvimento', 'development', 'dev', 'local', 'demo', 'teste', 'test']) AMBIENTES.set(apelido, 'desenvolvimento');

function validarSenhas(senhas) {
  for (const { usuario, variavel } of USUARIOS) {
    const senha = senhas?.[usuario];
    if (typeof senha !== 'string' || senha.length < SENHA_MINIMA) {
      throw new Error(`Senha de ${usuario} ausente ou curta: defina ${variavel} com ao menos ${SENHA_MINIMA} caracteres.`);
    }
  }
  if (new Set(USUARIOS.map(({ usuario }) => senhas[usuario])).size !== USUARIOS.length) {
    throw new Error('As senhas dos usuários devem ser distintas entre papéis e tenants.');
  }
  return Object.fromEntries(USUARIOS.map(({ usuario }) => [usuario, senhas[usuario]]));
}

/** Credenciais do ambiente, fail-closed (parcial é recusado sempre).
 * @param {Record<string, string | undefined>} [env] */
export function resolverConfiguracao(env = process.env) {
  if (env.AFERICAO_ADMIN_SENHA) {
    throw new Error('AFERICAO_ADMIN_SENHA (senha compartilhada) não é aceita: '
      + `defina ${USUARIOS.map((u) => u.variavel).join(', ')} com senhas distintas.`);
  }
  const bruto = String(env.AFERICAO_AMBIENTE ?? env.NODE_ENV ?? 'desenvolvimento').trim().toLowerCase();
  const ambiente = AMBIENTES.get(bruto);
  if (!ambiente) {
    throw new Error(`AFERICAO_AMBIENTE desconhecido ("${bruto}"): use desenvolvimento, homologacao ou producao.`);
  }
  const doAmbiente = Object.fromEntries(
    USUARIOS.map(({ usuario, variavel }) => [usuario, env[variavel]]),
  );
  const definidas = USUARIOS.filter(({ usuario }) => doAmbiente[usuario]).length;
  const exigeDoAmbiente = ambiente !== 'desenvolvimento';
  let senhas;
  let senhasGeradas = false;
  if (definidas === USUARIOS.length || definidas > 0 || exigeDoAmbiente) {
    senhas = validarSenhas(doAmbiente);
  } else {
    senhas = validarSenhas(Object.fromEntries(
      USUARIOS.map(({ usuario }) => [usuario, randomBytes(18).toString('base64url')]),
    ));
    senhasGeradas = true;
  }
  return { ambiente, senhas, senhasGeradas };
}

function hashSenha(senha, sal) {
  return scryptSync(String(senha), sal, 32).toString('hex');
}

export function criarUsuarios(senhas) {
  const validadas = validarSenhas(senhas);
  const usuarios = new Map();
  for (const { usuario, papel, tenantId } of USUARIOS) {
    const sal = randomBytes(12).toString('hex');
    usuarios.set(usuario, {
      usuario, papel, tenantId, sal, hash: hashSenha(validadas[usuario], sal),
    });
  }
  return usuarios;
}

/** @param {{ senhas?: Record<string, string>, agora?: () => number }} [opcoes] */
export function criarServidor({ senhas, agora = () => Date.now() } = {}) {
  const estado = estadoDemo(agora());
  const usuarios = criarUsuarios(senhas ?? Object.fromEntries(
    USUARIOS.map(({ usuario }) => [usuario, randomBytes(18).toString('base64url')]),
  ));
  const salFicticio = randomBytes(12).toString('hex');
  const hashFicticio = hashSenha(randomBytes(18).toString('base64url'), salFicticio);
  const sessoes = new Map();
  const tentativasLogin = new Map();
  const usoPublico = new Map();

  const auditar = (ator, acao, tenantId, detalhe) =>
    registrarAuditoria(estado.auditoria, { ator, acao, tenantId, detalhe }, agora());

  function responder(res, status, corpo, extras = {}) {
    res.writeHead(status, {
      'content-type': 'application/json; charset=utf-8',
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'no-referrer',
      'cache-control': 'no-store',
      'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
      ...extras,
    });
    res.end(JSON.stringify(corpo));
  }

  function responder429(res, retryAfterMs) {
    const segundos = Math.max(1, Math.ceil(retryAfterMs / 1000));
    return responder(res, 429, { erro: 'muitas-tentativas', tenteEmSegundos: segundos },
      { 'retry-after': String(segundos) });
  }

  function limitarPublico(req, rotaPublica, tenantId) {
    const { max, janelaMs } = LIMITES_PUBLICOS[rotaPublica];
    const ip = req.socket.remoteAddress ?? 'local';
    const tenantChave = estado.tenants.some((t) => t.id === tenantId) ? tenantId : 'inexistente';
    const chave = `${rotaPublica}:${ip}:${tenantChave}`;
    const instante = agora();
    if (usoPublico.size > 1_000) {
      for (const [k, v] of usoPublico) {
        if (instante - v.janelaInicio >= janelaMs) usoPublico.delete(k);
      }
    }
    let uso = usoPublico.get(chave);
    if (!uso || instante - uso.janelaInicio >= janelaMs) {
      uso = { n: 0, janelaInicio: instante };
      usoPublico.set(chave, uso);
    }
    uso.n += 1;
    return uso.n > max ? uso.janelaInicio + janelaMs - instante : 0;
  }

  function lerCorpo(req) {
    return new Promise((resolve, reject) => {
      const partes = [];
      let total = 0;
      req.on('data', (parte) => {
        total += parte.length;
        if (total <= LIMITE_CORPO) partes.push(parte);
      });
      req.on('end', () => {
        if (total > LIMITE_CORPO) { reject(Object.assign(new Error('corpo-grande'), { status: 413 })); return; }
        if (total === 0) { resolve({}); return; }
        try { resolve(JSON.parse(Buffer.concat(partes).toString('utf8'))); }
        catch { reject(Object.assign(new Error('json-invalido'), { status: 400 })); }
      });
      req.on('error', reject);
    });
  }

  function sessaoDe(req) {
    const cabecalho = req.headers.authorization ?? '';
    const token = cabecalho.startsWith('Bearer ') ? cabecalho.slice(7) : '';
    const sessao = sessoes.get(token);
    if (!sessao) return null;
    if (sessao.expiraEm < agora()) { sessoes.delete(token); return null; }
    return sessao;
  }

  // Portão de autorização: papel + isolamento de tenant. Acesso a outro
  // tenant responde 404 (não confirma existência).
  function autorizar(req, res, acao, tenantId) {
    const sessao = sessaoDe(req);
    if (!sessao) { responder(res, 401, { erro: 'nao-autenticado' }); return null; }
    if (tenantId && sessao.tenantId !== tenantId) { responder(res, 404, { erro: 'nao-encontrado' }); return null; }
    if (!pode(sessao.papel, acao)) { responder(res, 403, { erro: 'sem-permissao', acao }); return null; }
    return sessao;
  }

  async function tratar(req, res) {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const rota = url.pathname;
    const metodo = req.method ?? 'GET';
    try {
      if (metodo === 'GET' && rota === '/api/saude') {
        return responder(res, 200, { ok: true, servico: 'afericao-pronta' });
      }
      const publico = rota.match(/^\/api\/publico\/([a-z0-9-]+)$/);
      if (metodo === 'GET' && publico) {
        const tenant = estado.tenants.find((t) => t.id === publico[1]);
        if (!tenant) return responder(res, 404, { erro: 'nao-encontrado' });
        return responder(res, 200, { tenant });
      }
      if (metodo === 'POST' && rota === '/api/publico/classificar') {
        const corpo = await lerCorpo(req);
        const espera = limitarPublico(req, 'classificar', corpo.tenantId);
        if (espera) return responder429(res, espera);
        const servico = (estado.servicos[corpo.tenantId] ?? [])
          .find((e) => e.id === corpo.servicoId);
        if (!servico) return responder(res, 404, { erro: 'nao-encontrado' });
        // Classificação pura: nenhum documento é recebido ou guardado.
        return responder(res, 200, corpo.fluxo
          ? avaliarFluxo(servico, corpo.fluxo) : classificarRisco(servico));
      }
      if (metodo === 'POST' && rota === '/api/login') {
        const ip = req.socket.remoteAddress ?? 'local';
        const registro = tentativasLogin.get(ip) ?? { n: 0, ate: 0 };
        if (registro.ate > agora()) return responder429(res, registro.ate - agora());
        const corpo = await lerCorpo(req);
        const usuario = usuarios.get(String(corpo.usuario ?? ''));
        const sal = usuario?.sal ?? salFicticio;
        const hashEsperado = usuario?.hash ?? hashFicticio;
        const hashCalculado = hashSenha(corpo.senha ?? '', sal);
        const confere = Boolean(usuario)
          && timingSafeEqual(Buffer.from(hashCalculado), Buffer.from(hashEsperado));
        if (!confere) {
          registro.n += 1;
          if (registro.n >= 5) { registro.ate = agora() + 60_000; registro.n = 0; }
          tentativasLogin.set(ip, registro);
          auditar('anonimo', 'login:recusado', null, 'Tentativa de login recusada.');
          return responder(res, 401, { erro: 'credencial-invalida' });
        }
        tentativasLogin.delete(ip);
        for (const [t, s] of sessoes) if (s.expiraEm < agora()) sessoes.delete(t);
        const token = randomBytes(24).toString('base64url');
        sessoes.set(token, {
          usuario: usuario.usuario, papel: usuario.papel, tenantId: usuario.tenantId,
          expiraEm: agora() + SESSAO_MS,
        });
        auditar(usuario.usuario, 'login', usuario.tenantId, 'Login aceito.');
        return responder(res, 200, { token, papel: usuario.papel, tenantId: usuario.tenantId });
      }
      if (metodo === 'POST' && rota === '/api/logout') {
        const sessao = sessaoDe(req);
        if (!sessao) return responder(res, 401, { erro: 'nao-autenticado' });
        sessoes.delete((req.headers.authorization ?? '').slice(7));
        auditar(sessao.usuario, 'logout', sessao.tenantId, 'Sessão revogada.');
        return responder(res, 200, { ok: true });
      }
      const doTenant = rota.match(/^\/api\/tenant\/([a-z0-9-]+)\/(servicos|avaliacoes|auditoria|exportar|excluir|purgar|relatorio)$/);
      if (doTenant) {
        const [, tenantId, recurso] = doTenant;
        if (metodo === 'GET' && recurso === 'servicos') {
          if (!autorizar(req, res, 'servico:listar', tenantId)) return;
          return responder(res, 200, { servicos: estado.servicos[tenantId] ?? [] });
        }
        if (metodo === 'POST' && recurso === 'servicos') {
          const sessao = autorizar(req, res, 'servico:cadastrar', tenantId);
          if (!sessao) return;
          const resultado = cadastrarServico(estado, tenantId, await lerCorpo(req));
          if (!resultado.ok) return responder(res, 422, { erro: resultado.motivo });
          auditar(sessao.usuario, 'servico:cadastrar', tenantId, `Serviço ${resultado.servico.id} cadastrado.`);
          return responder(res, 201, { servico: resultado.servico });
        }
        if (metodo === 'GET' && recurso === 'avaliacoes') {
          if (!autorizar(req, res, 'avaliacao:listar', tenantId)) return;
          return responder(res, 200, {
            avaliacoes: estado.avaliacoes.filter((c) => c.tenantId === tenantId),
          });
        }
        if (metodo === 'POST' && recurso === 'avaliacoes') {
          const sessao = autorizar(req, res, 'avaliacao:criar', tenantId);
          if (!sessao) return;
          const corpo = await lerCorpo(req);
          const resultado = registrarAvaliacao(
            estado, tenantId, corpo.servicoId, corpo.fluxo, agora(),
          );
          if (!resultado.ok) return responder(res, 422, { erro: resultado.motivo });
          auditar(sessao.usuario, 'avaliacao:criar', tenantId,
            `Avaliação ${resultado.avaliacao.id}: ${resultado.avaliacao.veredito}.`);
          return responder(res, 201, {
            avaliacao: resultado.avaliacao, duplicada: resultado.duplicada,
          });
        }
        if (metodo === 'GET' && recurso === 'relatorio') {
          if (!autorizar(req, res, 'relatorio:ler', tenantId)) return;
          return responder(res, 200, relatorioProntidao(estado, tenantId, agora()));
        }
        if (metodo === 'GET' && recurso === 'auditoria') {
          if (!autorizar(req, res, 'auditoria:ler', tenantId)) return;
          return responder(res, 200, {
            trilha: estado.auditoria.filter((r) => r.tenantId === tenantId),
            integridade: verificarTrilha(estado.auditoria),
          });
        }
        if (metodo === 'GET' && recurso === 'exportar') {
          const sessao = autorizar(req, res, 'lgpd:exportar', tenantId);
          if (!sessao) return;
          auditar(sessao.usuario, 'lgpd:exportar', tenantId, 'Exportação gerada.');
          return responder(res, 200, exportarTenant(estado, tenantId));
        }
        if (metodo === 'POST' && recurso === 'purgar') {
          const sessao = autorizar(req, res, 'lgpd:excluir', tenantId);
          if (!sessao) return;
          const removidas = purgarAvaliacoesAntigas(estado, agora(), { tenantId });
          auditar(sessao.usuario, 'lgpd:purgar', tenantId, `${removidas} conferência(s) fora da retenção removidas.`);
          return responder(res, 200, { removidas });
        }
        if (metodo === 'DELETE' && recurso === 'excluir') {
          const sessao = autorizar(req, res, 'lgpd:excluir', tenantId);
          if (!sessao) return;
          const ok = excluirTenant(estado, tenantId);
          auditar(sessao.usuario, 'lgpd:excluir', tenantId, ok ? 'Tenant excluído.' : 'Exclusão sem efeito.');
          return responder(res, ok ? 200 : 404, { excluido: ok });
        }
      }
      const concluir = rota.match(/^\/api\/tenant\/([a-z0-9-]+)\/avaliacoes\/concluir$/);
      if (metodo === 'POST' && concluir) {
        const tenantId = concluir[1];
        const sessao = autorizar(req, res, 'avaliacao:concluir', tenantId);
        if (!sessao) return;
        const corpo = await lerCorpo(req);
        const resultado = concluirAvaliacao(estado, tenantId, corpo.id, agora());
        if (!resultado.ok) return responder(res, 404, { erro: resultado.motivo });
        auditar(sessao.usuario, 'avaliacao:concluir', tenantId, `Avaliação ${corpo.id} concluída.`);
        return responder(res, 200, { avaliacao: resultado.avaliacao });
      }
      if (metodo === 'PUT' && rota.match(/^\/api\/tenant\/([a-z0-9-]+)$/)) {
        const tenantId = rota.split('/')[3];
        const sessao = autorizar(req, res, 'tenant:editar', tenantId);
        if (!sessao) return;
        const atualizado = normalizarTenant({ ...(await lerCorpo(req)), id: tenantId });
        if (!atualizado) return responder(res, 422, { erro: 'tenant-recusado' });
        const indice = estado.tenants.findIndex((t) => t.id === tenantId);
        if (indice < 0) return responder(res, 404, { erro: 'nao-encontrado' });
        estado.tenants[indice] = atualizado;
        auditar(sessao.usuario, 'tenant:editar', tenantId, 'Dados do tenant atualizados.');
        return responder(res, 200, { tenant: atualizado });
      }
      return responder(res, 404, { erro: 'rota-inexistente' });
    } catch (erro) {
      return responder(res, erro.status ?? 500, { erro: erro.status ? erro.message : 'erro-interno' });
    }
  }

  return { servidor: createServer(tratar), estado, usuarios };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const config = resolverConfiguracao(process.env);
  const { servidor } = criarServidor({ senhas: config.senhas });
  servidor.listen(PORTA, '127.0.0.1', () => {
    console.log(`Aferição Pronta (ambiente: ${config.ambiente}) em http://127.0.0.1:${PORTA}/api/saude`);
    console.warn('AVISO: estado em memória. Sessões, avaliações e auditoria somem ao reiniciar. '
      + 'Produção pede banco com isolamento por tenant (docs/architecture.md).');
    if (config.senhasGeradas) {
      console.log('Senhas efêmeras desta execução demo (distintas por usuário, não versionadas):');
      for (const { usuario } of USUARIOS) console.log(`  ${usuario}: ${config.senhas[usuario]}`);
    } else {
      console.log(`Usuários: ${USUARIOS.map((u) => u.usuario).join(', ')} (senhas do ambiente)`);
    }
  });
}
