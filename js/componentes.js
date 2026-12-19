// Tablero de gestión con trazabilidad
// Piezas de interfaz: gráfico de líneas, cascada, barras, semáforos y cifras.

// ---------- Gráfico de líneas con cruz y etiqueta al pasar el cursor
const tip = $('#tip');
function verTip(e, html) { tip.innerHTML = html; tip.style.display = 'block'; tip.style.left = Math.min(e.clientX + 14, innerWidth - 270) + 'px'; tip.style.top = (e.clientY + 14) + 'px'; }
function lineas(el, cfg) {
  const W = 640, H = 270, m = {t: 18, r: cfg.derecha || 104, b: 28, l: 46};
  const todos = cfg.series.flatMap(s => s.valores.filter(v => v != null));
  let lo = Math.min(...todos), hi = Math.max(...todos); const aire = (hi - lo) * .1 || 1; lo -= aire; hi += aire;
  const n = cfg.etiquetas.length, x = i => m.l + (W - m.l - m.r) * i / (n - 1), y = v => m.t + (H - m.t - m.b) * (1 - (v - lo) / (hi - lo));
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${cfg.aria}">`;
  for (let k = 0; k <= 4; k++) { const v = lo + (hi - lo) * k / 4;
    s += `<line class="grid" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/><text class="tick" x="${m.l - 6}" y="${y(v) + 4}" text-anchor="end">${cfg.f(v)}</text>`; }
  for (let i = 0; i < n; i += 6) s += `<text class="tick" x="${x(i)}" y="${H - 8}" text-anchor="middle">${cfg.etiquetas[i]}</text>`;
  cfg.series.forEach(se => {
    const pts = se.valores.map((v, i) => v == null ? null : [x(i), y(v)]).filter(Boolean), fin = pts[pts.length - 1], ult = se.valores.filter(v => v != null).pop();
    s += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${se.color}" stroke-width="2" stroke-linejoin="round" ${se.guion ? 'stroke-dasharray="6 4"' : ''}/>`;
    s += `<circle cx="${fin[0]}" cy="${fin[1]}" r="4.5" fill="${se.color}" stroke="var(--surface)" stroke-width="2"/>`;
    s += se.arriba ? `<text class="endlabel" x="${fin[0] - 8}" y="${fin[1] - 10}" text-anchor="end">${se.nombre} ${cfg.f(ult)}</text>`
                   : `<text class="endlabel" x="${fin[0] + 9}" y="${fin[1] + 4}">${se.nombre} ${cfg.f(ult)}</text>`;
  });
  s += `<line class="cross" y1="${m.t}" y2="${H - m.b}" visibility="hidden"/><rect class="hit" x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}" fill="transparent"/></svg>`;
  s += `<details class="datos"><summary>Ver datos</summary><div class="scroll"><table><thead><tr><th>Mes</th>${cfg.series.map(se => `<th>${se.nombre}</th>`).join('')}</tr></thead><tbody>` +
       cfg.etiquetas.map((e, i) => `<tr><td>${e}</td>${cfg.series.map(se => `<td class="num">${se.valores[i] == null ? '' : cfg.f(se.valores[i])}</td>`).join('')}</tr>`).join('') + '</tbody></table></div></details>';
  el.innerHTML = s;
  const hit = el.querySelector('.hit'), cruz = el.querySelector('.cross');
  hit.addEventListener('pointermove', e => { const r = hit.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round((e.clientX - r.left) / r.width * (n - 1))));
    cruz.setAttribute('x1', x(i)); cruz.setAttribute('x2', x(i)); cruz.setAttribute('visibility', 'visible');
    verTip(e, `<b>${cfg.etiquetas[i]}</b>` + cfg.series.filter(se => se.valores[i] != null).map(se => `<div><i style="background:${se.color}"></i>${se.nombre}: ${cfg.f(se.valores[i])}</div>`).join('')); });
  hit.addEventListener('pointerleave', () => { cruz.setAttribute('visibility', 'hidden'); tip.style.display = 'none'; });
}
function pill(clase, texto, nota = '') { return `<span class="pill ${clase}"><b>${{bien: '✓', aten: '!', ries: '✕'}[clase]}</b>${texto}${nota ? ` <span>${nota}</span>` : ''}</span>`; }
const barra = v => `<span class="barra" title="${pct(v)}"><i style="width:${Math.min(100, v * 100 / 1.2)}%"></i></span>`;
const meses = Array.from({length: T + 1}, (_, t) => mes(t));

// ---------- Cascada reutilizable: cada barra arranca donde terminó la anterior (valor null = subtotal)
function cascada(el, pasos) {
  let ac = 0;
  const filas = pasos.map(([n, val, tono]) => { const desde = val == null ? 0 : ac; if (val != null) ac += val; return {n, v: val == null ? ac : val, a: Math.min(desde, ac), b: Math.max(desde, ac), tono}; });
  const lo = Math.min(0, ...filas.map(f => f.a)), hi = Math.max(0, ...filas.map(f => f.b)), px = x => (x - lo) / (hi - lo) * 100;
  el.innerHTML = filas.map(f => { const total = f.tono === 'tot' || f.tono === 'ink';
    const color = f.tono === 'tot' ? (f.v < 0 ? 'var(--crit)' : 'var(--accent)') : f.tono === 'ink' ? 'var(--muted)' : `var(--${f.tono})`;
    return `<span class="${total ? 'tot' : ''}">${f.n}</span><span class="trk" style="background-position:${px(0)}% 0"><i style="left:${px(f.a)}%;width:${px(f.b) - px(f.a)}%;background:${color}"></i></span><span class="val num ${total ? 'tot' : ''}">${fmt(f.v, 1)}</span>`; }).join('');
}
const barraPct = x => `<span class="barra" title="${pct(x, 0)}"><i style="width:${Math.min(100, x * 100)}%"></i></span>`;
const cifras = lista => lista.map(([k, val]) => `<div><span>${k}</span><b class="num">${val}</b></div>`).join('');
