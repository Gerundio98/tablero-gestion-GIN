// Tablero de gestión con trazabilidad
// Vista 2: detalle por cliente.

// ---------- Vista 2: detalle por cliente (portada, resumen ejecutivo, rentabilidad y plan de ataque)
function pintarCliente() {
  const c = CLIENTES.find(x => x.cod === estado.cli), g = c.ger, TG = TGER[g.id], total = suma(CLIENTES.map(x => x.rent));
  const tasa = c.ingreso / c.cartera, margen = c.rent / c.cartera, grande = c.cartera >= mediana, alto = margen >= TB.rent;
  const cuadrante = alto ? (grande ? 'Proteger' : 'Crecer') : (grande ? 'Ajustar precio' : 'Revisar modelo de atención');
  const eps = Math.log(1 + c.crecI) / Math.log(1 + c.crecC), caida = c.usoAntes - c.uso, brechaComis = (TG.comis - c.comisRD / c.cartera) * c.cartera;
  $('#cl-id').innerHTML = `<b>${c.cod}</b><span>${c.sector}</span>`;
  $('#cl-ficha').innerHTML = [['Gerencia actual', g.nombre], ['Gestión en 2026', c.antes ? `${c.antes.nombre} (ene-jun), ${g.nombre} (jul-nov)` : `${g.nombre} (ene-nov)`],
    ['Cartera', mm(c.cartera)], ['Clasificación de riesgo', c.clasif + ', mayor deudor comercial'], ['Cuadrante', cuadrante], ['Tipo en el plan de ataque', c.ruta ? CLUSTERS[c.cluster].n : 'No aplica: es rentable']]
    .map(([k, val]) => `<div><span>${k}</span>${val}</div>`).join('');
  $('#cl-sem').innerHTML = [
    ['Ingresos', mm(c.ingreso, 1), `${c.crecI >= 0 ? '+' : ''}${fmt(c.crecI * 100)} % en 24 meses; su cartera, +${fmt(c.crecC * 100)} %`, c.crecI < 0 ? 'ries' : eps < EPS_I ? 'aten' : 'bien'],
    ['Precio', pct(tasa, 2), `de ingreso por peso de cartera; la banca, ${pct(TB.ingreso, 2)}`, tasa < TB.ingreso * .85 ? 'ries' : tasa < TB.ingreso ? 'aten' : 'bien'],
    ['Rentabilidad', mm(c.rent, 1), `margen de ${pct(margen, 2)}; la banca, ${pct(TB.rent, 2)}`, c.rent < 0 ? 'ries' : margen < TB.rent ? 'aten' : 'bien'],
    ['Riesgo', 'Clasificación ' + c.clasif, `costo de riesgo de ${pct(c.riesgoRD / c.cartera, 2)} de su cartera`, 'CD'.includes(c.clasif) ? 'ries' : c.clasif === 'B' ? 'aten' : 'bien'],
    ['Mora', c.atraso ? c.atraso + ' días' : 'Al día', c.atraso ? 'de atraso en su cuota más antigua' : 'sin cuotas atrasadas', c.atraso > 30 ? 'ries' : c.atraso > 0 ? 'aten' : 'bien'],
    ['Actividad', pct(c.uso, 0), `de su línea en uso; hace 6 meses, ${pct(c.usoAntes, 0)}`, caida >= .15 ? 'ries' : caida >= .05 ? 'aten' : 'bien'],
  ].map(([k, val, nota, tono]) => `<div class="semc ${tono}">${semaforo(tono, {bien: 'Bien', aten: 'Atención', ries: 'Riesgo'}[tono])}<span class="k">${k}</span><span class="v num">${conUnidades(val)}</span><span class="s">${nota}</span></div>`).join('');
  const h = [];
  if (c.rent < 0) h.push(`No es rentable: resta ${mm(-c.rent, 1)} al año después del riesgo y del costo de atenderlo.`);
  else h.push(`Deja ${mm(c.rent, 1)} al año, ${fmt(c.rent / total * 100, 1)} % de la rentabilidad de la banca.`);
  if (c.riesgoRD >= c.ingreso) h.push(`Su costo de riesgo (${mm(c.riesgoRD, 1)}) supera todo su ingreso neto (${mm(c.ingreso, 1)}).`);
  else if ('CD'.includes(c.clasif)) h.push(`Su costo de riesgo se lleva ${fmt(c.riesgoRD / c.ingreso * 100)} % de su ingreso neto.`);
  if (tasa < TB.ingreso) h.push(`Cada peso que se le presta rinde ${pct(tasa, 2)}, contra ${pct(TB.ingreso, 2)} de la banca.`);
  if (eps < EPS_I && c.crecI >= 0) h.push(`Su cartera creció ${fmt(c.crecC * 100)} % y su ingreso ${fmt(c.crecI * 100)} %: el crecimiento no se está cobrando.`);
  if (c.crecI < 0) h.push(`Su ingreso bajó ${fmt(-c.crecI * 100)} % en 24 meses mientras su cartera creció ${fmt(c.crecC * 100)} %.`);
  if (brechaComis > .05) h.push(`Sus comisiones están ${mm(brechaComis, 1)} por debajo de lo que daría el promedio de su gerencia.`);
  if (c.servirRD / c.cartera > TB.servir * 1.2) h.push(`Atenderlo cuesta ${pct(c.servirRD / c.cartera, 2)} de su cartera, contra ${pct(TB.servir, 2)} de la banca.`);
  if (caida >= .05) h.push(`El uso de su línea cayó ${fmt(caida * 100)} puntos en 6 meses.`);
  if (c.antes) h.push(`Cambió de gerencia en julio: su resultado de enero a junio cuenta para ${c.antes.nombre}, no para ${g.nombre}.`);
  $('#cl-hall').innerHTML = h.slice(0, 8).map(t => `<li>${t}</li>`).join('');
  const prio = [];
  if (c.ruta) c.ruta.forEach(p => prio.push(`${PALANCAS[p.id].n}: ${mm(p.esperado, 1)}.`));
  else {
    if (brechaComis > .05) prio.push(`Llevar sus comisiones al promedio de su gerencia: ${mm(brechaComis, 1)}.`);
    if (caida >= .05) prio.push(`Recuperar la mitad del uso perdido de su línea: ${mm(c.ingreso * caida / c.usoAntes * .5, 1)}.`);
    prio.push(alto ? `${cuadrante === 'Proteger' ? 'Proteger la relación' : 'Crecer con este margen'}: cada RD$ 100 MM adicionales de cartera dejan ${mm(100 * margen, 1)} al año.` : `Subir su margen al de la banca: ${mm((TB.rent - margen) * c.cartera, 1)}.`);
  }
  if (c.ruta && c.falta > 0) prio.push(`Ajuste técnico en la renovación: ${fmt(c.falta / c.cartera * 10000)} puntos básicos de precio, o reducir la exposición.`);
  $('#cl-prio').innerHTML = prio.slice(0, 4).map(t => `<li>${t}</li>`).join('');
  const propio = {ingreso: tasa, comis: c.comisRD / c.cartera, riesgo: c.riesgoRD / c.cartera, servir: c.servirRD / c.cartera, rent: margen, uso: c.uso, crec: c.crecC};
  const fila = (n, k, d = 2) => `<tr><td>${n}</td><td class="num">${pct(propio[k], d)}</td><td class="num">${pct(TG[k], d)}</td><td class="num">${pct(TB[k], d)}</td></tr>`;
  $('#cl-comp').innerHTML = `<thead><tr><th>Indicador</th><th>${c.cod}</th><th>${g.nombre}</th><th>Banca</th></tr></thead><tbody>` + fila('Ingreso neto sobre cartera', 'ingreso') + fila('Comisiones sobre cartera', 'comis') +
    fila('Costo de riesgo sobre cartera', 'riesgo') + fila('Costo de servir sobre cartera', 'servir') + fila('Rentabilidad neta sobre cartera', 'rent') + fila('Uso de la línea', 'uso', 0) + fila('Crecimiento de la cartera en 24 meses', 'crec', 0) + '</tbody>';
  cascada($('#cl-wf'), [['Intereses cobrados', c.intereses, 's3'], ['Costo de fondeo', -c.fondeo, 's2'], ['Comisiones', c.comisRD, 's3'], ['Ingreso neto', null, 'ink'], ['Costo de riesgo', -c.riesgoRD, 's2'], ['Costo de servir', -c.servirRD, 's2'], ['Rentabilidad neta', null, 'tot']]);
  lineas($('#ch-cli'), {aria: 'Cartera e ingreso del cliente en índice', etiquetas: meses, f: x => fmt(x), series: [
    {nombre: 'Cartera', color: 'var(--s1)', valores: meses.map((_, t) => 100 * (1 + c.crecC) ** (t / T))}, {nombre: 'Ingreso', color: 'var(--s3)', valores: meses.map((_, t) => 100 * (1 + c.crecI) ** (t / T))}]});
  if (!c.ruta) { $('#cl-plan').innerHTML = `<p class="lema">Este cliente es rentable y no lleva plan de ataque. El plan se arma solo para los clientes activos que no son rentables; aquí la prioridad es ${cuadrante.toLowerCase()}.</p>`; return; }
  const CL = CLUSTERS[c.cluster];
  $('#cl-plan').innerHTML = `<div><h3>Tipo: ${CL.n}</h3><p class="lema" style="margin-top:4px">Está en este tipo porque ${CL.por}. ${c.falta > 0 ? `La ruta no alcanza a cubrir la pérdida: faltan ${mm(c.falta, 1)}, que piden un ajuste técnico en la renovación o reducir la exposición.` : 'Las estrategias de la ruta, sumadas en orden, cubren la pérdida.'}</p></div>
    <div class="cifras">${cifras([['Pérdida al año', mm(-c.rent, 1)], ['Aporte esperado de la ruta', mm(c.esperado, 1)], ['Resultado con la ruta', mm(c.rent + c.esperado, 1)], ['Logrado al corte', mm(c.logrado, 1)], ['Efectividad', pct(c.efect, 0)]])}</div>
    <div class="dos"><div><h3>La ruta, paso a paso</h3><p class="sub">Aporte esperado y logrado en cada corte, RD$ millones</p><div class="scroll"><table><thead><tr><th>Paso y estrategia</th><th>Esperado</th>${CORTES.map(k => `<th>${k}</th>`).join('')}<th>Efectividad</th></tr></thead><tbody>` +
    c.ruta.map((p, i) => `<tr><td>${i + 1}. ${PALANCAS[p.id].n}</td><td class="num">${fmt(p.esperado, 1)}</td>${p.logro.map(x => `<td class="num">${fmt(x, 1)}</td>`).join('')}<td class="num">${barraPct(p.logro[2] / p.esperado)}${pct(p.logro[2] / p.esperado, 0)}</td></tr>`).join('') +
    `</tbody></table></div><p style="margin-top:12px">${estadoPlan(c.efect)}</p></div><div><h3>De la pérdida al resultado con la ruta</h3><p class="sub">RD$ millones al año, si la ruta se cumple</p><div class="wf" id="cl-ruta"></div></div></div>
    <div><h3>Protocolo</h3><p class="sub">Qué se hace, quién responde y qué pasa si no mejora</p><dl class="det proto"><dt>Primer paso, igual para todos</dt><dd>Visita del gerente con esta hoja, cobro de las comisiones pactadas y plan de pago para todo atraso.</dd><dt>Qué se hace ya</dt><dd>${CL.ya}</dd><dt>Meta</dt><dd>${CL.meta}</dd><dt>Responsable</dt><dd>${CL.resp}</dd><dt>Si en el próximo corte no mejora</dt><dd>${CL.si}</dd></dl></div>`;
  cascada($('#cl-ruta'), [['Resultado de hoy', c.rent, 'tot'], ...c.ruta.map(p => [PALANCAS[p.id].corto, p.esperado, 's3']), ['Resultado con la ruta', null, 'tot']]);
}
