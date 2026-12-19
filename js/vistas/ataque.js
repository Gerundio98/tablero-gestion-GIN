// Tablero de gestión con trazabilidad
// Vista 3: plan de ataque 360 de la cartera.

// ---------- Vista 3: plan de ataque 360 de la cartera
function pintarAtaque() {
  const perdida = suma(NR.map(c => -c.rent)), esp = suma(NR.map(c => c.esperado)), log = suma(NR.map(c => c.logrado)), salieron = NR.filter(c => c.rent + c.logrado >= 0).length;
  $('#at-tiles').innerHTML = [
    ['Clientes no rentables', `${NR.length} de ${CLIENTES.length}`, `restan ${mm(perdida)} al año`, 'rent'],
    ['Aporte esperado de las rutas', mm(esp), `${pct(esp / perdida, 0)} de la pérdida`, 'efect'],
    ['Logrado al tercer corte', mm(log), `${salieron} clientes ya salieron de pérdida`, 'efect'],
    ['Efectividad global', pct(log / esp, 0), 'aporte logrado ÷ aporte esperado', 'efect'],
  ].map(([k, val, nota, id]) => `<div class="card tile"><span class="k">${k}</span><span class="v num">${val}</span><span class="s">${nota}</span><button class="rastro" data-kpi="${id}">Ver rastro</button></div>`).join('');
  const grupos = {};
  NR.forEach(c => { const k = c.cluster + '|' + c.combo; (grupos[k] = grupos[k] || {cluster: c.cluster, combo: c.combo, lista: []}).lista.push(c); });
  const filas = Object.values(grupos).map(gp => { const e = suma(gp.lista.map(c => c.esperado)), l = suma(gp.lista.map(c => c.logrado));
    return {...gp, n: gp.lista.length, esp: e, log: l, ef: e ? l / e : 0, sal: gp.lista.filter(c => c.rent + c.logrado >= 0).length}; }).sort((a, b) => a.cluster - b.cluster || b.ef - a.ef);
  $('#at-matriz').innerHTML = '<thead><tr><th>Tipo de cliente</th><th style="text-align:left">Combinación de estrategias</th><th>Clientes</th><th>Aporte esperado</th><th>Logrado</th><th>Efectividad</th><th>Salieron de pérdida</th></tr></thead><tbody>' +
    filas.map((f, i) => { const primera = !i || filas[i - 1].cluster !== f.cluster, varias = filas.filter(x => x.cluster === f.cluster).length > 1;
      return `<tr><td>${primera ? `<b>${CLUSTERS[f.cluster].n}</b>` : ''}</td><td style="text-align:left">${f.combo}${primera && varias ? '<span class="mejor">mejor resultado</span>' : ''}</td><td class="num">${f.n}</td><td class="num">${fmt(f.esp, 1)}</td><td class="num">${fmt(f.log, 1)}</td><td class="num">${barraPct(f.ef)}${pct(f.ef, 0)}</td><td class="num">${f.sal} de ${f.n}</td></tr>`; }).join('') + '</tbody>';
  $('#at-palancas').innerHTML = `<thead><tr><th>Estrategia</th><th>Clientes</th><th>Esperado</th>${CORTES.map(k => `<th>${k}</th>`).join('')}</tr></thead><tbody>` + Object.entries(PALANCAS).map(([id, P]) => {
    const usos = NR.flatMap(c => c.ruta.filter(p => p.id === id)); if (!usos.length) return '';
    const e = suma(usos.map(p => p.esperado)), ef = k => suma(usos.map(p => p.logro[k])) / e;
    return `<tr><td>${P.n}</td><td class="num">${usos.length}</td><td class="num">${fmt(e, 1)}</td><td class="num">${pct(ef(0), 0)}</td><td class="num">${pct(ef(1), 0)}</td><td class="num">${barraPct(ef(2))}${pct(ef(2), 0)}</td></tr>`; }).join('') + '</tbody>';
  const I = banca.ingresos[T] * 12, G = banca.gastos[T] * 12, R = G / I;
  const mueve = (k, tipo) => suma(NR.flatMap(c => c.ruta.filter(p => PALANCAS[p.id].mueve === tipo).map(p => k === 'esp' ? p.esperado : p.logro[2])));
  const puntos = k => (R - (G - mueve(k, 'gasto')) / (I + mueve(k, 'ingreso'))) * 100;
  $('#at-mandato').innerHTML = cifras([['Si las rutas se cumplen', fmt(puntos('esp'), 1) + ' puntos'], ['Logrado al corte', fmt(puntos('log'), 1) + ' puntos'], ['Meta del Consejo', '5.0 puntos']]);
  $('#at-nota').textContent = `Los planes de ataque cubren ${pct(puntos('esp') / 5, 0)} del mandato. El resto viene de las palancas de toda la banca: precio en las renovaciones, comisiones y control del gasto. Las estrategias de riesgo no mueven el cost-to-income, pero sí la rentabilidad.`;
  $('#at-clientes').innerHTML = '<thead><tr><th>Cliente</th><th style="text-align:left">Tipo</th><th style="text-align:left">Ruta</th><th>Pérdida</th><th>Esperado</th><th>Logrado</th><th>Efectividad</th><th>Estado</th></tr></thead><tbody>' +
    [...NR].sort((a, b) => a.rent - b.rent).map(c => `<tr class="click" data-cli="${c.cod}" tabindex="0"><td>${c.cod} · ${c.sector}</td><td style="text-align:left">${CLUSTERS[c.cluster].n}</td><td style="text-align:left">${c.combo}</td><td class="num">${fmt(-c.rent, 1)}</td><td class="num">${fmt(c.esperado, 1)}</td><td class="num">${fmt(c.logrado, 1)}</td><td class="num">${pct(c.efect, 0)}</td><td>${estadoPlan(c.efect)}</td></tr>`).join('') + '</tbody>';
}
