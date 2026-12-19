// Tablero de gestión con trazabilidad
// Vista 4: trazabilidad de KPIs.

// ---------- Vista 4: trazabilidad
function pintarRastro() {
  const k = KPIS.find(x => x.id === estado.kpi);
  const col = (titulo, mapa, activos) => `<div class="col"><h3>${titulo}</h3>${Object.entries(mapa).map(([id, n]) => `<div class="nodo ${activos.includes(id) ? 'on' : ''}">${n}</div>`).join('')}</div>`;
  $('#ra-titulo').textContent = 'De la fuente al reporte: ' + k.n;
  $('#ra-linaje').innerHTML = col('1 · Fuentes', FUENTES, k.fuentes) + col('2 · Base única', {base: 'Base de gestión, corte nov 2026 v3'}, ['base']) + col('3 · Indicador', {kpi: k.n + ' = ' + k.valor}, ['kpi']) + col('4 · Salidas', SALIDAS, k.salidas);
  $('#ra-tabla').innerHTML = '<thead><tr><th>Indicador</th><th>Tipo</th><th>Cuadre</th></tr></thead><tbody>' + KPIS.map(x =>
    `<tr class="click ${x.id === k.id ? 'sel' : ''}" data-kpi="${x.id}" tabindex="0"><td>${x.n}</td><td><span class="tag ${x.tipo === 'Regulatorio' ? 'reg' : ''}">${x.tipo}</span></td><td>${x.cuadra ? pill('bien', 'Cuadra') : pill('aten', 'Diferencia')}</td></tr>`).join('') + '</tbody>';
  const num = ([n, v, d, uni]) => `<div><span>${n}</span><b class="num">${fmt(v, d)}${uni}</b></div>`;
  $('#ra-ficha').innerHTML = `<h2>${k.n}</h2><p class="sub">${k.tipo} · se actualiza con frecuencia ${k.frec.toLowerCase()}</p>
    <dl class="det"><dt>Definición</dt><dd>${k.def}</dd><dt>Fórmula</dt><dd>${k.formula}</dd><dt>Dueño</dt><dd>${k.dueno}</dd>
    <dt>Fuentes</dt><dd>${k.fuentes.map(f => FUENTES[f]).join(', ')}</dd><dt>Atribución</dt><dd>A la gerencia que tenía el cliente en cada mes, no a la de hoy.</dd>
    ${k.norma ? `<dt>Referencia</dt><dd>${k.norma} Ilustrativa: se valida con Riesgos y Cumplimiento.</dd>` : ''}
    <dt>Lo usan</dt><dd>${k.salidas.map(s => SALIDAS[s]).join(', ')}</dd><dt>Historial</dt><dd>${k.ver.join('<br>')}</dd></dl>
    <div class="cuadre" style="margin-top:12px">${num(k.a)}${num(k.b)}<div><span>Diferencia</span><b class="num">${fmt(k.dif, k.a[2])}</b></div>${k.cuadra ? pill('bien', 'Cuadra') : pill('aten', 'En revisión con ' + k.dueno)}</div>`;
  $('#ra-cortes').innerHTML = [
    ['vig', 'Versión 3 · 9 dic 2026, 08:12', 'c41e9a7f', 'Ajuste contable de gastos asignados: +RD$ 1.8 MM. Cambia el cost-to-income de dos gerencias; ingresos y cartera, sin cambio.'],
    ['', 'Versión 2 · 4 dic 2026, 08:10', '7b02d3e5', 'Dos clientes pasan de gerencia desde julio. El total de la banca no cambia; el cumplimiento de dos gerencias, sí.'],
    ['', 'Versión 1 · 2 dic 2026, 08:14', '9f3a6c10', 'Primera copia del corte al cierre contable.']]
    .map(([c, t, hu, d]) => `<li class="${c}"><b>${t}</b>${c ? ' · vigente' : ''}<br>${d}<br><code>huella ${hu}</code></li>`).join('');
  $('#ra-avisos').innerHTML = [
    `Costo de riesgo: el motor de provisiones y contabilidad difieren en RD$ 3.1 MM (${fmt(3.1 / provAnual * 100, 2)} %). En revisión con Riesgos.`,
    `${CLIENTES.filter(c => c.antes).length} clientes cambiaron de gerencia en 2026: su resultado se reparte por mes entre la gerencia anterior y la actual.`,
    'Presupuesto de la cartera reasignada: se resta a la gerencia de origen para no contarlo dos veces.',
    'Clientes sin gerencia asignada: 0. Lo que no se puede asignar va a una fila aparte y cuenta en el total.'].map(t => `<li>${t}</li>`).join('');
}
