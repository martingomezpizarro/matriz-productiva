// ============================================================
// PARTICIPACIONES POR ÁREA: qué parte de cada área es de la empresa, la opere o no.
// Sirve para pasar de lo «operado al 100%» (Capítulo IV) a lo «neto» (lo que informa la empresa), y para ver
// las áreas donde tiene parte pero que el Capítulo IV anota a nombre de otra operadora.
//
//   op / no: áreas que opera la empresa / que opera otra
//   id   id del mapa: la producción sale de PAREA.areas (no repetirla acá)
//   pet  bbl/d al 100% cuando el área no está en el mapa; es del mes PARTIC[k].mes
//   part % de la empresa · o operadora · n aclaración
// Al actualizar PAREA (produccion-areas.js) hay que actualizar también los «pet» de acá y «mes».
// Los % salen de la nota 30 de los estados contables anuales; revisar cada marzo y ante compras o ventas.
// ============================================================
Object.assign(SRC, {
  ypfEF25:{ t:"YPF – Estados financieros al 31-12-2025, nota 30: uniones transitorias y consorcios, con participación y operador", u:"https://inversores.ypf.com/documents/asamblea-accionistas/2026/Asamblea30-04-2026-EEFFdeYPFSAal31-12-2025.pdf" },
  ypfIP3T:{ t:"YPF – Presentación a inversores del 3T 2026: producción neta y participación por bloque", u:"https://investors.ypf.com/documents/presentaciones/YPF%20-%20Investor%20Presentation%203Q26.pdf" }
});
const PARTIC = {
  ypf:{ mes:"2026-10", s:["paOct","ypfEF25","ypfIP3T"],
    op:[
      { n:"Loma Campana", id:"og-lc", part:50 },
      { n:"La Amarga Chica", id:"og-lac", part:50 },
      { n:"Bandurria Sur", id:"og-bs", part:44.9 },
      { n:"La Angostura Sur I y II", id:"og-lllo", part:100 },
      { n:"Aguada del Chañar", pet:16718, part:51, n2:"en venta" },
      { n:"Bajo del Toro Norte", id:"og-bdt", part:65 },
      { n:"Narambuena", id:"og-naramb", part:50 }
    ],
    no:[
      { n:"La Calera", pet:32763, part:50, o:"Pluspetrol" },
      { n:"Lindero Atravesado", pet:15152, part:37.5, o:"Pan American Energy" },
      { n:"Bajada de Añelo", pet:8452, part:50, o:"Shell" }
    ],
    // con participación pero sin producción de petróleo publicada para el mes
    sin:[["Aguada Pichana Oeste y Aguada de Castro","40%","Pan American Energy"],["Aguada Pichana Este","16,9% en Vaca Muerta y 27,27% en el resto","TotalEnergies"],["San Roque","34,11%","TotalEnergies"],["Sierra Chata","54,45%","Pampa Energía"],["Magallanes","50%","ENAP Sipetrol"],["CAM-2/A Sur","50%","ENAP Sipetrol"],["Aguaragüe","53%","Tecpetrol"],["Ramos","42%","Tecpetrol"],["Acambuco","22,5%","Pan American Energy"],["CNQ 7/A","50%, en venta","Pluspetrol"]]
  }
};
