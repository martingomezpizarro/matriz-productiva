// ============================================================
// DATOS ADELANTADOS del tablero de actividad (vista «Actividad»)
// ------------------------------------------------------------
// Cifras ya publicadas por el organismo o la cámara que todavía no llegaron
// a la serie automática (data/auto/actividad.js, API de Series de Tiempo).
// Se cargan a mano (o con la tarea semanal de los lunes) y el tablero las
// muestra en cursiva con un punto, sólo en los meses que la serie automática
// no trae. Cuando la serie automática trae el mes, manda la oficial y el
// adelantado de ese mes se borra.
//
// FORMATO
//   ADEL_META.actualizado  fecha de la última revisión (AAAA-MM-DD)
//   ADEL_SRC[clave] = { t:"título de la fuente", u:"URL" }
//   ADEL = [ fila, … ] con:
//     k    clave de la fila; si coincide con una de MONITOR
//          (scripts/actualizar.py) se suma a esa fila del tablero
//     d    { "AAAA-MM": dato, … } meses adelantados, con:
//            v   nivel en la unidad de la fila (opcional)
//            ia  variación interanual en % (opcional)
//            mm  variación mensual en % (opcional)
//            sa  true si mm es de la serie desestacionalizada (como INDEC)
//            s   clave de ADEL_SRC (obligatoria)
//            f   fecha de publicación (AAAA-MM-DD)
//          Si la fuente no informa ia o mm, el campo queda afuera: nunca
//          se estima.
//   Filas propias (k que no está en MONITOR, p. ej. molienda de soja)
//   llevan además: g (grupo del tablero: tot, og, mi, ag, ind, con, ser,
//   cx, fin, fis), n (nombre), u (unidad) y org (organismo).
//
// Ejemplo:
//   { k:"emae", d:{ "2026-10":{ ia:2.1, mm:0.4, sa:true, s:"indec_emae_oct26", f:"2026-12-22" } } }
//   { k:"crushing", g:"ag", n:"Molienda de soja", u:"miles de t", org:"CIARA-CEC",
//     d:{ "2026-11":{ v:3500, ia:5.2, s:"ciara_nov26", f:"2026-12-05" } } }
// ============================================================
const ADEL_META = { actualizado: "2026-12-28" };

const ADEL_SRC = {
  fiel_ipi_nov26:   { t:"FIEL – Índice de Producción Industrial, noviembre de 2026 (parte de prensa Nº 1095, dato preliminar)", u:"https://fiel.org/publicaciones/PartesDePrensa//PTE_PRENSA_1797441449723.pdf" },
  adefa_jul26:      { t:"ADEFA – producción de vehículos de julio de 2026, vía La Provincia en Vivo", u:"https://laprovinciaenvivo.com/2026/08/06/produccion-automotriz-cayo-16-julio-exportaciones-sostienen-actividad/" },
  adefa_ago26:      { t:"ADEFA – producción de vehículos de agosto de 2026, vía Diario El Zonda", u:"https://www.diarioelzondasj.com.ar/economia/la-produccion-automotriz-cayo-116-interanual-en-agosto" },
  adefa_sep26:      { t:"ADEFA – producción de vehículos de septiembre de 2026, vía Infobae", u:"https://www.infobae.com/economia/2026/10/05/senales-mixtas-en-la-industria-automotriz-la-produccion-cayo-en-septiembre-pero-las-exportaciones-repuntaron/" },
  adefa_oct26:      { t:"ADEFA – producción de vehículos de octubre de 2026, vía Los Primeros TV", u:"https://www.losprimeros.tv/economia/la-produccion-automotriz-cayo-14-4--anual-en-octubre-y-acumula-una-baja-del-15-5--en-2026-_a6aebcbbcea97836037818f42" },
  adefa_nov26:      { t:"ADEFA – producción de vehículos de noviembre de 2026, vía Auto Test", u:"https://autotest.com.ar/noticias/adefa-informe-industria-noviembre-de-2026/" },
  indec_isac_oct26: { t:"INDEC – Indicadores de coyuntura de la actividad de la construcción (ISAC), octubre de 2026 (informe técnico del 9-dic-2026)", u:"https://www.indec.gob.ar/uploads/informesdeprensa/isac_12_26844EEEE492.pdf" },
  indec_ica_nov26:  { t:"INDEC – Intercambio comercial argentino, noviembre de 2026 (informe técnico del 18-dic-2026; incluye octubre revisado)", u:"https://www.indec.gob.ar/uploads/informesdeprensa/ica_12_264501AB5F85.pdf" },
  arca_rec_nov26:   { t:"ARCA – Recaudación tributaria de noviembre de 2026 (1-dic-2026); variación real: nominal interanual deflactada por el IPC interanual de INDEC (31,9%)", u:"https://servicioscf.afip.gob.ar/publico/sitio/contenido/novedad/ver.aspx?id=6018" },
  bcra_imm_oct26:   { t:"BCRA – Informe Monetario Mensual, octubre de 2026 (préstamos en pesos al sector privado, promedios mensuales)", u:"https://www.bcra.gob.ar/archivos/Pdfs/PublicacionesEstadisticas/informes/informe-monetario-mensual-2026-10.pdf" },
  caa_oct26:        { t:"Cámara Argentina del Acero (Acero Argentino) – producción de acero crudo de octubre de 2026, vía SteelOrbis", u:"https://www.steelorbis.com/steel-news/latest-news/argentinas-crude-steel-output-falls-57-percent-month-on-month-in-october-1494556.htm" },
  ciccra_oct26:     { t:"CICCRA – Informe económico mensual Nº 309, octubre de 2026 (faena con datos de la Secretaría de Agricultura)", u:"https://ciccra.com.ar/wp-content/uploads/2026/11/Inf-No-309-2026-octubre.pdf" },
  indec_ipimin_sep26: { t:"INDEC – Índice de producción industrial minero, septiembre de 2026 (informe técnico del 6-nov-2026)", u:"https://www.indec.gob.ar/uploads/informesdeprensa/ipi_minero_11_261447EF4B70.pdf" },
  indec_ipimin_oct26: { t:"INDEC – Índice de producción industrial minero, octubre de 2026 (informe técnico del 9-dic-2026; petróleo y gas con datos de la Secretaría de Energía)", u:"https://www.indec.gob.ar/uploads/informesdeprensa/ipi_minero_12_2667EFB253D6.pdf" },
  indec_issp_sep26: { t:"INDEC – Indicador sintético de servicios públicos (ISSP), septiembre de 2026 (informe técnico del 10-dic-2026)", u:"https://www.indec.gob.ar/uploads/informesdeprensa/issp_12_26E9CA9F2B48.pdf" },
  bcra_imm_nov26:   { t:"BCRA – Informe Monetario Mensual, noviembre de 2026 (préstamos en pesos al sector privado, variación real s.e.)", u:"https://www.bcra.gob.ar/archivos/Pdfs/PublicacionesEstadisticas/informes/informe-monetario-mensual-2026-11.pdf" },
  abc_faena_nov26:  { t:"Consorcio de Exportadores de Carnes Argentinas (ABC) – faena vacuna de noviembre de 2026, vía Infobae", u:"https://www.infobae.com/revista-chacra/2026/12/12/la-faena-vacuna-ante-una-senal-de-recuperacion-o-una-oferta-que-sigue-ajustandose/" },
  ciara_oct26:      { t:"CIARA-CEC – Monitor Agroindustrial de noviembre de 2026 (molienda de octubre), vía Infobae", u:"https://www.infobae.com/revista-chacra/2026/12/09/la-agroindustria-exportadora-rompe-records-maiz-trigo-y-girasol-impulsaron-un-octubre-historico/" },
  se_petro_nov26:   { t:"Secretaría de Energía – producción de petróleo de noviembre de 2026, vía Infobae (25-dic-2026)", u:"https://www.infobae.com/economia/2026/12/25/produce-casi-el-doble-en-tres-anos-la-argentina-volvio-a-romper-un-record-mensual-de-produccion-de-petroleo-en-noviembre/" },
  afcp_nov26:       { t:"AFCP – Despachos de cemento de noviembre de 2026 (informe provisorio), vía eduardogerman.com", u:"https://eduardogerman.com/2026/12/03/despacho-cemento-noviembre-2026-afcp/" },
};

const ADEL = [
  { k: "emae",     d: {} },
  { k: "petroleo", d: { "2026-09": { ia:15.6, s:"indec_ipimin_sep26", f:"2026-11-06" }, "2026-10": { ia:13.8, s:"indec_ipimin_oct26", f:"2026-12-09" }, "2026-11": { v:977.4, ia:13.8, s:"se_petro_nov26", f:"2026-12-25" } } },
  { k: "gas", d: { "2026-10": { v:4210.0, ia:9.5, s:"indec_ipimin_oct26", f:"2026-12-09" } } },
  { k: "nafta",    d: {} },
  { k: "gasoil",   d: {} },
  { k: "minas",    d: {} },
  { k: "agro",     d: {} },
  { k: "faena", d: { "2026-10": { v:1064000, ia:-11.6, s:"ciccra_oct26" }, "2026-11": { v:1036000, ia:-1.6, mm:-2.8, s:"abc_faena_nov26", f:"2026-12-12" } } },
  { k: "crushing", g:"ag", n:"Molienda de soja", u:"miles de t", org:"CIARA-CEC", d: { "2026-10": { v:3923, mm:-2.1, s:"ciara_oct26", f:"2026-12-09" } } },
  { k: "pesca",    d: {} },
  { k: "ipi", d: {} },
  { k: "fiel", g:"ind", n:"Producción industrial según FIEL (anticipo privado)", u:"variación %", org:"FIEL", d: { "2026-11": { ia:-2.8, mm:-1.5, sa:true, s:"fiel_ipi_nov26", f:"2026-12-16" } } },
  { k: "autos", g:"ind", n:"Producción de autos y utilitarios", u:"unidades", org:"ADEFA", d: {
    "2026-07": { v:31189, ia:-16.0, mm:-15.8, s:"adefa_jul26", f:"2026-08-06" },
    "2026-08": { v:39381, ia:-11.6, mm:26.3, s:"adefa_ago26", f:"2026-09-04" },
    "2026-09": { v:39747, ia:-15.6, mm:0.9, s:"adefa_sep26", f:"2026-10-05" },
    "2026-10": { v:40426, ia:-14.4, mm:-0.4, s:"adefa_oct26", f:"2026-11-04" },
    "2026-11": { v:31210, ia:-17.8, mm:-22.8, s:"adefa_nov26", f:"2026-12-04" } } },
  { k: "acero", d: { "2026-10": { v:329.4, ia:-11.7, mm:-5.7, s:"caa_oct26", f:"2026-11-30" } } },
  { k: "isac", d: { "2026-10": { v:163.1, ia:-3.2, mm:-4.3, sa:true, s:"indec_isac_oct26", f:"2026-12-09" } } },
  { k: "cemento", d: { "2026-11": { v:849.33, ia:2.4, s:"afcp_nov26", f:"2026-12-03" } } },
  { k: "issp", d: { "2026-09": { v:184.7, ia:-0.8, mm:-0.3, sa:true, s:"indec_issp_sep26", f:"2026-12-10" } } },
  { k: "expo", d: { "2026-10": { v:10118, ia:27.1, mm:4.6, sa:true, s:"indec_ica_nov26", f:"2026-12-18" }, "2026-11": { v:9202, ia:13.1, mm:-4.3, sa:true, s:"indec_ica_nov26", f:"2026-12-18" } } },
  { k: "impo", d: { "2026-10": { v:6675, ia:-6.6, mm:1.6, sa:true, s:"indec_ica_nov26", f:"2026-12-18" }, "2026-11": { v:5943, ia:6.2, mm:-0.6, sa:true, s:"indec_ica_nov26", f:"2026-12-18" } } },
  { k: "prest", d: { "2026-10": { ia:-0.1, mm:0.5, sa:true, s:"bcra_imm_oct26", f:"2026-11-11" }, "2026-11": { mm:0.3, sa:true, s:"bcra_imm_nov26", f:"2026-12-09" } } },
  { k: "iva", d: { "2026-11": { ia:-1.0, s:"arca_rec_nov26", f:"2026-12-01" } } },
  { k: "cyd", d: { "2026-11": { ia:-5.2, s:"arca_rec_nov26", f:"2026-12-01" } } },
];
