import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Regressão AUD-04 de 2026-12-23: CLS de 0,714 a 0,826 nas larguras
// de celular porque o estado inicial só existia depois do JavaScript
// e o rodapé era empurrado pela ficha inteira. Correção na causa:
// estado inicial pré-renderizado no HTML, carregando como sobreposição
// fixa fora do fluxo e conteúdo presente sem JavaScript.
const ler = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

describe('CLS do estado inicial (AUD-04, 2026-12-23)', () => {
  it('index.html pré-renderiza a página inicial completa', () => {
    const html = ler('index.html');
    expect(html).toContain('Checkbox de idade não é aferição.');
    expect(html).toContain('class="ficha"');
    expect(html).toContain('class="faixas"');
    expect(html).toContain('Plataforma Alfa (demonstração)');
    expect(html).toContain('id="liberou" checked');
    expect(html).toContain('aria-current="page"');
  });

  it('carregando é sobreposição fixa fora do fluxo, removida no render', () => {
    const html = ler('index.html');
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    expect(main).not.toContain('data-estado="carregando"');
    expect(html).toContain('data-estado="carregando"');
    expect(ler('src/styles.css')).toMatch(/\.estado-carregando \{[^}]*position: fixed; inset: 0;/);
    expect(ler('src/main.js')).toContain('data-estado="carregando"]\')?.remove()');
  });

  it('sem JavaScript o conteúdo aparece e a sobreposição some', () => {
    const html = ler('index.html');
    expect(html).toContain('<noscript><link rel="stylesheet" href="./sem-js.css"></noscript>');
    // Só em public: na raiz o Vite incorporaria a folha ao CSS
    // principal e esconderia o carregando também com JavaScript.
    expect(existsSync(new URL('../sem-js.css', import.meta.url))).toBe(false);
    expect(existsSync(new URL('../public/sem-js.css', import.meta.url))).toBe(true);
    expect(ler('public/sem-js.css')).toContain('.estado-carregando { display: none; }');
  });
});
