// main.js: interface do Aferição Pronta (demonstração local).
// A mesma lógica pura de src/lib/afericao.js roda aqui e no servidor
// SaaS (src/server.mjs), onde a autorização por papel/tenant é
// imposta. Nesta página (GitHub Pages) as plataformas são fictícias,
// ficam só no navegador, cifradas pelo cofre local (ESP-13), e
// nenhum documento é pedido ou guardado.
// Sem innerHTML com dado: estrutura nasce de createElement +
// textContent.
import {
  FONTE, PASSOS_METODO, avaliarFluxo, cadastrarServico, classificarRisco, concluirAvaliacao,
  estadoDemo, exportarTenant, pode, registrarAuditoria, registrarAvaliacao,
  relatorioProntidao, resumo, verificarTrilha,
} from './lib/afericao.js';
import { criarPersistenciaEstado } from './lib/cofre.js';

const CHAVE = 'afericao-pronta-v1';
const BANCO_CHAVES = 'cofre-afericao-pronta';
const app = document.getElementById('app');
const toast = document.getElementById('toast');
let papelAtual = 'admin';
let estado = estadoDemo(Date.now());
let tenantAtualId = estado.tenants[0]?.id;
// Estado persistido só cifrado (cofre ESP-13), com migração do legado.
const persistencia = criarPersistenciaEstado({
  chaveLocal: CHAVE, dbNome: BANCO_CHAVES,
  serializar: () => JSON.stringify(estado),
  aplicar: (texto) => {
    const dados = JSON.parse(texto);
    if (!dados || !Array.isArray(dados.tenants) || !dados.tenants.length || !dados.servicos) return false;
    estado = dados; tenantAtualId = estado.tenants[0]?.id; return true;
  },
});
function salvar() { persistencia.salvar(); }
function avisar(texto) {
  toast.textContent = texto;
  toast.classList.add('visivel');
  setTimeout(() => toast.classList.remove('visivel'), 3600);
}
function el(tag, classe, texto) {
  const no = document.createElement(tag);
  if (classe) no.className = classe;
  if (texto != null) no.textContent = texto;
  return no;
}
// Apagar em dois toques: o primeiro pede confirmação no próprio botão.
function botaoApagarAparelho(aoApagar) {
  const botao = el('button', 'secundario', 'Apagar dados deste aparelho');
  let confirmando = false;
  botao.addEventListener('click', () => {
    if (!confirmando) { confirmando = true; botao.textContent = 'Confirmar apagar dados deste aparelho'; return; }
    void persistencia.apagar().then(aoApagar);
  });
  return botao;
}
function tenantAtual() {
  return estado.tenants.find((t) => t.id === tenantAtualId) ?? estado.tenants[0];
}
function servicosDoTenant() {
  return estado.servicos[tenantAtual().id] ?? [];
}
function dataHora(ms) {
  return new Date(ms).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}
function campo(rotuloTexto, id, tipo = 'input', placeholder = '') {
  const caixa = el('div', 'linha-campo');
  const rotulo = el('label', null, rotuloTexto);
  rotulo.htmlFor = id;
  const entrada = el(tipo);
  entrada.id = id;
  entrada.autocomplete = 'off';
  if (placeholder) entrada.placeholder = placeholder;
  caixa.append(rotulo, entrada);
  return { caixa, entrada };
}
function seletor(id, rotuloTexto, opcoes, valorAtual, aoMudar) {
  const caixa = el('div', 'linha-campo');
  const rotulo = el('label', null, rotuloTexto);
  rotulo.htmlFor = id;
  const select = el('select');
  select.id = id;
  for (const [valor, texto] of opcoes) {
    const opcao = el('option', null, texto);
    opcao.value = valor;
    if (valor === valorAtual) opcao.selected = true;
    select.append(opcao);
  }
  select.addEventListener('change', () => aoMudar(select.value));
  caixa.append(rotulo, select);
  return { caixa, select };
}
function caixaMarcacao(id, rotuloTexto) {
  const caixa = el('div', 'marcacao');
  const entrada = el('input');
  entrada.type = 'checkbox';
  entrada.id = id;
  const rotulo = el('label', null, rotuloTexto);
  rotulo.htmlFor = id;
  caixa.append(entrada, rotulo);
  return { caixa, entrada };
}
function seletorTenant() {
  return seletor('tenant', 'Plataforma (tenant)', estado.tenants.map((t) => [t.id, t.nome]),
    tenantAtualId, (v) => { tenantAtualId = v; renderizar(); }).caixa;
}

const TEXTO_SELO = {
  conforme: 'CONFORME',
  risco: 'RISCO',
  'nao-conforme': 'NÃO CONFORME',
  invalida: 'DADOS INVÁLIDOS',
};
const TEXTO_NIVEL = {
  critico: 'CRÍTICO', alto: 'ALTO', medio: 'MÉDIO', baixo: 'BAIXO', invalido: 'INVÁLIDO',
};

const FRASE_BARRA = {
  conforme: 'A barra abre: o fluxo é proporcional ao risco.',
  risco: 'A barra entreabre: há sinal de risco para corrigir.',
  'nao-conforme': 'A barra bloqueia: este fluxo não pode liberar acesso.',
  invalida: 'A barra bloqueia: confira os dados da ficha.',
};

function mostrarAvaliacao(saida, resultado) {
  const caixa = el('div', 'veredito');
  const catraca = el('div', 'catraca-veredito');
  catraca.setAttribute('aria-hidden', 'true');
  catraca.append(el('div', 'pivo'), el('div', `barra ${resultado.veredito}`));
  caixa.append(catraca);
  caixa.append(el('p', `selo-veredito ${resultado.veredito}`, TEXTO_SELO[resultado.veredito]));
  caixa.append(el('p', null, FRASE_BARRA[resultado.veredito]));
  const corpo = el('div');
  corpo.append(el('p', null,
    `Nível de risco do serviço: ${TEXTO_NIVEL[resultado.classificacao.nivel]}. `
    + `Pontuação de sinais: ${resultado.pontuacao}. Fonte: ${resultado.fonte}.`));
  if (resultado.sinais.length) {
    const lista = el('ul', 'sinais');
    for (const s of resultado.sinais) {
      lista.append(el('li', null, `${s.descricao} (peso ${s.peso})`));
    }
    corpo.append(lista);
  }
  const roteiro = el('ol', 'roteiro');
  for (const passo of resultado.roteiro) roteiro.append(el('li', null, passo));
  corpo.append(roteiro);
  caixa.append(corpo);
  saida.replaceChildren(caixa);
}

function fichaAvaliar(aoTrocarServico) {
  const tenant = tenantAtual();
  const servicos = servicosDoTenant();
  const ficha = el('section', 'ficha');
  ficha.append(el('h2', null, 'O checkbox basta aqui?'));
  ficha.append(el('p', null,
    'Escolha o serviço e o método em uso. Nenhum documento é pedido: '
    + 'a avaliação olha método, resultado, retenção e coleta, e devolve '
    + 'veredito com sinais. Não é aprovação da ANPD nem parecer jurídico.'));
  const selServico = seletor('servico', 'Serviço avaliado',
    servicos.map((s) => [s.id, `${s.nome} · risco ${TEXTO_NIVEL[classificarRisco(s).nivel]}`]),
    servicos[0]?.id, (id) => {
      const servico = servicos.find((x) => x.id === id);
      if (servico && aoTrocarServico) aoTrocarServico(classificarRisco(servico).nivel);
    });
  const selMetodo = seletor('metodo', 'Método de aferição em uso',
    [['autodeclaracao', 'Autodeclaração (checkbox de idade)'],
      ['estimativa-sem-guardar', 'Estimativa de faixa etária sem guardar imagem'],
      ['documento-descarte-imediato', 'Documento com descarte imediato'],
      ['conta-verificada', 'Conta já verificada'],
      ['responsavel-confirmado', 'Responsável confirmado'],
      ['cartao-titular', 'Cartão do titular']],
    'autodeclaracao', () => {});
  const selResultado = seletor('resultado', 'Resultado da aferição',
    [['maioridade', 'Maioridade'], ['menoridade', 'Menoridade'], ['inconclusivo', 'Inconclusivo']],
    'maioridade', () => {});
  const liberou = caixaMarcacao('liberou', 'O acesso foi liberado após esse resultado');
  liberou.entrada.checked = true;
  const guardouDoc = caixaMarcacao('guardou-documento', 'O documento ficou guardado');
  const guardouImg = caixaMarcacao('guardou-imagem', 'A imagem ficou guardada');
  const prova = caixaMarcacao('prova-minima', 'Prova mínima registrada (resultado, método, instante e hash)');
  const dados = campo('Dados coletados além do resultado (separados por vírgula)', 'dados-coletados',
    'input', 'Ex.: cpf, endereco-completo');
  const botao = el('button', null, 'Avaliar fluxo');
  const botaoFila = el('button', 'secundario', 'Registrar avaliação na fila');
  const saida = el('div');
  const montarFluxo = () => ({
    metodo: selMetodo.select.value,
    resultado: selResultado.select.value,
    liberouAcesso: liberou.entrada.checked,
    guardouDocumento: guardouDoc.entrada.checked,
    guardouImagem: guardouImg.entrada.checked,
    registrouProvaMinima: prova.entrada.checked,
    dadosColetados: dados.entrada.value.split(',').map((d) => d.trim()).filter(Boolean),
  });
  botao.addEventListener('click', () => {
    const servico = servicos.find((s) => s.id === selServico.select.value);
    mostrarAvaliacao(saida, avaliarFluxo(servico, montarFluxo()));
  });
  botaoFila.addEventListener('click', () => {
    const fluxo = montarFluxo();
    if (!fluxo.dadosColetados.length && fluxo.metodo === 'autodeclaracao' && !prova.entrada.checked) {
      // Mantém o estado de erro demonstrável e honesto: sem prova e
      // sem coleta declarada, pedimos a declaração completa.
      saida.replaceChildren(el('p', 'erro',
        'Dados recusados: declare os dados coletados ou marque a prova mínima registrada.'));
      return;
    }
    const r = registrarAvaliacao(estado, tenant.id, selServico.select.value, fluxo, Date.now());
    if (!r.ok) {
      saida.replaceChildren(el('p', 'erro', 'Dados recusados: confira serviço, método e resultado.'));
      return;
    }
    registrarAuditoria(estado.auditoria,
      { ator: papelAtual, acao: 'avaliacao:criar', tenantId: tenant.id, detalhe: `Avaliação ${r.avaliacao.id}: ${r.avaliacao.veredito}.` },
      Date.now());
    salvar();
    saida.replaceChildren(el('p', 'sucesso', r.duplicada
      ? `Avaliação igual já estava na fila: ocorrência somada (agora ${r.avaliacao.ocorrencias}).`
      : `Avaliação registrada: ${TEXTO_SELO[r.avaliacao.veredito]} (prova mínima ${r.avaliacao.prova}).`));
    avisar('Avaliação registrada na portaria.');
  });
  const acoes = el('div', 'acoes');
  acoes.append(botao, botaoFila);
  ficha.append(selServico.caixa, selMetodo.caixa, selResultado.caixa,
    liberou.caixa, guardouDoc.caixa, guardouImg.caixa, prova.caixa,
    dados.caixa, acoes, saida);
  return ficha;
}

function faixasServicos() {
  const tenant = tenantAtual();
  const secao = el('section', 'faixas');
  secao.append(el('h2', null, 'Faixas desta plataforma'));
  secao.append(el('p', null, tenant.nome));
  if (tenant.aviso) secao.append(el('p', 'aviso', tenant.aviso));
  for (const servico of servicosDoTenant()) {
    const c = classificarRisco(servico);
    const faixa = el('div', `faixa-servico ${c.nivel}`);
    const cabeca = el('div', 'faixa-cabeca');
    cabeca.append(el('span', 'faixa-nome', servico.nome));
    cabeca.append(el('strong', `nivel ${c.nivel}`, TEXTO_NIVEL[c.nivel]));
    faixa.append(cabeca);
    faixa.append(el('p', 'faixa-detalhe',
      `Público provável: ${servico.publicoProvavel}. Métodos aceitos: ${c.metodosAceitos.join(', ')}.`));
    secao.append(faixa);
  }
  const relatorio = relatorioProntidao(estado, tenant.id, Date.now());
  secao.append(el('p', 'aviso',
    `Prontidão: ${relatorio.avaliacoes} avaliação(ões), ${relatorio.pendentes} pendente(s), `
    + `${relatorio.diasAtePrazo} dia(s) até o prazo de adaptação de 17/03/2027. `
    + `Fonte: ${relatorio.fonte}, ${relatorio.fonteData}.`));
  secao.append(el('p', 'vazio', 'Plataformas e serviços fictícios de demonstração. Nenhum dado real.'));
  return secao;
}

function cabecalhoPortao(numero, nome, titulo, lede) {
  const cabeca = el('div', 'cabecalho-portao');
  cabeca.append(el('p', 'etiqueta-portao', `Portão ${numero} · ${nome}`));
  cabeca.append(el('h1', null, titulo));
  cabeca.append(el('p', 'lede', lede));
  return cabeca;
}

function reguaRisco(nivelAtual) {
  const regua = el('div', 'regua-risco');
  regua.setAttribute('role', 'img');
  const marcar = (nivel) => {
    regua.setAttribute('aria-label',
      `Régua de risco do serviço escolhido: nível ${TEXTO_NIVEL[nivel] ?? nivel}, `
      + 'entre baixo, médio, alto e crítico.');
    for (const degrau of regua.querySelectorAll('.degrau')) {
      degrau.classList.toggle('ativo', degrau.dataset.nivel === nivel);
    }
  };
  regua.append(el('p', 'regua-titulo', 'Régua de risco do serviço escolhido'));
  const degraus = el('div', 'regua-degraus');
  for (const nivel of ['baixo', 'medio', 'alto', 'critico']) {
    const degrau = el('div', `degrau ${nivel}`);
    degrau.dataset.nivel = nivel;
    degrau.append(el('span', 'bloco'), el('span', null, TEXTO_NIVEL[nivel]));
    degraus.append(degrau);
  }
  regua.append(degraus);
  marcar(nivelAtual);
  return { regua, marcar };
}

function paginaAvaliar() {
  const frag = document.createDocumentFragment();
  frag.append(cabecalhoPortao('01', 'Avaliar fluxo',
    'Checkbox de idade não é aferição.',
    'O Guia de Aferição de Idade da ANPD, de 09/12/2026, veda a '
    + 'autodeclaração para conteúdo proibido a menores. Aqui a plataforma '
    + 'classifica cada serviço pelo nível de risco, usa fluxo proporcional, '
    + 'guarda só prova mínima sem documento e demonstra prontidão com '
    + 'fonte e data, antes do prazo de 17/03/2027.'));
  frag.append(seletorTenant());
  const primeiro = servicosDoTenant()[0];
  const { regua, marcar } = reguaRisco(primeiro ? classificarRisco(primeiro).nivel : 'baixo');
  frag.append(regua);
  const mesa = el('div', 'mesa-portaria');
  mesa.append(fichaAvaliar(marcar), faixasServicos());
  frag.append(mesa);
  return frag;
}

function tabela(cabecalhos, linhas, textoVazio) {
  if (!linhas.length) return el('p', 'vazio', textoVazio);
  const rolagem = el('div', 'rolagem');
  const tab = el('table');
  const thead = el('thead');
  const tr = el('tr');
  for (const c of cabecalhos) tr.append(el('th', null, c));
  thead.append(tr);
  const tbody = el('tbody');
  for (const linha of linhas) {
    const trLinha = el('tr');
    for (const celula of linha) trLinha.append(el('td', null, String(celula)));
    tbody.append(trLinha);
  }
  tab.append(thead, tbody);
  rolagem.append(tab);
  return rolagem;
}

function paginaPainel() {
  const tenant = tenantAtual();
  const frag = document.createDocumentFragment();
  frag.append(cabecalhoPortao('02', 'Painel da plataforma', 'Painel da plataforma',
    'Visão do tenant: serviços classificados, fila de avaliações, relatório '
    + 'de prontidão e trilha de auditoria encadeada. No servidor SaaS, papel '
    + 'e isolamento entre tenants são impostos no servidor. Aqui o seletor '
    + 'de papel só demonstra a matriz.'));
  frag.append(seletorTenant());
  frag.append(seletor('papel', 'Papel (demonstração da matriz de autorização)',
    [['admin', 'admin'], ['operador', 'operador'], ['publico', 'publico']],
    papelAtual, (v) => { papelAtual = v; renderizar(); }).caixa);

  const r = resumo(estado);
  const contador = el('div', 'contador');
  contador.setAttribute('aria-label', 'Contador da portaria');
  for (const [valor, nome] of [[r.tenants, 'tenants'], [r.servicos, 'serviços'],
    [r.pendentes, 'avaliações pendentes'], [r.naoConformes, 'não conformes']]) {
    const caixa = el('div', 'contador-item');
    caixa.append(el('strong', null, String(valor)), el('span', null, nome));
    contador.append(caixa);
  }
  frag.append(contador);

  if (pode(papelAtual, 'avaliacao:listar')) {
    frag.append(el('h2', null, 'Fila de avaliações deste tenant'));
    const nomeServico = (id) => servicosDoTenant().find((s) => s.id === id)?.nome ?? id;
    frag.append(tabela(['Serviço', 'Veredito', 'Risco', 'Prova mínima', 'Estado', 'Última'],
      estado.avaliacoes.filter((a) => a.tenantId === tenant.id)
        .map((a) => [nomeServico(a.servicoId), TEXTO_SELO[a.veredito],
          TEXTO_NIVEL[a.nivel], a.prova, a.estado, dataHora(a.ultimaEm)]),
      'Nenhuma avaliação ainda para este tenant.'));
    const pendente = estado.avaliacoes.find(
      (a) => a.tenantId === tenant.id && a.estado === 'pendente',
    );
    if (pendente && pode(papelAtual, 'avaliacao:concluir')) {
      const botao = el('button', 'secundario', 'Concluir avaliação mais antiga');
      botao.addEventListener('click', () => {
        concluirAvaliacao(estado, tenant.id, pendente.id, Date.now());
        registrarAuditoria(estado.auditoria,
          { ator: papelAtual, acao: 'avaliacao:concluir', tenantId: tenant.id, detalhe: `Avaliação ${pendente.id} concluída.` },
          Date.now());
        salvar();
        avisar('Avaliação concluída.');
        renderizar();
      });
      frag.append(botao);
    }
    const relatorio = relatorioProntidao(estado, tenant.id, Date.now());
    frag.append(el('h2', null, 'Relatório de prontidão'));
    frag.append(el('p', 'aviso',
      `Serviços: ${relatorio.servicos} (crítico ${relatorio.porNivel.critico}, alto `
      + `${relatorio.porNivel.alto}, médio ${relatorio.porNivel.medio}, baixo `
      + `${relatorio.porNivel.baixo}). Avaliações: conforme ${relatorio.porVeredito.conforme}, `
      + `risco ${relatorio.porVeredito.risco}, não conforme ${relatorio.porVeredito['nao-conforme']}. `
      + `Prazo de adaptação ${relatorio.prazoAdaptacao}, fiscalização desde `
      + `${relatorio.inicioFiscalizacao}. ${relatorio.limite}`));
  } else {
    frag.append(el('p', 'aviso', 'O papel público não lista a fila de avaliações. No servidor, esta rota responde 403.'));
  }

  if (pode(papelAtual, 'servico:cadastrar')) {
    frag.append(el('h2', null, 'Cadastrar serviço (demonstração)'));
    const nome = campo('Nome do serviço', 'novo-servico', 'input', 'Ex.: Fórum Exemplo (fictício)');
    const publico = seletor('novo-publico', 'Público provável',
      [['criancas', 'Crianças'], ['adolescentes', 'Adolescentes'],
        ['misto', 'Misto'], ['adultos', 'Adultos']],
      'misto', () => {});
    const proibido = caixaMarcacao('novo-proibido', 'Tem conteúdo proibido a menores');
    const social = caixaMarcacao('novo-social', 'Tem interação social');
    const botao = el('button', 'secundario', 'Cadastrar serviço');
    const saida = el('div');
    botao.addEventListener('click', () => {
      const resultado = cadastrarServico(estado, tenant.id, {
        nome: nome.entrada.value, publicoProvavel: publico.select.value,
        conteudoProibidoMenores: proibido.entrada.checked,
        interacaoSocial: social.entrada.checked, demonstracao: true,
      });
      if (!resultado.ok) {
        saida.replaceChildren(el('p', 'erro', 'Dados recusados: confira o nome do serviço, sem duplicar.'));
        return;
      }
      registrarAuditoria(estado.auditoria,
        { ator: papelAtual, acao: 'servico:cadastrar', tenantId: tenant.id, detalhe: `Serviço ${resultado.servico.id} cadastrado.` },
        Date.now());
      salvar();
      avisar(`Serviço ${resultado.servico.nome} cadastrado.`);
      renderizar();
    });
    frag.append(nome.caixa, publico.caixa, proibido.caixa, social.caixa, botao, saida);
    frag.append(tabela(['Serviço', 'Público provável', 'Risco'],
      servicosDoTenant().map((s) => [s.nome, s.publicoProvavel, TEXTO_NIVEL[classificarRisco(s).nivel]]),
      'Nenhum serviço cadastrado.'));
  }

  if (pode(papelAtual, 'auditoria:ler')) {
    const integridade = verificarTrilha(estado.auditoria);
    frag.append(el('h2', null, 'Trilha de auditoria'));
    frag.append(el('p', integridade.ok ? 'sucesso' : 'erro',
      integridade.ok ? `Trilha íntegra: ${integridade.registros} registro(s) encadeados por hash.`
        : 'Trilha com elo quebrado. Investigar antes de confiar.'));
    frag.append(tabela(['#', 'Quando', 'Ator', 'Ação', 'Detalhe'],
      estado.auditoria.filter((x) => x.tenantId === tenant.id).slice(-12)
        .map((x) => [x.seq, dataHora(x.em), x.ator, x.acao, x.detalhe]),
      'Trilha vazia para este tenant.'));
  }

  if (pode(papelAtual, 'lgpd:exportar')) {
    const botao = el('button', 'secundario', 'Exportar dados do tenant');
    botao.addEventListener('click', () => {
      const dados = exportarTenant(estado, tenant.id);
      const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' });
      const link = el('a');
      link.href = URL.createObjectURL(blob);
      link.download = `afericao-pronta-${tenant.id}.json`;
      link.click();
      URL.revokeObjectURL(link.href);
      avisar('Exportação gerada.');
    });
    frag.append(botao);
  }

  if (pode(papelAtual, 'lgpd:excluir')) {
    frag.append(botaoApagarAparelho(() => {
      estado = estadoDemo(Date.now()); tenantAtualId = estado.tenants[0]?.id;
      avisar('Dados deste aparelho apagados.'); renderizar();
    }));
  }
  return frag;
}

function paginaMetodo() {
  const frag = document.createDocumentFragment();
  frag.append(cabecalhoPortao('03', 'Método e fontes', 'Método e fontes',
    `${FONTE.nome}, de ${FONTE.fonteData}. ${FONTE.fato}`));
  frag.append(el('h2', null, 'Como a aferição proporcional funciona'));
  const capitulos = el('ol', 'capitulos');
  PASSOS_METODO.forEach((passo, indice) => {
    const item = el('li');
    const numero = el('span', 'capitulo-num', String(indice + 1).padStart(2, '0'));
    numero.setAttribute('aria-hidden', 'true');
    item.append(numero, el('p', null, passo));
    capitulos.append(item);
  });
  frag.append(capitulos);
  frag.append(el('p', 'aviso',
    'Limite honesto: esta página é demonstração com plataformas fictícias e '
    + 'código local. O produto executável é o servidor (npm run server), com '
    + 'senhas por ambiente, sessão com expiração, limite de tentativas de '
    + 'login e autorização no servidor.'));
  return frag;
}

function renderizar() {
  const rota = location.hash.replace('#/', '') || '';
  document.title = rota === 'painel'
    ? 'Painel de prontidão: Aferição Pronta'
    : rota === 'metodo'
      ? 'Método de aferição: Aferição Pronta'
      : 'Aferição Pronta: idade por nível de risco, sem guardar documento';
  for (const elo of document.querySelectorAll('[data-portao]')) {
    if (elo.getAttribute('data-portao') === rota) elo.setAttribute('aria-current', 'page');
    else elo.removeAttribute('aria-current');
  }
  app.setAttribute('aria-busy', 'false');
  document.querySelector('[data-estado="carregando"]')?.remove();
  app.replaceChildren(
    rota === 'painel' ? paginaPainel() : rota === 'metodo' ? paginaMetodo() : paginaAvaliar(),
  );
}
window.addEventListener('hashchange', renderizar);
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => { /* offline é bônus */ });
}
renderizar();
void persistencia.carregar().then(() => renderizar());
