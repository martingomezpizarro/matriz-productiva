// ============================================================
// RIGI – Régimen de Incentivo para Grandes Inversiones (Ley 27.742)
// Registro de proyectos con FUENTE OFICIAL: resoluciones del Ministerio de Economía
// publicadas en el Boletín Oficial. Si todavía no hay resolución, sólo se cita a la empresa.
//
// Cómo se actualiza
//   - La tarea diaria de Claude revisa el Boletín Oficial y suma o corrige entradas acá.
//   - A mano: copiar un bloque, completar con lo que dice la resolución y subir.
//   - Clave = id del activo en el mapa (data/manual/activos.js o el id SIACAM en minería).
//     Si el proyecto todavía no tiene punto en el mapa, agregar `n`, `prov`, `s` y `e`
//     y cargar el punto en activos.js.
//
// Campos (montos en millones de US$)
//   st     aprobado | presentado | en_evaluacion
//   res    número de resolución del Ministerio de Economía; bo = fecha de publicación (AAAA-MM-DD)
//   vpu    vehículo de proyecto único o sucursal dedicada que figura en la resolución
//   total  inversión total declarada · comp = inversión en activos computables
//   min2a  inversión computable comprometida en los dos primeros años
//   adh    fecha de adhesión · limite = plazo para alcanzar el monto mínimo
//   obra   inicio de construcción · op = inicio de operación
//   cap    alcance o capacidad según la resolución
//   verif  bo_texto (texto completo leído) | bo_extracto (resumen/extracto) | empresa | pendiente
//   src    claves de RIGI_SRC (abajo) o de fuentes.js
//   ref    el activo comparte el proyecto único de otra entrada
// ============================================================

const RIGI_META = {
  actualizado: "2026-12-29",
  nota: "Montos de las resoluciones del Boletín Oficial. Cuando la resolución informa activos computables y total, se muestran ambos.",
  portal: "https://www.argentina.gob.ar/economia/rigi"
};

const BO = (fecha, aviso) => aviso
  ? `https://www.boletinoficial.gob.ar/detalleAviso/primera/${aviso}/${fecha.replace(/-/g, "")}`
  : `https://www.boletinoficial.gob.ar/seccion/primera/${fecha.replace(/-/g, "")}`;

const RIGI_SRC = {
  bo1_25:    { t: "Boletín Oficial – Res. ME 1/2025 (Parque Solar El Quemado y Anexos, Luz del Campo), 8-ene-2025", u: BO("2025-01-08", 319374) },
  bo302_25:  { t: "Boletín Oficial – Res. ME 302/2025 (VMOS), 21-mar-2025", u: BO("2025-03-21", 322830) },
  bo559_25:  { t: "Boletín Oficial – Res. ME 559/2025 (Southern Energy, FLNG), 5-may-2025", u: "https://www.boletinoficial.gob.ar/detalleAviso/primera/324772/1" },
  bo735_25:  { t: "Boletín Oficial – Res. ME 735/2025 (Rincón, Rio Tinto), 3-jun-2025", u: BO("2025-06-03", 326364) },
  bo1028_25: { t: "Boletín Oficial – Res. ME 1028/2025 (Proyecto Siderúrgico Argentino Sidersa), 22-jul-2025", u: BO("2025-07-22", 328690) },
  bo1254_25: { t: "Boletín Oficial – Res. ME 1254/2025 (Parque Eólico Olavarría, GEAR I), 27-ago-2025", u: BO("2025-08-27", 330400) },
  bo1271_25: { t: "Boletín Oficial – Res. ME 1271/2025 (Hombre Muerto Oeste, Galan), 28-ago-2025", u: BO("2025-08-28", 330470) },
  bo1553_25: { t: "Boletín Oficial – Res. ME 1553/2025 (Los Azules), 14-oct-2025", u: BO("2025-10-14", 332807) },
  bo1842_25: { t: "Boletín Oficial – Res. ME 1842/2025 (Terminal Timbúes), 20-nov-2025", u: BO("2025-11-20", 334814) },
  bo6_26:    { t: "Boletín Oficial – Res. ME 6/2026 (Nuevo Gualcamayo), 15-ene-2026", u: BO("2026-01-15", 337468) },
  bo413_26:  { t: "Boletín Oficial – Res. ME 413/2026 (Veladero, fases 8 y 9), 1-abr-2026", u: "https://www.boletinoficial.gob.ar/pdf/aviso/primera/340249/20260401" },
  bo431_26:  { t: "Boletín Oficial – Res. ME 431/2026 (Fénix, expansión 1B), 6-abr-2026", u: BO("2026-04-06", 340329) },
  bo562_26:  { t: "Boletín Oficial – Res. ME 562/2026 (Diablillos), 11-may-2026", u: BO("2026-05-11", 341756) },
  bo676_26:  { t: "Boletín Oficial – Res. ME 676/2026 (ampliación Gasoducto Perito Moreno, TGS), 13-may-2026", u: BO("2026-05-13", 341877) },
  bo801_26:  { t: "Boletín Oficial – Res. ME 801/2026 (PSJ Cobre Mendocino), 28-may-2026", u: "https://www.boletinoficial.gob.ar/pdf/aviso/primera/342483/20260528" },
  bo825_26:  { t: "Boletín Oficial – Res. ME 825/2026 (ampliación Cauchari-Olaroz), 5-jun-2026", u: BO("2026-06-05", 342818) },
  bo873_26:  { t: "Boletín Oficial – Res. ME 873/2026 (gasoducto dedicado, SMP), 26-jun-2026", u: "https://www.boletinoficial.gob.ar/pdf/aviso/primera/343613/20260626" },
  bo1025_26: { t: "Boletín Oficial – Res. ME 1025/2026 (Rincón de Aranda, Pampa), 21-jul-2026", u: BO("2026-07-21", 344628) },
  bo1153_26: { t: "Boletín Oficial – Res. ME 1153/2026 (Liex – Tres Quebradas), 29-jul-2026", u: "https://www.boletinoficial.gob.ar/pdf/aviso/primera/345075/20260729" },
  bo1154_26: { t: "Boletín Oficial – Res. ME 1154/2026 (Vicuña), 30-jul-2026", u: "https://www.boletinoficial.gob.ar/pdf/aviso/primera/345167/20260730" },
  bo1157_26: { t: "Boletín Oficial – Res. ME 1157/2026 (Sal de Oro II, POSCO), 31-jul-2026", u: "https://www.boletinoficial.gob.ar/pdf/aviso/primera/345279/20260731" },
  bo1381_26: { t: "Boletín Oficial – Res. ME 1381/2026 (ampliación Mega), 26-ago-2026", u: "https://www.boletinoficial.gob.ar/pdf/aviso/primera/346397/20260826" },
  bo1468_26: { t: "Boletín Oficial – Res. ME 1468/2026 (Fertilizantes, Fértil Pampa), 7-sep-2026", u: BO("2026-09-07", 346966) },
  bo1771_26: { t: "Boletín Oficial – Res. ME 1771/2026 (Los Toldos II Este), 9-oct-2026", u: BO("2026-10-09", 348768) },
  bo1808_26: { t: "Boletín Oficial – Res. ME 1808/2026 (Bajo del Choique – La Invernada), 19-oct-2026", u: BO("2026-10-19", 349233) },
  bo1854_26: { t: "Boletín Oficial – Res. ME 1854/2026 (Agua Rica, Glencore), 27-oct-2026", u: BO("2026-10-27") },
  bo1976_26: { t: "Boletín Oficial – Res. ME 1976/2026 y 1977/2026 (proyecto NGL de TGS: Midstream de Gas del Sur y Procesadora de Gas del Sur), 13-nov-2026", u: BO("2026-11-13", 350287) },
  bo1848_26: { t: "Boletín Oficial – Res. ME 1848/2026 (planta de vehículos electrificados de Toyota en Zárate), 22-oct-2026", u: BO("2026-10-22", 349428) },
  bo2027_26: { t: "Boletín Oficial – Res. ME 2027/2026 (Argentina LNG: MIDCO ARLNG I S.A. y UPCO ARLNG I S.A.), 26-nov-2026", u: BO("2026-11-26", 350818) },
  bo2201_26: { t: "Boletín Oficial – Res. ME 2201/2026 (Loma Jarillosa Este y Puesto Silva Oeste: GeoPark con Gas y Petróleo del Neuquén), 23-dic-2026", u: BO("2026-12-23") },
  bo1983_26: { t: "Boletín Oficial – Res. ME 1983/2026 (Parque Eólico La Rinconada, Vientos La Rinconada S.A.U.), 16-nov-2026", u: BO("2026-11-16") },
  sm107_26:  { t: "Boletín Oficial – Res. Secretaría de Minería 107/2026 (Vicuña: nuevo listado de mercaderías importables con la franquicia del RIGI), 16-dic-2026", u: BO("2026-12-16") },
  sm89_26:   { t: "Boletín Oficial – Res. Secretaría de Minería 89/2026 (Rincón: nuevo listado de mercaderías importables con la franquicia del RIGI), 27-oct-2026", u: BO("2026-10-27") },
  glc_ago25: { t: "Glencore – solicitudes RIGI de El Pachón y Agua Rica (ago-2025)", u: "https://www.glencore.com/media-and-insights/news/glencore-submits-RIGI-applications-in-respect-of-its-argentine-copper-projects" },
  ypfArgLNG: { t: "YPF – Argentina LNG presentó su solicitud de adhesión al RIGI (comunicado, 13-ago-2026)", u: "https://argentina-lng.ypf.com/assets/pdf/ENG-Argentina-LNG-Adhesion-RIGI.pdf" },
  ypfBdT:    { t: "YPF – Comunicado: solicitud de adhesión al RIGI del proyecto Bajo del Toro (30-oct-2026)", u: "https://novedades.ypf.com/noticias.html" },
  ypfNaramb: { t: "YPF – Anuncio: solicitud de adhesión al RIGI del proyecto Narambuena (24-nov-2026)", u: "https://novedades.ypf.com/noticias.html" },
  nqnGprk:   { t:"Gobierno del Neuquén – El proyecto de GeoPark y GyP en Vaca Muerta obtuvo la aprobación del Comité Evaluador del RIGI (1-dic-2026)", u:"https://www.neuqueninforma.gob.ar/noticias/2026/12/01/268185-con-participacion-de-gyp-el-proyecto-de-geopark-en-vaca-muerta-obtuvo-la-aprobacion-del-comite-evaluador-del-rigi" },
  gprkRIGI:  { t:"GeoPark – Comunicado: solicitud de adhesión al RIGI de su hub no convencional en Vaca Muerta (15-may-2026)", u:"https://www.geo-park.com/news/geopark-applies-to-join-rigi/" },
  rtQ2rigi:  { t: "Rio Tinto – reporte de operaciones 2T 2026 (Sal de Vida, solicitud RIGI)", u: "https://www.riotinto.com/en/invest/reports" },
  lkeRIGI:   { t: "Lake Resources – Comunicado a la ASX: solicitud de adhesión al RIGI del proyecto Kachi (18-nov-2026)", u: "https://investorhub.lakeresources.com.au/announcements/VQd06q-submission-of-rigi-application-for-kachi-lithium-project" },
  larRIGI:   { t: "Lithium Argentina – Informe de gestión del 3T 2026 (SEC 6-K): solicitud RIGI de PPG", u: "https://www.sec.gov/Archives/edgar/data/0001440972/000162828026072491/lar-20260930xexx992mda.htm" },
  jujCNGR:   { t: "Gobierno de Jujuy – Jujuy avanza con un nuevo proyecto de litio que busca adherir al RIGI (CNGR, 30-mar-2026)", u: "https://prensa.jujuy.gob.ar/jujuy/jujuy-avanza-un-nuevo-proyecto-litio-que-busca-adherir-al-rigi-n123117" },
  celRIGI:   { t: "Challenger Gold – Comunicado a la ASX «Hualilan Development Advances with Clear Funding Pathway» (4-dic-2026): solicitud de adhesión al RIGI de Hualilán", u: "https://www.marketindex.com.au/asx/cel/announcements/hualilan-development-advances-with-clear-funding-pathway-6A1358898" },
  ngexRIGI:  { t: "NGEx Minerals – Resumen de sustentabilidad 2025: solicitud RIGI completada en abr-2026 (14-may-2026)", u: "https://ngexminerals.com/news/ngex-releases-2025-sustainability-summary-122811/" },
  oldRIGI:   { t: "Oldelval – Comunicado «Oldelval obtuvo la aprobación del RIGI para Duplicar Norte, una inversión estratégica de USD 382 millones» (28-dic-2026)", u: "https://www.oldelval.com/oldelval-obtuvo-la-aprobacion-del-rigi-para-duplicar-norte-una-inversion-estrategica-de-usd-382-millones/" },
  oldProsp26:{ t: "Oldelval – Actualización del prospecto 2026 (29-jun-2026): proyecto Duplicar Norte y solicitud RIGI", u: "https://www.oldelval.com/wp-content/uploads/2026/07/2026-06-29-Actualizacion-Prospecto-2026.pdf" },
  ypfLLL:    { t: "YPF – Presentación a inversores del 2T 2026 (ago-2026): proyecto LLL Oil", u: "https://investors.ypf.com/documents/presentaciones/YPF%20-%20Investor%20Presentation%202Q26.pdf" },
  vistQ3tr:  { t: "Vista Energy – Conferencia de resultados del 3T 2026 (transcripción, 29-oct-2026): solicitud RIGI de Bandurria Norte", u: "https://www.fool.com/earnings/call-transcripts/2026/10/29/vista-energy-vist-q3-2026-earnings-call-transcript/" },
  vistFS3Q:  { t: "Vista Energy – Estados financieros al 30-sep-2026 (nota 2.5.1: solicitud RIGI en evaluación)", u: "https://www.vistaenergy.com/docs/vista-interimcondensedconsolidatedfinancialstatementsasof-september30-2026-mo0irc.pdf" },
  chuPAE:    { t: "Gobierno del Chubut – Anuncio de la inversión de US$ 1.200 M de PAE en Cerro Dragón y solicitud RIGI (1-oct-2026)", u: "https://noticias.chubut.gob.ar/notas/gobierno/5481/torres-encabezo-en-la-sede-de-la-ocde-el-anuncio-de-una-inversion-de-usd-1200-millones-de-pae-para-cerro-dragon.html" },
  fqmRIGI:   { t: "First Quantum – Solicitud de adhesión al RIGI de Taca Taca (anuncio del 23-dic-2026, vía El Tribuno)", u: "https://www.eltribuno.com/mineria/2026-12-23-18-35-0-first-quantum-minerals-solicito-la-adhesion-al-rigi-del-proyecto-de-cobre-taca-taca" },
  portalRIGI:{ t: "Ministerio de Economía – Portal oficial del RIGI", u: "https://www.argentina.gob.ar/economia/rigi" }
};

const RIGI = {
  // ---------------- OIL & GAS ----------------
  "ln-vmos": { st:"aprobado", res:"302/2025", bo:"2025-03-21", vpu:"VMOS S.A.", tipo:"Proyecto estratégico de exportación de largo plazo",
    comp:2486, adh:"2025-03-06", min2a:2441, limite:"2028-12-31",
    cap:"Capacidad base de 377.400 bbl/d según la resolución, que declara una inversión total de entre US$ 2.900 M y US$ 3.200 M (etapa 1: US$ 1.333 M computables; etapa 2: US$ 1.153 M). Computables: US$ 1.318 M el primer año y US$ 1.123 M el segundo (la ampliación a 550.000 bbl/d es anuncio de la empresa)",
    verif:"bo_extracto", src:["bo302_25"] },
  "og-pc": { ref:"ln-vmos" },

  "og-lng": { st:"aprobado", res:"559/2025", bo:"2025-05-05", vpu:"Southern Energy S.A.", tipo:"Proyecto estratégico de exportación de largo plazo",
    total:6878, comp:2825, adh:"2025-04-28", min2a:459, limite:"2035-12-31",
    cap:"1,5 MTPA de GNL de capacidad de placa; hasta 2,2 MTPA con gas todo el año. Etapa 1: US$ 1.603 M computables; etapa 2: US$ 1.222 M",
    verif:"bo_texto", src:["bo559_25"] },
  "ln-gsm": { st:"aprobado", res:"873/2026", bo:"2026-06-26", vpu:"San Matías Pipeline S.A. (SMP, ex Pan American E&P S.A.)", total:1300,
    adh:"2026-06-01", min2a:955, limite:"2027-05-31", obra:"2026-06-30", op:"2028-05-01",
    cap:"Gasoducto de ≈ 480 km y 36\" desde el predio cabecera Tratayén (Neuquén) hasta la planta compresora San Antonio Oeste (Río Negro): 27 MMm³/d, una planta compresora nueva de 60.000 HP y repotenciación de la existente. Computables: US$ 454 M el primer año y US$ 501 M el segundo",
    verif:"bo_extracto", src:["bo873_26"] },

  "ln-gpm": { st:"aprobado", res:"676/2026", bo:"2026-05-13", vpu:"TGS S.A. (sucursal dedicada)", total:550, comp:513, adh:"2026-04-30", min2a:424.2, limite:"2026-12-31", obra:"2025-11-01", op:"2027-04-01",
    cap:"Ampliación del tramo I del Gasoducto Perito Moreno (Tratayén – Salliqueló): 95.400 HP de compresión para sumar 14 MMm³/d, con 18 meses de obra. Computables: US$ 393,6 M el primer año y US$ 30,6 M el segundo", verif:"bo_extracto", src:["bo676_26"] },
  "og-tra": { ref:"ln-gpm" },

  "og-mega1": { st:"aprobado", res:"1381/2026", bo:"2026-08-26", vpu:"Compañía Mega S.A. (sucursal dedicada)", tipo:"Ampliación de proyecto existente",
    total:365, comp:359, adh:"2026-07-28", min2a:274.3, limite:"2027-10-01", op:"2029-02-28",
    cap:"+1.500 t/día de líquidos del gas natural; los beneficios alcanzan sólo a la ampliación", verif:"bo_extracto", src:["bo1381_26"] },

  "og-rda": { st:"aprobado", res:"1025/2026", bo:"2026-07-21", vpu:"Pampa Energía S.A. – Sucursal dedicada Proyecto RDA", tipo:"Proyecto estratégico de exportación de largo plazo",
    comp:4521, adh:"2026-06-25", min2a:1099, limite:"2031-07-01",
    cap:"259 pozos horizontales en un bloque de 237 km² en Añelo, en tres etapas (50, 70 y 139 pozos). Computables: US$ 521 M el primer año y US$ 578 M el segundo; sólo los pozos nuevos quedan alcanzados",
    verif:"bo_extracto", src:["bo1025_26"] },
  "og-ltoldos": { st:"aprobado", res:"1771/2026", bo:"2026-10-09", vpu:"UT RIGI Los Toldos (Tecpetrol + Gas y Petróleo del Neuquén)", tipo:"Proyecto estratégico de exportación de largo plazo",
    total:6432, adh:"2026-09-09", min2a:1760.2, limite:"2027-08-31",
    cap:"380 pozos horizontales en 78 km²; programa de inversión hasta 2054 en tres tramos: 16 pozos y US$ 1.635 M, 91 pozos y US$ 1.268 M, y 273 pozos y US$ 3.529 M. Computables: US$ 1.182,3 M el primer año y US$ 577,9 M el segundo", verif:"bo_extracto", src:["bo1771_26"] },
  "og-bdc": { st:"aprobado", res:"1808/2026", bo:"2026-10-19", vpu:"UT Gas y Petróleo del Neuquén + Pluspetrol Cuenca Neuquina", tipo:"Proyecto estratégico de exportación de largo plazo",
    total:12240, adh:"2026-09-10", min2a:1527, limite:"2029-04-30",
    cap:"620 pozos y 4 plantas de tratamiento. Etapa 1 (2025–2037): 206 pozos, US$ 4.175 M, hasta 50.000 bbl/d de petróleo y 6 MMm³/d de gas; etapa 2: US$ 8.065 M. Computables: US$ 635 M el primer año y US$ 892 M el segundo",
    verif:"bo_extracto", src:["bo1808_26"] },
  "og-arglng": { st:"aprobado", res:"2027/2026", bo:"2026-11-26", vpu:"MIDCO ARLNG I S.A. y UPCO ARLNG I S.A. (Argentina LNG: YPF con Eni y XRG)", tipo:"Proyecto estratégico de exportación de largo plazo",
    total:50750, adh:"2026-11-19", min2a:14687, limite:"2028-12-31", op:"2030-06-30",
    cap:"Proyecto integrado de GNL: 1.416 pozos horizontales en Neuquén (Complejo Neuquén), gasoducto de 48\" y poliducto de 24\" de 524 km hasta el Complejo Río Negro y dos unidades flotantes de licuefacción (FLNG) de 6 MTPA cada una en el Golfo San Matías. Etapa 1 (2024–2030): US$ 26.377 M, hasta 200 pozos y puesta en marcha comercial de la primera FLNG el 30-jun-2030; etapa 2 (2031–2050): US$ 24.372 M, segunda FLNG el 30-jun-2031. Compromiso de los dos primeros años: US$ 6.397 M y US$ 8.290 M. ≈ 45% de proveedores locales; estabilidad hasta el 30-jun-2060 (etapa 1) y el 30-jun-2061 (etapa 2). Solicitud presentada el 13-ago-2026; Comité Evaluador: acta del 20-nov-2026",
    verif:"bo_extracto", src:["bo2027_26","ypfArgLNG"] },
  "og-tgsngl": { st:"aprobado", res:"1976/2026 y 1977/2026", bo:"2026-11-13", vpu:"Procesadora de Gas del Sur S.A. (PGS) y Midstream de Gas del Sur S.A. (MGS), vehículos de TGS", tipo:"Dos proyectos únicos aprobados por separado",
    comp:3244, adh:"2026-10-14", limite:"2027-09-30", op:"2030-02-01",
    cap:"PGS (US$ 1.394,7 M): ramales de captación de 24\" desde Sierra Chata y Fortín de Piedra que confluyen en un ducto de 30\" hasta la planta Tratayén, que llega a 1.200 MMpc/d de gas rico con la reconversión de dos módulos criogénicos y dos nuevos; obra iniciada en may-2026; plazo de inversión mínima 30-sep-2027. MGS (US$ 1.849,6 M): poliducto de 577 km y 20\" de Tratayén a General Daniel Cerri (Bahía Blanca), fraccionadora de 90.000 bbl/d de propano, butano y gasolina natural, tres ductos de transferencia de 16 km, almacenaje, despacho y conexión al puerto; plazo de inversión mínima 31-jul-2027. Ambos con 20% de proveedores locales, operación desde el 1-feb-2030 y vida útil de 30 años",
    verif:"bo_extracto", src:["bo1976_26","tgs2Q26"] },
  "og-bdt": { st:"presentado", vpu:"YPF S.A. (operador, 65%) con Vista Energy Argentina (35%)", total:8729,
    cap:"Petróleo no convencional con gas asociado en Bajo del Toro y Bajo del Toro Norte: 440 pozos en la vida del proyecto, meseta de ≈ 80.000 bbl/d de petróleo y 3 MMm³/d de gas entre 2033 y 2040, y exportaciones por ≈ US$ 25.000 M entre 2027 y 2055. Primer RIGI del «Hub Norte» de YPF; solicitud presentada el 30-oct-2026, sin resolución todavía",
    verif:"empresa", src:["ypfBdT"] },
  "og-naramb": { st:"presentado", vpu:"YPF S.A. (operador, 50%) con Compañía de Desarrollo No Convencional S.R.L. (50%, Chevron)", total:11688,
    cap:"Petróleo no convencional con gas asociado en el área Narambuena, norte de Vaca Muerta: ≈ 606 pozos en la vida del proyecto (21 años), meseta de ≈ 80.000 bbl/d de petróleo y ≈ 3 MMm³/d de gas entre 2035 y 2045, y exportaciones por ≈ US$ 33.000 M entre 2027 y 2059. Segundo RIGI del «Hub Norte» de YPF; solicitud presentada el 24-nov-2026, sin resolución todavía",
    verif:"empresa", src:["ypfNaramb"] },
  "og-gprk": { st:"aprobado", res:"2201/2026", bo:"2026-12-23", vpu:"Unión transitoria de GeoPark con Gas y Petróleo del Neuquén", tipo:"Proyecto estratégico de exportación de largo plazo",
    total:1068, adh:"2026-11-26", min2a:457.1, limite:"2030-12-31",
    cap:"Desarrollo conjunto de Loma Jarillosa Este y Puesto Silva Oeste (49,02 km² en Añelo): 52 pozos horizontales en 12 plataformas, planta central de procesamiento en Puesto Silva Oeste de 20.000 bbl/d de crudo y ≈ 25 km de interconexión entre los bloques. Producción total proyectada de 49,9 millones de barriles equivalentes, con 96,8% del crudo exportado (US$ 3.165,8 M acumulados). Inversión mínima exigida: US$ 600 M hasta el 31-dic-2030; compromiso de los dos primeros años: US$ 182 M y US$ 275,1 M. Al menos 20% del monto para proveedores destinado a proveedores locales. Solicitud de may-2026; Comité Evaluador, 1-dic-2026",
    verif:"bo_extracto", src:["bo2201_26","gprkRIGI","nqnGprk"] },

  "og-lllo": { st:"presentado", vpu:"YPF S.A. (100%)", total:25000,
    cap:"LLL Oil: desarrollo de petróleo no convencional en 6 bloques de Vaca Muerta, con más de 1.150 pozos y US$ 25.000 M en 15 años. Meseta desde 2032 de ≈ 240.000 bbl/d de petróleo y ≈ 10 MMm³/d de gas, con exportación por el VMOS. YPF anunció la solicitud el 15-may-2026, sin resolución todavía",
    verif:"empresa", src:["ypfLLL"] },
  "og-bnorte": { st:"presentado", vpu:"Vista Energy Argentina",
    cap:"Desarrollo de petróleo no convencional en Bandurria Norte. Vista informó que, si se aprueba el RIGI, adelanta el proyecto de 2029 a 2027. Al cierre del 3T 2026 la solicitud seguía en evaluación (el monto se cargará con la resolución)",
    verif:"empresa", src:["vistQ3tr","vistFS3Q"] },
  "og-cd": { st:"presentado", vpu:"Pan American Energy", total:1200,
    cap:"Recuperación terciaria con polímeros en Cerro Dragón: 22 plantas de inyección nuevas, 100 pozos nuevos (productores e inyectores) y 600 pozos a intervenir, para sumar 46 millones de barriles de petróleo y 30 BCF de gas, con un pico de más de 16.600 bbl/d adicionales. Primer proyecto de petróleo convencional presentado al régimen; anuncio del 1-oct-2026, sin resolución todavía",
    verif:"empresa", src:["chuPAE"] },
  "ln-dupn": { st:"en_evaluacion", vpu:"Oleoductos del Valle S.A. – Sucursal Dedicada", tipo:"Ampliación de proyecto preexistente",
    total:382, comp:362.8,
    cap:"Duplicar Norte: oleoducto nuevo de 24\" y ≈ 207 km hasta la cabecera Allen (Río Negro), que suma 35.000 m³/d (≈ 220.000 bbl/d) de transporte; 87% de la inversión con proveedores locales y puesta en marcha prevista en el 1T 2027. Solicitud presentada el 3-mar-2026; Oldelval informó el 28-dic-2026 que el Gobierno Nacional aprobó la adhesión. Al 29-dic-2026 la resolución todavía no salió en el Boletín Oficial (los montos computables y plazos se cargarán con ella)",
    verif:"empresa", src:["oldProsp26","oldRIGI"] },

  // ---------------- MINERÍA · LITIO ----------------
  "mi-3q": { st:"aprobado", res:"1153/2026", bo:"2026-07-29", vpu:"Liex S.A. – Sucursal dedicada",
    comp:594, adh:"2026-07-03", min2a:416, limite:"2027-11-30", obra:"2026-06-01", op:"2029-04-01",
    cap:"40.000 t/año de carbonato de litio por extracción directa (DLE)", verif:"bo_texto", src:["bo1153_26"] },
  "mi-fenix": { st:"aprobado", res:"431/2026", bo:"2026-04-06", vpu:"Minera del Altiplano S.A. – Sucursal dedicada", tipo:"Ampliación de proyecto existente",
    comp:251.3, adh:"2026-03-25", min2a:92.7, limite:"2026-12-01", obra:"2024-07", op:"2026-07",
    cap:"De 28.500 a 38.000 t/año de carbonato de litio: planta de adsorción selectiva y planta de carbonato nuevas", verif:"bo_extracto", src:["bo431_26"] },
  "mi-sal-de-oro": { st:"aprobado", res:"1157/2026", bo:"2026-07-31", vpu:"Posco Argentina SAU – Sucursal dedicada (Sal de Oro II)",
    comp:208, adh:"2026-06-12", min2a:98, limite:"2029-07-31", obra:"2024-07-10", op:"2026-07-01",
    cap:"23.000 t/año de carbonato de litio (pozas de evaporación y tratamiento con cal). La solicitud original «Sal de Oro» fue desistida en nov-2025",
    verif:"bo_texto", src:["bo1157_26"] },
  "mi-hmo": { st:"aprobado", res:"1271/2025", bo:"2025-08-28", vpu:"Galan Litio S.A. – Sucursal dedicada",
    comp:217.1, adh:"2025-07-17", min2a:82.6, limite:"2029-12-31",
    cap:"12.000 t/año de carbonato de litio equivalente según la resolución, con 48 meses de construcción y 95% de proveedores locales. Computables: US$ 31,1 M el primer año y US$ 51,5 M el segundo", verif:"bo_extracto", src:["bo1271_25"] },
  "mi-co": { st:"aprobado", res:"825/2026", bo:"2026-06-05", vpu:"Minera Exar S.A. – Sucursal dedicada", tipo:"Ampliación de proyecto existente",
    comp:1166.7, adh:"2026-05-09", min2a:96.8, limite:"2030-07-01", obra:"2026-07", op:"2028-12",
    cap:"De 40.000 a 85.000 t/año de carbonato de litio equivalente; 90 meses de obra desde jul-2026", verif:"bo_extracto", src:["bo825_26"] },
  "mi-rincon-2": { st:"aprobado", res:"735/2025", bo:"2025-06-03", vpu:"Rincón Mining Pty Ltd – Sucursal Argentina (Rio Tinto)", tipo:"Proyecto estratégico de exportación de largo plazo",
    total:2744, comp:2299, adh:"2025-05-19", min2a:1294, limite:"2029-06-30",
    cap:"53.000 t/año de carbonato de litio grado batería por extracción directa (DLE), con potencial de 60.000 t/año. Etapa 1 de jul-2024 a dic-2027; etapa 2 de 2026 a 2029; exportación de la planta de 25.000 t/año estimada para ene-2028. La Res. SM 89/2026 (27-oct-2026) sumó 7 posiciones de bienes de capital al listado importable con franquicia",
    verif:"bo_extracto", src:["bo735_25","sm89_26"] },
  "mi-taca": { st:"presentado", vpu:"First Quantum Minerals (el anuncio no nombra el vehículo)", tipo:"Proyecto estratégico de exportación de largo plazo", total:5600,
    cap:"Mina de cobre a cielo abierto en la Puna salteña, con oro y molibdeno: más de 290.000 t/año de cobre los primeros diez años y vida útil inicial de más de 35 años. La empresa estima hasta 4.000 puestos en construcción y unos 2.000 directos en operación. Solicitud anunciada el 23-dic-2026, sin resolución todavía",
    verif:"empresa", src:["fqmRIGI"] },
  "mi-sdv": { st:"presentado", vpu:"Rio Tinto (Sal de Vida)", total:638, verif:"empresa", src:["rtQ2rigi"] },
  "mi-hualilan": { st:"presentado", vpu:"Challenger Gold (el comunicado no nombra el vehículo)",
    cap:"Oro-plata-zinc en Ullum (San Juan): lixiviación en pilas y luego flotación; primera producción comercial prevista para principios de 2029. Challenger informó a la ASX el 4-dic-2026 que pidió la adhesión al RIGI y que espera la confirmación en el primer semestre de 2027; el comunicado no informa el monto declarado ni la fecha exacta de presentación",
    verif:"empresa", src:["celRIGI"] },
  "mi-kachi": { st:"presentado", vpu:"Morena del Valle Minerals S.A.U. (Lake Resources)",
    cap:"Litio por extracción directa (DLE) en Catamarca. Solicitud informada a la ASX el 18-nov-2026, después de la Declaración de Impacto Ambiental de sep-2026; el comunicado no informa el monto",
    verif:"empresa", src:["lkeRIGI"] },
  "mi-pozuelos-pastos-grandes": { st:"presentado", vpu:"Sociedad de Ganfeng (67%) y Lithium Argentina (33%)",
    cap:"Litio en los salares de Pozuelos y Pastos Grandes: 150.000 t/año de carbonato de litio equivalente en tres etapas, la primera de 50.000 t/año. Solicitud presentada en el 1T 2026; la empresa esperaba la aprobación para fin de 2026. Lithium Argentina no informa el monto declarado en la solicitud",
    verif:"empresa", src:["larRIGI"] },
  "mi-jama-solaroz": { st:"presentado", vpu:"CNGR Advanced Material",
    cap:"Planta de litio de ≈ 22.000 t/año en el Salar de Jama (Jujuy), según el Gobierno de Jujuy, que informó la presentación el 30-mar-2026 sin dar el monto",
    verif:"empresa", src:["jujCNGR"] },

  // ---------------- MINERÍA · COBRE ----------------
  "mi-lunahuasi": { st:"presentado", vpu:"NGEx Minerals (Lunahuasi)",
    cap:"Proyecto de cobre, oro y plata en exploración en San Juan. La empresa informó que completó la solicitud en abr-2026, sin dar el monto",
    verif:"empresa", src:["ngexRIGI"] },
  "mi-vicuna": { st:"aprobado", res:"1154/2026", bo:"2026-07-30", vpu:"Vicuña Argentina S.A.", tipo:"Proyecto estratégico de exportación de largo plazo",
    total:9737, comp:9025, adh:"2026-06-03", min2a:2009, limite:"2028-12-31",
    cap:"Mina a cielo abierto (Josemaría y Filo del Sol), concentradora, lixiviación, energía, agua y caminos. Etapa 1 hasta dic-2026 (US$ 1.129 M); etapa 2 de 2027 a 2031 (US$ 7.896 M). La Res. SM 107/2026 (16-dic-2026) sumó 23 posiciones arancelarias al listado importable con franquicia: 20 de bienes de capital y 3 de informática y telecomunicaciones; los montos y plazos no cambian",
    verif:"bo_texto", src:["bo1154_26","sm107_26"] },
  "mi-azules": { st:"aprobado", res:"1553/2025", bo:"2025-10-14", vpu:"Andes Corporación Minera S.A.", tipo:"Proyecto estratégico de exportación de largo plazo",
    total:2672, comp:2354, adh:"2025-09-25", min2a:415, limite:"2027-12-31",
    cap:"Mina, lixiviación en pilas y planta SX-EW para cátodos de cobre; 61% de proveedores locales comprometidos", verif:"bo_extracto", src:["bo1553_25"] },
  "mi-psj": { st:"aprobado", res:"801/2026", bo:"2026-05-28", vpu:"Minera San Jorge S.A.", comp:613, adh:"2026-05-13", min2a:189, limite:"2028-09-01", obra:"2027-06", op:"2029-01",
    cap:"Mina a cielo abierto y planta concentradora por flotación de ≈ 10 Mt/año: sulfuros de cobre con oro como subproducto. 27% de la inversión con proveedores locales",
    verif:"bo_extracto", src:["bo801_26"] },
  "mi-mara": { st:"aprobado", res:"1854/2026", bo:"2026-10-27", vpu:"Minera Agua Rica LLC, Sucursal Argentina (Glencore)", tipo:"Proyecto Único «Agua Rica»",
    total:6394, comp:3311, adh:"2026-09-30", min2a:772, limite:"2028-12-31", obra:"2027-11-01", op:"2031-10-01",
    cap:"780 Mt de mineral en 23 años (≈ 160.000 t/año). Producción total prevista: 3,46 Mt de cobre, 2,34 Moz de oro, 41,2 Moz de plata y 99.854 t de molibdeno; 54% de la inversión con proveedores locales",
    verif:"bo_extracto", src:["bo1854_26"] },
  "mi-pachon": { st:"en_evaluacion", vpu:"Glencore (El Pachón, fase 1)", total:9500, verif:"empresa", src:["glc_ago25"] },

  // ---------------- MINERÍA · ORO Y PLATA ----------------
  "mi-vel": { st:"aprobado", res:"413/2026", bo:"2026-04-01", vpu:"Minera Andina del Sol S.R.L. – Sucursal dedicada 1", tipo:"Ampliación de proyecto existente",
    comp:380, adh:"2026-01-28", min2a:162, limite:"2028-12-31", op:"2026-12",
    cap:"+1,63 Moz de oro lixiviables en las nuevas pilas (fases 8 y 9); los beneficios alcanzan sólo a esas onzas", verif:"bo_texto", src:["bo413_26"] },
  "mi-gualca": { st:"aprobado", res:"6/2026", bo:"2026-01-15", vpu:"Minas Argentinas S.A. – Sucursal dedicada Nuevo Gualcamayo",
    comp:520, total:665, adh:"2025-11-27", min2a:90.6, limite:"2028-12-31",
    cap:"Carbonatos Profundos: exploración de las concesiones Gualcamayo 1 y 2 y nueva planta de procesamiento", verif:"bo_extracto", src:["bo6_26"] },
  "mi-diablillos": { st:"aprobado", res:"562/2026", bo:"2026-05-11", vpu:"Pacific Rim Mining Corporation Argentina S.A. (AbraSilver)",
    comp:482, total:764, adh:"2026-02-26", min2a:352, limite:"2027-11-30", obra:"2026-07", op:"2029-07",
    cap:"Mina a cielo abierto y planta de 3,15 Mt/año (≈ 9.000 t/día)", verif:"bo_extracto", src:["bo562_26"] },

  // ---------------- AGRO / LOGÍSTICA ----------------
  "ag-tmult": { st:"aprobado", res:"1842/2025", bo:"2025-11-20", vpu:"Terminal Timbúes S.A.", comp:276.9, adh:"2025-10-23", min2a:165.9, limite:"2027-04-01",
    cap:"Terminal multipropósito sobre el Paraná: muelle, tanques hasta 120.000 m³ y depósito fiscal en un predio de 186 ha", verif:"bo_texto", src:["bo1842_25"] },
  "ag-fertilpampa": { st:"aprobado", res:"1468/2026", bo:"2026-09-07", vpu:"Fértil Pampa S.A.U. (Pampa Energía)", tipo:"Proyecto estratégico de exportación de largo plazo · Proyecto Único «Fertilizantes»",
    comp:2693, adh:"2026-08-03", min2a:1666, limite:"2029-12-01",
    cap:"Dos plantas de urea granulada de 3.000 t/día cada una y una planta de amoníaco de 3.450 t/día en el Puerto de Ingeniero White (≈ 80 ha), con gas de Vaca Muerta. Etapa 1 (jul-2026 a dic-2027, ingeniería y compras): US$ 1.105 M; etapa 2 (2028 a dic-2029, montaje y puesta en marcha): US$ 1.588 M",
    verif:"bo_extracto", src:["bo1468_26"] },

  // ---------------- ENERGÍA ELÉCTRICA ----------------
  // Sin punto en el mapa: el mapa todavía no tiene un sector de generación eléctrica.
  "en-quemado": { n:"Parque Solar El Quemado y Anexos", prov:"Mendoza", s:"en", e:"sol",
    st:"aprobado", res:"1/2025", bo:"2025-01-08", vpu:"Luz del Campo S.A. (YPF Luz)",
    comp:211.6, adh:"2024-12-16", min2a:204.5, limite:"2027-01-30",
    cap:"Parque solar fotovoltaico de 305 MW en dos etapas, en Jocolí (Las Heras, Mendoza). De la inversión declarada, US$ 117,5 M corresponden a proveedores locales y US$ 94,1 M a proveedores del exterior. Solicitud del 25-oct-2024; primer proyecto aprobado en el régimen",
    verif:"bo_extracto", src:["bo1_25"] },
  "en-olavarria": { n:"Parque Eólico Olavarría", prov:"Buenos Aires", s:"en", e:"eol",
    st:"aprobado", res:"1254/2025", bo:"2025-08-27", vpu:"Generación Eléctrica Argentina Renovable I S.A. – Sucursal Dedicada PEO (GEAR I SDE)",
    total:275.6, comp:255.1, adh:"2025-07-25", min2a:216.5, limite:"2027-11-30",
    cap:"180 MW en Olavarría, con una estación transformadora nueva de 33/132 kV y una línea de 132 kV de ≈ 25 km hasta la E.T. Olavarría (Transba). Computables: US$ 80,4 M el primer año y US$ 136,1 M el segundo",
    verif:"bo_extracto", src:["bo1254_25"] },
  "en-rinconada": { n:"Parque Eólico La Rinconada", prov:"Buenos Aires", s:"en", e:"eol",
    st:"aprobado", res:"1983/2026", bo:"2026-11-16", vpu:"Vientos La Rinconada S.A.U. (Grupo Techint)",
    total:230.8, comp:218.3, adh:"2026-10-23", min2a:112.1, limite:"2027-03-31",
    cap:"94,5 MW con 21 aerogeneradores en el partido de Olavarría (a ≈ 40 km de la ciudad), conectado a la E.T. La China (Transba); prioridad de despacho de 91,5 MW. Computables: US$ 110,6 M el primer año y US$ 1,4 M el segundo. La energía abastece a la planta Siderca (Tenaris) en Campana; no pidió libre disponibilidad de divisas de exportación",
    verif:"bo_extracto", src:["bo1983_26"] },

  // ---------------- INDUSTRIA ----------------
  // Sin punto en el mapa: el mapa no tiene un sector industrial/automotriz.
  "in-sidersa": { n:"Sidersa – planta siderúrgica (San Nicolás)", prov:"Buenos Aires", s:"in", e:"sid",
    st:"aprobado", res:"1028/2025", bo:"2025-07-22", vpu:"Sidersa Acería S.D.E. (sucursal dedicada especial de Sidersa S.A.)", tipo:"Sector Siderurgia",
    comp:286.3, adh:"2025-05-30", min2a:270.2, limite:"2026-10-31", obra:"2025-06",
    cap:"Proyecto Siderúrgico Argentino: acería y laminadora continua en tándem para aceros largos en San Nicolás de los Arroyos, con 99,5% de chatarra como materia prima. Capacidad teórica de 360.000 t/año; 290.000 t/año proyectadas desde el cuarto año de puesta en marcha. Obra de 36 meses desde jun-2025. Computables: US$ 142,9 M el primer año y US$ 127,3 M el segundo",
    verif:"bo_extracto", src:["bo1028_25"] },
  "in-toyota": { n:"Toyota – planta de vehículos electrificados (Zárate)", prov:"Buenos Aires", s:"in", e:"auto",
    st:"aprobado", res:"1848/2026", bo:"2026-10-22", vpu:"Toyota Argentina S.A. – Sucursal Dedicada (TASA SD)", tipo:"Ampliación de proyecto existente · sector Tecnología",
    comp:1252.9, adh:"2026-09-29", min2a:167.3, limite:"2028-09-30",
    cap:"Planta para la producción de vehículos electrificados en Zárate: pick-up híbrida (full HEV), con posible versión SUV. Computables: US$ 19,5 M el primer año y US$ 147,8 M el segundo (40% del mínimo). US$ 669,6 M (53%) con proveedores locales. La estabilidad y los beneficios alcanzan sólo a la ampliación. Solicitud del 8-jun-2026; Comité Evaluador, acta 29 del 30-sep-2026",
    verif:"bo_texto", src:["bo1848_26"] }
};
