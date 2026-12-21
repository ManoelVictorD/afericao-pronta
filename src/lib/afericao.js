// afericao.js: núcleo puro do Aferição Pronta (sem DOM, sem rede,
// sem relógio implícito: todo instante entra por parâmetro).
//
// Dor real (análise de mercado de 18/12/2026): o Guia de Aferição de
// Idade da ANPD, de 09/12/2026, veda a autodeclaração para conteúdo
// proibido a menores. Plataformas, jogos, redes sociais pequenas e
// e-commerces com acesso provável de criança e adolescente precisam
// aferir idade pelo nível de risco, com adaptação até 17/03/2027 e
// fiscalização a partir de 18/03/2027, sob multa do ECA Digital de
// até 10% do faturamento, com teto de R$ 50 milhões. O checkbox
// "tenho mais de 18 anos" não basta, e a saída não pode virar
// depósito de documento de menor.
//
// Limites por desenho: documento nunca é guardado (só o resultado e
// um hash de prova mínima), nenhum dado de menor é coletado além do
// necessário para a decisão, e nenhum relatório substitui parecer
// jurídico nem a leitura do Guia da ANPD.
import { iguaisSeguro, sha256Hex } from './hash.js';

export { iguaisSeguro, sha256Hex };

export const FONTE = {
  nome: 'Guia de Aferição de Idade da ANPD',
  fonteData: '2026-12-09',
  fato: 'Guia da ANPD de 09/12/2026 veda autodeclaração para conteúdo proibido a menores; adaptação até 17/03/2027, fiscalização a partir de 18/03/2027 e multa do ECA Digital de até 10% do faturamento, teto de R$ 50 milhões.',
  validadeDias: 120,
  prazoAdaptacao: '2027-03-17',
  inicioFiscalizacao: '2027-03-18',
};


// Matriz de autorização (a MESMA é aplicada no servidor, nunca só no
// cliente; o cliente apenas esconde o que o servidor recusaria).
const PERMISSOES = {
  'tenant:ler-publico': ['admin', 'operador', 'publico'],
  'afericao:classificar': ['admin', 'operador', 'publico'],
  'servico:listar': ['admin', 'operador'],
  'servico:cadastrar': ['admin', 'operador'],
  'avaliacao:listar': ['admin', 'operador'],
  'avaliacao:criar': ['admin', 'operador'],
  'avaliacao:concluir': ['admin', 'operador'],
  'relatorio:ler': ['admin', 'operador'],
  'tenant:editar': ['admin'],
  'auditoria:ler': ['admin'],
  'lgpd:exportar': ['admin'],
  'lgpd:excluir': ['admin'],
};

export function pode(papel, acao) {
  const lista = PERMISSOES[acao];
  return Array.isArray(lista) && lista.includes(papel);
}

function textoLimpo(valor, max) {
  if (typeof valor !== 'string') return null;
  const t = [...valor].map((c) => (c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127 ? ' ' : c)).join('').replace(/\s+/g, ' ').trim();
  if (!t || t.length > max) return null;
  return t;
}

const slug = (v) => String(v ?? '').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);

// Tenant = plataforma, jogo, rede social ou e-commerce que usa o
// SaaS. Campos sensíveis (senha, token) nunca entram: objeto novo,
// campo a campo.
export function normalizarTenant(bruto) {
  if (!bruto || typeof bruto !== 'object') return null;
  const nome = textoLimpo(bruto.nome, 90);
  const id = slug(bruto.id ?? bruto.nome);
  if (!nome || !id) return null;
  const tipo = ['plataforma', 'jogo', 'rede-social', 'ecommerce'].includes(bruto.tipo)
    ? bruto.tipo : 'plataforma';
  return {
    id, nome, tipo,
    aviso: textoLimpo(bruto.aviso ?? '', 220) ?? '',
    demonstracao: bruto.demonstracao === true,
  };
}

const PUBLICOS = ['criancas', 'adolescentes', 'misto', 'adultos'];

// Serviço digital do tenant (superfície onde a idade importa):
// público provável, conteúdo proibido a menores, interação social,
// compras dentro do serviço e coleta de dado sensível.
export function normalizarServico(bruto) {
  if (!bruto || typeof bruto !== 'object') return null;
  const nome = textoLimpo(bruto.nome, 90);
  if (!nome) return null;
  const id = slug(bruto.id ?? nome);
  if (!id) return null;
  return {
    id, nome,
    publicoProvavel: PUBLICOS.includes(bruto.publicoProvavel) ? bruto.publicoProvavel : 'misto',
    conteudoProibidoMenores: bruto.conteudoProibidoMenores === true,
    interacaoSocial: bruto.interacaoSocial === true,
    compras: bruto.compras === true,
    dadoSensivel: bruto.dadoSensivel === true,
    demonstracao: bruto.demonstracao === true,
  };
}

const METODOS = [
  'autodeclaracao', 'estimativa-sem-guardar', 'documento-descarte-imediato',
  'conta-verificada', 'responsavel-confirmado', 'cartao-titular',
];

// Classificação por nível de risco com fluxo proporcional proposto.
// A vedação da autodeclaração para conteúdo proibido a menores é o
// fato do Guia da ANPD; os métodos sugeridos por nível são desenho
// deste produto, não exigência citada da ANPD.
export function classificarRisco(servicoBruto) {
  const servico = normalizarServico(servicoBruto);
  if (!servico) {
    return {
      nivel: 'invalido', pontuacao: 0, motivos: [],
      fluxo: ['Confira os dados do serviço: nome e público provável são obrigatórios.'],
      metodosAceitos: [], metodosVedados: [], fonte: FONTE.nome,
    };
  }
  const motivos = [];
  let pontuacao = 0;
  const motivo = (codigo, descricao, peso) => { motivos.push({ codigo, descricao, peso }); pontuacao += peso; };
  if (servico.conteudoProibidoMenores) {
    motivo('conteudo-proibido', 'Há conteúdo proibido a menores: autodeclaração é vedada pelo Guia da ANPD de 09/12/2026.', 5);
  }
  if (servico.publicoProvavel === 'criancas') {
    motivo('publico-criancas', 'Público provável de crianças: proteção reforçada e minimização máxima.', 3);
  } else if (servico.publicoProvavel === 'adolescentes' || servico.publicoProvavel === 'misto') {
    motivo('publico-menores-provavel', 'Acesso provável de criança ou adolescente: aferição proporcional ao risco.', 2);
  }
  if (servico.interacaoSocial) {
    motivo('interacao-social', 'Interação social com desconhecidos eleva o risco para menores.', 2);
  }
  if (servico.compras) {
    motivo('compras', 'Compras dentro do serviço pedem confirmação de idade e de responsável.', 1);
  }
  if (servico.dadoSensivel) {
    motivo('dado-sensivel', 'Coleta de dado sensível exige minimização e base legal reforçada.', 2);
  }
  const nivel = servico.conteudoProibidoMenores || pontuacao >= 7 ? 'critico'
    : pontuacao >= 4 ? 'alto' : pontuacao >= 2 ? 'medio' : 'baixo';
  const metodosVedados = servico.conteudoProibidoMenores ? ['autodeclaracao'] : [];
  const metodosAceitos = nivel === 'critico' || nivel === 'alto'
    ? ['estimativa-sem-guardar', 'documento-descarte-imediato', 'conta-verificada', 'responsavel-confirmado']
    : nivel === 'medio'
      ? ['estimativa-sem-guardar', 'conta-verificada', 'responsavel-confirmado', 'autodeclaracao']
      : ['autodeclaracao', 'conta-verificada'];
  const fluxo = [
    `Nível de risco ${nivel} (pontuação ${pontuacao}): fluxo proporcional a esse nível, nunca um checkbox único para tudo.`,
    servico.conteudoProibidoMenores
      ? 'Autodeclaração vedada neste serviço: use método que prove a faixa etária sem guardar documento.'
      : 'Sem conteúdo proibido a menores, a autodeclaração pode compor o fluxo nos níveis baixo e médio, com registro.',
    'Prova mínima: guarde só resultado, método, instante e hash. Documento e imagem nunca ficam armazenados.',
    'Menor identificado ou resultado inconclusivo: rota de proteção e responsável, nunca liberação silenciosa.',
    `Prazo do Guia: adaptação até 17/03/2027 e fiscalização a partir de 18/03/2027 (fonte: ${FONTE.nome}, ${FONTE.fonteData}).`,
  ];
  return { nivel, pontuacao, motivos, fluxo, metodosAceitos, metodosVedados, fonte: FONTE.nome, servico };
}

// Avaliação de um fluxo de aferição já desenhado ou em uso: método,
// resultado, retenção de documento e dados coletados. Veredito:
// conforme, risco ou nao-conforme (nunca "aprovado pela ANPD").
export function avaliarFluxo(servicoBruto, fluxoBruto) {
  const classificacao = classificarRisco(servicoBruto);
  const fluxo = normalizarFluxo(fluxoBruto);
  if (classificacao.nivel === 'invalido' || !fluxo) {
    return {
      veredito: 'invalida', pontuacao: 0, sinais: [], classificacao,
      roteiro: ['Confira os dados: serviço, método de aferição e resultado são obrigatórios.'],
      fonte: FONTE.nome,
    };
  }
  const sinais = [];
  const sinal = (codigo, descricao, peso) => sinais.push({ codigo, descricao, peso });
  const servico = classificacao.servico;
  if (fluxo.metodo === 'autodeclaracao' && servico.conteudoProibidoMenores) {
    sinal('autodeclaracao-vedada', 'Autodeclaração em conteúdo proibido a menores: vedada pelo Guia da ANPD de 09/12/2026.', 6);
  } else if (fluxo.metodo === 'autodeclaracao' && (classificacao.nivel === 'alto' || classificacao.nivel === 'critico')) {
    sinal('autodeclaracao-fraca', 'Autodeclaração sozinha é fraca para o nível de risco deste serviço.', 3);
  }
  if (!classificacao.metodosAceitos.includes(fluxo.metodo) && fluxo.metodo !== 'autodeclaracao') {
    sinal('metodo-fora-do-fluxo', `Método ${fluxo.metodo} não está no fluxo proporcional do nível ${classificacao.nivel}.`, 2);
  }
  if (fluxo.guardouDocumento) {
    sinal('documento-guardado', 'Documento guardado: vira depósito de dado de menor. Guarde só resultado e hash de prova mínima.', 4);
  }
  if (fluxo.guardouImagem) {
    sinal('imagem-guardada', 'Imagem guardada além da decisão: descarte imediato após estimar a faixa etária.', 3);
  }
  const EXCESSO = ['cpf', 'rg', 'endereco-completo', 'biometria-bruta', 'historico-navegacao'];
  const excessos = fluxo.dadosColetados.filter((d) => EXCESSO.includes(d));
  if (excessos.length) {
    sinal('coleta-excessiva', `Coleta além do necessário (${excessos.join(', ')}): minimização é parte da conformidade.`, 2);
  }
  if (fluxo.resultado === 'inconclusivo' && fluxo.liberouAcesso) {
    sinal('inconclusivo-liberado', 'Resultado inconclusivo com acesso liberado: inconclusivo nunca libera conteúdo restrito.', 5);
  }
  if (fluxo.resultado === 'menoridade' && fluxo.liberouAcesso && servico.conteudoProibidoMenores) {
    sinal('menor-liberado', 'Menoridade identificada com acesso liberado a conteúdo proibido: falha grave de proteção.', 6);
  }
  if (!fluxo.registrouProvaMinima) {
    sinal('sem-prova-minima', 'Sem prova mínima registrada (resultado, método, instante e hash), não há como demonstrar a aferição.', 2);
  }
  if (sinais.length === 0) {
    sinal('fluxo-proporcional', 'Método proporcional ao risco, sem guardar documento e com prova mínima registrada.', 0);
  }
  const pontuacao = sinais.reduce((s, x) => s + x.peso, 0);
  const veredito = pontuacao >= 5 ? 'nao-conforme' : pontuacao >= 2 ? 'risco' : 'conforme';
  const roteiro = veredito === 'nao-conforme'
    ? ['Não lance este fluxo: corrija os sinais graves antes de qualquer liberação.', 'Troque autodeclaração vedada por método com prova mínima e descarte imediato.', 'Registre a correção na trilha e reavalie o serviço.']
    : veredito === 'risco'
      ? ['Ajuste os sinais acima antes do prazo de adaptação de 17/03/2027.', 'Reduza a coleta ao mínimo e confirme o descarte de documento e imagem.', 'Reavalie e guarde o relatório de prontidão com fonte e data.']
      : ['Fluxo proporcional ao risco registrado, com prova mínima e sem guardar documento.', 'Este veredito não é aprovação da ANPD nem parecer jurídico: releia o Guia e documente as decisões.', 'Reavalie quando o serviço mudar de público, conteúdo ou método.'];
  return { veredito, pontuacao, sinais, roteiro, classificacao, fluxo, fonte: FONTE.nome };
}

export function normalizarFluxo(bruto) {
  if (!bruto || typeof bruto !== 'object') return null;
  if (!METODOS.includes(bruto.metodo)) return null;
  const resultado = ['maioridade', 'menoridade', 'inconclusivo'].includes(bruto.resultado)
    ? bruto.resultado : null;
  if (!resultado) return null;
  const dadosColetados = Array.isArray(bruto.dadosColetados)
    ? bruto.dadosColetados.filter((d) => typeof d === 'string').map((d) => slug(d)).filter(Boolean).slice(0, 12)
    : [];
  return {
    metodo: bruto.metodo,
    resultado,
    liberouAcesso: bruto.liberouAcesso === true,
    guardouDocumento: bruto.guardouDocumento === true,
    guardouImagem: bruto.guardouImagem === true,
    registrouProvaMinima: bruto.registrouProvaMinima === true,
    dadosColetados,
  };
}

// Prova mínima: hash do resultado, método e instante. Nenhum
// documento, imagem ou dado pessoal entra no hash.
export function provaMinima(tenantId, servicoId, fluxo, agoraMs) {
  return sha256Hex(`${tenantId}:${servicoId}:${fluxo.metodo}:${fluxo.resultado}:${agoraMs}`).slice(0, 16);
}

// --- Fila de avaliações por serviço -------------------------------------
const LIMITE_SERVICOS_POR_TENANT = 200;
const LIMITE_AVALIACOES_POR_TENANT = 1000;

export function cadastrarServico(estado, tenantId, bruto) {
  const tenant = estado.tenants.find((t) => t.id === tenantId);
  if (!tenant) return { ok: false, motivo: 'tenant-inexistente' };
  const servico = normalizarServico(bruto);
  if (!servico) return { ok: false, motivo: 'servico-recusado' };
  const lista = (estado.servicos[tenantId] ??= []);
  if (lista.some((s) => s.id === servico.id)) return { ok: false, motivo: 'servico-duplicado' };
  if (lista.length >= LIMITE_SERVICOS_POR_TENANT) return { ok: false, motivo: 'limite-servicos' };
  lista.push(servico);
  return { ok: true, servico };
}

export function registrarAvaliacao(estado, tenantId, servicoId, fluxoBruto, agoraMs) {
  const tenant = estado.tenants.find((t) => t.id === tenantId);
  if (!tenant) return { ok: false, motivo: 'tenant-inexistente' };
  const servico = (estado.servicos[tenantId] ?? []).find((s) => s.id === servicoId);
  if (!servico) return { ok: false, motivo: 'servico-inexistente' };
  const avaliacaoFluxo = avaliarFluxo(servico, fluxoBruto);
  if (avaliacaoFluxo.veredito === 'invalida') return { ok: false, motivo: 'fluxo-invalido', avaliacaoFluxo };
  const doTenant = estado.avaliacoes.filter((a) => a.tenantId === tenantId);
  if (doTenant.length >= LIMITE_AVALIACOES_POR_TENANT) return { ok: false, motivo: 'limite-avaliacoes' };
  const chave = sha256Hex(`${tenantId}:${servicoId}:${JSON.stringify(avaliacaoFluxo.fluxo)}`).slice(0, 12);
  const existente = doTenant.find((a) => a.chave === chave && a.estado === 'pendente');
  if (existente) {
    existente.ocorrencias += 1;
    existente.ultimaEm = agoraMs;
    return { ok: true, avaliacao: existente, duplicada: true };
  }
  const avaliacao = {
    id: `aval-${chave}`, chave, tenantId, servicoId,
    fluxo: avaliacaoFluxo.fluxo, veredito: avaliacaoFluxo.veredito,
    nivel: avaliacaoFluxo.classificacao.nivel,
    pontuacao: avaliacaoFluxo.pontuacao, sinais: avaliacaoFluxo.sinais,
    prova: provaMinima(tenantId, servicoId, avaliacaoFluxo.fluxo, agoraMs),
    estado: 'pendente', ocorrencias: 1, criadaEm: agoraMs, ultimaEm: agoraMs,
  };
  estado.avaliacoes.push(avaliacao);
  return { ok: true, avaliacao, duplicada: false };
}

export function concluirAvaliacao(estado, tenantId, avaliacaoId, agoraMs) {
  const avaliacao = estado.avaliacoes.find(
    (a) => a.tenantId === tenantId && a.id === avaliacaoId,
  );
  if (!avaliacao) return { ok: false, motivo: 'avaliacao-inexistente' };
  avaliacao.estado = 'concluida';
  avaliacao.concluidaEm = agoraMs;
  return { ok: true, avaliacao };
}

// Relatório de prontidão do tenant: serviços por nível, avaliações
// por veredito, pendências e distância até o prazo do Guia, sempre
// com fonte e data. Percentual só sobre o que existe (sem inventar).
export function relatorioProntidao(estado, tenantId, agoraMs) {
  const tenant = estado.tenants.find((t) => t.id === tenantId);
  if (!tenant) return null;
  const servicos = estado.servicos[tenantId] ?? [];
  const avaliacoes = estado.avaliacoes.filter((a) => a.tenantId === tenantId);
  const porNivel = { critico: 0, alto: 0, medio: 0, baixo: 0 };
  for (const s of servicos) porNivel[classificarRisco(s).nivel] += 1;
  const porVeredito = { conforme: 0, risco: 0, 'nao-conforme': 0 };
  for (const a of avaliacoes) porVeredito[a.veredito] += 1;
  const prazoMs = Date.parse(`${FONTE.prazoAdaptacao}T23:59:59-03:00`);
  const diasAtePrazo = Math.ceil((prazoMs - agoraMs) / 86_400_000);
  return {
    tenantId, geradoEm: agoraMs,
    fonte: FONTE.nome, fonteData: FONTE.fonteData,
    prazoAdaptacao: FONTE.prazoAdaptacao, inicioFiscalizacao: FONTE.inicioFiscalizacao,
    diasAtePrazo,
    servicos: servicos.length, porNivel,
    avaliacoes: avaliacoes.length, porVeredito,
    pendentes: avaliacoes.filter((a) => a.estado === 'pendente').length,
    servicosSemAvaliacao: servicos.filter(
      (s) => !avaliacoes.some((a) => a.servicoId === s.id),
    ).map((s) => s.id),
    limite: 'Relatório de prontidão deste produto. Não é aprovação da ANPD nem parecer jurídico.',
  };
}

// --- Trilha de auditoria encadeada por hash ------------------------------
export function registrarAuditoria(trilha, evento, agoraMs) {
  const anterior = trilha.length ? trilha[trilha.length - 1].hash : 'GENESIS';
  const registro = {
    seq: trilha.length + 1,
    em: agoraMs,
    ator: textoLimpo(evento?.ator ?? '', 60) ?? 'sistema',
    acao: textoLimpo(evento?.acao ?? '', 60) ?? 'evento',
    tenantId: slug(evento?.tenantId ?? '') || null,
    detalhe: textoLimpo(evento?.detalhe ?? '', 200) ?? '',
    anterior,
  };
  registro.hash = sha256Hex(JSON.stringify({ ...registro }));
  trilha.push(registro);
  return registro;
}

export function verificarTrilha(trilha) {
  if (!Array.isArray(trilha)) return { ok: false, motivo: 'formato' };
  let anterior = 'GENESIS';
  for (let i = 0; i < trilha.length; i += 1) {
    const r = trilha[i];
    if (!r || r.seq !== i + 1 || r.anterior !== anterior) return { ok: false, motivo: 'elo-quebrado', seq: i + 1 };
    const { hash, ...resto } = r;
    if (!iguaisSeguro(hash, sha256Hex(JSON.stringify(resto)))) return { ok: false, motivo: 'hash-divergente', seq: r.seq };
    anterior = hash;
  }
  return { ok: true, registros: trilha.length };
}

// --- LGPD: exportação, exclusão e retenção -------------------------------
export function exportarTenant(estado, tenantId) {
  const tenant = estado.tenants.find((t) => t.id === tenantId);
  if (!tenant) return null;
  return {
    exportadoDe: 'afericao-pronta',
    tenant,
    servicos: estado.servicos[tenantId] ?? [],
    avaliacoes: estado.avaliacoes.filter((a) => a.tenantId === tenantId),
    auditoria: estado.auditoria.filter((r) => r.tenantId === tenantId),
  };
}

export function excluirTenant(estado, tenantId) {
  const antes = estado.tenants.length;
  estado.tenants = estado.tenants.filter((t) => t.id !== tenantId);
  if (estado.tenants.length === antes) return false;
  delete estado.servicos[tenantId];
  estado.avaliacoes = estado.avaliacoes.filter((a) => a.tenantId !== tenantId);
  return true;
}

// Retenção com isolamento: purga de um tenant nunca toca outro.
export function purgarAvaliacoesAntigas(estado, agoraMs, opcoes = {}) {
  const { tenantId = null, retencaoDias = 365 } = typeof opcoes === 'number'
    ? { retencaoDias: opcoes } : opcoes;
  const limite = agoraMs - retencaoDias * 86_400_000;
  const antes = estado.avaliacoes.length;
  estado.avaliacoes = estado.avaliacoes.filter(
    (a) => a.ultimaEm >= limite || (tenantId && a.tenantId !== tenantId),
  );
  return antes - estado.avaliacoes.length;
}

export function validarImportacao(bruto) {
  let dados = bruto;
  if (typeof bruto === 'string') {
    if (bruto.length > 200_000) return null;
    try { dados = JSON.parse(bruto); } catch { return null; }
  }
  if (!dados || typeof dados !== 'object' || !Array.isArray(dados.tenants)) return null;
  const tenants = dados.tenants.slice(0, 50).map(normalizarTenant).filter(Boolean);
  if (tenants.length === 0) return null;
  const ids = new Set(tenants.map((t) => t.id));
  if (ids.size !== tenants.length) return null;
  const servicos = {};
  if (dados.servicos && typeof dados.servicos === 'object') {
    for (const id of ids) {
      const lista = Array.isArray(dados.servicos[id]) ? dados.servicos[id] : [];
      servicos[id] = lista.slice(0, LIMITE_SERVICOS_POR_TENANT).map(normalizarServico).filter(Boolean);
    }
  }
  const avaliacoes = (Array.isArray(dados.avaliacoes) ? dados.avaliacoes : [])
    .filter((a) => a && ids.has(a.tenantId)
      && (servicos[a.tenantId] ?? []).some((s) => s.id === a.servicoId)
      && normalizarFluxo(a.fluxo))
    .slice(0, LIMITE_AVALIACOES_POR_TENANT)
    .map((a) => {
      const servico = servicos[a.tenantId].find((s) => s.id === a.servicoId);
      const resultado = avaliarFluxo(servico, a.fluxo);
      return {
        id: textoLimpo(a.id ?? '', 40) ?? `aval-${sha256Hex(JSON.stringify(a.fluxo)).slice(0, 12)}`,
        chave: sha256Hex(`${a.tenantId}:${a.servicoId}:${JSON.stringify(resultado.fluxo)}`).slice(0, 12),
        tenantId: a.tenantId, servicoId: a.servicoId, fluxo: resultado.fluxo,
        veredito: resultado.veredito, nivel: resultado.classificacao.nivel,
        pontuacao: resultado.pontuacao, sinais: resultado.sinais,
        prova: textoLimpo(a.prova ?? '', 32) ?? '',
        estado: a.estado === 'concluida' ? 'concluida' : 'pendente',
        ocorrencias: Math.max(1, Math.min(9999, Math.floor(Number(a.ocorrencias) || 1))),
        criadaEm: Number(a.criadaEm) || 0, ultimaEm: Number(a.ultimaEm) || 0,
      };
    });
  const auditoria = Array.isArray(dados.auditoria) ? dados.auditoria : [];
  if (auditoria.length && !verificarTrilha(auditoria).ok) return null;
  return { tenants, servicos, avaliacoes, auditoria };
}

export function resumo(estado) {
  return {
    tenants: estado.tenants.length,
    servicos: Object.values(estado.servicos).reduce((s, l) => s + l.length, 0),
    avaliacoes: estado.avaliacoes.length,
    pendentes: estado.avaliacoes.filter((a) => a.estado === 'pendente').length,
    naoConformes: estado.avaliacoes.filter((a) => a.veredito === 'nao-conforme').length,
  };
}

// Demonstração: plataformas e serviços FICTÍCIOS e marcados. Nenhum
// dado de menor, documento ou imagem existe nesta página.
export function estadoDemo(agoraMs) {
  const estado = {
    tenants: [
      normalizarTenant({
        id: 'plataforma-alfa', nome: 'Plataforma Alfa (demonstração)', tipo: 'plataforma',
        demonstracao: true,
        aviso: 'Checkbox de idade não basta onde há conteúdo proibido a menores: classifique o risco e prove sem guardar documento.',
      }),
      normalizarTenant({
        id: 'jogo-beta', nome: 'Jogo Beta (demonstração)', tipo: 'jogo',
        demonstracao: true,
        aviso: 'Fluxo proporcional ao risco, prova mínima e descarte imediato.',
      }),
    ],
    servicos: {
      'plataforma-alfa': [
        normalizarServico({
          id: 'area-adulta-exemplo', nome: 'Área restrita Exemplo (fictícia)',
          publicoProvavel: 'misto', conteudoProibidoMenores: true,
          interacaoSocial: true, demonstracao: true,
        }),
        normalizarServico({
          id: 'comunidade-exemplo', nome: 'Comunidade Exemplo (fictícia)',
          publicoProvavel: 'adolescentes', interacaoSocial: true,
          compras: true, demonstracao: true,
        }),
      ],
      'jogo-beta': [
        normalizarServico({
          id: 'loja-do-jogo-exemplo', nome: 'Loja do Jogo Exemplo (fictícia)',
          publicoProvavel: 'criancas', compras: true, demonstracao: true,
        }),
      ],
    },
    avaliacoes: [], auditoria: [],
  };
  registrarAvaliacao(estado, 'plataforma-alfa', 'area-adulta-exemplo', {
    metodo: 'autodeclaracao', resultado: 'maioridade', liberouAcesso: true,
    guardouDocumento: false, guardouImagem: false, registrouProvaMinima: false,
    dadosColetados: ['data-nascimento-declarada'],
  }, agoraMs);
  registrarAuditoria(estado.auditoria, { ator: 'sistema', acao: 'demo-semeada', tenantId: null, detalhe: 'Dados fictícios de demonstração carregados.' }, agoraMs);
  return estado;
}

// Capítulos da página de método (conteúdo do domínio, fora da UI).
export const PASSOS_METODO = [
    'Cada serviço é classificado pelo nível de risco: conteúdo proibido a menores, público provável, interação social, compras e dado sensível.',
    'Conteúdo proibido a menores veda autodeclaração, conforme o Guia da ANPD de 09/12/2026. Checkbox não prova idade.',
    'O fluxo é proporcional ao nível: quanto maior o risco, mais forte o método e mais curta a retenção.',
    'Prova mínima sem documento: resultado, método, instante e hash. Documento e imagem nunca ficam guardados.',
    'Minimização: coletar além do necessário para a decisão é sinal de risco, não de capricho.',
    'Resultado inconclusivo nunca libera conteúdo restrito. Menoridade identificada vai para rota de proteção.',
    'Toda avaliação entra em fila por serviço, com deduplicação, conclusão registrada e trilha encadeada por hash.',
    'Papéis admin, operador e público têm matriz única de autorização, imposta no servidor SaaS. Cada usuário pertence a um tenant e não enxerga outro.',
    'O relatório de prontidão mostra níveis, vereditos, pendências e distância até 17/03/2027, com fonte e data. Não é aprovação da ANPD nem parecer jurídico.',
];
