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
const ADEL_META = { actualizado: "2026-12-10" };

const ADEL_SRC = {
};

const ADEL = [
  { k: "emae",     d: {} },
  { k: "petroleo", d: {} },
  { k: "gas",      d: {} },
  { k: "nafta",    d: {} },
  { k: "gasoil",   d: {} },
  { k: "minas",    d: {} },
  { k: "agro",     d: {} },
  { k: "faena",    d: {} },
  { k: "pesca",    d: {} },
  { k: "ipi",      d: {} },
  { k: "acero",    d: {} },
  { k: "isac",     d: {} },
  { k: "cemento",  d: {} },
  { k: "issp",     d: {} },
  { k: "expo",     d: {} },
  { k: "impo",     d: {} },
  { k: "prest",    d: {} },
  { k: "iva",      d: {} },
  { k: "cyd",      d: {} },
];
