// Tablero de gestión con trazabilidad
// Datos ficticios del tablero. Se generan en el navegador y están calibrados con los hechos del caso:
// en 24 meses la cartera crece 18 % anual, los ingresos 9 % y los gastos operativos 22 %.

// ---------- Datos ficticios, calibrados con los hechos del caso
// En 24 meses: cartera +18 % anual (x1.39), ingresos +9 %, gastos operativos +22 %; el costo de riesgo empieza a subir.
// Montos en RD$ millones. R0 es el cost-to-income de partida, hace 24 meses: un supuesto, porque el caso no da el nivel.
const T = 24, C0 = 100000, I0 = 458.3, R0 = 0.541, FTP = 0.088;
const ruido = (t, f) => (t === 0 || t === T) ? 1 : 1 + 0.006 * Math.sin(t * f);
const banca = {nombre: 'Toda la banca', cartera: [], ingresos: [], gastos: [], prov: []};
for (let t = 0; t <= T; t++) {
  const cor = t <= 15 ? 0.0085 : 0.0085 + 0.006 * (t - 15) / 9;
  banca.cartera.push(C0 * 1.18 ** (t / 12));
  banca.ingresos.push(I0 * 1.09 ** (t / T) * ruido(t, 1.7));
  banca.gastos.push(I0 * R0 * 1.22 ** (t / T) * ruido(t, 2.3));
  banca.prov.push(cor * banca.cartera[t] / 12);
}
const GER = [
  {id: 'g1', nombre: 'Corporativa I',     s: .26, crec: .22, rend: .86,  der: -.035, costo: .78,  dc: .07,  riesgo: .8,  n: 7},
  {id: 'g2', nombre: 'Corporativa II',    s: .20, crec: .19, rend: .93,  der: -.02,  costo: .84,  dc: .04,  riesgo: .9,  n: 7},
  {id: 'g3', nombre: 'Multinacionales',   s: .14, crec: .24, rend: .80,  der: -.05,  costo: .74,  dc: .09,  riesgo: .6,  n: 5},
  {id: 'g4', nombre: 'Empresarial Metro', s: .18, crec: .15, rend: 1.18, der: .02,   costo: 1.22, dc: -.02, riesgo: 1.25, n: 10},
  {id: 'g5', nombre: 'Empresarial Norte', s: .12, crec: .13, rend: 1.22, der: .03,   costo: 1.30, dc: -.04, riesgo: 1.4, n: 9},
  {id: 'g6', nombre: 'Empresarial Este',  s: .10, crec: .12, rend: 1.20, der: .01,   costo: 1.36, dc: .01,  riesgo: 1.5, n: 10},
];
GER.forEach(g => Object.assign(g, {cartera: [], ingresos: [], gastos: [], prov: []}));
for (let t = 0; t <= T; t++) { // reparto que suma exactamente el total de la banca en cada mes
  const wc = GER.map(g => g.s * (1 + g.crec) ** (t / 12));
  const wi = GER.map((g, k) => wc[k] * g.rend * (1 + g.der) ** (t / 12));
  const wg = GER.map(g => g.s * g.costo * (1 + g.dc) ** (t / 12));
  const wp = GER.map((g, k) => wc[k] * g.riesgo);
  GER.forEach((g, k) => {
    g.cartera.push(banca.cartera[t] * wc[k] / suma(wc));
    g.ingresos.push(banca.ingresos[t] * wi[k] / suma(wi));
    g.gastos.push(banca.gastos[t] * wg[k] / suma(wg));
    g.prov.push(banca.prov[t] * wp[k] / suma(wp));
  });
}
// Presupuesto 2026: ingresos +10 % y gastos +6 % sobre el cierre de 2025, con el reparto por gerencia de ese cierre
[banca, ...GER].forEach(u => {
  u.pIng = u.ingresos.map((_, t) => t < 12 ? null : banca.ingresos[12] * 1.10 ** ((t - 12) / 12) * u.ingresos[12] / banca.ingresos[12]);
  u.pGas = u.gastos.map((_, t) => t < 12 ? null : banca.gastos[12] * 1.06 ** ((t - 12) / 12) * u.gastos[12] / banca.gastos[12]);
});
const anio = a => suma(a.slice(14));            // enero a noviembre de 2026
const cti = (u, t) => u.gastos[t] / u.ingresos[t];
const cor12 = (u, t) => u.prov[t] * 12 / u.cartera[t];

// Clientes: se generan y luego se escalan para que sumen la cifra de su gerencia (ingresos, riesgo y gastos)
const SECTORES = ['Agroindustria','Construcción','Comercio','Manufactura','Turismo','Energía','Zonas francas','Salud','Logística','Telecomunicaciones'];
const u = azar(20261219), normal = () => Math.sqrt(-2 * Math.log(u() + 1e-9)) * Math.cos(2 * Math.PI * u());
const CLIENTES = [];
GER.forEach(g => {
  const grupo = [];
  for (let k = 0; k < g.n; k++) {
    const r = u(), clasif = r < .58 ? 'A' : r < .80 ? 'B' : r < .93 ? 'C' : 'D';
    grupo.push({ger: g, sector: SECTORES[Math.floor(u() * SECTORES.length)], clasif,
      cartera: Math.exp(normal() * .85), spread: g.rend * (.022 + .022 * u()), comis: .002 + .011 * u(),
      riesgo: {A: .35, B: .9, C: 2.6, D: 6}[clasif] * (.7 + .6 * u()), servir: 3 + 5 * u(), servirVar: .002 + .005 * u(),
      usoAntes: .55 + .4 * u(), cambioUso: (u() - .62) * .4, crecC: .12 + .6 * u(), crecI: -.12 + .5 * u(),
      atraso: {A: 0, B: Math.floor(u() * 16), C: 31 + Math.floor(u() * 45), D: 91 + Math.floor(u() * 60)}[clasif]});
  }
  const kc = g.cartera[T] / suma(grupo.map(c => c.cartera));
  grupo.forEach(c => { c.cartera *= kc; c.riesgoRD = c.cartera * c.riesgo; c.servirRD = c.servir + c.cartera * c.servirVar; });
  const ki = g.ingresos[T] * 12 / suma(grupo.map(c => c.cartera * (c.spread + c.comis)));
  const kr = g.prov[T] * 12 / suma(grupo.map(c => c.riesgoRD)), ks = g.gastos[T] * 12 / suma(grupo.map(c => c.servirRD));
  grupo.forEach(c => {
    c.margen = c.cartera * c.spread * ki; c.comisRD = c.cartera * c.comis * ki; c.ingreso = c.margen + c.comisRD;
    c.fondeo = c.cartera * FTP; c.intereses = c.margen + c.fondeo; c.riesgoRD *= kr; c.servirRD *= ks;
    c.rent = c.ingreso - c.riesgoRD - c.servirRD; c.uso = Math.min(.98, Math.max(.2, c.usoAntes + c.cambioUso));
    CLIENTES.push(c);
  });
});
CLIENTES.sort((a, b) => b.cartera - a.cartera).forEach((c, k) => { c.cod = 'C-' + String(k + 1).padStart(3, '0'); });
const otras = id => GER.filter(g => g.id !== id);
CLIENTES.forEach((c, k) => { if (k % 8 === 3) c.antes = otras(c.ger.id)[k % 5]; }); // cartera que cambió de gerencia en julio de 2026
const totales = lista => { const c = suma(lista.map(x => x.cartera)); return {cartera: c, ingreso: suma(lista.map(x => x.ingreso)) / c,
  riesgo: suma(lista.map(x => x.riesgoRD)) / c, servir: suma(lista.map(x => x.servirRD)) / c, rent: suma(lista.map(x => x.rent)) / c, comis: suma(lista.map(x => x.comisRD)) / c,
  uso: suma(lista.map(x => x.uso * x.cartera)) / c, crec: suma(lista.map(x => x.crecC * x.cartera)) / c}; };
const TB = totales(CLIENTES), mediana = [...CLIENTES].sort((a, b) => a.cartera - b.cartera)[Math.floor(CLIENTES.length / 2)].cartera;
const EPS_I = Math.log(1.09) / Math.log(1.18 ** 2);
const PT = Math.round(CLIENTES[0].cartera / .128 / 1000) * 1000; // patrimonio técnico ficticio
