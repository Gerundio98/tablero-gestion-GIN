// Comprueba, sin navegador, que los datos reproducen los hechos del caso y que las cifras cuadran.
// Uso: node pruebas/verificar.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..', 'js');
const codigo = ['utilidades.js', 'datos.js', 'plan-ataque.js', 'indicadores.js'].map(f => fs.readFileSync(path.join(raiz, f), 'utf8')).join('\n') +
  '\n;({T, banca, GER, CLIENTES, NR, KPIS, suma, cti})';
const {T, banca, GER, CLIENTES, NR, KPIS, suma, cti} = vm.runInNewContext(codigo, {Math, Date, Object, Array, String});
let hechas = 0;
const cerca = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const prueba = (nombre, ok) => { hechas++; if (!ok) { console.error('FALLA: ' + nombre); process.exitCode = 1; } };

// 1. Hechos del caso
prueba('la cartera crece 18 % anual: x1.3924 en 24 meses', cerca(banca.cartera[T] / banca.cartera[0], 1.18 ** 2));
prueba('los ingresos crecen 9 % en 24 meses', cerca(banca.ingresos[T] / banca.ingresos[0], 1.09));
prueba('los gastos crecen 22 % en 24 meses', cerca(banca.gastos[T] / banca.gastos[0], 1.22));
prueba('el cost-to-income pasa de 53.5 % a 59.9 %', cerca(cti(banca, 0), 0.535) && cerca(cti(banca, T), 0.535 * 1.22 / 1.09));

// 2. Las gerencias suman la banca, mes a mes
for (const medida of ['cartera', 'ingresos', 'gastos', 'prov'])
  prueba('las gerencias suman la banca en ' + medida, banca[medida].every((v, t) => cerca(suma(GER.map(g => g[medida][t])), v)));

// 3. Los clientes suman la banca
prueba('cartera de clientes = cartera de la banca', cerca(suma(CLIENTES.map(c => c.cartera)), banca.cartera[T]));
prueba('ingreso de clientes = ingreso anual de la banca', cerca(suma(CLIENTES.map(c => c.ingreso)), banca.ingresos[T] * 12));
prueba('costo de servir de clientes = gasto anual de la banca', cerca(suma(CLIENTES.map(c => c.servirRD)), banca.gastos[T] * 12));
prueba('costo de riesgo de clientes = provisiones anuales de la banca', cerca(suma(CLIENTES.map(c => c.riesgoRD)), banca.prov[T] * 12));

// 4. Diccionario de indicadores: todo cuadra, salvo la diferencia de demostración en el costo de riesgo
prueba('los indicadores cuadran, salvo el costo de riesgo', KPIS.every(k => k.cuadra === (k.id !== 'cor')));

// 5. Plan de ataque: tipos, rutas y seguimiento coherentes
prueba('cada cliente no rentable tiene un tipo del 1 al 5', NR.every(c => c.cluster >= 1 && c.cluster <= 5));
prueba('lo logrado nunca supera lo esperado', NR.every(c => c.ruta.every(p => p.logro[2] <= p.esperado + 1e-9 && p.logro[0] <= p.logro[1] && p.logro[1] <= p.logro[2])));
prueba('la ruta cubre la pérdida o declara cuánto falta', NR.every(c => c.falta > 0 ? cerca(c.esperado + c.falta, -c.rent) : c.esperado >= -c.rent - 1e-9));

// 6. Recta del mandato: (1 + x_GO) = (R*/R)(1 + x_I)
const R = cti(banca, T), q = (R - 0.05) / R;
prueba('escenario 1: solo ingresos, +9.11 %', cerca(1 / q - 1, 0.0911, 1e-3));
prueba('escenario 2: solo gastos, -8.35 %', cerca(q - 1, -0.0835, 1e-3));
prueba('escenario 3: combinado, +4.56 % y -4.17 %', cerca(q * (1 + (1 / q - 1) / 2) - 1, -0.0417, 2e-3));

console.log(process.exitCode ? 'Hay pruebas que fallan.' : `Correcto: ${hechas} pruebas, ${CLIENTES.length} clientes, ${NR.length} no rentables.`);
