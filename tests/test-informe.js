// Cifras que deben mantenerse: base de ocupados, meta, y % calculados solo sobre quienes respondieron.
const { load, assert } = require('./_harness');

const { encuestas, universo, ctx } = load();
ctx.DataLoader.universo = universo;
ctx.DataLoader.encuestas = encuestas;
const P = ctx.PivotEngine, C = ctx.Calculations;

const esperado = (campo, n, sin) => {
  const c = P.conteo(campo, encuestas);
  assert(c.n === n && c.sin === sin, `${campo}: n=${c.n} (${n}), sin respuesta=${c.sin} (${sin})`);
};
const pct = (campo, valor) => {
  const n = P.conteo(campo, encuestas).n;
  return Math.round((Object.fromEntries(P.distribucion(campo, encuestas))[valor] / n) * 100);
};

assert(C.getRespuestasTrabajadores(encuestas).length === 3009, 'ocupados según la columna oficial: 3,009');
assert(C.getTrazabilidadPEAPorCarrera(encuestas).totales.totalMetaMuestral === 3698, 'meta muestral: 3,698');
esperado('personalCargo', 2970, 39);
esperado('ascenso', 2265, 48);
esperado('satisfaccion', 2970, 39);
esperado('tamanoEmpresa', 2399, 610);
esperado('primerEmpleo', 1440, 2152);
esperado('posgrado', 3562, 30);
assert(pct('primerEmpleo', 'Sí') === 79, 'primer empleo relacionado: 79%');
assert(pct('posgrado', 'Sí') === 20, 'estudios de posgrado: 20%');
assert(pct('nivelCargo', 'Semi Senior') === 9, 'Semi Senior: 9%');
assert(P.distribucion('nivelCargo', encuestas).find(([k]) => k === 'Trainee / Prácticas')[1] === 5, 'Trainee: 5 egresados');
console.log('✅ test-informe OK');
