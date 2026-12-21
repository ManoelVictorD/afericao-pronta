import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Guardas de nascimento (piso dos 694 + design): identidade própria
// de catraca de portaria, tokens versionados, UI sem monolito,
// innerHTML proibido e fonte datada presente.
const ler = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

describe('guardas de elevação', () => {
  it('identidade própria: trilho ameixa, vidro, coral e menta da catraca', () => {
    const css = ler('src/styles.css').toLowerCase();
    expect(css).toContain('--trilho: #24102e');
    expect(css).toContain('--vidro: #e9ede8');
    expect(css).toContain('--coral: #d64524');
    expect(css).toContain('--menta: #14705f');
    for (const proibida of ['#0a1628', '#00d4b8', '#ffb020']) {
      expect(css).not.toContain(proibida);
      expect(ler('index.html').toLowerCase()).not.toContain(proibida);
    }
  });
  it('UI sem monolito (800 no máximo, ideal 500) e sem innerHTML', () => {
    const main = ler('src/main.js');
    expect(main.split('\n').length).toBeLessThanOrEqual(500);
    expect(main).not.toMatch(/\.innerHTML\s*=/);
    expect(main).not.toMatch(/insertAdjacentHTML/);
    expect(ler('eslint.config.mjs')).toContain('innerHTML proibido');
  });
  it('estados carregando, vazio e erro presentes na UI', () => {
    expect(ler('index.html')).toContain('data-estado="carregando"');
    expect(ler('src/main.js')).toContain('Nenhuma avaliação ainda');
    expect(ler('src/main.js')).toContain('Dados recusados');
  });
  it('fonte datada e frescor amarrados', () => {
    expect(ler('src/lib/afericao.js')).toContain("fonteData: '2026-12-09'");
    expect(ler('scripts/frescor-dados.json')).toContain('2026-12-09');
  });
  it('servidor impõe autorização e isolamento, documento nunca recebido', () => {
    const servidor = ler('src/server.mjs');
    expect(servidor).toContain('sessao.tenantId !== tenantId');
    expect(servidor).toContain('pode(sessao.papel, acao)');
    expect(servidor).toContain('timingSafeEqual');
    expect(servidor).not.toMatch(/fetch\(/);
    expect(ler('src/lib/afericao.js')).not.toMatch(/fetch\(/);
  });
});
