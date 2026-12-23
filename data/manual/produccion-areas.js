// ============================================================
// PRODUCCIÓN POR ÁREA Y POR OPERADORA, último mes publicado.
// Es el único lugar donde se carga la producción mensual de petróleo y gas: js/app.js la reparte a las fichas,
// a la tabla de cada empresa (GEN), a los indicadores y a los rankings de «Actividad».
//
// Manda el dato más nuevo: si data/auto/produccion.js (Capítulo IV, bajado desde una PC en Argentina) trae
// un mes igual o posterior, se usa ése y esto queda de respaldo.
//
//   areas  id del mapa → { pet bbl/d · gas MMm³/d · mes AAAA-MM · gmes mes del gas si es otro · s fuente · n aclaración }
//   rank   [nombre, bbl/d, id]  ·  rankGas [nombre, MMm³/d, id]  ·  ops clave de EMP o nombre → bbl/d
// Las cifras son del Capítulo IV de la Secretaría de Energía; si se leen en otra publicación, la fuente dice «vía».
// La actualiza la tarea semanal de Claude «Matriz Productiva: producción y resultados».
// ============================================================
Object.assign(SRC, {
  paOct:{ t:"Secretaría de Energía – Capítulo IV, octubre 2026, petróleo por área (vía GAPP, 1-dic-2026)", u:"https://gapp-oil.com.ar/2026/12/01/tres-bloques-de-ypf-concentran-el-35-del-petroleo-de-vaca-muerta-asi-quedo-el-ranking-de-octubre/" },
  paOctGas:{ t:"Secretaría de Energía – Capítulo IV, octubre 2026, gas por área de la cuenca Neuquina (vía Vacamuerta.ar)", u:"https://vacamuerta.ar/quien-produce-el-petroleo-y-el-gas-de-neuquen/" },
  paOctOp:{ t:"Secretaría de Energía – Capítulo IV, octubre 2026, total del país y por operadora (vía Shale24, 7-dic-2026)", u:"https://www.shale24.com/oil-gas/la-argentina-produjo-record-981000-barriles-diarios-petroleo-octubre-vaca-muerta-supero-708000-n2238" },
  paOctCD:{ t:"Secretaría de Energía – Capítulo IV, octubre 2026, Cerro Dragón: 55.573 bbl/d en Chubut y 9.000 en Santa Cruz (vía Shale24, 18-dic-2026)", u:"https://www.shale24.com/oil-gas/las-areas-dejo-ypf-golfo-san-jorge-sostuvieron-su-produccion-cayeron-25-ano-mitad-cuenca-n2339" }
});
const PAREA = {
  mes:"2026-10",
  areas:{
    "og-lc":    { pet:91674, gas:3.36, mes:"2026-10", s:"paOct" },
    "og-lac":   { pet:83790, gas:1.69, mes:"2026-10", s:"paOct" },
    "og-bs":    { pet:77578, gas:2.77, mes:"2026-10", s:"paOct" },
    "og-bdpo":  { pet:64363, gas:1.10, mes:"2026-10", gmes:"2026-08", s:"paOct" },
    "og-bdc":   { pet:48331, gas:2.55, mes:"2026-10", gmes:"2026-08", s:"paOct" },
    "og-rda":   { pet:21670, mes:"2026-10", s:"paOct" },
    "og-fp":    { pet:9513, gas:14.86, mes:"2026-10", s:"paOct" },
    "og-ape":   { pet:2549, gas:11.42, mes:"2026-10", pmes:"2026-08", s:"paOctGas" },
    "og-lll":  { pet:3914, gas:3.81, mes:"2026-10", pmes:"2026-08", s:"paOctGas", n:"Loma La Lata – Sierra Barrosa" },
    "og-cd":   { pet:64573, gas:4.76, mes:"2026-10", gmes:"2026-08", s:"paOctCD", n:"suma la parte de Chubut y la de Santa Cruz" },
    "og-lllo":  { pet:72635, mes:"2026-10", s:"paOct", n:"La Angostura Sur I (62.003) y II (10.632), los bloques del proyecto con producción informada" },
    "og-bdt":   { pet:7477, mes:"2026-10", s:"paOct", n:"sólo Bajo del Toro Norte" },
    "og-naramb":{ pet:2727, mes:"2026-10", s:"paOct", n:"etapa piloto" },
    "og-ltoldos":{ pet:3854, mes:"2026-10", s:"paOct", n:"etapa piloto" },
    "og-gprk":  { pet:4701, mes:"2026-10", s:"paOct", n:"sólo Loma Jarillosa Este" }
  },
  pais:{ pet:981000, vm:708646, s:"paOctOp" },
  rank:[["Loma Campana (YPF)",91674,"og-lc"],["La Amarga Chica (YPF)",83790,"og-lac"],["Bandurria Sur (YPF)",77578,"og-bs"],["Bajada del Palo Oeste (Vista)",64363,"og-bdpo"],["La Angostura Sur I (YPF)",62003,"og-lllo"],["Bajo del Choique – La Invernada (Pluspetrol)",48331,"og-bdc"],["La Calera (Pluspetrol)",32763],["El Trapial Este (Chevron)",28893],["Mata Mora Norte (Phoenix)",22737],["Rincón de Aranda (Pampa)",21670,"og-rda"],["Cruz de Lorena (Shell)",19910]],
  rankT:"Áreas de Vaca Muerta con más petróleo", rankS:"paOct",
  ops:{ ypf:386144, pae:102689, pluspetrol:97343, vista:86884, shell:40622, "PECOM":33174, chevron:28973 }, opsS:"paOctOp"
};
