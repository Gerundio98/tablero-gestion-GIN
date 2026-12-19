// Tablero de gestión con trazabilidad
// Plan de ataque 360: tipo de cada cliente no rentable, estrategias con su monto, ruta y seguimiento.

// ---------- Plan de ataque 360: tipo (cluster), estrategias con su monto, ruta y seguimiento. Solo clientes no rentables.
const TGER = Object.fromEntries(GER.map(g => [g.id, totales(CLIENTES.filter(x => x.ger === g))]));
const CLUSTERS = {
  1: {n: 'Riesgo estructural', por: 'su costo de riesgo ya supera su ingreso y su clasificación es C o D', ya: 'Comité de crédito revisa la exposición, no se amplían líneas y se pide mejorar garantías.', meta: 'Costo de riesgo por debajo de su ingreso en dos cortes.', resp: 'Riesgos, con el gerente de negocios.', si: 'Plan de salida ordenada de la exposición.'},
  2: {n: 'Riesgo del año', por: 'su costo de riesgo supera su ingreso este año, aunque su clasificación sigue en A o B', ya: 'Se revisa el evento que originó la provisión y se reestructura si su flujo lo permite.', meta: 'Mantener la clasificación y volver a margen positivo en el año.', resp: 'Gerente de negocios, con Riesgos.', si: 'Pasa al protocolo de riesgo estructural.'},
  3: {n: 'Precio sin margen', por: 'el riesgo cabe en su ingreso, pero cada peso prestado le rinde a la banca menos que el promedio', ya: 'Reprecio en la próxima renovación con un piso de rentabilidad; lo nuevo entra con ese piso.', meta: 'Ingreso por peso de cartera al nivel de la banca.', resp: 'Gerente de negocios; las excepciones las aprueba la vicepresidencia.', si: 'No se renuevan líneas por debajo del piso.'},
  4: {n: 'Atención sin margen', por: 'su precio y su riesgo caben, pero atenderlo cuesta más de lo que deja', ya: 'Cambio de modelo de atención: de gerente dedicado a atención compartida y canales digitales.', meta: 'Costo de servir al promedio de su segmento.', resp: 'Gerente de negocios, con Operaciones.', si: 'Paquete mínimo de productos o tarifa de servicio.'},
  5: {n: 'Línea que se apaga', por: 'usa cada vez menos su línea y su ingreso cae con ella', ya: 'Visita antes de la renovación para entender a dónde se fue el negocio y hacer una oferta de retención.', meta: 'Recuperar la mitad del uso perdido en dos cortes.', resp: 'Gerente de negocios.', si: 'Se reduce la línea que no usa, para liberar capital.'},
};
const PALANCAS = {
  riesgo: {n: 'Mejorar garantías o reestructurar', corto: 'Riesgo', base: .35, mueve: 'riesgo'},
  precio: {n: 'Ajustar el precio en la renovación', corto: 'Precio', base: .45, mueve: 'ingreso'},
  comis:  {n: 'Cobrar comisiones y venta cruzada', corto: 'Comisiones', base: .70, mueve: 'ingreso'},
  servir: {n: 'Cambiar el modelo de atención', corto: 'Atención', base: .80, mueve: 'gasto'},
  uso:    {n: 'Reactivar el uso de la línea', corto: 'Reactivación', base: .50, mueve: 'ingreso'},
};
const ORDEN = {1: ['riesgo', 'precio', 'comis', 'servir'], 2: ['riesgo', 'precio', 'comis', 'servir'], 3: ['precio', 'comis', 'servir', 'riesgo'], 4: ['servir', 'comis', 'precio'], 5: ['uso', 'comis', 'servir', 'precio']};
const RESPONDE = {1: {precio: .5, riesgo: .8}, 2: {riesgo: 1.3}, 3: {precio: 1.2}, 4: {servir: 1.1}, 5: {uso: 1.1, precio: .7}}; // qué tan bien responde cada estrategia en cada tipo
const CORTES = ['Corte 1', 'Corte 2', 'Corte 3'], v = azar(77);
const NR = CLIENTES.filter(c => c.rent < 0);
NR.forEach(c => {
  const TG = TGER[c.ger.id], tasa = c.ingreso / c.cartera, caida = c.usoAntes - c.uso;
  c.cluster = c.riesgoRD >= c.ingreso ? ('CD'.includes(c.clasif) ? 1 : 2) : tasa < TB.ingreso * .85 ? 3 : caida >= .10 ? 5 : 4;
  const disponible = {
    riesgo: 'BCD'.includes(c.clasif) ? c.riesgoRD * (c.clasif === 'B' ? .15 : .30) : 0,
    precio: tasa < TB.ingreso ? Math.min(.0040, TB.ingreso - tasa) * c.cartera : 0,
    comis: Math.max(0, TG.comis - c.comisRD / c.cartera) * c.cartera,
    servir: c.servirRD * .10,
    uso: caida > .05 ? c.ingreso * (caida / c.usoAntes) * .5 : 0,
  };
  let falta = -c.rent; c.ruta = [];
  ORDEN[c.cluster].forEach(id => { // las estrategias se suman en orden hasta cubrir la pérdida
    if (falta <= 0 || disponible[id] < .05) return;
    const f = Math.min(1, PALANCAS[id].base * ((RESPONDE[c.cluster] || {})[id] || 1) * (.6 + .8 * v()));
    c.ruta.push({id, esperado: disponible[id], logro: [.35, .7, 1].map(k => k * f * disponible[id])});
    falta -= disponible[id];
  });
  c.falta = Math.max(0, falta); c.esperado = suma(c.ruta.map(p => p.esperado)); c.logrado = suma(c.ruta.map(p => p.logro[2]));
  c.efect = c.esperado ? c.logrado / c.esperado : 0; c.combo = c.ruta.map(p => PALANCAS[p.id].corto).join(' + ') || 'Sin estrategia disponible';
});
const estadoPlan = e => e >= .7 ? semaforo('bien', 'En ruta') : e >= .4 ? semaforo('aten', 'Rezagado') : semaforo('ries', 'Sin avance');
