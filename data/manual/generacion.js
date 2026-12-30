// ============================================================
// GENERACIÓN POR PROYECTO: cuánto produce hoy cada activo y cuánto se proyecta.
// Lo usa js/empresa.js (tabla y fichas de «Empresas»). Todo al 100% del proyecto: la página
// lo multiplica por el % de la empresa.
//
//   h   hoy: { q cantidades | v número en la unidad u, per período, s fuente, cap:true si es capacidad y no producción }
//   p   proyección: [[año, cantidades o número], …]. Entre dos años se interpola en línea recta;
//       después del último queda fijo hasta «fin».
//   r   cantidades a régimen cuando hay estudio pero NO fecha de arranque (sólo entra en «después de 2035»)
//   fin último año de producción según la vida útil publicada
//   u   unidad cuando no se puede pasar a ingresos (capacidad, molienda, transporte)
//   s   fuente de la proyección · est:true si la forma de la rampa es supuesto propio · n nota
//   pt  participaciones que no están en el rol del activo ni en CIR_EMP: { empresa: % } (null = no publicada) · ps fuente
//
// Cantidades (por año, salvo bbld y gas): bbld barriles/día · gas millones de m³/día · lce t · cu t · au oz ·
// ag oz · mo t · gnl Mtpa · urea t · usd US$ M por año informados por la empresa.
// Sin «p» ni «r»: no hay proyección publicada y la página mantiene el nivel de hoy, avisándolo.
// ============================================================
Object.assign(SRC, {
  genGas:{ t:"YPF – Resultados 1T 2026: precio del gas natural de US$ 2,9 por MMBtu", u:"https://surtidores.com.ar/wp-content/uploads/2026/05/YPF-ER-1Q26-ESP.pdf" },
  genVmos:{ t:"FIX SCR – Informe de calificación de VMOS S.A. (15-sep-2026): accionistas al 30-jun-2026 y capacidad contratada", u:"https://www.bancoprovincia.com.ar/CDN/Get/Vmos_Informe_de_Calificacion_calse_I" },
  genArg:{ t:"YPF – Decisión final de inversión de Argentina LNG: YPF 36%, Eni 32%, XRG 32% (SEC 6-K, 30-nov-2026)", u:"https://www.sec.gov/Archives/edgar/data/0000904851/000155485526002449/MainDocument.htm" },
  genLift:{ t:"YPF – Resultados 1T 2026: costo de extracción de US$ 4,0/boe en su núcleo de shale oil (SEC 6-K)", u:"https://www.sec.gov/Archives/edgar/data/0000904851/000155485526000937/MainDocument.htm" },
  genLC:{ t:"YPF – Formulario 20-F: participaciones por área (Loma Campana, 50%)", u:"https://www.sec.gov/Archives/edgar/data/904851/000119312521125294/d117762d20f.htm" },
  genAPE:{ t:"Wintershall Dea (hoy Harbour) – Aguada Pichana Este, Vaca Muerta: TotalEnergies 41%, YPF 22,5%, Wintershall 22,5%, PAE 14%", u:"https://wintershalldea.com/sites/default/files/media/files/220223_publ_fs_argentinien_es.pdf" }
});

const GEN = {
  // ---------- PETRÓLEO Y GAS · áreas ----------
  "og-lc":   { h:{q:{bbld:92451,gas:3.64}, per:"ago-2026", s:"cap4"}, pt:{ypf:50,chevron:50}, ps:"genLC" },
  "og-lac":  { h:{q:{bbld:82541,gas:1.63}, per:"ago-2026", s:"cap4"} },
  "og-bs":   { h:{q:{bbld:72205,gas:2.52}, per:"ago-2026", s:"cap4"} },
  "og-bdpo": { h:{q:{bbld:58747,gas:1.10}, per:"ago-2026", s:"cap4"} },
  "og-fp":   { h:{q:{bbld:10975,gas:20.53}, per:"ago-2026", s:"cap4"} },
  "og-ape":  { h:{q:{bbld:2549,gas:12.73}, per:"ago-2026", s:"cap4"}, pt:{total:41,ypf:16.9,harbour:22.5,pae:14}, ps:"genAPE" },
  "og-lll":  { h:{q:{bbld:3914,gas:4.31}, per:"ago-2026", s:"cap4"} },
  "og-cd":   { h:{q:{bbld:64737,gas:4.76}, per:"ago-2026", s:"cap4"}, n:"La recuperación terciaria pedida al RIGI sumaría un pico de más de 16.600 bbl/d, pero no se publicó en qué año: no está en la proyección." },
  "og-fenix":{ h:{q:{gas:10}, per:"capacidad de diseño", s:"fenixTE", cap:true}, pt:{total:37.5,harbour:37.5,pae:25}, ps:"fenixTE" },
  "og-rda":  { h:{q:{bbld:20117}, per:"ago-2026", s:"cap4"}, p:[[2027,{bbld:45000}]], s:"bo1025_26", n:"Meta de 45.000 bbl/d en 2027." },
  "og-bdc":  { h:{q:{bbld:46594,gas:2.55}, per:"ago-2026", s:"cap4"}, p:[[2030,{bbld:50000,gas:6}]], s:"bo1808_26", est:true, n:"La resolución fija el techo de la etapa 1 (50.000 bbl/d y 6 MMm³/d) sin año: se supone 2030. La etapa 2 no tiene volumen publicado." },
  "og-bdt":  { h:{q:{bbld:0}, per:"", s:"cap4"}, p:[[2027,{bbld:10000,gas:.4}],[2028,{bbld:20000,gas:.75}],[2029,{bbld:32000,gas:1.2}],[2030,{bbld:45000,gas:1.7}],[2031,{bbld:58000,gas:2.2}],[2032,{bbld:70000,gas:2.6}],[2033,{bbld:80000,gas:3}],[2040,{bbld:80000,gas:3}],[2041,{bbld:62000,gas:2.3}],[2046,{bbld:42000,gas:1.6}],[2051,{bbld:28000,gas:1}]], fin:2055, s:"ypfBdT", est:true, n:"La meseta de 80.000 bbl/d entre 2033 y 2040 es de YPF; la subida y la declinación son supuesto propio." },
  "og-naramb":{ h:{q:{bbld:0}, per:"", s:"cap4"}, p:[[2035,{bbld:80000,gas:3}],[2045,{bbld:80000,gas:3}],[2046,{bbld:45000,gas:1.7}],[2047,{bbld:32000,gas:1.2}],[2049,{bbld:18000,gas:.7}],[2050,{bbld:10000,gas:.4}],[2054,{bbld:10000,gas:.4}],[2055,{bbld:5000,gas:.2}]], fin:2059, s:"ypfNaramb", est:true, n:"La meseta entre 2035 y 2045 es de YPF. La subida pareja desde 2027 y la caída posterior son supuesto propio, ajustado a los US$ 33.000 M de exportaciones que informó la empresa." },
  "og-lllo": { h:{q:{bbld:46038}, per:"La Angostura Sur I, ago-2026", s:"cap4"}, p:[[2032,{bbld:240000,gas:10}],[2041,{bbld:240000,gas:10}],[2042,{bbld:110000,gas:4.6}],[2046,{bbld:110000,gas:4.6}],[2047,{bbld:55000,gas:2.3}],[2051,{bbld:55000,gas:2.3}],[2052,{bbld:28000,gas:1.2}]], fin:2059, s:"ypfLLL", est:true, n:"Hoy sólo se cuentan La Angostura Sur I y II; su gas no está cargado. La meseta desde 2032 es de YPF; la subida pareja y la caída desde 2042, cuando termina la inversión, son supuesto propio." },
  "og-ltoldos":{ h:{q:{bbld:0}, per:"", s:"cap4"}, n:"El plan RIGI prevé 380 pozos, pero no se publicó cuánto va a producir: por eso no figura el crecimiento." },
  "og-gprk": { h:{q:{bbld:1500}, per:"2026", s:"gprkRIGI"}, p:[[2029,{bbld:20000}]], s:"gprkRIGI", est:true, n:"GeoPark apunta a 20.000 bbl/d en tres años; se cuentan desde la aprobación (dic-2026)." },
  // ---------- PETRÓLEO Y GAS · GNL, plantas, refinerías, ductos ----------
  "og-lng":  { h:{q:{gnl:0}, per:"todavía no opera", s:"sesa"}, p:[[2027,{gnl:0}],[2028,{gnl:2.45}],[2029,{gnl:5.95}]], s:"sesa", pt:{pae:30,ypf:25,pampa:20,harbour:15,golar:10}, ps:"sesa", n:"Hilli arranca a fines de 2027 y MK II en el segundo semestre de 2028: se cuentan desde su primer año completo." },
  "og-arglng":{ h:{q:{gnl:0}, per:"todavía no opera", s:"bo2027_26"}, p:[[2029,{gnl:0}],[2030,{gnl:3}],[2031,{gnl:9}],[2032,{gnl:12}]], s:"bo2027_26", ps:"genArg", n:"Sólo cuenta el GNL. Con los líquidos y el condensado, YPF estima exportaciones de ≈ US$ 10.000 M por año para el proyecto completo. Primera unidad el 30-jun-2030 y segunda el 30-jun-2031: cada una cuenta medio año en su primer año." },
  "og-tgsngl":{ h:{q:{usd:0}, per:"en obra", s:"bo1976_26"}, p:[[2029,{usd:0}],[2030,{usd:1100}],[2031,{usd:1200}]], s:"tgs2Q26", n:"Ventas externas esperadas por TGS: ≈ US$ 1.200 M por año, con 90.000 bbl/d de líquidos. No cambian con el precio elegido." },
  "og-tra":  { u:"MMm³/d", p:[[2026,0],[2027,43]], ho:true, s:"tgsTra", n:"Capacidad con la ampliación; la de hoy no está cargada." },
  "og-mega1":{ u:"t/día", p:[[2028,0],[2029,1500]], ho:true, s:"mega", pt:{ypf:38,dow:28}, ps:"mega", n:"Sólo el volumen que suma la ampliación; el de hoy no está cargado." },
  "og-mega2":{ u:"t/día", p:[[2026,0],[2027,7000]], ho:true, s:"mega", pt:{ypf:38,dow:28}, ps:"mega", n:"Techo previsto con el tren nuevo; el de hoy no está cargado." },
  "og-cerri":{ u:"t/año", h:{v:1050000, per:"capacidad", s:"tgsCer", cap:true} },
  "og-rlp":  { u:"bbl/d", h:{v:211000, per:"crudo procesado, may–jul 2026", s:"seRefP"} },
  "og-rlc":  { u:"bbl/d", h:{v:124000, per:"crudo procesado, may–jul 2026", s:"seRefP"} },
  "og-rph":  { u:"bbl/d", h:{v:25000, per:"crudo procesado, may–jul 2026", s:"seRefP"} },
  "og-rds":  { u:"bbl/d", h:{v:80000, per:"crudo procesado, may–jul 2026", s:"seRefP"} },
  "og-rbb":  { u:"bbl/d", h:{v:27000, per:"crudo procesado, may–jul 2026", s:"seRefP"} },
  "og-rcamp":{ u:"bbl/d", h:{v:94000, per:"crudo procesado, may–jul 2026", s:"seRefP"} },
  "og-rcd":  { u:"bbl/d", h:{v:0, per:"sin crudo procesado, may–jul 2026", s:"seRefP"} },
  "og-pc":   { u:"bbl/d", h:{v:0, per:"en obra", s:"rnVmos"}, p:[[2027,550000]], s:"rnVmos", ps:"genVmos", n:"Capacidad de despacho. Es la misma que la del oleoducto VMOS: no se suman." },
  "ln-vmos": { u:"bbl/d", h:{v:0, per:"en obra", s:"rnVmos"}, p:[[2027,550000]], s:"rnVmos", ps:"genVmos", n:"Capacidad de transporte, que cada socia tiene contratada en proporción a sus acciones, ampliable a 700.000 bbl/d. Es infraestructura: el valor para las socias está en poder exportar su crudo." },
  "ln-gpm":  { u:"MMm³/d", h:{v:21, per:"capacidad", s:"crGpnk", cap:true}, p:[[2027,35]], s:"bo676_26" },
  "ln-tgnn": { u:"MMm³/d", h:{v:28, per:"capacidad", s:"tgnSis", cap:true} },
  "ln-tgnco":{ u:"MMm³/d", h:{v:32, per:"capacidad", s:"tgnSis", cap:true} },
  "ln-dup":  { u:"bbl/d", h:{v:540000, per:"capacidad", s:"oldDup", cap:true} },
  "ln-vmoc": { u:"bbl/d", h:{v:377000, per:"capacidad", s:"ypf20F25", cap:true}, n:"Capacidad de transporte, no producción. Alimenta al VMOS y a Oldelval: no se suma con ellos." },
  "ln-dupn": { u:"bbl/d", h:{v:0, per:"en obra", s:"oldProsp26"}, p:[[2027,220000]], s:"oldProsp26" },
  "ln-gsm":  { u:"MMm³/d", h:{v:0, per:"en proyecto", s:"bo873_26"}, p:[[2027,0],[2028,18],[2029,27]], s:"bo873_26", pt:{pae:null}, n:"Operación desde may-2028: ese año cuenta ocho meses." },
  // ---------- LITIO ----------
  "mi-fenix":{ h:{q:{lce:28500}, per:"capacidad", s:"bo431_26", cap:true}, p:[[2028,{lce:38000}]], s:"bo431_26", est:true, n:"Ampliación 1B en marcha desde mediados de 2026; se supone plena en 2028." },
  "mi-sdv":  { h:{q:{lce:0}, per:"arrancó en el 2T 2026, sin cifra anual", s:"rtQ2"}, p:[[2028,{lce:15000}]], s:"rtQ2", est:true, n:"Capacidad de la etapa 1; el año de plena producción es supuesto." },
  "mi-sal-de-oro":{ h:{q:{lce:22000}, per:"capacidad de la planta de hidróxido", s:"posco", cap:true}, p:[[2028,{lce:45000}]], s:"bo1157_26", est:true, n:"Suma la planta II de carbonato (23.000 t/año, inaugurada en oct-2026), con dos años de subida supuestos." },
  "mi-hmo":  { h:{q:{lce:0}, per:"primer embarque previsto para ene-2027", s:"galDic26"}, p:[[2027,{lce:4600}],[2028,{lce:5200}],[2030,{lce:12000}]], s:"bo1271_25", est:true, n:"12.000 t/año según la resolución RIGI; el año es supuesto. Vende concentrado de cloruro, que vale menos que el carbonato: el ingreso es un techo." },
  "mi-olaroz":{ h:{q:{lce:42500}, per:"capacidad", s:"olarozS2", cap:true} },
  "mi-co":   { h:{q:{lce:34100}, per:"2025", s:"larQ2"}, p:[[2027,{lce:38000}],[2028,{lce:40000}],[2029,{lce:62500}],[2030,{lce:85000}]], s:"bo825_26", n:"La etapa 2 opera desde dic-2028." },
  "mi-cr":   { h:{q:{lce:18500}, per:"punto medio de la guía 2026, confirmada en octubre", s:"eramQ3"}, n:"Eramet estudia sumar 11.000 t/año; la decisión sería a fines de 2027 y no está en la proyección." },
  "mi-mariana":{ h:{q:{lce:17000}, per:"capacidad (20.000 t de cloruro)", s:"ganMar", cap:true} },
  "mi-3q":   { h:{q:{lce:20000}, per:"capacidad de la fase 1", s:"tresQ", cap:true}, p:[[2028,{lce:20000}],[2030,{lce:40000}]], fin:2043, s:"bo1153_26", est:true, n:"La planta aprobada en el RIGI opera desde abr-2029; se supone plena en 2030." },
  "mi-rincon-2":{ h:{q:{lce:3000}, per:"capacidad de la planta inicial", s:"rtQ2", cap:true}, p:[[2027,{lce:3000}],[2028,{lce:20000}],[2029,{lce:40000}],[2030,{lce:60000}]], s:"rtRinc" },
  "mi-pozuelos-pastos-grandes":{ r:{lce:150000}, s:"larPPG25", n:"Tres etapas de 50.000 t/año, sin decisión de inversión." },
  "mi-arizaro":{ r:{lce:25000}, s:"lchArzPEA" }, "mi-candelas":{ r:{lce:14000}, s:"galCanPEA" }, "mi-cauchari":{ r:{lce:40000}, s:"smLi24" },
  "mi-hombre-muerto-norte":{ r:{lce:15600}, s:"lisHMN25" }, "mi-kachi":{ r:{lce:25000}, s:"lkeAR25" }, "mi-rincon":{ r:{lce:12000}, s:"agyQ226" },
  "mi-rincon-salta-lithium":{ r:{lce:7061}, s:"pnnHY24" }, "mi-rio-grande-2":{ r:{lce:40000}, s:"noaRGPEA" }, "mi-rio-grande-sur":{ r:{lce:5000}, s:"purRGS26" },
  "mi-sal-de-los-angeles":{ r:{lce:50000}, s:"cancTSR" }, "mi-salar-tolillar":{ r:{lce:25000}, s:"tolPEA23" },
  // ---------- COBRE ----------
  "mi-vicuna":{ h:{q:{cu:0}, per:"todavía no produce", s:"vicPEA"}, p:[[2029,{cu:0,au:0,ag:0}],[2030,{cu:197500,au:355500,ag:11100000}],[2031,{cu:197500,au:355500,ag:11100000}],[2032,{cu:395000,au:711000,ag:22200000}]], fin:2054, s:"vicPEA", est:true, n:"Promedio de 25 años del estudio; los dos primeros años a la mitad son supuesto." },
  "mi-azules":{ h:{q:{cu:0}, per:"todavía no produce", s:"azulFS"}, p:[[2029,{cu:0}],[2030,{cu:204800}],[2034,{cu:204800}],[2035,{cu:130500}]], fin:2050, s:"azulFS", n:"Los primeros cinco años rinden más; después baja, para respetar el promedio de la vida útil." },
  "mi-pachon":{ h:{q:{cu:0}, per:"todavía no produce", s:"pachonPM"}, p:[[2033,{cu:0,mo:0}],[2034,{cu:112700,mo:2200}],[2035,{cu:225300,mo:4400}],[2036,{cu:338000,mo:6600}]], s:"pachonPM", est:true, n:"Producción desde 2034, con tres años de subida supuestos." },
  "mi-mara": { h:{q:{cu:0}, per:"todavía no produce", s:"bo1854_26"}, p:[[2030,{cu:0,au:0,ag:0,mo:0}],[2031,{cu:37500,au:25400,ag:447500,mo:1085}],[2032,{cu:150000,au:101700,ag:1790000,mo:4340}]], fin:2054, s:"bo1854_26", n:"Opera desde oct-2031: ese año cuenta tres meses." },
  "mi-bajo-de-la-alumbrera":{ h:{q:{cu:0}, per:"mina reiniciada en jun-2026, sin producción", s:"glenH126"}, p:[[2026,{cu:0,au:0,mo:0}],[2027,{cu:9375,au:39600,mo:125}],[2028,{cu:18750,au:79250,mo:250}],[2030,{cu:18750,au:79250,mo:250}],[2031,{cu:9375,au:39600,mo:125}]], fin:2031, s:"glenCMD25", n:"Total publicado para cuatro años desde el segundo semestre de 2027, repartido en partes iguales." },
  "mi-taca": { r:{cu:291000,au:133000,mo:3000}, s:"fqmTaca", n:"Promedio de los primeros 10 años del estudio." },
  "mi-altar":{ r:{cu:108579,au:43199,ag:570217}, s:"aldePEA25", n:"Promedio de los primeros 20 años del estudio." },
  "mi-psj":  { u:"t de concentrado/año", h:{v:0, per:"todavía no produce", s:"psjDIA"}, p:[[2028,0],[2029,40000]], fin:2044, s:"psjDIA", n:"La ley del concentrado no está cargada: no se puede pasar a ingresos." },
  // ---------- ORO Y PLATA ----------
  "mi-vel":  { h:{q:{au:412000}, per:"2025", s:"pmVel"}, p:[[2027,{au:380000}]], fin:2034, s:"brk40f", n:"Guía 2026 de Barrick llevada al 100% durante los 8 años de vida restante." },
  "mi-cv":   { h:{q:{au:185333}, per:"nueve meses de 2026 × 4/3", s:"agaQ3", est:true} },
  "mi-cn":   { h:{q:{au:220000}, per:"proyección 2026", s:"pmCN"}, fin:2036, n:"Vida útil remanente de 10 años." },
  "mi-sj":   { h:{q:{au:72733,ag:2809333}, per:"nueve meses de 2026 × 4/3", s:"hocQ3", est:true}, pt:{hochschild:51,mcewen:49}, ps:"hocH1" },
  "mi-cm":   { h:{q:{au:93733,ag:2318667}, per:"nueve meses de 2026 × 4/3", s:"paasQ3", est:true} },
  "mi-dn":   { h:{q:{au:55000}, per:"punto medio de la guía 2026, oro equivalente", s:"cerrQ3"}, n:"Incluye el mineral de Las Calandrias." },
  "mi-lin":  { h:{q:{au:97000}, per:"punto medio de la guía 2026", s:"fortuna"} },
  "mi-casposo":{ h:{q:{au:12000}, per:"punto medio de la guía 2026, oro equivalente", s:"agdG26"} },
  "mi-cap-oeste":{ h:{q:{au:1232}, per:"3T 2026 × 4, oro equivalente", s:"pgdQ3", est:true} },
  "mi-puna-operation-chinchillas-pirquitas":{ h:{q:{ag:6625000}, per:"punto medio de la guía 2026", s:"ssrQ1"} },
  "mi-diablillos":{ h:{q:{ag:0}, per:"todavía no produce", s:"abraDFS"}, p:[[2028,{ag:0,au:0}],[2029,{ag:6950000,au:44500}],[2030,{ag:13900000,au:89000}],[2033,{ag:13900000,au:89000}],[2034,{ag:3900000,au:55250}]], fin:2053, s:"abraDFS", n:"Opera desde jul-2029. Los primeros cinco años son los más ricos; después baja, para respetar el promedio de la vida útil." },
  "mi-hualilan":{ h:{q:{au:0}, per:"todavía no produce", s:"celPFS26"}, p:[[2028,{au:0}],[2029,{au:105000}],[2031,{au:105000}],[2032,{au:135000}]], fin:2042, s:"celPFS26", est:true, n:"En onzas de oro equivalente. El año en que sube a 135.000 oz es supuesto." },
  "mi-el-dorado-monserrat":{ r:{au:146000}, s:"frdEDM26" }, "mi-suyai":{ r:{au:250000}, s:"smGold22" },
  // ---------- AGRO ----------
  "ag-fertilpampa":{ h:{q:{urea:0}, per:"en proyecto", s:"bo1468_26"}, p:[[2029,{urea:0}],[2030,{urea:1980000}]], s:"bo1468_26", est:true, n:"Dos plantas de 3.000 t/día, 330 días al año. Se supone plena desde el primer año." },
  "ag-prof": { h:{q:{urea:1320000}, per:"capacidad", s:"profer", cap:true}, n:"La ampliación a 2,82 Mt/año (2031) depende de una decisión de inversión prevista para 2027: no está en la proyección." },
  "ag-cofco":{ u:"t/año", h:{v:2300000, per:"procesamiento anual", s:"cofTim"} },
  "ag-renova":{ u:"t/día", h:{v:33000, per:"capacidad de molienda", s:"bcrCap", cap:true} },
  "ag-ldc":  { u:"t/día", h:{v:7000, per:"capacidad de molienda", s:"molTim", cap:true} },
  "ag-t6":   { u:"t/día", h:{v:20000, per:"capacidad de molienda", s:"bcrCap", cap:true} },
  "ag-molinos":{ u:"t/día", h:{v:20000, per:"capacidad de molienda", s:"bcrCap", cap:true}, n:"La planta nueva de 15.000 t/día con ACA todavía no tiene fecha: no está en la proyección." },
  "ag-cargill":{ u:"t/día", h:{v:13000, per:"capacidad de molienda", s:"bcrCap", cap:true} },
  "ag-lagos":{ u:"t/día", h:{v:12000, per:"capacidad de molienda", s:"bcrCap", cap:true} },
  "ag-ramallo":{ u:"t/día", h:{v:3000, per:"capacidad de molienda", s:"magAlm", cap:true} },
  "ag-deheza":{ u:"t/día", h:{v:17000, per:"capacidad de molienda, dato de 2013", s:"bcrCap13", cap:true} },
  "ag-bb":   { u:"t/año", h:{v:18760000, per:"cargas 2025", s:"pbb25"} },
  "ag-qq":   { u:"t/año", h:{v:9009768, per:"cargas 2025", s:"pqq25"} },
  "ag-mag":  { u:"cabezas/día", h:{v:12000, per:"capacidad", s:"gbaMAG", cap:true} },
  "ag-swift":{ u:"t/día", h:{v:162, per:"capacidad", s:"mnvMapa", cap:true} },
  "ag-sjorge":{ u:"cabezas/día", h:{v:1100, per:"capacidad de faena, 2021", s:"qfEPD24", cap:true} },
  "ag-arre": { u:"cabezas/día", h:{v:1500, per:"capacidad de la empresa, dos plantas", s:"ipcvaArre", cap:true} },
  "ag-gorina":{ u:"cabezas/mes", h:{v:30000, per:"faena", s:"ipcvaGor"} }
};
