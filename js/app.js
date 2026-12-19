// Tablero de gestión con trazabilidad
// Arranque: llena los selectores y el sello del corte, conecta los eventos y pinta la primera vista.

// ---------- Eventos y arranque
$('#sel-ger').innerHTML = '<option value="todas">Toda la banca</option>' + GER.map(g => `<option value="${g.id}">${g.nombre}</option>`).join('');
$('#sel-cli').innerHTML = CLIENTES.map(c => `<option value="${c.cod}">${c.cod} ${c.sector} (${c.ger.nombre})</option>`).join('');
// El sello dice de qué corte salen todas las cifras de la pantalla y cuántos indicadores cuadran; lleva a la trazabilidad
$('#sello').innerHTML = `${icono('rastro')}<span><b>Corte de noviembre 2026, versión 3</b><small>${KPIS.filter(k => k.cuadra).length} de ${KPIS.length} indicadores cuadran</small></span>`;
$('#sel-ger').addEventListener('change', e => { estado.ger = e.target.value; pintar(); });
$('#sel-cli').addEventListener('change', e => { estado.cli = e.target.value; pintar(); });
document.addEventListener('click', e => {
  const sec = e.target.closest('[data-sec]'); if (sec) { document.getElementById(sec.dataset.sec).scrollIntoView({behavior: 'smooth', block: 'start'}); return; }
  const t = e.target.closest('[data-tab],[data-kpi],[data-ger],[data-cli]'); if (!t) return;
  if (t.dataset.cli) { estado.cli = t.dataset.cli; $('#sel-cli').value = estado.cli; ir('cliente'); scrollTo({top: 0}); return; }
  if (t.dataset.tab) ir(t.dataset.tab);
  else if (t.dataset.kpi) { estado.kpi = t.dataset.kpi; ir('rastro'); scrollTo({top: 0}); }
  else { estado.ger = t.dataset.ger; $('#sel-ger').value = estado.ger; pintar(); scrollTo({top: 0}); }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('tr.click')) e.target.click(); });
const vistaDe = () => { const h = location.hash.slice(1); return h === 'ataque' ? 'accion' : h; }; // el nombre anterior de la vista sigue abriendo el plan de acción
addEventListener('hashchange', () => { const h = vistaDe(); if (VISTAS.includes(h) && h !== estado.tab) { estado.tab = h; pintar(); } });
// Los gráficos y los hilos del linaje se dibujan al ancho real: se rehacen si cambia el ancho o cuando termina de cargar la tipografía
let anchoPrevio = innerWidth, espera;
addEventListener('resize', () => { if (innerWidth === anchoPrevio) return; anchoPrevio = innerWidth; clearTimeout(espera); espera = setTimeout(() => { quieto = true; pintar(); quieto = false; }, 150); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => trazarHilos());
function arrancar() {
  const h = vistaDe(); if (VISTAS.includes(h)) estado.tab = h;
  $('#sel-ger').value = estado.ger; $('#sel-cli').value = estado.cli; pintar();
}
arrancar();
