// Tablero de gestión con trazabilidad
// Estado de la aplicación y navegación entre vistas.

// ---------- Estado y navegación
const VISTAS = ['operativo', 'cliente', 'accion', 'rastro', 'marcha'];
const estado = {tab: 'operativo', ger: 'todas', cli: (CLIENTES.find(c => c.rent < 0) || CLIENTES[0]).cod, kpi: 'cti'};
let quieto = false; // true mientras se redibuja por un cambio de ancho: sin animaciones
const unidad = () => estado.ger === 'todas' ? banca : GER.find(g => g.id === estado.ger);
function ir(tab) { estado.tab = tab; if (location.hash.slice(1) !== tab) location.hash = tab; pintar(); }
function pintar() {
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === estado.tab));
  document.querySelectorAll('.vista').forEach(v => v.classList.toggle('on', v.id === 'v-' + estado.tab));
  ({operativo: pintarOperativo, cliente: pintarCliente, accion: pintarAccion, rastro: pintarRastro, marcha: () => {}})[estado.tab](); // «Puesta en marcha» es texto fijo: no se pinta
}
