// Tablero de gestión con trazabilidad
// Piezas de interfaz: íconos, gráfico de líneas, cascada de suma y resta, barras, semáforos y cifras.

// ---------- Íconos, semáforos, barras y cifras
const icono = id => `<svg class="i" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const verRastro = (kpi, texto = 'Ver rastro') => `<button class="rastro" data-kpi="${kpi}">${icono('rastro')}${texto}</button>`;
// Cada estado lleva forma, color y texto: nunca depende solo del color
function semaforo(clase, texto, nota = '') { return `<span class="estado ${clase}">${icono(clase)}${texto}${nota ? ` <span>${nota}</span>` : ''}</span>`; }
// Barra de cumplimiento contra presupuesto: llega hasta 120 % y marca el 100 %
const barra = v => `<span class="barra meta" title="${pct(v)}"><i style="width:${Math.min(100, v * 100 / 1.2)}%"></i></span>`;
// Barra de avance de 0 a 100 %
const barraPct = x => `<span class="barra" title="${pct(x, 0)}"><i style="width:${Math.min(100, x * 100)}%"></i></span>`;
const cifras = lista => lista.map(([k, val]) => `<div><span>${k}</span><b class="num">${val}</b></div>`).join('');
// Cifra grande con sus unidades en pequeño: "RD$ 139,240 MM" o "59.9 %"
const conUnidades = v => String(v).replace(/^RD\$ /, '<small>RD$</small> ').replace(/ MM$/, ' <small>MM</small>').replace(/ %$/, '<small class="pc">%</small>').replace(/ de /, ' <small>de</small> ');
const cifraGrande = ([k, v, s, kpi]) => `<div class="cifra"><span class="k">${k}</span><span class="v num">${conUnidades(v)}</span><span class="s">${s}</span>${verRastro(kpi)}</div>`;
const meses = Array.from({length: T + 1}, (_, t) => mes(t));

// ---------- Gráfico de líneas con cruz y etiqueta al pasar el cursor
// Se dibuja al ancho real de su contenedor para que el texto no se encoja en el teléfono.
// Si es ancho, cada línea lleva su nombre al final; si es estrecho, los nombres van en una leyenda arriba.
const tip = $('#tip');
function verTip(e, html) { tip.innerHTML = html; tip.style.display = 'block'; tip.style.left = Math.max(8, Math.min(e.clientX + 14, innerWidth - 270)) + 'px'; tip.style.top = (e.clientY + 14) + 'px'; }
function lineas(el, cfg) {
  const W = Math.max(300, Math.round(el.clientWidth) || 640), estrecho = W < 520, H = estrecho ? 236 : Math.round(W * .44);
  const m = {t: 18, r: estrecho ? 12 : (cfg.derecha || 104), b: 28, l: 46};
  const todos = cfg.series.flatMap(s => s.valores.filter(v => v != null));
  let lo = Math.min(...todos), hi = Math.max(...todos); const aire = (hi - lo) * .1 || 1; lo -= aire; hi += aire;
  const n = cfg.etiquetas.length, x = i => m.l + (W - m.l - m.r) * i / (n - 1), y = v => m.t + (H - m.t - m.b) * (1 - (v - lo) / (hi - lo));
  const ultimo = se => se.valores.filter(v => v != null).pop();
  let s = estrecho ? `<div class="leyenda">${cfg.series.map(se => `<span><i class="${se.guion ? 'guion' : ''}" style="color:${se.color}"></i>${se.nombre} <b>${cfg.f(ultimo(se))}</b></span>`).join('')}</div>` : '';
  s += `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${cfg.aria}">`;
  for (let k = 0; k <= 4; k++) { const v = lo + (hi - lo) * k / 4;
    s += `<line class="grid" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/><text class="tick" x="${m.l - 7}" y="${y(v) + 4}" text-anchor="end">${cfg.f(v)}</text>`; }
  for (let i = 0; i < n; i += 6) s += `<text class="tick" x="${x(i)}" y="${H - 8}" text-anchor="middle">${cfg.etiquetas[i]}</text>`;
  cfg.series.forEach(se => {
    const pts = se.valores.map((v, i) => v == null ? null : [x(i), y(v)]).filter(Boolean), fin = pts[pts.length - 1];
    s += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${se.color}" stroke-width="2" stroke-linejoin="round" ${se.guion ? 'stroke-dasharray="6 4"' : ''}/>`;
    s += `<circle cx="${fin[0]}" cy="${fin[1]}" r="4.5" fill="${se.color}" stroke="var(--papel)" stroke-width="2"/>`;
    if (!estrecho) s += se.arriba ? `<text class="endlabel" x="${fin[0] - 8}" y="${fin[1] - 10}" text-anchor="end">${se.nombre} ${cfg.f(ultimo(se))}</text>`
                                  : `<text class="endlabel" x="${fin[0] + 10}" y="${fin[1] + 4}">${se.nombre} ${cfg.f(ultimo(se))}</text>`;
  });
  s += `<line class="cross" y1="${m.t}" y2="${H - m.b}" visibility="hidden"/><rect class="hit" x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}" fill="transparent"/></svg>`;
  s += `<details class="datos"><summary>Ver datos</summary><div class="scroll"><table class="cortas"><thead><tr><th>Mes</th>${cfg.series.map(se => `<th>${se.nombre}</th>`).join('')}</tr></thead><tbody>` +
       cfg.etiquetas.map((e, i) => `<tr><td>${e}</td>${cfg.series.map(se => `<td class="num">${se.valores[i] == null ? '' : cfg.f(se.valores[i])}</td>`).join('')}</tr>`).join('') + '</tbody></table></div></details>';
  el.innerHTML = s;
  const hit = el.querySelector('.hit'), cruz = el.querySelector('.cross');
  hit.addEventListener('pointermove', e => { const r = hit.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round((e.clientX - r.left) / r.width * (n - 1))));
    cruz.setAttribute('x1', x(i)); cruz.setAttribute('x2', x(i)); cruz.setAttribute('visibility', 'visible');
    verTip(e, `<b>${cfg.etiquetas[i]}</b>` + cfg.series.filter(se => se.valores[i] != null).map(se => `<div><i style="background:${se.color}"></i>${se.nombre}: ${cfg.f(se.valores[i])}</div>`).join('')); });
  hit.addEventListener('pointerleave', () => { cruz.setAttribute('visibility', 'hidden'); tip.style.display = 'none'; });
}

// ---------- Cascada de suma y resta: se lee de arriba abajo, como un estado de resultados
// Cada renglón parte de lo que venía. Lo que se resta se le quita al final de la barra (naranja) y lo que queda sigue en claro;
// lo que suma se le agrega al final (verde). Los renglones con «=» son el resultado hasta ahí. Una línea fina marca el cero
// y un hilo punteado lleva lo que queda de un renglón al siguiente.
// pasos: [nombre, monto] o [nombre, monto, 'res'] si el renglón de arranque ya es un resultado; monto null = resultado acumulado.
function cascada(el, pasos) {
  let ac = 0;
  const filas = pasos.map(([n, val, tipo], i) => {
    if (val == null) return {n, op: '=', v: ac, res: true, a: Math.min(0, ac), b: Math.max(0, ac), saldo: ac};
    const antes = ac; ac += val;
    // lo que sigue en pie del saldo anterior después de este renglón: del cero al extremo más cercano
    const queda = antes > 0 && ac > 0 ? [0, Math.min(antes, ac)] : antes < 0 && ac < 0 ? [Math.max(antes, ac), 0] : null;
    return {n, op: i === 0 ? '' : val < 0 ? '−' : '+', v: val, res: tipo === 'res', a: Math.min(antes, ac), b: Math.max(antes, ac), queda, saldo: ac, antes};
  });
  const lo = Math.min(0, ...filas.map(f => f.a)), hi = Math.max(0, ...filas.map(f => f.b)), px = x => (x - lo) / ((hi - lo) || 1) * 100, signo = x => fmt(x, 1).replace('-', '−');
  // La leyenda solo nombra lo que aparece en esta cascada
  const mov = filas.filter((f, i) => !f.res && i > 0), hay = (cond, clase, texto) => cond ? `<span><i class="clave ${clase}"></i>${texto}</span>` : '';
  const guia = '<p class="guia"><span class="frase">Se lee de arriba abajo: cada renglón le quita o le agrega a lo que venía.</span>' +
    hay(mov.some(f => f.v < 0), 'resta', 'Se resta') + hay(filas.some(f => f.queda && f.queda[1] > 0), 'queda', 'Queda de lo anterior') + hay(filas.some(f => !f.res && f.v > 0), 'suma', 'Se suma') +
    hay(filas.some(f => f.queda && f.queda[0] < 0), 'queda neg', 'Pérdida que sigue') + hay(filas.some(f => f.res && f.v >= 0), 'total', 'Resultado') + hay(filas.some(f => f.res && f.v < 0), 'perdida', 'Pérdida') + '</p>';
  el.innerHTML = guia + filas.map((f, i) => {
    const color = f.res ? (f.v < 0 ? 'var(--crit)' : 'var(--profundo)') : f.v < 0 ? 'var(--s2)' : 'var(--s3)', k = f.res ? (f.op ? ' res' : ' res ini') : '';
    const radio = f.a < 0 && f.b > 0 ? '3px' : f.b > 0 ? '0 3px 3px 0' : '3px 0 0 3px'; // se redondea el extremo que se aleja del cero
    const dice = f.res || i === 0 ? `${f.n}: ${signo(f.v)}` : f.v < 0 ? `Se resta ${fmt(-f.v, 1)}` : `Se suma ${fmt(f.v, 1)}`;
    const queda = f.queda ? `<i class="queda${f.queda[0] < 0 ? ' neg' : ''}" style="left:${px(f.queda[0])}%;width:${px(f.queda[1]) - px(f.queda[0])}%" title="${f.queda[0] < 0 ? 'Pérdida que sigue: ' + signo(f.queda[0]) : 'Queda de lo anterior: ' + signo(f.queda[1])}"></i>` : '';
    const hilo = i < filas.length - 1 ? `<i class="hilo" style="left:${px(f.saldo)}%"></i>` : '';
    return `<span class="op${k}" aria-hidden="true">${f.op}</span><span class="n${k}">${f.op === '−' ? '<span class="vh">menos </span>' : f.op === '+' ? '<span class="vh">más </span>' : f.op === '=' ? '<span class="vh">igual a </span>' : ''}${f.n}</span>` +
           `<span class="trk${k}" style="--cero:${px(0)}%">${hilo}${queda}<i class="mov" style="left:${px(f.a)}%;width:${px(f.b) - px(f.a)}%;background:${color};border-radius:${radio}" title="${dice}"></i></span>` +
           `<span class="val num${k}">${f.res ? signo(f.v) : fmt(Math.abs(f.v), 1)}</span>`; }).join('');
}
