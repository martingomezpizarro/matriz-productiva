# Matriz Productiva Argentina

Mapa interactivo de los tres grandes sectores productivos de Argentina: **Oil & Gas**, **minería** y **agro/ganadería**. Muestra activos (pozos, refinerías, ductos, minas, plantas de molienda, puertos, frigoríficos), las empresas detrás de cada uno y estadísticas sectoriales. Cada dato cita su fuente.

**Sitio:** https://matrizproductiva.martingomezpizarro.com.ar

## Cómo está armado

Es un sitio estático: no hace falta compilar nada ni tener un servidor propio. Se publica con GitHub Pages desde la rama `main`.

```
index.html            estructura y estilos
terminos.html         términos y condiciones de uso, fuentes y privacidad
js/app.js             lógica del mapa, la tabla, las empresas y los gráficos
js/sitio.config.js    datos del autor, links de colaboración y licencia (pie y términos)
js/pie.js             pie de página institucional (barra + ventana «Acerca de»)
js/mundo.js           página mundo.html (beta): activos de petróleo y gas y minería de todo el mundo, dueños, rankings
js/circuito.js        vista «Circuito global»: mapa mundial y peso de la Argentina en cada empresa del RIGI
js/empresa.js        ficha de empresa: tabla de proyectos, ficha por proyecto, proyección y evaluación total
js/actividad.js       vista «Actividad»: tablero mensual, PIB por sector, aportes al crecimiento y proyección 2030
css/pie.css           estilos del pie
data/
  auto/               lo regenera scripts/actualizar.py (no editar a mano)
    siacam.js           cartera oficial de proyectos mineros
    mercado.js          cotizaciones y múltiplos (Yahoo Finance)
    viz.js              series de los gráficos de Estadísticas
    actividad.js        tablero mensual, EMAE por sector y VAB a precios corrientes
    ipimin.js           IPI minero del INDEC: petróleo, gas y minería por separado
    produccion.js       producción de petróleo y gas por área y operadora
    fuentes-auto.js     títulos de fuentes con la fecha de descarga
    meta.js             fecha y resultado de cada paso de la actualización
  manual/             datos que se cargan a mano, cada uno con su fuente
    activos.js          plantas, puertos, ductos, áreas (PTS y LNS)
    empresas.js         directorio de empresas
    fichas.js           fichas técnicas («Cómo funciona»), MCOST (costo unitario por mina: C1, AISC, VAN 0) y METAL_REF (precio del litio)
    estadisticas.js     indicadores y rankings publicados
    descripciones.js    qué es, cómo funciona, historia (con fuente) y tiempos de cada activo
    circuito.js         empresas del RIGI en el mundo: bases, participaciones, proyectos y cadenas
    generacion.js       cuánto genera hoy cada proyecto y cuánto se proyecta (GEN), al 100% y con su fuente
    produccion-areas.js último mes de petróleo y gas por área y operadora (PAREA); alimenta fichas, tabla de empresas y rankings
    fuentes.js          todas las fuentes citadas (SRC)
  geo/                límites provinciales y departamentales; mundo.js = países (Natural Earth 1:110m)
docs/
  circuito-global-rigi.md  análisis escrito del circuito global (mismos números que la vista)
  minas-costos-estructura.md  ficha por mina y proyecto avanzado: controlantes, RIGI, costos (AISC/C1), inversión y fuentes
scripts/
  actualizar.py         baja las fuentes y regenera data/auto
  actualizar-energia.bat  corre el paso de Energía desde una PC en Argentina
```

Los archivos `.js` y `.css` propios se cargan con `?v=AAAAMMDD` en `index.html`. Al publicar un cambio de código, subí ese número (en todas las etiquetas a la vez) para que los navegadores no mezclen el `index.html` nuevo con un `app.js` viejo guardado en caché.

Para verlo en local: `python -m http.server` en la carpeta del repo y abrir http://localhost:8000.

## Actualización de datos

### Automática, todos los meses (GitHub Actions)

El workflow `.github/workflows/actualizar-datos.yml` corre el **día 1 de cada mes a las 06:00** (hora de Argentina) y cierra el mes anterior. Actualiza:

| Paso | Fuente | Qué cambia en el sitio |
|---|---|---|
| `siacam` | Secretaría de Minería – cartera SIACAM (XLSX) | proyectos mineros del mapa, embudo por etapa |
| `mercado` | Yahoo Finance | precio, rango de 52 semanas, consenso y múltiplos de cada empresa |
| `precios` | Yahoo Finance (futuros BZ=F, GC=F, HG=F, ZS=F, ZC=F, ZW=F) | Brent, granos, acciones vs. commodity |
| `comercio` | INDEC – Intercambio Comercial (Series de Tiempo) | balanza comercial energética |
| `emae` | INDEC – EMAE por sector (Series de Tiempo) | actividad por sector |
| `faena` | SAGyP – faena vacuna (Series de Tiempo) | ciclo ganadero |
| `provincias` | INDEC – exportaciones por provincia y rubro | coroplético provincial |
| `metales` | Yahoo Finance (futuros GC=F, SI=F, HG=F) | precio de hoy del oro, la plata y el cobre para comparar con el costo de cada mina (también corre los lunes) |
| `agricola` | MAGyP – estimaciones agrícolas | producción por departamento y totales por campaña |
| `actividad` | Series de Tiempo (INDEC, BCRA, Secretarías de Energía, Agricultura y Hacienda, cámaras republicadas por el Ministerio de Economía) | tablero mensual de la vista Actividad, peso de cada sector en el PIB, aportes al crecimiento y base de la proyección 2030 |
| `ipimin` | INDEC – índice de producción industrial minero (`serie_ipi_minero.xlsx`, cuadros 2 a 7) | fichas de Oil & Gas y Minería en Actividad: índice, variación interanual y acumulada por rubro (petróleo, gas, servicios, metalíferos, oro y plata, litio, no metalíferos) y volúmenes del mes; también corre los lunes, porque el INDEC lo publica a mitad de mes |

Si una fuente falla o cambia de formato, ese paso conserva el dato anterior y deja el error anotado en `data/auto/meta.js`; los demás pasos siguen. Para correrlo a mano: pestaña **Actions → Actualizar datos → Run workflow**.

### Energía, desde una PC en Argentina

El portal de la Secretaría de Energía (`datos.energia.gob.ar`) no responde a servidores fuera del país, así que la producción de petróleo y gas (Capítulo IV) se actualiza desde una computadora en Argentina:

```
scripts\actualizar-energia.bat
```

Hace `git pull`, corre `python scripts/actualizar.py --grupo energia` y sube los cambios. Requisitos en esa PC: Git con acceso al repo y Python con `pip install -r scripts/requirements.txt`.

### Producción por área y resultados de las empresas

La producción mensual de petróleo y gas por área se carga en un solo lugar, `data/manual/produccion-areas.js`, y `js/app.js` la reparte a las fichas, a la tabla de proyectos de cada empresa y a los rankings. Una tarea semanal de Claude («Matriz Productiva: producción y resultados») busca el último mes publicado del Capítulo IV y los balances trimestrales nuevos. Si corre `actualizar-energia.bat` y trae un mes igual o más nuevo, manda ese dato.

### RIGI

Los proyectos del RIGI están en `data/manual/rigi.js`, uno por activo del mapa, con los datos de la resolución del Ministerio de Economía publicada en el Boletín Oficial (vehículo, inversión total y computable, plazos y alcance). Una tarea programada de Claude («Matriz Productiva: RIGI y fichas») corre todos los días a las 7:56: revisa resoluciones nuevas, las carga, completa hasta 5 fichas incompletas y sube los cambios a `main`.

### Circuito global

La vista **Circuito global** muestra, para cada empresa con proyectos RIGI, su casa matriz y el resto de su negocio en el mundo, cuánto pesa hoy la Argentina en sus ingresos (o en su producción) y cuánto pesaría con los proyectos a régimen, con dos juegos de precios de referencia. También muestra la participación del país en la producción mundial y la cadena de valor de cada producto. Los datos están en `data/manual/circuito.js`: para sumar una empresa, copiar un bloque de `CIR_EMP`, cargar su base (última cifra anual con fuente) y sus proyectos (id del activo del mapa, participación y producción a régimen). El cálculo está explicado en la cabecera del archivo y en `docs/circuito-global-rigi.md`.

El **laboratorio de valuación** (`CIR_VAL` en el mismo archivo) arma un flujo de fondos por proyecto con los costos oficiales de cada estudio y permite mover precio, tasa de descuento, inversión, costo y alícuota. Los números animados usan [Motion](https://motion.dev) (`motion@14.4.0`, cargado desde jsDelivr); si no carga, la página funciona igual sin animación. `countUp()` en `js/app.js` hace contar los indicadores del panel lateral, de Estadísticas y de las fichas de empresa.

### Actividad

La vista **Actividad** (antes «Estadísticas») tiene una pestaña **Panorama** y una por sector. Panorama muestra el tablero mensual (variación interanual y mensual desestacionalizada de cada indicador, como mapa de calor), el peso de cada sector en el PIB a precios corrientes, el aporte de cada sector al crecimiento del EMAE y una proyección de participaciones a 2030. Las pestañas de sector suman sus indicadores mensuales a los gráficos que ya había.

- Las series del tablero están en `MONITOR` dentro de `scripts/actualizar.py` (id de Series de Tiempo, unidad, organismo). Para sumar una, agregar una fila: si el organismo no publica serie desestacionalizada, el script la calcula con STL y el sitio la marca con «*».
- **Industria abierta:** el IPI manufacturero (nivel general, 16 divisiones y sus ramas) sale directo del cuadro de INDEC `sh_ipi_manufacturero_<año>.xls`, que se publica con el informe. En `ACT.monitor` cada fila abierta lleva `p` (clave de la fila madre) y el tablero la despliega con «Ver divisiones» o «Ver ramas». Las divisiones usan la serie desestacionalizada oficial; las ramas van sin m/m porque INDEC no la publica. No se muestran las ramas bajo secreto estadístico (neumáticos y otros productos de caucho), las que no producen ni «reciclamiento y reparación», que repite el nivel general.
- **Datos adelantados** (`data/manual/adelantados.js`): cifras ya publicadas por el organismo o la cámara (INDEC, ARCA, Secretaría de Energía, ADEFA, AFCP, etc.) que todavía no llegaron a la serie automática, sobre todo los meses que el EMAE no cubre. El tablero las muestra en cursiva con un punto, con la fuente al pasar el cursor, y sólo en los meses que la serie automática no trae (la oficial manda). Si hay un adelantado más reciente que la mayoría de las series, el tablero se corre hasta ese mes. El formato está en la cabecera del archivo; se puede sumar una fila propia (p. ej. molienda de soja) con `g`, `n`, `u` y `org`. Lo completa una tarea programada de Claude todos los lunes.
- Aportes: peso del sector en el EMAE (VAB 2004 × nivel del año anterior) × su variación; «Resto» es la diferencia con el total.
- Proyección 2030: ejercicio propio, rotulado como tal. Parte del VAB del último año completo, aplica la tendencia de cada sector (editable) y suma el valor agregado de los proyectos nuevos de `data/manual/circuito.js` (arranque desde 2026, 3 años de rampa salvo que el proyecto traiga `rampa`, precios de referencia de `CIR_META`), pasado a pesos con el tipo de cambio promedio del año base.

### Panel de administración

Agregando `#admin` a la dirección del sitio se abre un panel con la fecha y el resultado de cada fuente, los últimos RIGI publicados, la lista de fichas incompletas y atajos para actualizar (tarea de Claude, workflow de GitHub Actions y script de Energía). El navegador lo recuerda y muestra un engranaje en la barra superior.

### Datos manuales

Lo que no sale de un portal con formato estable (plantas, ductos, RIGI, fichas técnicas, cifras de informes en PDF o notas de prensa) está en `data/manual/`. Se edita a mano y cada número referencia una clave de `SRC` en `data/manual/fuentes.js`.

---

Proyecto de Martín Gómez Pizarro.

### Mundo (beta) – `mundo.html`

Mapa mundial con yacimientos de petróleo y gas, refinerías y minas (cobre, hierro, bauxita, carbón), sus dueños con el porcentaje de participación, rankings de tamaño y de eficiencia por activo, país y empresa, y el agro comparado por país (producción, rendimiento y exportaciones). La Argentina aparece resaltada en cada ranking.

Lo genera `scripts/mundo/mundo.py` en `data/auto/mundo.js`, con el workflow `.github/workflows/mundo-datos.yml` (día 2 de cada mes, y cada vez que cambia el script). Fuentes:

| Capa | Fuente | Qué aporta |
|---|---|---|
| Yacimientos de petróleo y gas | Global Energy Monitor – GOGET (CC BY 4.0) | producción por yacimiento, operador, dueños y casas matrices con % |
| Minas de hierro y de carbón | Global Energy Monitor – GIOMT y GCMT (CC BY 4.0) | capacidad, producción, dotación, dueños con % |
| Minas de cobre y bauxita, refinerías | Climate TRACE API v6 (CC BY 4.0) | mineral procesado o capacidad, intensidad de emisiones, dueños |
| Agro por país | FAOSTAT (QCL) y USDA FAS PSD | producción, superficie, rendimiento y exportaciones |

El análisis de fuentes y lo que falta está en `docs/mundo-fuentes.md`.
