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
  paOctCD:{ t:"Secretaría de Energía – Capítulo IV, octubre 2026, Cerro Dragón: 55.573 bbl/d en Chubut y 9.000 en Santa Cruz (vía Shale24, 18-dic-2026)", u:"https://www.shale24.com/oil-gas/las-areas-dejo-ypf-golfo-san-jorge-sostuvieron-su-produccion-cayeron-25-ano-mitad-cuenca-n2339" },
  paNov:{ t:"Secretaría de Energía – noviembre 2026, petróleo por área y shale gas (tablero de Faufena, vía iProfesional, 29-dic-2026; cifras redondeadas a la centena)", u:"https://www.iprofesional.com/energia/473535-vaca-muerta-multiplico-por-22-su-produccion-de-petroleo-desde-2016" },
  paSep:{ t:"Secretaría de Energía – Capítulo IV, septiembre 2026, petróleo y gas por área (vía Faufena)", u:"https://faufena.com/areas" },
  paSepGas:{ t:"Producción de gas por bloque, septiembre 2026 (vía Eolo Media, 2-nov-2026)", u:"https://eolomedia.com.ar/tres-bloques-producen-un-tercio-del-gas-del-pais-cuales-son-y-quien-los-controla/" }
});
// Noviembre 2026: salió por área (seis áreas) pero todavía no por operadora, y «mes» fecha juntos el total, el ranking y las operadoras:
// ese bloque sigue en octubre. En el ranking, Loma Campana va sin id a propósito: con id su ficha diría «Primera área petrolera del país»
// al lado del dato de noviembre, mes en que la pasó La Amarga Chica. Reponer el id cuando vuelva a corresponder.
const PAREA = {
  mes:"2026-10",
  areas:{
    "og-lc":    { pet:87800, gas:3.36, mes:"2026-11", gmes:"2026-10", s:"paNov" },
    "og-lac":   { pet:92600, gas:1.69, mes:"2026-11", gmes:"2026-10", s:"paNov" },
    "og-bs":    { pet:67500, gas:2.77, mes:"2026-11", gmes:"2026-10", s:"paNov" },
    "og-bdpo":  { pet:64100, gas:1.10, mes:"2026-11", gmes:"2026-09", s:"paNov" },
    "og-bdc":   { pet:49500, gas:2.50, mes:"2026-11", gmes:"2026-09", s:"paNov" },
    "og-rda":   { pet:21670, mes:"2026-10", s:"paOct" },
    "og-fp":    { pet:9513, gas:9.40, mes:"2026-11", pmes:"2026-10", s:"paNov", n:"el gas es sólo el de Vaca Muerta, que en octubre era todo el del área" },
    "og-ape":   { pet:2038, gas:11.42, mes:"2026-10", pmes:"2026-09", s:"paOctGas" },
    "og-lll":  { pet:3724, gas:3.81, mes:"2026-10", pmes:"2026-09", s:"paOctGas", n:"Loma La Lata – Sierra Barrosa" },
    "og-cd":   { pet:64573, gas:4.70, mes:"2026-10", gmes:"2026-09", s:"paOctCD", n:"suma la parte de Chubut y la de Santa Cruz" },
    "og-lllo":  { pet:72635, mes:"2026-10", s:"paOct", n:"La Angostura Sur I (62.003) y II (10.632), los bloques del proyecto con producción informada" },
    "og-bdt":   { pet:7477, mes:"2026-10", s:"paOct", n:"sólo Bajo del Toro Norte" },
    "og-naramb":{ pet:2727, mes:"2026-10", s:"paOct", n:"etapa piloto" },
    "og-ltoldos":{ pet:3854, mes:"2026-10", s:"paOct", n:"etapa piloto" },
    "og-gprk":  { pet:4701, mes:"2026-10", s:"paOct", n:"sólo Loma Jarillosa Este" }
  },
  pais:{ pet:981000, vm:708646, s:"paOctOp" },
  rank:[["Loma Campana (YPF)",91674],["La Amarga Chica (YPF)",83790,"og-lac"],["Bandurria Sur (YPF)",77578,"og-bs"],["Bajada del Palo Oeste (Vista)",64363,"og-bdpo"],["La Angostura Sur I (YPF)",62003,"og-lllo"],["Bajo del Choique – La Invernada (Pluspetrol)",48331,"og-bdc"],["La Calera (Pluspetrol)",32763],["El Trapial Este (Chevron)",28893],["Mata Mora Norte (Phoenix)",22737],["Rincón de Aranda (Pampa)",21670,"og-rda"],["Cruz de Lorena (Shell)",19910]],
  rankT:"Áreas de Vaca Muerta con más petróleo", rankS:"paOct",
  ops:{ ypf:386144, pae:102689, pluspetrol:97343, vista:86884, shell:40622, "PECOM":33174, chevron:28973 }, opsS:"paOctOp"
};
