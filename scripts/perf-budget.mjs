// perf-budget.mjs: onda 12 (16/12/2026, piso A86): orçamento de bytes
// (scripts/perf-budget.json). Budget = medido na elevação +15% (ratchet);
// estouro = exit 1. Performance budget real no CI, não menção.
import { closeSync, fstatSync, openSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(readFileSync(join(raiz, "scripts", "perf-budget.json"), "utf8"));
function bytes(p) {
  // Sem TOCTOU (CodeQL js/file-system-race): abre uma vez e mede pelo
  // descritor (fstatSync(fd)); diretorio e listado depois de fechar.
  let fd;
  try {
    fd = openSync(p, "r");
    const st = fstatSync(fd);
    if (st.isFile()) return st.size;
    if (!st.isDirectory()) return 0;
  } finally { if (fd !== undefined) closeSync(fd); }
  return readdirSync(p).filter((n) => !["node_modules", "coverage", "dist", "__pycache__"].includes(n)).reduce((s, n) => s + bytes(join(p, n)), 0);
}
// Grupos separados: código e fontes auto-hospedadas têm tetos próprios,
// para fonte nunca esconder crescimento de código nem o contrário.
const grupos = cfg.grupos ?? [{ nome: "total", paths: cfg.paths, maxBytes: cfg.maxBytes }];
let estourou = false;
for (const grupo of grupos) {
  let total = 0;
  for (const rel of grupo.paths) { const b = bytes(join(raiz, rel)); console.log(`${grupo.nome} ${rel}: ${b} bytes`); total += b; }
  console.log(`${grupo.nome}: total ${total} bytes; budget ${grupo.maxBytes} bytes`);
  if (total > grupo.maxBytes) { console.error(`PERF BUDGET ESTOURADO: ${grupo.nome}`); estourou = true; }
}
console.log(`nota: ${cfg.nota}`);
if (estourou) process.exit(1);
console.log("OK: dentro do orçamento de performance.");
