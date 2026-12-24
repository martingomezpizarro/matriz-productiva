// ============================================================
// CORRECCIONES AL REGISTRO DE CONSORCIOS (data/auto/consorcios.js).
// El registro de la Secretaría de Energía trae las participaciones de todas las áreas, pero algunas compras y
// ventas tardan en figurar. Acá va sólo lo que está mal o atrasado, con la fuente que lo muestra.
//   código del área en Capítulo IV → { p:{ clave de EMP: % } (pisa o agrega), sale:/razón social que ya no está/, n aclaración, s fuente }
// Revisar cuando cambia el registro: si ya trae el dato nuevo, borrar la corrección.
// ============================================================
Object.assign(SRC, {
  consReg:{ t:"Secretaría de Energía – Producción por pozo (Capítulo IV) y Conformación de consorcios, listado oficial (descarga del 24-dic-2026)", u:"http://datos.energia.gob.ar/dataset/registro-de-empresas-de-hidrocarburos-del-upstream" },
  ypfEF25:{ t:"YPF – Estados financieros al 31-12-2025, nota 30: uniones transitorias y consorcios, con participación y operador", u:"https://inversores.ypf.com/documents/asamblea-accionistas/2026/Asamblea30-04-2026-EEFFdeYPFSAal31-12-2025.pdf" },
  ypfIP3T:{ t:"YPF – Presentación a inversores del 3T 2026: producción neta y participación por bloque", u:"https://investors.ypf.com/documents/presentaciones/YPF%20-%20Investor%20Presentation%203Q26.pdf" },
  ypfEF3T:{ t:"YPF – Estados financieros al 30-9-2026 (SEC 6-K): compras y ventas de áreas", u:"https://www.sec.gov/Archives/edgar/data/904851/000119312526447423/d141724d6k.htm" },
  vistaLAC:{ t:"Vista – Resultados del 1T 2026: producción neta por área (50% de La Amarga Chica)", u:"https://www.bmv.com.mx/docs-pub/eventemi/eventemi_1553171_1.pdf" },
  vistaEq:{ t:"Vista – Compra de los activos de Equinor: 25,1% de Bandurria Sur y 35% de Bajo del Toro (SEC 6-K)", u:"https://quantisnow.com/insight/sec-form-6-k-filed-by-vista-energy-sab-de-cv-6368885" }
});
const PARTIC_FIX = {
  LAC:  { p:{vista:50}, sale:/petronas/i, s:"vistaLAC" },
  BTN:  { p:{ypf:65,vista:35}, sale:/equinor/i, s:"vistaEq" },
  BDTO: { p:{ypf:65,vista:35}, sale:/equinor/i, s:"vistaEq" },
  SICH: { p:{ypf:54.45}, sale:/mobil/i, s:"ypfEF25" },
  LAES: { p:{ypf:25,pluspetrol:20}, s:"ypfEF3T" },
  RLCZ: { p:{ypf:25,pluspetrol:20}, s:"ypfEF3T" },
  // En estas dos el % cambia según la formación: se pondera por el gas de cada una (3T 2026)
  RDM:  { p:{ypf:97.5,pampa:2.5}, n:{ypf:"100% en Vaca Muerta; 50% en el resto",pampa:"50%, sólo fuera de Vaca Muerta"}, s:"ypfIP3T" },
  APE:  { p:{ypf:18.1}, n:{ypf:"16,9% en Vaca Muerta; 27,27% en el resto"}, s:"ypfEF25" },
  DIA:  { sale:/ypf/i }   // la opera CAPSA; el registro la da 100% a YPF, que no la informa entre sus áreas
};
// Áreas en venta, todavía a nombre de la empresa
const PARTIC_VENTA = { ypf:["AGUH","CHAS","CEME","PHE","CSN","JCPA","ODO","PUPI"] };
// Área del registro → activo del mapa
const PARTIC_MAPA = { LCAM:"og-lc", LAC:"og-lac", BNDS:"og-bs", BAPO:"og-bdpo", FOR:"og-fp", APE:"og-ape", LDL:"og-lll", ANG:"og-cd", CRRD:"og-cd", BCLI:"og-bdc", RDA:"og-rda", LAS1:"og-lllo", LAS2:"og-lllo", BTN:"og-bdt", BDTO:"og-bdt", NRBN:"og-naramb", LTE2:"og-ltoldos", LOJE:"og-gprk" };
