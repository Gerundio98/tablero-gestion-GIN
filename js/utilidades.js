// Tablero de gestión con trazabilidad
// Utilidades: formato de números, generador con semilla fija y nombres de los meses.

// ---------- Utilidades
const $ = s => document.querySelector(s);
const fmt = (n, d = 0) => n.toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
const pct = (x, d = 1) => fmt(x * 100, d) + ' %';
const mm = (x, d = 0) => 'RD$ ' + fmt(x, d) + ' MM';
const suma = a => a.reduce((s, v) => s + v, 0);
function azar(semilla) { // generador con semilla fija: los mismos datos en cada visita
  return () => { semilla |= 0; semilla = semilla + 0x6D2B79F5 | 0; let x = Math.imul(semilla ^ semilla >>> 15, 1 | semilla);
    x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
}
const NOMBRE_MES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const mes = t => { const d = new Date(2024, 10 + t, 1); return NOMBRE_MES[d.getMonth()] + ' ' + String(d.getFullYear()).slice(2); };
