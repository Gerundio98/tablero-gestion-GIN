# Tablero de gestión con trazabilidad

Prototipo de un tablero de gestión para una banca corporativa y empresarial. Lo desarrolló Rodolfo Peña para un caso de estudio. **Todos los datos son ficticios.**

Tiene cinco vistas:

| Vista | Qué muestra |
|---|---|
| Operativo por gerencia | Cartera, ingresos, gastos, cost-to-income y costo de riesgo contra presupuesto, con hallazgos y el camino a la meta de 5 puntos |
| Detalle por cliente | Portada con semáforos, resumen ejecutivo con hallazgos y prioridades con su monto, rentabilidad y plan de acción |
| Plan de acción 360 | Los cuatro clústeres, cada cliente no rentable con su ruta de estrategias y la efectividad de cada combinación |
| Trazabilidad de KPIs | Diccionario de indicadores, linaje de la fuente al reporte, cuadres y versiones del corte |
| Puesta en marcha | Con qué tecnología se llevaría a producción, en cuánto tiempo y qué viene después de la plantilla de reporte |

## Cómo abrirlo

Doble clic en `index.html`. No necesita instalación, servidor ni internet: es una aplicación web estática (HTML, CSS y JavaScript) y la tipografía viaja con el proyecto.

## Cómo publicarlo gratis

Sirve cualquier hosting de sitios estáticos: basta subir la carpeta tal cual. Con GitHub Pages:

1. Crea un repositorio **público** en GitHub, por ejemplo `tablero-gestion-GIN`.
2. Sube todo el contenido de esta carpeta a la rama `main`, con `index.html` en la raíz.
3. En el repositorio entra a **Settings > Pages**. En *Build and deployment*, elige *Deploy from a branch*, selecciona `main` y la carpeta `/ (root)`, y guarda.
4. En unos minutos queda en `https://<usuario-en-minúsculas>.github.io/tablero-gestion-GIN/`.

El archivo `.nojekyll` hace que GitHub publique los archivos sin procesarlos.

## Estructura

```
index.html              página única con las cinco vistas
css/estilos.css         colores, tipografía y componentes
fuentes/                tipografía Archivo (licencia SIL Open Font 1.1, incluida)
js/utilidades.js        formato de números y generador con semilla fija
js/datos.js             datos ficticios de la banca, las gerencias y los clientes
js/plan-accion.js       clústeres, estrategias, rutas y seguimiento de los clientes no rentables
js/indicadores.js       diccionario de KPIs con su definición, fuentes y cuadre
js/estado.js            estado de la aplicación y navegación
js/componentes.js       íconos, gráfico de líneas, cascada de suma y resta, barras y semáforos
js/vistas/              una vista por archivo
js/app.js               arranque y eventos
pruebas/verificar.js    comprueba que los datos reproducen el caso y que las cifras cuadran
```

## Diseño

- La referencia es el informe en papel de barras verdes: tablas con bandas, bloques separados por una regla y ninguna tarjeta. En la matriz del plan de acción, cada banda agrupa las combinaciones de un mismo clúster.
- Una sola familia tipográfica, Archivo, y su eje de ancho como jerarquía: ancha en el título, normal en el texto y estrecha en cifras y tablas.
- Cada cifra enseña su rastro: el sello de la cabecera dice de qué corte salen los datos y cuántos indicadores cuadran, y el mismo símbolo de tres nodos marca cada enlace «Ver rastro» y el linaje de la fuente al reporte.
- Los semáforos llevan forma, color y texto, para que no dependan solo del color.
- La paleta es un verde brillante sobre blanco. Sobre el verde el texto va en tinta oscura, para que se lea, y las series de datos usan violeta, magenta y verde, una combinación que se distingue también con daltonismo.
- Cada columna de cifras dice su unidad debajo del nombre, y las sumas y restas se leen de arriba abajo con su signo (+, −, =): cada costo se le quita al final de la barra de lo que venía, y lo que queda pasa al renglón siguiente.
- Se adapta al teléfono: los gráficos se dibujan al ancho real y las tablas anchas se deslizan con la primera columna fija.
- Tiene un solo tema, claro, para que se vea igual en cualquier equipo.

## Qué es hoy y cómo se llevaría a producción

Hoy es una plantilla de reporte: muestra, pero no permite crear ni cambiar nada. La vista «Puesta en marcha» lo detalla:

- **Datos:** SQL, con vistas sobre el almacén de datos del banco, conciliadas con contabilidad en cada corte.
- **Indicadores y cuadres:** Python y SQL, con pruebas automáticas y cortes versionados.
- **Pantalla:** esta misma pantalla web en JavaScript, conectada a un servicio en Python, o la herramienta de visualización que el banco ya use.
- **Plazo estimado:** línea base al día 30, en producción con carga automática al día 90 y completo al día 180, con el módulo de creación y gestión de estrategias y protocolos. Depende del acceso a las fuentes y de los controles de Tecnología.

## De dónde salen los datos

No hay base de datos: los datos se generan en el navegador con una semilla fija, así que son los mismos en cada visita. Están calibrados con los hechos del caso:

- En 24 meses la cartera crece 18 % anual (×1.39), los ingresos 9 % y los gastos operativos 22 %.
- El cost-to-income pasa de 54.1 % a 60.6 %. El punto de partida es un supuesto, porque el caso no da el nivel.
- El costo de riesgo empieza a subir en los últimos 9 meses.

Las gerencias suman exactamente la banca en cada mes, y los clientes suman exactamente su gerencia. Los montos están en RD$ millones. El seguimiento de los planes de acción es una simulación. Las referencias regulatorias del diccionario son ilustrativas.

## Pruebas

```
node pruebas/verificar.js
```

Comprueba los hechos del caso, que gerencias y clientes suman la banca, que los indicadores cuadran y que cada cliente no rentable cae en el clúster que le toca y que los caminos de la recta del mandato dan +9.00 %, −8.26 % y +4.50 % con −4.13 %.
