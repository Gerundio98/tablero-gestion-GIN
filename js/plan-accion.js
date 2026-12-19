// Tablero de gestión con trazabilidad
// Plan de acción 360: clúster de cada cliente no rentable, estrategias con su monto, ruta y seguimiento.

// ---------- Plan de acción 360. Solo clientes no rentables.
// Un cliente entra en el primer clúster cuya condición cumple, en el orden 1 a 4. El clúster decide con qué estrategia empieza su ruta.
const TGER = Object.fromEntries(GER.map(g => [g.id, totales(CLIENTES.filter(x => x.ger === g))]));
const PISO_PRECIO = .85, CAIDA_USO = .10; // umbrales ilustrativos de los clústeres 2 y 3
const CLUSTERS = {
  1: {n: 'Riesgo estructural', regla: 'Su costo de riesgo ya supera su ingreso neto.', por: 'su costo de riesgo ya supera su ingreso neto',
      ya: 'Comité de crédito revisa la exposición, no se amplían líneas y se pide mejorar garantías o reestructurar.', meta: 'Costo de riesgo por debajo de su ingreso en dos cortes.', resp: 'Riesgos, con el gerente de negocios.', si: 'Plan de salida ordenada de la exposición.'},
  2: {n: 'Precio sin margen', regla: `El riesgo cabe en su ingreso, pero cada peso prestado rinde menos de ${pct(PISO_PRECIO, 0)} de lo que rinde en promedio en la banca.`, por: `el riesgo cabe en su ingreso, pero cada peso prestado le rinde a la banca menos de ${pct(PISO_PRECIO, 0)} del promedio`,
      ya: 'Reprecio en la próxima renovación con un piso de rentabilidad; lo nuevo entra con ese piso.', meta: 'Ingreso por peso de cartera al nivel de la banca.', resp: 'Gerente de negocios; las excepciones las aprueba la vicepresidencia.', si: 'No se renuevan líneas por debajo del piso.'},
  3: {n: 'Línea que se apaga', regla: `El riesgo y el precio caben, pero el uso de su línea cayó ${fmt(CAIDA_USO * 100)} puntos o más en 6 meses.`, por: 'su riesgo y su precio caben, pero usa cada vez menos su línea y su ingreso cae con ella',
      ya: 'Visita antes de la renovación para entender a dónde se fue el negocio y hacer una oferta de retención.', meta: 'Recuperar la mitad del uso perdido en dos cortes.', resp: 'Gerente de negocios.', si: 'Se reduce la línea que no usa, para liberar capital.'},
  4: {n: 'Atención sin margen', regla: 'El riesgo, el precio y el uso de la línea están en orden: lo que no cabe es el costo de atenderlo.', por: 'su riesgo, su precio y el uso de su línea están en orden, pero atenderlo cuesta más de lo que deja',
      ya: 'Cambio de modelo de atención: de gerente dedicado a atención compartida y canales digitales.', meta: 'Costo de servir al promedio de su segmento.', resp: 'Gerente de negocios, con Operaciones.', si: 'Paquete mínimo de productos o tarifa de servicio.'},
};
// como: de dónde sale el aporte esperado de la estrategia con las cifras del cliente. Es la misma regla que calcula «disponible» más abajo.
const PALANCAS = {
  riesgo: {n: 'Mejorar garantías o reestructurar', corto: 'Riesgo', base: .35, mueve: 'riesgo', como: c => `bajar ${c.clasif === 'B' ? 15 : 30} % su costo de riesgo`},
  precio: {n: 'Ajustar el precio en la renovación', corto: 'Precio', base: .45, mueve: 'ingreso', como: () => 'llevar su precio al promedio de la banca, con un tope de 40 puntos básicos'},
  comis:  {n: 'Cobrar comisiones y venta cruzada', corto: 'Comisiones', base: .70, mueve: 'ingreso', como: () => 'llevar sus comisiones al promedio de su gerencia'},
  servir: {n: 'Cambiar el modelo de atención', corto: 'Atención', base: .80, mueve: 'gasto', como: () => 'bajar 10 % su costo de servir'},
  uso:    {n: 'Reactivar el uso de la línea', corto: 'Reactivación', base: .50, mueve: 'ingreso', como: () => 'recuperar la mitad del ingreso que perdió al usar menos su línea'},
};
const ORDEN = {1: ['riesgo', 'precio', 'comis', 'servir'], 2: ['precio', 'comis', 'servir', 'riesgo'], 3: ['uso', 'comis', 'servir', 'precio'], 4: ['servir', 'comis', 'precio']};
const RESPONDE = {1: {precio: .5, riesgo: .8}, 2: {precio: 1.2}, 3: {uso: 1.1, precio: .7}, 4: {servir: 1.1}}; // qué tan bien responde cada estrategia en cada clúster
// Cada corte es un cierre mensual. El seguimiento simula los tres primeros cortes del mandato.
const CORTES = ['Corte 1', 'Corte 2', 'Corte 3'], v = azar(77);
const NR = CLIENTES.filter(c => c.rent < 0);
NR.forEach(c => {
  const TG = TGER[c.ger.id], tasa = c.ingreso / c.cartera, caida = c.usoAntes - c.uso;
  c.cluster = c.riesgoRD >= c.ingreso ? 1 : tasa < TB.ingreso * PISO_PRECIO ? 2 : caida >= CAIDA_USO ? 3 : 4;
  // Aporte esperado de cada estrategia: la oportunidad de mejora que se ve en el caso del cliente y su impacto estimado en un año, en RD$ millones.
  // Es un tope: lo máximo que se estima recuperar si la estrategia se cumple completa. Los porcentajes son supuestos ilustrativos.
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
    // logro: la parte del aporte esperado que ya quedó asegurada a cada corte, acumulada
    c.ruta.push({id, esperado: disponible[id], logro: [.35, .7, 1].map(k => k * f * disponible[id])});
    falta -= disponible[id];
  });
  c.falta = Math.max(0, falta); c.esperado = suma(c.ruta.map(p => p.esperado)); c.logrado = suma(c.ruta.map(p => p.logro[2]));
  c.efect = c.esperado ? c.logrado / c.esperado : 0; c.combo = c.ruta.map(p => PALANCAS[p.id].corto).join(' + ') || 'Sin estrategia disponible';
});
// Estado de un plan según su efectividad al corte (aporte logrado ÷ aporte esperado). Umbrales ilustrativos.
const EN_RUTA = .7, REZAGADO = .4;
const estadoPlan = (e, nota = '') => e >= EN_RUTA ? semaforo('bien', 'En ruta', nota) : e >= REZAGADO ? semaforo('aten', 'Rezagado', nota) : semaforo('ries', 'Sin avance', nota);
const LEYENDA_ESTADO = `En ruta: ya logró ${pct(EN_RUTA, 0)} o más del aporte esperado. Rezagado: entre ${pct(REZAGADO, 0)} y ${pct(EN_RUTA, 0)}. Sin avance: menos de ${pct(REZAGADO, 0)}.`;
