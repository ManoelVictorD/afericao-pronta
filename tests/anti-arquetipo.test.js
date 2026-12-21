import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Regressão do redesenho estrutural anti-arquétipo (baseline A140 a
// A147, varredura semanal de 21/12/2026): o cluster de 10 repos com
// score 0,73 compartilhava cabeçalho no topo, navegação horizontal,
// grade de cartões e carimbo inclinado. Recolorir não fecha: esta
// guarda reprova se o molde voltar, mesmo com outra cor.
const ler = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

describe('anti-arquétipo: catraca de portaria', () => {
  it('casca é trilho lateral com portões numerados, sem cabeçalho no topo', () => {
    const html = ler('index.html');
    expect(html).toContain('class="trilho-lateral"');
    expect(html).toContain('data-portao="painel"');
    expect(html).toContain('data-portao="metodo"');
    expect(html).not.toContain('class="topo"');
    expect(html).not.toContain('class="rodape"');
  });
  it('interface é ficha, faixas, régua e barra, sem grade de cartões nem carimbo', () => {
    const main = ler('src/main.js');
    const css = ler('src/styles.css');
    for (const peca of ['ficha', 'faixa-servico', 'regua-risco', 'barra ${resultado.veredito}', 'contador', 'capitulos']) {
      expect(main).toContain(peca);
    }
    for (const molde of ["'cartao'", "'cartao ", 'carimbo', 'metricas', 'class="grade"']) {
      expect(main).not.toContain(molde);
    }
    for (const moldeCss of ['.cartao', '.carimbo', '.metricas', '.grade']) {
      expect(css).not.toContain(moldeCss);
    }
    expect(css).toContain('--raio: 3px');
    expect(css).not.toContain('box-shadow');
  });
  it('tipografia própria auto-hospedada, sem fonte de sistema genérica', () => {
    const css = ler('src/styles.css');
    expect(css).toContain('Sinalizacao Condensada');
    expect(css).toContain('Ficha Serifada');
    expect(css).toContain('./fonts/sinalizacao-condensada.woff2');
    expect(css).not.toContain('DejaVu');
    expect(ler('src/fonts/FONTES.md')).toContain('SIL Open Font License');
  });
  it('descritor versionado bate com a interface entregue', () => {
    const descritor = JSON.parse(ler('docs/interface-descritor.json'));
    expect(descritor.nome).toBe('afericao-pronta');
    expect(descritor.header_nav).toContain('lateral');
    expect(descritor.cards.geometria).toContain('sem-cartoes');
    expect(descritor.secoes).toContain('regua-risco');
    expect(ler('docs/DESIGN.md')).toContain('interface-descritor.json');
  });
  it('sem travessão nem meia-risca no material visível', () => {
    for (const arquivo of ['index.html', 'src/main.js']) {
      expect(ler(arquivo)).not.toContain('—');
      expect(ler(arquivo)).not.toContain('–');
    }
  });
});
