// Tablero de gestión con trazabilidad
// Vista 4: trazabilidad de KPIs.

// ---------- Vista 4: trazabilidad
function pintarRastro() {
  const k = KPIS.find(x => x.id === estado.kpi);
  const titulo = (n, t) => `<h3><span>${n}</span>${t}</h3>`;
  const col = (cual, mapa, activos) => `<div class="col" data-col="${cual}">${Object.entries(mapa).map(([id, n]) => `<div class="nodo ${activos.includes(id) ? 'on' : ''}">${n}</div>`).join('')}</div>`;
  $('#ra-titulo').textContent = 'De la fuente al reporte: ' + k.n;
  $('#ra-linaje').innerHTML = titulo(1, 'Fuentes') + titulo(2, 'Base única') + titulo(3, 'Indicador') + titulo(4, 'Salidas') +
    col('fuentes', FUENTES, k.fuentes) + col('base', {base: 'Base de gestión, corte nov 2026 v3'}, ['base']) + col('kpi', {kpi: k.n + ' = ' + k.valor}, ['kpi']) + col('salidas', SALIDAS, k.salidas);
  trazarHilos(!quieto);
  $('#ra-tabla').innerHTML = '<thead><tr><th>Indicador</th><th>Tipo</th><th>Cuadre</th></tr></thead><tbody>' + KPIS.map(x =>
    `<tr class="click ${x.id === k.id ? 'sel' : ''}" data-kpi="${x.id}" tabindex="0"><td>${x.n}</td><td><span class="tag ${x.tipo === 'Regulatorio' ? 'reg' : ''}">${x.tipo}</span></td><td>${x.cuadra ? semaforo('bien', 'Cuadra') : semaforo('aten', 'Diferencia')}</td></tr>`).join('') + '</tbody>';
  // Los montos del cuadre van en RD$ millones; los indicadores en porcentaje llevan su propia unidad
  const conUni = (v, d, uni) => uni ? fmt(v, d) + uni : 'RD$ ' + fmt(v, d) + ' MM';
  const num = ([n, v, d, uni]) => `<div><span>${n}</span><b class="num">${conUni(v, d, uni)}</b></div>`;
  const historial = k.ver.map(x => { const [v, cuando, que] = x.split(' · '); return `<b>${v}</b>, ${cuando}: ${que}`; }).join('<br>');
  $('#ra-ficha').innerHTML = `<h2>${k.n}</h2><p class="sub">Indicador ${k.tipo === 'Regulatorio' ? 'regulatorio' : 'de gestión'}, con actualización ${k.frec.toLowerCase()}</p>
    <dl class="det"><dt>Definición</dt><dd>${k.def}</dd><dt>Fórmula</dt><dd>${k.formula}</dd><dt>Dueño</dt><dd>${k.dueno}</dd>
    <dt>Fuentes</dt><dd>${k.fuentes.map(f => FUENTES[f]).join(', ')}</dd><dt>Atribución</dt><dd>A la gerencia que tenía el cliente en cada mes, no a la de hoy.</dd>
    ${k.norma ? `<dt>Referencia</dt><dd>${k.norma} Ilustrativa: se valida con Riesgos y Cumplimiento.</dd>` : ''}
    <dt>Lo usan</dt><dd>${k.salidas.map(s => SALIDAS[s]).join(', ')}</dd><dt>Historial</dt><dd>${historial}</dd></dl>
    <div class="cuadre">${num(k.a)}${num(k.b)}<div><span>Diferencia</span><b class="num">${conUni(k.dif, k.a[2], k.a[3])}</b></div>${k.cuadra ? semaforo('bien', 'Cuadra') : semaforo('aten', 'En revisión con ' + k.dueno)}</div>`;
  $('#ra-cortes').innerHTML = [
    ['vig', 'Versión 3', '9 dic 2026, 08:12', 'c41e9a7f', 'Ajuste contable de gastos asignados: +RD$ 1.8 MM. Cambia el cost-to-income de dos gerencias; ingresos y cartera, sin cambio.'],
    ['', 'Versión 2', '4 dic 2026, 08:10', '7b02d3e5', 'Dos clientes pasan de gerencia desde julio. El total de la banca no cambia; el cumplimiento de dos gerencias, sí.'],
    ['', 'Versión 1', '2 dic 2026, 08:14', '9f3a6c10', 'Primera copia del corte al cierre contable.']]
    .map(([c, t, cuando, hu, d]) => `<li class="${c}"><b>${t}</b>${c ? '<span class="tag reg">vigente</span>' : ''}<span class="cuando">${cuando}</span>${d}<br><code>huella ${hu}</code></li>`).join('');
  $('#ra-avisos').innerHTML = [
    `Costo de riesgo: el motor de provisiones y contabilidad difieren en RD$ 3.1 MM (${fmt(3.1 / provAnual * 100, 2)} %). En revisión con Riesgos.`,
    `${CLIENTES.filter(c => c.antes).length} clientes cambiaron de gerencia en 2026: su resultado se reparte por mes entre la gerencia anterior y la actual.`,
    'Presupuesto de la cartera reasignada: se resta a la gerencia de origen para no contarlo dos veces.',
    'Clientes sin gerencia asignada: 0. Lo que no se puede asignar va a una fila aparte y cuenta en el total.'].map(t => `<li>${t}</li>`).join('');
}

// ---------- Hilos del linaje: une cada fuente activa con la base, la base con el indicador y el indicador con sus salidas
// animar = true cuando cambia el indicador; al redibujar por un cambio de tamaño, los hilos aparecen quietos.
function trazarHilos(animar = false) {
  const caja = $('#ra-linaje'); if (!caja || !caja.offsetParent) return;
  const viejo = caja.querySelector('.hilos'); if (viejo) viejo.remove();
  const marco = caja.getBoundingClientRect();
  const lado = (nodo, derecho) => { const r = nodo.getBoundingClientRect(); return [(derecho ? r.right : r.left) - marco.left, r.top + r.height / 2 - marco.top]; };
  const activos = cual => [...caja.querySelectorAll(`[data-col="${cual}"] .nodo.on`)];
  const base = activos('base')[0], kpi = activos('kpi')[0]; if (!base || !kpi) return;
  const hilo = (a, b, clase) => { const [x1, y1] = lado(a, true), [x2, y2] = lado(b, false), c = (x2 - x1) / 2;
    return `<path class="${clase}" pathLength="1" d="M${x1} ${y1}C${x1 + c} ${y1} ${x2 - c} ${y2} ${x2} ${y2}"/>`; };
  const trazos = activos('fuentes').map(f => hilo(f, base, 't1')).join('') + hilo(base, kpi, 't2') + activos('salidas').map(s => hilo(kpi, s, 't3')).join('');
  caja.insertAdjacentHTML('beforeend', `<svg class="hilos ${animar ? '' : 'quieto'}" aria-hidden="true">${trazos}</svg>`);
}
