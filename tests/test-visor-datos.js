// tests/test-visor-datos.js — Valida el filtro de privacidad y exclusiones del "Visor de Datos"
// (visor-datos.js). No expone funciones puras (todo vive dentro de loadVisorDatosPage), así que
// este test replica la MISMA lista de columnas sensibles y la misma regla de exclusión de carrera,
// contra las columnas reales del CSV 2026.
// Uso: node tests/test-visor-datos.js

const { load, assert, section } = require('./_harness');

function main() {
  const { encuestas } = load();

  section('Filtro de privacidad: columnas sensibles nunca deben quedar visibles por defecto');
  {
    const cleanData = encuestas.filter(d => !String(d['CARRERA'] || '').toUpperCase().includes('MARKETING'));
    assert(cleanData.length > 0, `hay filas tras excluir Marketing (${cleanData.length})`);
    assert(cleanData.length < encuestas.length, `excluir Marketing reduce el total (${cleanData.length} < ${encuestas.length})`);

    const sensitiveCols = ['dni', 'telefono', 'teléfono', 'celular', 'email', 'correo', 'nombres', 'apellidos', 'código'];
    const allHeaders = Object.keys(cleanData[0] || {});
    assert(allHeaders.length > 0, `hay columnas en el dataset (${allHeaders.length})`);
    const safeHeaders = allHeaders.filter(h => !sensitiveCols.some(sc => h.toLowerCase().includes(sc)));

    // El CSV es público: no puede traer identificadores, ni siquiera ocultos en la tabla.
    const identificadores = allHeaders.filter(h => /dni|correo|celular|tel[eé]fono|nombres|apellidos|^c[oó]digo/i.test(h));
    assert(identificadores.length === 0, `el archivo publicado no trae columnas personales (${identificadores.join(', ') || 'ninguna'})`);

    // Columnas NO sensibles (analíticas) sí deben seguir visibles — si el filtro fuera demasiado
    // agresivo, la página se quedaría sin nada útil que mostrar.
    assert(safeHeaders.includes('CARRERA'), "'CARRERA' sigue disponible para mostrar (no es dato sensible)");
    assert(safeHeaders.length > 50, `quedan suficientes columnas analíticas visibles (${safeHeaders.length} de ${allHeaders.length})`);

    console.log(`  -> ${allHeaders.length} columnas totales, ${allHeaders.length - safeHeaders.length} excluidas por sensibles, ${safeHeaders.length} visibles`);
  }

  console.log('\n✔ test-visor-datos.js: todas las verificaciones pasaron\n');
}

main();
