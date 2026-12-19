// Tablero de gestión con trazabilidad
// Vista 1: operativo por gerencia.

// ---------- Vista 1: operativo por gerencia
function pintarOperativo() {
  const un = unidad(), R = cti(un, T), cIng = anio(un.ingresos) / anio(un.pIng), cGas = anio(un.gastos) / anio(un.pGas);
  $('#op-tiles').innerHTML = [
    ['Cartera', mm(un.cartera[T]), `+${fmt((un.cartera[T] / un.cartera[0] - 1) * 100, 1)} % en 24 meses`, 'cartera'],
    ['Ingresos del mes', mm(un.ingresos[T], 1), `${pct(cIng)} del presupuesto de 2026`, 'ingresos'],
    ['Gastos operativos del mes', mm(un.gastos[T], 1), `${pct(cGas)} del presupuesto de 2026`, 'gastos'],
    ['Cost-to-income', pct(R), `Meta del Consejo: ${pct(R - .05)} en 6 meses`, 'cti'],
    ['Costo de riesgo', pct(cor12(un, T), 2), `Era ${pct(cor12(un, 15), 2)} hace 9 meses`, 'cor'],
  ].map(cifraGrande).join('');
  const base = a => a.map(v => v / a[0] * 100);
  lineas($('#ch-base'), {aria: 'Cartera, gastos e ingresos en índice', etiquetas: meses, f: v => fmt(v), series: [
    {nombre: 'Cartera', color: 'var(--s1)', valores: base(un.cartera)}, {nombre: 'Gastos', color: 'var(--s2)', valores: base(un.gastos)}, {nombre: 'Ingresos', color: 'var(--s3)', valores: base(un.ingresos)}]});
  const k6 = (cti(un, T) / cti(un, 0)) ** (1 / 4), futuro = Array.from({length: 6}, (_, j) => mes(T + j + 1)), vacio = n => Array(n).fill(null);
  lineas($('#ch-cti'), {aria: 'Cost-to-income real, inercial y meta', etiquetas: [...meses, ...futuro], f: v => fmt(v, 1) + ' %', derecha: 150, series: [
    {nombre: 'Real', color: 'var(--s1)', arriba: true, valores: [...meses.map((_, t) => cti(un, t) * 100), ...vacio(6)]},
    {nombre: 'Si no se hace nada', color: 'var(--s2)', guion: true, valores: [...vacio(T), ...Array.from({length: 7}, (_, j) => R * 100 * k6 ** (j / 6))]},
    {nombre: 'Meta del Consejo', color: 'var(--s3)', guion: true, valores: [...vacio(T), ...Array.from({length: 7}, (_, j) => (R - .05 * j / 6) * 100)]}]});
  $('#op-tabla').innerHTML = '<thead><tr><th>Gerencia</th><th>Cartera<small>RD$ millones</small></th><th>Ingresos<small>% del presupuesto</small></th><th>Gastos<small>% del presupuesto</small></th><th>Cost-to-income<small>gastos ÷ ingresos</small></th><th>Costo de riesgo<small>% de la cartera, al año</small></th><th>Estado</th></tr></thead><tbody>' +
    GER.map(g => { const a = anio(g.ingresos) / anio(g.pIng), b = anio(g.gastos) / anio(g.pGas), r = cti(g, T);
      const est = (a < .95 || b > 1.05) ? semaforo('ries', 'Riesgo') : (a < .97 || b > 1.03) ? semaforo('aten', 'Atención') : semaforo('bien', 'Bien');
      return `<tr class="click ${g.id === estado.ger ? 'sel' : ''}" data-ger="${g.id}" tabindex="0"><td>${g.nombre}</td><td class="num">${fmt(g.cartera[T])}</td><td class="num">${barra(a)}${pct(a)}</td><td class="num">${barra(b)}${pct(b)}</td><td class="num">${pct(r)}</td><td class="num">${pct(cor12(g, T), 2)}</td><td>${est}</td></tr>`; }).join('') + '</tbody>';
  const ic = (un.ingresos[T] / un.cartera[T]) / (un.ingresos[0] / un.cartera[0]) - 1, gc = (un.gastos[T] / un.cartera[T]) / (un.gastos[0] / un.cartera[0]) - 1;
  const h = [`La cartera creció ${fmt((un.cartera[T] / un.cartera[0] - 1) * 100)} % en 24 meses y los ingresos, ${fmt((un.ingresos[T] / un.ingresos[0] - 1) * 100)} %: cada peso de cartera rinde ${fmt(-ic * 100)} % menos.`];
  h.push(gc < 0 ? `El gasto por peso de cartera bajó ${fmt(-gc * 100)} %: el deterioro del cost-to-income viene del ingreso.` : `El gasto por peso de cartera subió ${fmt(gc * 100)} %: aquí presionan el ingreso y el gasto.`);
  h.push(`El cost-to-income pasó de ${pct(cti(un, 0))} a ${pct(R)}. Sin cambios, sube ${fmt(R * 100 * (k6 - 1), 1)} puntos más en 6 meses.`);
  if (cIng < .97) h.push(`Los ingresos de 2026 van ${mm(anio(un.pIng) - anio(un.ingresos))} por debajo del presupuesto.`);
  if (cGas > 1.03) h.push(`Los gastos de 2026 van ${mm(anio(un.gastos) - anio(un.pGas))} por encima del presupuesto.`);
  if (cor12(un, T) > cor12(un, 15) * 1.2) h.push(`El costo de riesgo subió de ${pct(cor12(un, 15), 2)} a ${pct(cor12(un, T), 2)} en 9 meses.`);
  if (un !== banca) h.push(`Su cost-to-income está ${fmt(Math.abs(R - cti(banca, T)) * 100, 1)} puntos ${R > cti(banca, T) ? 'por encima' : 'por debajo'} del de la banca.`);
  $('#op-hall').innerHTML = h.map(t => `<li>${t}</li>`).join('');
  $('#op-mes').innerHTML = '<thead><tr><th>Mes</th><th>Real<small>RD$ millones</small></th><th>Presupuesto<small>RD$ millones</small></th><th>Cumplimiento<small>real ÷ presupuesto</small></th></tr></thead><tbody>' + Array.from({length: 11}, (_, j) => 14 + j).map(t =>
    `<tr><td>${mes(t)}</td><td class="num">${fmt(un.ingresos[t], 1)}</td><td class="num">${fmt(un.pIng[t], 1)}</td><td class="num">${barra(un.ingresos[t] / un.pIng[t])}${pct(un.ingresos[t] / un.pIng[t])}</td></tr>`).join('') +
    `</tbody><tfoot><tr><td><b>Ene-nov</b></td><td class="num"><b>${fmt(anio(un.ingresos), 1)}</b></td><td class="num"><b>${fmt(anio(un.pIng), 1)}</b></td><td class="num"><b>${pct(cIng)}</b></td></tr></tfoot>`;
  const suyos = un === banca ? CLIENTES : CLIENTES.filter(c => c.ger === un), nr = suyos.filter(c => c.rent < 0), ingTot = suma(suyos.map(c => c.ingreso));
  let acum = 0, n80 = 0; for (const c of [...suyos].sort((a, b) => b.ingreso - a.ingreso)) { acum += c.ingreso; n80++; if (acum >= .8 * ingTot) break; }
  $('#op-cartera').innerHTML = cifras([['Clientes', suyos.length], ['Hacen el 80 % del ingreso', n80], ['No rentables', nr.length], ['Lo que restan al año', mm(suma(nr.map(c => -c.rent)))],
    ['Planes en ruta', nr.filter(c => c.efect >= .7).length + ' de ' + nr.length], ['Efectividad de sus planes', nr.length ? pct(suma(nr.map(c => c.logrado)) / suma(nr.map(c => c.esperado)), 0) : 'no aplica']]);
  const q = (R - .05) / R, xi = 1 / q - 1;
  $('#op-meta').innerHTML = '<thead><tr><th>Camino</th><th>Ingresos<small>cambio en 6 meses</small></th><th>Gastos<small>cambio en 6 meses</small></th></tr></thead><tbody>' +
    [['1. Solo ingresos', xi, 0], ['2. Solo gastos', 0, q - 1], ['3. Combinado', xi / 2, q * (1 + xi / 2) - 1]].map(([n, a, b]) =>
      `<tr><td>${n}</td><td class="num">${a ? '+' + fmt(a * 100, 1) + ' %' : 'sin cambio'}</td><td class="num">${b ? fmt(b * 100, 1) + ' %' : 'sin cambio'}</td></tr>`).join('') +
    `</tbody><tfoot><tr><td colspan="3" class="nota">Recta del mandato: (1 + cambio en gastos) = (meta ÷ actual) × (1 + cambio en ingresos).</td></tr></tfoot>`;
}
