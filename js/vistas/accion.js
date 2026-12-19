// Tablero de gestión con trazabilidad
// Vista 3: plan de acción 360 de la cartera.

// ---------- Vista 3: plan de acción 360 de la cartera
function pintarAccion() {
  const perdida = suma(NR.map(c => -c.rent)), esp = suma(NR.map(c => c.esperado)), log = suma(NR.map(c => c.logrado)), salieron = NR.filter(c => c.rent + c.logrado >= 0).length;
  $('#ac-tiles').innerHTML = [
    ['Clientes no rentables', `${NR.length} de ${CLIENTES.length}`, `restan ${mm(perdida)} al año`, 'rent'],
    ['Aporte esperado de las rutas', mm(esp), `al año, como máximo; cubre ${pct(esp / perdida, 0)} de la pérdida`, 'efect'],
    ['Logrado al tercer corte', mm(log), `${salieron} clientes ya salieron de pérdida`, 'efect'],
    ['Efectividad global', pct(log / esp, 0), 'aporte logrado ÷ aporte esperado', 'efect'],
  ].map(cifraGrande).join('');
  // Los cuatro clústeres: quién entra, con qué se empieza y cuántos clientes hay en cada uno
  $('#ac-clusters').innerHTML = '<thead><tr><th>Clúster</th><th class="izq">Entra aquí el cliente no rentable cuando</th><th class="izq">Con qué empieza su ruta</th><th>Clientes</th><th>Pérdida<small>RD$ millones al año</small></th></tr></thead><tbody>' +
    Object.entries(CLUSTERS).map(([k, CL]) => { const suyos = NR.filter(c => c.cluster === +k);
      return `<tr><td><b>${k}. ${CL.n}</b></td><td class="texto" data-t="Entra cuando">${CL.regla}</td><td class="texto" data-t="Empieza con">${PALANCAS[ORDEN[k][0]].n}</td><td class="num" data-t="Clientes">${suyos.length}</td><td class="num" data-t="Pérdida, RD$ millones al año">${fmt(suma(suyos.map(c => -c.rent)), 1)}</td></tr>`; }).join('') + '</tbody>';
  const grupos = {};
  NR.forEach(c => { const k = c.cluster + '|' + c.combo; (grupos[k] = grupos[k] || {cluster: c.cluster, combo: c.combo, lista: []}).lista.push(c); });
  const filas = Object.values(grupos).map(gp => { const e = suma(gp.lista.map(c => c.esperado)), l = suma(gp.lista.map(c => c.logrado));
    return {...gp, n: gp.lista.length, esp: e, log: l, ef: e ? l / e : 0, sal: gp.lista.filter(c => c.rent + c.logrado >= 0).length}; }).sort((a, b) => a.cluster - b.cluster || b.ef - a.ef);
  let banda = true;
  $('#ac-matriz').innerHTML = '<thead><tr><th>Clúster</th><th class="izq">Combinación de estrategias</th><th>Clientes</th><th>Aporte esperado<small>RD$ millones al año</small></th><th>Logrado al corte 3<small>RD$ millones</small></th><th>Efectividad<small>logrado ÷ esperado</small></th><th>Salieron de pérdida<small>clientes</small></th></tr></thead><tbody>' +
    filas.map((f, i) => { const primera = !i || filas[i - 1].cluster !== f.cluster, varias = filas.filter(x => x.cluster === f.cluster).length > 1;
      if (primera) banda = !banda;
      return `<tr class="${banda ? 'banda' : ''}"><td>${primera ? `<b>${CLUSTERS[f.cluster].n}</b>` : ''}</td><td class="izq">${f.combo}${primera && varias ? '<span class="tag reg mejor">Mejor resultado</span>' : ''}</td><td class="num">${f.n}</td><td class="num">${fmt(f.esp, 1)}</td><td class="num">${fmt(f.log, 1)}</td><td class="num">${barraPct(f.ef)}${pct(f.ef, 0)}</td><td class="num">${f.sal} de ${f.n}</td></tr>`; }).join('') + '</tbody>';
  $('#ac-palancas').innerHTML = `<thead><tr><th rowspan="2">Estrategia</th><th rowspan="2">Clientes</th><th rowspan="2">Aporte esperado<small>RD$ millones al año</small></th><th colspan="${CORTES.length}" class="grupo">Efectividad a cada corte<small>logrado ÷ esperado</small></th></tr><tr class="sub">${CORTES.map(k => `<th>${k}</th>`).join('')}</tr></thead><tbody>` + Object.entries(PALANCAS).map(([id, P]) => {
    const usos = NR.flatMap(c => c.ruta.filter(p => p.id === id)); if (!usos.length) return '';
    const e = suma(usos.map(p => p.esperado)), ef = k => suma(usos.map(p => p.logro[k])) / e;
    return `<tr><td>${P.n}</td><td class="num">${usos.length}</td><td class="num">${fmt(e, 1)}</td><td class="num">${pct(ef(0), 0)}</td><td class="num">${pct(ef(1), 0)}</td><td class="num">${barraPct(ef(2))}${pct(ef(2), 0)}</td></tr>`; }).join('') + '</tbody>';
  const I = banca.ingresos[T] * 12, G = banca.gastos[T] * 12, R = G / I;
  const mueve = (k, tipo) => suma(NR.flatMap(c => c.ruta.filter(p => PALANCAS[p.id].mueve === tipo).map(p => k === 'esp' ? p.esperado : p.logro[2])));
  const puntos = k => (R - (G - mueve(k, 'gasto')) / (I + mueve(k, 'ingreso'))) * 100;
  const pe = puntos('esp'), pl = puntos('log'), ancho = p => Math.max(0, Math.min(100, p / 5 * 100));
  $('#ac-mandato').innerHTML = `<div class="medidor" role="img" aria-label="Los planes llevan ${fmt(pl, 1)} puntos logrados y llegarían a ${fmt(pe, 1)} si las rutas se cumplen, de una meta de 5.0 puntos">
    <div class="pista"><i class="esp" style="width:${ancho(pe)}%"></i><i class="log" style="width:${ancho(pl)}%"></i></div><div class="escala"><span>0</span><span>5.0 puntos</span></div></div>
    <div class="cifras">${cifras([['<i class="clave log"></i>Logrado al corte 3', fmt(pl, 1) + ' puntos'], ['<i class="clave esp"></i>Si las rutas se cumplen', fmt(pe, 1) + ' puntos'], ['<i class="clave meta"></i>Meta del Consejo', '5.0 puntos']])}</div>`;
  $('#ac-nota').textContent = `Son puntos porcentuales de cost-to-income. Los planes de acción cubren ${pct(pe / 5, 0)} del mandato. El resto viene de las palancas de toda la banca, es decir, de acciones que no dependen de un solo cliente: precio en las renovaciones, comisiones y control del gasto. Las estrategias de riesgo no mueven el cost-to-income, pero sí la rentabilidad.`;
  $('#ac-leyenda').textContent = 'Estado del plan al corte 3. ' + LEYENDA_ESTADO + ' Toque una fila para abrir el detalle del cliente con su ruta y su protocolo.';
  $('#ac-clientes').innerHTML = '<thead><tr><th rowspan="2">Cliente</th><th rowspan="2" class="izq">Clúster</th><th rowspan="2" class="izq">Ruta</th><th colspan="3" class="grupo">RD$ millones</th><th rowspan="2">Efectividad<small>logrado ÷ esperado</small></th><th rowspan="2">Estado</th></tr><tr class="sub"><th>Pérdida al año</th><th>Esperado al año</th><th>Logrado, corte 3</th></tr></thead><tbody>' +
    [...NR].sort((a, b) => a.rent - b.rent).map(c => `<tr class="click" data-cli="${c.cod}" tabindex="0"><td><b>${c.cod}</b> ${c.sector}</td><td class="izq">${CLUSTERS[c.cluster].n}</td><td class="ruta">${c.combo}</td><td class="num">${fmt(-c.rent, 1)}</td><td class="num">${fmt(c.esperado, 1)}</td><td class="num">${fmt(c.logrado, 1)}</td><td class="num">${pct(c.efect, 0)}</td><td>${estadoPlan(c.efect)}</td></tr>`).join('') + '</tbody>';
}
