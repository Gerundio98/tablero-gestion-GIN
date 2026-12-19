// Tablero de gestión con trazabilidad
// Diccionario de indicadores: definición, fórmula, dueño, fuentes, salidas y cuadre de cada KPI.

// ---------- Indicadores con su rastro
const FUENTES = {core: 'Core de préstamos', conta: 'Contabilidad', teso: 'Tesorería (precio de fondeo)', riesgos: 'Motor de provisiones', ppto: 'Presupuesto aprobado'};
const SALIDAS = {tablero: 'Tablero de gestión', detalle: 'Detalle por cliente', consejo: 'Informe al Consejo', regul: 'Reportes regulatorios'};
const provAnual = banca.prov[T] * 12, vencida = banca.cartera[T] * .016;
const KPIS = [
  {id: 'cti', n: 'Cost-to-income', tipo: 'Gestión', dueno: 'Gestión e Inteligencia de Negocios', frec: 'Mensual', fuentes: ['conta', 'teso'], salidas: ['tablero', 'consejo'],
   def: 'Cuánto cuesta operar por cada peso de ingreso. Es el indicador del mandato 1 del Consejo.', formula: 'Gastos operativos ÷ ingresos operacionales netos. Se calcula con los montos, nunca como promedio de porcentajes.',
   valor: pct(cti(banca, T)), a: ['Tablero', cti(banca, T) * 100, 1, ' %'], b: ['Recalculado desde contabilidad', cti(banca, T) * 100, 1, ' %'], ver: ['v2 · jul 2026 · se fija el perímetro de gastos asignados', 'v1 · ene 2026 · definición inicial']},
  {id: 'cartera', n: 'Cartera bruta', tipo: 'Gestión', dueno: 'Finanzas', frec: 'Diaria', fuentes: ['core', 'conta'], salidas: ['tablero', 'detalle', 'consejo', 'regul'],
   def: 'Saldo de capital de los préstamos de la banca al corte.', formula: 'Σ saldo de capital por cliente al cierre del mes.',
   valor: mm(banca.cartera[T]), a: ['Suma de clientes', suma(CLIENTES.map(c => c.cartera)), 1, ''], b: ['Contabilidad', banca.cartera[T], 1, ''], ver: ['v1 · ene 2026 · definición inicial']},
  {id: 'ingresos', n: 'Ingresos operacionales netos', tipo: 'Gestión', dueno: 'Finanzas', frec: 'Mensual', fuentes: ['core', 'conta', 'teso'], salidas: ['tablero', 'detalle', 'consejo'],
   def: 'Lo que la banca gana con sus clientes después de pagar el costo del fondeo.', formula: 'Intereses cobrados − costo de fondeo + comisiones.',
   valor: mm(banca.ingresos[T], 1), a: ['Suma de clientes (mes)', suma(CLIENTES.map(c => c.ingreso)) / 12, 1, ''], b: ['Contabilidad (mes)', banca.ingresos[T], 1, ''], ver: ['v2 · abr 2026 · el costo de fondeo pasa a precio de transferencia por plazo', 'v1 · ene 2026 · definición inicial']},
  {id: 'gastos', n: 'Gastos operativos', tipo: 'Gestión', dueno: 'Finanzas', frec: 'Mensual', fuentes: ['conta'], salidas: ['tablero', 'detalle', 'consejo'],
   def: 'Gastos directos de la banca más los asignados por las áreas centrales.', formula: 'Gastos directos + gastos asignados según la regla de asignación vigente.',
   valor: mm(banca.gastos[T], 1), a: ['Suma de clientes (mes)', suma(CLIENTES.map(c => c.servirRD)) / 12, 1, ''], b: ['Contabilidad (mes)', banca.gastos[T], 1, ''], ver: ['v2 · jul 2026 · nueva regla de asignación de áreas centrales', 'v1 · ene 2026 · definición inicial']},
  {id: 'cor', n: 'Costo de riesgo', tipo: 'Gestión', dueno: 'Riesgos', frec: 'Mensual', fuentes: ['riesgos', 'conta', 'core'], salidas: ['tablero', 'detalle', 'consejo'],
   def: 'Cuánto de la cartera se va en provisiones en un año.', formula: 'Gasto de provisiones de 12 meses ÷ cartera.',
   valor: pct(cor12(banca, T), 2), a: ['Motor de provisiones (12 meses)', provAnual, 1, ''], b: ['Contabilidad (12 meses)', provAnual + 3.1, 1, ''], ver: ['v1 · ene 2026 · definición inicial']},
  {id: 'rent', n: 'Rentabilidad neta por cliente', tipo: 'Gestión', dueno: 'Gestión e Inteligencia de Negocios', frec: 'Mensual', fuentes: ['core', 'conta', 'teso', 'riesgos'], salidas: ['detalle', 'tablero', 'consejo'],
   def: 'Lo que deja cada cliente después del fondeo, el riesgo y el costo de atenderlo. Es el indicador del mandato 2.', formula: 'Ingresos operacionales netos − costo de riesgo − costo de servir.',
   valor: mm(suma(CLIENTES.map(c => c.rent))), a: ['Suma de clientes', suma(CLIENTES.map(c => c.rent)), 1, ''], b: ['Total de la banca', (banca.ingresos[T] - banca.gastos[T] - banca.prov[T]) * 12, 1, ''], ver: ['v1 · sep 2026 · definición inicial']},
  {id: 'cumpl', n: 'Cumplimiento de presupuesto', tipo: 'Gestión', dueno: 'Gestión e Inteligencia de Negocios', frec: 'Mensual', fuentes: ['ppto', 'conta'], salidas: ['tablero', 'consejo'],
   def: 'Qué parte del presupuesto del período se alcanzó. Alimenta la medición de desempeño.', formula: 'Real del período ÷ presupuesto del período. Un presupuesto en cero no es meta.',
   valor: pct(anio(banca.ingresos) / anio(banca.pIng)), a: ['Suma de gerencias', suma(GER.map(g => anio(g.pIng))), 1, ''], b: ['Presupuesto aprobado', anio(banca.pIng), 1, ''], ver: ['v2 · jul 2026 · la cartera reasignada lleva su presupuesto, sin doble conteo', 'v1 · ene 2026 · definición inicial']},
  {id: 'efect', n: 'Efectividad del plan de ataque', tipo: 'Gestión', dueno: 'Gestión e Inteligencia de Negocios', frec: 'Mensual', fuentes: ['core', 'conta', 'riesgos'], salidas: ['tablero', 'detalle', 'consejo'],
   def: 'Cuánto del aporte esperado de las estrategias de cada cliente no rentable se logró al corte.', formula: 'Aporte logrado al corte ÷ aporte esperado de la ruta. Se mide por cliente, por estrategia, por combinación y por tipo de cliente.',
   valor: pct(suma(NR.map(c => c.logrado)) / suma(NR.map(c => c.esperado))), a: ['Suma de clientes', suma(NR.map(c => c.logrado)), 1, ''], b: ['Suma de estrategias', suma(NR.flatMap(c => c.ruta.map(p => p.logro[2]))), 1, ''], ver: ['v1 · dic 2026 · definición inicial']},
  {id: 'mora', n: 'Morosidad', tipo: 'Regulatorio', dueno: 'Riesgos', frec: 'Mensual', fuentes: ['core', 'conta'], salidas: ['tablero', 'consejo', 'regul'],
   def: 'Parte de la cartera que está vencida.', formula: 'Cartera vencida ÷ cartera bruta.', norma: 'Indicador de seguimiento del supervisor; sale de la misma base que los reportes del Manual de Requerimientos de Información.',
   valor: '1.60 %', a: ['Tablero', 1.6, 2, ' %'], b: ['Reporte regulatorio', 1.6, 2, ' %'], ver: ['v1 · ene 2026 · definición inicial']},
  {id: 'cobertura', n: 'Cobertura de cartera vencida', tipo: 'Regulatorio', dueno: 'Riesgos', frec: 'Mensual', fuentes: ['riesgos', 'core'], salidas: ['consejo', 'regul'],
   def: 'Cuántas veces las provisiones cubren la cartera vencida.', formula: 'Provisiones constituidas ÷ cartera vencida.', norma: 'Indicador de seguimiento del supervisor.',
   valor: '2.10 veces', a: ['Tablero', vencida * 2.1, 1, ''], b: ['Reporte regulatorio', vencida * 2.1, 1, ''], ver: ['v1 · ene 2026 · definición inicial']},
  {id: 'clasif', n: 'Mayores deudores en categorías A y B', tipo: 'Regulatorio', dueno: 'Riesgos', frec: 'Mensual', fuentes: ['core', 'riesgos'], salidas: ['detalle', 'consejo', 'regul'],
   def: 'Parte de la cartera de mayores deudores comerciales con la mejor clasificación de riesgo.', formula: 'Cartera en A y B ÷ cartera de mayores deudores comerciales.', norma: 'Reglamento de Evaluación de Activos: son mayores deudores comerciales los que tienen obligaciones de RD$ 40 millones o más.',
   valor: pct(suma(CLIENTES.filter(c => 'AB'.includes(c.clasif)).map(c => c.cartera)) / TB.cartera), a: ['Suma de clientes', TB.cartera, 1, ''], b: ['Reporte regulatorio', TB.cartera, 1, ''], ver: ['v1 · ene 2026 · definición inicial']},
  {id: 'concent', n: 'Concentración individual', tipo: 'Regulatorio', dueno: 'Riesgos y Cumplimiento', frec: 'Mensual', fuentes: ['core', 'conta'], salidas: ['consejo', 'regul'],
   def: 'Peso de la mayor exposición a un cliente o grupo de riesgo sobre el patrimonio técnico.', formula: 'Mayor exposición ÷ patrimonio técnico.', norma: 'Reglamento sobre Concentración de Riesgos: límite de 15 % del patrimonio técnico sin garantía y 30 % con garantía.',
   valor: pct(CLIENTES[0].cartera / PT) + ' (límite 15 %)', a: ['Tablero', CLIENTES[0].cartera, 1, ''], b: ['Reporte regulatorio', CLIENTES[0].cartera, 1, ''], ver: ['v1 · ene 2026 · definición inicial']},
];
KPIS.forEach(k => { k.dif = k.a[1] - k.b[1]; k.cuadra = Math.abs(k.dif) < 0.05; });
