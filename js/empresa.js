// ============================================================
// FICHA DE EMPRESA · sección 3 (tabla de proyectos y ficha por proyecto) y sección 4 (la empresa en su total).
// Datos: GEN (data/manual/generacion.js) para lo que se produce y se proyecta, CIR_EMP para la base de cada
// empresa y CIR_VAL para el flujo de fondos de los proyectos con estudio.
// Todas las cifras se muestran en la parte de la empresa: proyecto × su %.
// ============================================================
const FE = { k:null, sel:[], col:{}, tab:null, y:2035, y4:2035, exp:false, r:8, stack:"proy", alc:"tot", mg:15, ord:null };
const FE_T = [5,8,10,12], FE_POST = 2040, FE_FIN = 2050, FE_MAX = 6;
const FE_Y = ["hoy", ...d3.range(2027,2036), "post"];
const feYL = y => y==="hoy" ? "Hoy" : y==="post" ? ">2035" : String(y);
const feYC = y => y==="hoy" ? "Hoy" : `${y==="post"?"&gt;":""}<span class="xs-hide">20</span>${y==="post"?35:String(y).slice(2)}`;   // en el celular, dos cifras

// ---------- aviso ⓘ: los textos que explican la página viven acá adentro ----------
const infoB = html => `<button type="button" class="ib" aria-label="Cómo se calcula" aria-expanded="false" data-ib="${esc(html)}"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M8 7.2v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="8" cy="4.8" r="1" fill="currentColor"/></svg></button>`;
{ let pop=null, own=null, t0=0;
  const cerrar=()=>{ if(pop) pop.hidden=true; if(own) own.setAttribute("aria-expanded","false"); own=null; };
  document.addEventListener("click",ev=>{
    const b=ev.target.closest(".ib");
    if(!b){ if(pop&&!pop.contains(ev.target)) cerrar(); return; }
    ev.preventDefault(); ev.stopPropagation();
    if(own===b){ cerrar(); return; }
    cerrar(); own=b; t0=Date.now(); b.setAttribute("aria-expanded","true");
    if(!pop){ pop=document.createElement("div"); pop.className="ibpop"; pop.setAttribute("role","status"); document.body.appendChild(pop); }
    pop.innerHTML=b.dataset.ib; pop.hidden=false;
    const r=b.getBoundingClientRect(), p=pop.getBoundingClientRect();
    pop.style.left=Math.max(10,Math.min(r.left-12,innerWidth-p.width-10))+"px";
    pop.style.top=(r.bottom+p.height+10<innerHeight ? r.bottom+6 : Math.max(10,r.top-p.height-6))+"px";
  },true);
  document.addEventListener("keydown",ev=>{ if(ev.key==="Escape") cerrar(); });
  document.addEventListener("scroll",ev=>{ if(own&&Date.now()-t0>300&&!(pop&&pop.contains(ev.target))) cerrar(); },true);
}

// ---------- cálculo ----------
// % de la empresa en el proyecto: dato propio, cartera del circuito o rol del activo. sup = una sola titular cargada, sin % publicado.
function fePart(k,id){
  const g=GEN[id]; if(g&&g.pt&&k in g.pt) return {v:g.pt[k]};
  const ck=cirKeyOf(k);
  if(ck&&CIR_EMP[ck].met!=="bk"){ const p=CIR_EMP[ck].ar.find(p=>p.id===id&&p.part!=null); if(p) return {v:p.part}; }
  const a=byId[id]; if(!a) return {v:null};
  const e=a.emp.find(([x])=>x===k), m=e&&/(\d+(?:[.,]\d+)?)\s*%/.exec(e[1]);
  if(m) return {v:+m[1].replace(",",".")};
  if(e&&a.emp.length===1&&/^(Operador|Titular|Impulsor)/.test(e[1])) return {v:100,sup:true};
  return {v:null};
}
function feSocios(id){
  const a=byId[id], ps=a.emp.map(([e])=>({e,n:EMP[e]?EMP[e].n:e,part:fePart(e,id).v}));
  partnersOf(id).forEach(x=>{ if(x.part!=null&&!ps.some(p=>p.e===x.e)) ps.push(x); });
  const g=GEN[id]; if(g&&g.pt) Object.entries(g.pt).forEach(([e,v])=>{ if(!ps.some(p=>p.e===e)) ps.push({e,n:EMP[e]?EMP[e].n:e,part:v}); });
  return ps.sort((x,y)=>(y.part||0)-(x.part||0));
}
const feNum = id => !!(GEN[id]&&GEN[id].u);           // se mide en volumen y no en ingresos
const feWrap = (g,x) => x==null ? null : g.u ? {v:x} : x;
const feMix = (a,b,t) => { const o={}; new Set([...Object.keys(a),...Object.keys(b)]).forEach(k=>o[k]=(a[k]||0)+((b[k]||0)-(a[k]||0))*t); return o; };
// Cantidades al 100% en un año ("hoy", 2027…, "post"). null = sin dato.
function feQ(id,y){
  const g=GEN[id]; if(!g) return null;
  const h=g.h ? (g.u?{v:g.h.v}:g.h.q) : null;
  if(y==="hoy") return h;
  if(g.r) return y==="post" ? g.r : null;
  const yy=y==="post"?FE_POST:y;
  if(g.fin&&yy>g.fin) return g.u?{v:0}:Object.fromEntries(Object.keys(h||feWrap(g,g.p[0][1])).map(k=>[k,0]));
  if(!g.p) return h;
  const pts=g.p.map(([a,q])=>[a,feWrap(g,q)]);
  if(pts[0][0]>2026) pts.unshift([2026,h||feMix(pts[0][1],{},1)]);
  if(yy<=pts[0][0]) return pts[0][1];
  for(let i=1;i<pts.length;i++) if(yy<=pts[i][0]) return feMix(pts[i-1][1],pts[i][1],(yy-pts[i-1][0])/(pts[i][0]-pts[i-1][0]));
  return pts[pts.length-1][1];
}
// Valor de una cantidad en la métrica pedida (ing = US$ M por año).
function feVal(q,met="ing"){
  if(!q||q.v!=null) return null;
  if(met==="ing") return ingreso100({prod:q},GL.pr);
  if(met==="cu") return (q.cu||0)/1000;
  if(met==="oz") return (q.au||0)/1000;
  if(met==="kboe") return (q.bbld||0)/1000+(q.gas||0)*5.886;
  return null;
}
const feCorto = n => { const a=Math.abs(n); return a>=1e6 ? nfx(n/1e6,a<1e8?1:0).replace(/,0$/,"")+" M" : a>=1e4 ? nfx(n/1e3,a<1e5?1:0).replace(/,0$/,"")+" mil" : nfx(n,a<100&&a%1?1:0); };
const FE_U = { bbld:"bbl/d", gas:"MMm³/d", lce:"t LCE", cu:"t Cu", au:"oz Au", ag:"oz Ag", mo:"t Mo", gnl:"Mtpa GNL", urea:"t urea" };
function feVol(id,q,part){ if(!q) return ""; const f=part==null?1:part/100;
  if(q.v!=null) return `${feCorto(q.v*f)} ${GEN[id].u}`;
  return Object.keys(FE_U).filter(k=>q[k]>0).map(k=>`${k==="gas"||k==="gnl"?nfx(q[k]*f,q[k]*f<10?2:1).replace(/,?0+$/,m=>m.includes(",")?"":m):feCorto(q[k]*f)} ${FE_U[k]}`).join(" + "); }
const feM = v => v==null ? "s/d" : v>0&&v<1 ? "<1" : nfx(v);
const feParte = v => nfx(v,v%1?1:0)+"%";
// Clasificación corta: sector y producto
function feTipo(a){
  if(a.s==="mi"){ const m=a.siac?a.siac.min:null, t={li:"Litio",cu:"Cobre",au:"Oro",ot:"Otros"}[a.e]; return ["Minería", m||t]; }
  if(a.s==="og") return ["Energía", a.e==="up" ? (/^gas/i.test(a.prod)?"Gas":"Petróleo") : a.e==="ref" ? "Refinería" : a.e==="duct" ? (/crudo/i.test(a.prod)?"Oleoducto":"Gasoducto") : a.e==="exp" ? (/gnl/i.test(a.prod+a.n)?"GNL":"Terminal de crudo") : /polietileno/i.test(a.prod)?"Petroquímica":"Planta de gas"];
  return ["Agro", {crush:"Molienda",port:"Puerto",carne:"Carne",ins:"Fertilizantes",log:"Logística"}[a.e]||etapaOf(a.s,a.e).n];
}
const feSpec = a => { const s=a.prod.replace(/\s*\((mineral principal|Vaca Muerta|a partir de gas natural)\)/g,""); return s; };
function feEstado(a,id){
  const h=feQ(id,"hoy"), f=feQ(id,2035), g=GEN[id], met=q=>q.v!=null?q.v:feVal(q);
  const crece=a.st==="op"&&g&&g.p&&!g.r&&(g.ho||(h&&f&&met(f)>met(h)*1.03));
  const base=a.st==="op" ? (crece?"En producción, en ampliación":a.e==="duct"||a.e==="exp"||a.s==="ag"&&a.e!=="crush"&&a.e!=="ins"?"En operación":"En producción") : a.st==="con" ? "En construcción" : a.estOf&&a.estOf!=="Producción" ? a.estOf : a.st==="pro" ? "En proyecto" : "Exploración";
  const r=a.rigi&&a.rigi.det.st;
  return `<span class="pill"><span class="dot ${a.st}"></span>${base.replace("Evaluación Económica Preliminar","Evaluación preliminar")}</span>${r?`<span class="ptag ${r}">${r==="aprobado"?"RIGI":"RIGI "+RIGI_EST[r].toLowerCase()}</span>`:""}`;
}
const feIds = k => assetsOf(k).map(a=>a.id);
const feColor = id => `var(--c${FE.col[id]+1})`;
const fePrecios = () => { const P=CIR_META.precios; return `<div class="seg" role="group" aria-label="Precios de referencia">${Object.entries(P).map(([pk,p])=>`<button data-fpr="${pk}" aria-pressed="${GL.pr===pk}">${esc(p.n)}</button>`).join("")}</div>`; };
const feTasas = () => `<div class="seg" role="group" aria-label="Tasa de descuento">${FE_T.map(t=>`<button data-fr="${t}" aria-pressed="${FE.r===t}">${t}%</button>`).join("")}</div>`;

// ---------- gráfico de barras: HTML para que el texto no se achique en el celular ----------
// series: [{n,col,v:{hoy,2027…,post}}] · un toque en la barra fija el año y muestra los números
function feBars(series, sel, attr, fmt, opt={}){
  const tot=y=>series.reduce((s,x)=>s+(x.v[y]||0),0), mx=Math.max(...FE_Y.map(tot),0);
  if(!(mx>0)) return `<p class="note">Sin cifras publicadas para graficar.</p>`;
  const tk=d3.ticks(0,mx,3), top=Math.max(mx,tk[tk.length-1])*1.1;
  const sd=y=>series.every(s=>s.v[y]==null), num=y=>sd(y)?"s/d":opt.corto?opt.corto(tot(y)):feCorto(tot(y));
  const cols=FE_Y.map(y=>`<button type="button" class="fb-c${y===sel?" on":""}${y==="hoy"?" hoy":""}" ${attr}="${y}" aria-pressed="${y===sel}" aria-label="${feYL(y)}: ${esc(fmt(tot(y)))}">
      <span class="fb-b"><em style="bottom:${tot(y)/top*100}%">${y===sel||(y==="hoy"&&sel!==2027)?esc(num(y)):""}</em>${series.map(s=>s.v[y]>0?`<i style="height:${s.v[y]/top*100}%;--k:${s.col}"></i>`:"").reverse().join("")}</span><span class="fb-l">${feYC(y)}</span></button>`).join("");
  const filas=series.filter(s=>s.v[sel]>0);
  return `<div class="fb"><div class="fb-g">${tk.map(t=>`<span style="bottom:${t/top*100}%">${t?esc(feCorto(t)):""}</span>`).join("")}</div>${cols}</div>
    <div class="fb-r" aria-live="polite"><p><b>${feYL(sel)}</b> · ${sd(sel)?"sin dato publicado":esc(fmt(tot(sel)))}${opt.extra?opt.extra(sel):""}</p>
      ${series.length>1&&filas.length?`<ul>${filas.map(s=>`<li><i style="background:${s.col}"></i><span>${esc(s.n)}</span><b>${esc(fmt(s.v[sel]))}</b></li>`).join("")}</ul>`:""}</div>
    <div class="fb-k"><span><i class="f"></i>Actual</span><span><i class="p"></i>Proyectado</span>${series.length>1?series.filter(s=>!filas.includes(s)).map(s=>`<span><i style="background:${s.col}"></i>${esc(s.n)}</span>`).join(""):""}</div>`;
}
const feSerie = (id,part,vol) => Object.fromEntries(FE_Y.map(y=>{ const q=feQ(id,y); return [y, q==null?null:(vol?q.v:feVal(q))*(part==null?1:part/100)]; }));

// ---------- 3. tabla ----------
const FE_INFO3 = `<b>Cómo leer la tabla</b><br>Las columnas de generación muestran <b>la parte de la empresa</b>: lo que produce o proyecta el proyecto, multiplicado por su porcentaje.<br><br>Arriba, los ingresos por año en millones de dólares con el precio elegido; abajo, la producción. Cambiar el precio mueve los ingresos, no la producción. Son ventas brutas, no ganancia.<br><br><b>>2035</b> toma 2040 como año de referencia. También incluye proyectos con estudio pero sin fecha de arranque (marcados «sin fecha»).<br><br><b>=</b> la empresa no publicó una proyección: se mantiene el nivel de hoy.<br><b>≈</b> hay un supuesto propio (la rampa, o el 100% cuando figura una sola titular).<br><b>s/d</b> sin dato publicado.<br><br>Plantas, ductos y puertos se miden por capacidad y no se pasan a dólares.`;
function feCelda(k,id,y){
  const q=feQ(id,y), p=fePart(k,id), g=GEN[id];
  if(!q) return `<td class="n sd">s/d</td>`;
  const marca = y!=="hoy"&&g.r ? `<small>sin fecha</small>` : "";
  const sg = y==="hoy" ? (g.h.est||g.h.cap?"≈ ":"") : g.p||g.r ? (g.est||p.sup?"≈ ":"") : g.fin&&y==="post"&&FE_POST>g.fin ? "" : "= ";
  if(p.v==null) return `<td class="n sd">s/d<small>proyecto: ${esc(feVol(id,q)||"0")}</small></td>`;
  const v=feVal(q); const vol=feVol(id,q,p.v);
  if(q.v!=null) return `<td class="n"><span>${q.v===0?"0":sg+esc(vol)}</span>${marca}</td>`;
  if(!v) return `<td class="n"><span>0</span>${g.fin&&y!=="hoy"&&(y==="post"?FE_POST:y)>g.fin?"<small>fin de la vida útil</small>":""}</td>`;
  return `<td class="n"><span>${sg}${feM(v*p.v/100)}</span>${vol?`<small>${esc(vol)}</small>`:""}${marca}</td>`;
}
function feOrden(k){
  const o={op:0,con:1,pro:2,exp:3}, val=id=>{ const p=fePart(k,id).v; return Math.max(...["hoy",2035,"post"].map(y=>(feVal(feQ(id,y))||0)*(p||0))); };
  return feIds(k).sort((a,b)=>o[byId[a].st]-o[byId[b].st]||val(b)-val(a)||byId[a].n.localeCompare(byId[b].n,"es"));
}
// Orden elegido al tocar un título. Lo que no tiene dato va siempre al final; lo que se mide por capacidad, después de los ingresos.
const FE_COL=[["n","Proyecto"],["tipo","Tipo"],["spec","Especificación"],["est","Estado"],["hoy","Genera hoy"],[2030,"2030"],[2035,"2035"],["post",">2035"]];
function feOrdenar(k,ids){
  const o=FE.ord; if(!o) return ids;
  const EST={op:0,con:1,pro:2,exp:3}, txt={n:a=>a.n,tipo:a=>feTipo(a).join(" "),spec:feSpec}[o.k];
  if(txt) return [...ids].sort((x,y)=>o.d*txt(byId[x]).localeCompare(txt(byId[y]),"es"));
  if(o.k==="est") return [...ids].sort((x,y)=>o.d*(EST[byId[x].st]-EST[byId[y].st]));
  const v=id=>{ const q=feQ(id,o.k), p=fePart(k,id).v; return !q||p==null?[2,0]:q.v!=null?[1,q.v*p]:[0,(feVal(q)||0)*p]; };
  return [...ids].sort((x,y)=>{ const a=v(x), b=v(y); return a[0]-b[0]||o.d*(a[1]-b[1]); });
}
const feTh=(c,at="")=>{ const [key,n]=FE_COL.find(x=>x[0]===c), o=FE.ord&&FE.ord.k===c?FE.ord.d:0; return `<th ${at} aria-sort="${o?o>0?"ascending":"descending":"none"}"><button type="button" class="ths" data-fo="${key}">${esc(n)}<i aria-hidden="true">${o?o>0?"▲":"▼":"↕"}</i></button></th>`; };
function fe3(){
  const k=FE.k, ids=feOrdenar(k,feOrden(k)), exp=ids.filter(id=>byId[id].st==="exp"), vis=FE.exp||exp.length===ids.length?ids:ids.filter(id=>byId[id].st!=="exp");
  const fila=id=>{ const a=byId[id], on=FE.sel.includes(id), [s,t]=feTipo(a), p=fePart(k,id);
    return `<tr data-fe="${id}" class="${on?"on":""}" ${on?`style="--k:${feColor(id)}"`:""}><th scope="row"><button type="button" aria-pressed="${on}"><i class="ck" aria-hidden="true"></i><span>${esc(a.n)}<small>${p.v!=null?"su parte: "+(p.sup?"≈ ":"")+feParte(p.v):"su parte: s/d"}</small></span></button></th>
      <td>${s}<small>${t}</small></td><td class="sp">${esc(feSpec(a))}</td><td class="es">${feEstado(a,id)}</td>${["hoy",2030,2035,"post"].map(y=>feCelda(k,id,y)).join("")}</tr>`; };
  const sum=y=>vis.reduce((s,id)=>{ const p=fePart(k,id).v; return s+(p==null?0:(feVal(feQ(id,y))||0)*p/100); },0), hay=["hoy",2030,2035,"post"].some(y=>sum(y)>0);
  document.getElementById("fe3").innerHTML = `
    <div class="evhead"><p class="note" style="margin:0">Tocá uno o más proyectos para ver su ficha y sumarlos. Tocá un título para ordenar.</p><div class="evctl">${fePrecios()}</div></div>
    <div class="ptw" tabindex="0" role="region" aria-label="Tabla de proyectos"><table class="ptab">
      <thead><tr>${["n","tipo","spec","est"].map(c=>feTh(c,'rowspan="2"')).join("")}${feTh("hoy",'rowspan="2" class="n"')}<th colspan="3" class="gr">Generado proyectado</th></tr>
        <tr>${[2030,2035,"post"].map(c=>feTh(c,'class="n"')).join("")}</tr></thead>
      <tbody>${vis.map(fila).join("")}</tbody>
      ${hay?`<tfoot><tr><th scope="row">Suma en dólares</th><td colspan="3">US$ M por año, parte de la empresa</td>${["hoy",2030,2035,"post"].map(y=>`<td class="n"><span>${feM(sum(y))}</span></td>`).join("")}</tr></tfoot>`:""}
    </table></div>
    ${exp.length&&exp.length<ids.length?`<button type="button" class="lnk" data-fexp>${FE.exp?"Ocultar":"Ver"} ${exp.length} en exploración</button>`:""}
    <div id="feFicha"></div>`;
  feFicha();
}
function feTocar(id){
  const i=FE.sel.indexOf(id);
  if(i>=0){ FE.sel.splice(i,1); delete FE.col[id]; }
  else { if(FE.sel.length>=FE_MAX) return false;
    const us=new Set(Object.values(FE.col)); FE.col[id]=d3.range(FE_MAX).find(x=>!us.has(x)); FE.sel.push(id); }
  FE.tab = FE.sel.length>1 ? "suma" : FE.sel[0]||null;
  return true;
}

// ---------- 3. ficha del proyecto elegido (o la suma de varios) ----------
function feFicha(){
  const el=document.getElementById("feFicha"), k=FE.k; if(!FE.sel.length){ el.innerHTML=""; return; }
  const libres=feOrden(k).filter(id=>!FE.sel.includes(id)&&byId[id].st!=="exp"), t=FE.tab;
  el.innerHTML=`<div class="fic">
    <div class="fic-t"><div class="fic-tabs" role="tablist">${FE.sel.length>1?`<button role="tab" data-ftab="suma" aria-selected="${t==="suma"}">Suma de ${FE.sel.length}</button>`:""}${FE.sel.map(id=>`<button role="tab" data-ftab="${id}" aria-selected="${t===id}"><i style="background:${feColor(id)}"></i>${esc(byId[id].n)}</button>`).join("")}</div>
      <div class="fic-a">${libres.length&&FE.sel.length<FE_MAX?`<select data-fadd aria-label="Sumar otro proyecto"><option value="">+ Sumar otro proyecto</option>${libres.map(id=>`<option value="${id}">${esc(byId[id].n)}</option>`).join("")}</select>`:""}<button type="button" class="lnk" data-fclr>Cerrar</button></div></div>
    <div class="fic-b">${t==="suma"?feSumaHTML():feProyHTML(t)}</div></div>`;
}
const feProyInfo = `Barras de la <b>parte de la empresa</b>. El color pleno es lo que genera hoy; el claro, lo proyectado. Tocá una barra para ver sus números. «>2035» toma 2040 como referencia.`;
function feProyHTML(id){
  const k=FE.k, a=byId[id], g=GEN[id], d=descDe(a), p=fePart(k,id), T=tecOf(a), ps=feSocios(id);
  const kn=ps.filter(x=>x.part!=null), sm=kn.reduce((s,x)=>s+x.part,0);
  const bar=kn.length&&sm<=100.6 ? `<div class="glstack pt-bar">${kn.map((x,i)=>`<i style="width:${x.part}%;background:${x.e===k?"var(--c)":`color-mix(in srgb,var(--ink) ${34-Math.min(i,4)*6}%,var(--panel))`}" data-tip="${esc(x.n)}: ${feParte(x.part)}"></i>`).join("")}${sm<99.4?`<i class="rest" style="width:${100-sm}%" data-tip="Otros o sin dato: ${feParte(100-sm)}"></i>`:""}</div>` : "";
  const vol=feNum(id), sd=p.v==null, serie=g?feSerie(id,p.v,vol):null, fmt=v=>vol?`${feCorto(v)} ${g.u}`:`US$ ${feM(v)} M`;
  const chart=serie ? feBars([{n:a.n,col:feColor(id),v:serie}],FE.y,"data-fy",fmt,{extra:y=>{ const q=feQ(id,y); return vol||!q?"":` <span>${esc(feVol(id,q,p.v))}</span>`; }}) : `<p class="note" style="margin:0">Todavía no hay producción ni proyección publicada de este proyecto.</p>`;
  const fu=g?[...new Set([g.h&&g.h.s,g.s,g.ps,g.h&&g.h.q&&g.h.q.gas||g.p&&!vol&&g.p[0][1].gas!=null?"genGas":null].filter(s=>s&&SRC[s]))]:[];
  const nota=[g&&g.h?`Hoy: ${esc(g.h.per)}.`:"",g&&g.n?esc(g.n):"",g&&!g.p&&!g.r&&g.h?"Sin proyección publicada: se mantiene el nivel de hoy.":"",p.sup?"Figura una sola titular y no hay un % publicado: se toma 100%.":""].filter(Boolean).join(" ");
  return `<section><div class="fic-h"><h4>${esc(a.n)}</h4>${feEstado(a,id)}</div>
      <p class="fic-d">${d?d.q:esc(a.d)}</p>${d&&d.t?`<p class="fic-d">${d.t}</p>`:""}
      ${rigiLine(a)}
      <details class="tecd"><summary>Cómo funciona, historia y datos técnicos</summary><div class="fic-m">
        ${d?`<p class="eyebrow">Cómo funciona</p><p>${d.f||COMO[d.c]}</p>${d.h?`<p class="eyebrow">Historia</p><ul class="hist">${d.h.map(([f,x,s])=>`<li><b>${f}</b><span>${x} ${fuenteS(s)}</span></li>`).join("")}</ul>`:""}`:""}
        ${T&&T.nums?`<p class="eyebrow">Datos técnicos</p>${numsBlock(T.nums)}`:""}
        ${pqBlock(a)}${a.proy?`<ul class="proy">${a.proy.map(x=>`<li>${x.t} ${srcLink(x.s)}</li>`).join("")}</ul>`:""}</div></details>
      <div class="links"><button data-onmap="${id}">Ver en el mapa</button></div></section>
    <section><p class="eyebrow">Participación</p>${bar}
      <div class="pt-s">${ps.map(x=>`<span ${x.e===k?'class="me"':""}>${x.e!==k&&EMP[x.e]?`<button data-cop2="${x.e}">${esc(x.n)}</button>`:esc(x.n)} ${x.part!=null?feParte(x.part):"s/d"}</span>`).join("")}</div></section>
    <section><div class="fic-h"><p class="eyebrow">Proyección año por año · ${vol?"capacidad o volumen":"US$ M por año"}</p>${infoB(feProyInfo)}</div>
      ${sd&&serie?`<p class="note" style="margin:0"><b>Se muestra el proyecto completo:</b> la parte de ${esc(EMP[k].n)} no está publicada.</p>`:""}
      ${chart}${nota||fu.length?`<p class="note" style="margin:0">${nota} ${fu.length?"Fuentes: ":""}${fu.map((s,i)=>`<a href="${SRC[s].u}" target="_blank" rel="noopener" title="${esc(SRC[s].t)}">${esc(SRC[s].t.split(" – ")[0])}${fu.filter(x=>SRC[x].t.split(" – ")[0]===SRC[s].t.split(" – ")[0]).length>1?` (${i+1})`:""}</a>`).join(" · ")}</p>`:""}</section>
    <section>${feEvalHTML([id])}</section>`;
}
function feSumaHTML(){
  const k=FE.k, ok=FE.sel.filter(id=>!feNum(id)&&GEN[id]&&fePart(k,id).v!=null), no=FE.sel.filter(id=>!ok.includes(id));
  // si todos se miden en la misma unidad física, se suma esa unidad
  const us=[...new Set(no.map(id=>GEN[id]&&fePart(k,id).v!=null?GEN[id].u:null))], volOk=!ok.length&&us.length===1&&us[0]&&!(no.includes("og-pc")&&no.includes("ln-vmos"));
  const ids=volOk?no:ok, fmt=v=>volOk?`${feCorto(v)} ${us[0]}`:`US$ ${feM(v)} M`;
  return `<section><div class="fic-h"><p class="eyebrow">Proyección sumada · ${volOk?us[0]:"US$ M por año"}</p>${infoB(feProyInfo)}</div>
      ${ids.length?feBars(ids.map(id=>({n:byId[id].n,col:feColor(id),v:feSerie(id,fePart(k,id).v,volOk)})),FE.y,"data-fy",fmt):""}
      ${!volOk&&no.length?`<p class="note" style="margin:0">No se pueden sumar en dólares: ${no.map(id=>esc(byId[id].n)).join(", ")}. Abrí su pestaña para verlos.</p>`:""}</section>
    <section>${feEvalHTML(FE.sel)}</section>`;
}

// ---------- evaluación con flujo de fondos ----------
function feRun(id,r,pr){ const v=CIR_VAL[id], sv=GL.pr; GL.pr=pr; const m=valModel(v,{p:valPrecioEsc(v,pr),r,capexF:100,costF:100,tax:25}); GL.pr=sv; return m; }
const FE_VAN = `<b>VAN</b>: lo que valen hoy los flujos futuros del proyecto, descontados a la tasa elegida; si es positivo, crea valor. <b>TIR</b>: la tasa que lo deja en cero. <b>Repago</b>: años de producción para recuperar la inversión. <b>Equilibrio</b>: el precio con el que el VAN da cero.<br><br>Es un flujo simplificado, descontado a ${VAL_T0}, con 25% de ganancias (RIGI) y sin deuda. La inversión ya hecha no se cuenta. No es una recomendación de inversión.`;
function feGrilla(ids,cap){
  const k=FE.k, P=CIR_META.precios;
  return `<div class="vtabw"><table class="ptab gsens"><thead><tr><th>Precio \\ tasa</th>${FE_T.map(t=>`<th class="n">${t}%</th>`).join("")}</tr></thead><tbody>${Object.keys(P).map(pr=>`<tr><th scope="row">${esc(P[pr].n)}</th>${FE_T.map(t=>{ const x=ids.reduce((s,id)=>{ const p=fePart(k,id).v; return s+feRun(id,t,pr).van*(p==null?1:p/100); },0), on=t===FE.r&&pr===GL.pr;
    return `<td class="n${on?" cur":""}${x<0?" neg":""}"><button type="button" data-fg="${pr}|${t}" aria-pressed="${on}">${fMc(x)}${cap?`<small>${pct(x/cap)}</small>`:""}</button></td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function feEvalHTML(sel){
  const k=FE.k, ids=sel.filter(id=>CIR_VAL[id]&&fePart(k,id).v!=null), uno=sel.length===1, a=byId[sel[0]];
  const cab=(c="")=>`<div class="fic-h"><p class="eyebrow">Evaluación · parte de la empresa</p>${infoB(FE_VAN)}${c}</div>`;
  if(!ids.length){
    const T=uno&&tecOf(a), est=T&&T.nums?T.nums.filter(x=>/\b(VAN|TIR|Valor presente)/i.test(x[0]+" "+x[1])):[];
    return cab()+(est.length?`<p class="note" style="margin:0">Todavía no está en el modelo de la página. Esto es lo que publicó la empresa, para el proyecto completo:</p>${numsBlock(est)}`:`<p class="note" style="margin:0">${uno?"No hay un estudio público con costos e inversión para evaluarlo.":"Ninguno de los elegidos tiene un estudio público para evaluarlo."}</p>`)+(uno?costBlockAsset(a):"");
  }
  const R=ids.map(id=>({id,p:fePart(k,id).v,m:feRun(id,FE.r,GL.pr)})), van=R.reduce((s,x)=>s+x.m.van*x.p/100,0);
  const v=CIR_VAL[ids[0]], m=R[0].m;
  const kp=uno ? [[fM(van),"VAN al "+FE.r+"%"],[m.tir!=null?nfx(m.tir,1)+"%":"–","TIR"],[m.pay==null?"–":m.pay+(m.pay===1?" año":" años"),"Repago"],[fP(v,valEquilibrio(v,{p:valPrecioEsc(v,GL.pr),r:FE.r,capexF:100,costF:100,tax:25})),"Equilibrio, "+v.u]]
    : [[fM(van),"VAN sumado al "+FE.r+"%"],[fM(R.reduce((s,x)=>s+x.m.capTot*x.p/100,0)),"su parte de la inversión previa a producir"]];
  return cab(`<div class="evctl">${feTasas()}</div>`)+`
    <div class="glkpis fk">${kp.map(([b,s])=>`<div><b>${b}</b><span>${esc(s)}</span></div>`).join("")}</div>
    ${uno?"":`<ul class="fe-l">${R.map(x=>`<li><i style="background:${feColor(x.id)}"></i><span>${esc(byId[x.id].n)}</span><b>${fM(x.m.van*x.p/100)}</b></li>`).join("")}</ul>${ids.length<sel.length?`<p class="note" style="margin:0">Sin estudio para evaluar: ${sel.filter(id=>!ids.includes(id)).map(id=>esc(byId[id].n)).join(", ")}.</p>`:""}`}
    <p class="note" style="margin:0">VAN según precio y tasa, en US$ M. Tocá una celda para usarla.</p>${feGrilla(ids)}
    ${uno?`<p class="note" style="margin:0">${v.sinEst?"Sin estudio económico publicado: es una estimación propia. ":v.est?`Estudio publicado: VAN ${fM(v.est.van)} al ${v.est.tasa}% por el proyecto completo. `:""}Se evalúa: ${esc(v.n)}. <button class="lnk" data-val2="${ids[0]}">Mover precio, costo e inversión en el laboratorio →</button></p>${costBlockAsset(a)}`:""}`;
}

// ---------- 4. la empresa en su total ----------
function feTotal(){
  const k=FE.k, ck=cirKeyOf(k), c=ck&&CIR_EMP[ck], met=c&&c.met&&c.met!=="bk"?c.met:null;
  const m=met||"ing", it=feIds(k).filter(id=>GEN[id]&&!feNum(id)&&fePart(k,id).v!=null).map(id=>{ const p=fePart(k,id).v; return {id,n:byId[id].n,kind:prodKind({id,prod:feQ(id,"post")||feQ(id,"hoy")||{}}),v:Object.fromEntries(FE_Y.map(y=>[y,(feVal(feQ(id,y),m)||0)*p/100]))}; }).filter(x=>FE_Y.some(y=>x.v[y]>0));
  const hoyAr=it.reduce((s,x)=>s+x.v.hoy,0), base=met?c.base.v:null, rest=base!=null?Math.max(0,base-hoyAr):0;
  return {k,ck,c,met,m,it,hoyAr,base,rest};
}
function feAnual(X,y){ const q=x=>(feVal(feQ(x.id,y),X.m)||0)*fePart(X.k,x.id).v/100; return X.it.filter(x=>!GEN[x.id].r).reduce((s,x)=>s+q(x),0); }
function fe4(){
  const X=feTotal(), {k,c,it,rest,m}=X, el=document.getElementById("fe4"), fmt=v=>fmtMet(v,m);
  const vals=feIds(k).filter(id=>CIR_VAL[id]&&fePart(k,id).v!=null);
  if(!it.length&&!vals.length){ el.innerHTML=`<p class="note" style="margin:0">Todavía no hay cifras publicadas para proyectar a la empresa.</p>`; return; }
  const conR=rest>0, tot=conR&&FE.alc==="tot";
  // series: por proyecto (los 5 mayores y el resto junto) o por producto
  let S;
  if(FE.stack==="com"){ S=[...new Set(it.map(x=>x.kind))].map(kd=>({n:PNOM(kd),col:PCOL[kd],v:Object.fromEntries(FE_Y.map(y=>[y,it.filter(x=>x.kind===kd).reduce((s,x)=>s+x.v[y],0)]))})); }
  else { const o=[...it].sort((a,b)=>Math.max(...FE_Y.map(y=>b.v[y]))-Math.max(...FE_Y.map(y=>a.v[y]))), hd=o.length>6?o.slice(0,5):o, tl=o.slice(hd.length);
    S=hd.map((x,i)=>({n:x.n,col:`var(--c${i+1})`,v:x.v})); if(tl.length) S.push({n:`Otros ${tl.length} proyectos`,col:"var(--exp)",v:Object.fromEntries(FE_Y.map(y=>[y,tl.reduce((s,x)=>s+x.v[y],0)]))}); }
  if(tot) S.unshift({n:c.local?"Resto del negocio":"Resto de la empresa",col:"color-mix(in srgb,var(--ink) 32%,var(--panel))",v:Object.fromEntries(FE_Y.map(y=>[y,rest]))});
  const sumY=y=>S.reduce((s,x)=>s+(x.v[y]||0),0), arY=y=>it.reduce((s,x)=>s+x.v[y],0);
  const h0=sumY("hoy"), kp=[[fmt(h0),tot?"genera hoy":"generan hoy sus proyectos"],[fmt(sumY(2035)),"en 2035"],[h0>0?(sumY(2035)>=h0?"+":"")+pct(sumY(2035)/h0-1,0):"–","crecimiento a 2035"]];
  if(conR&&c&&!c.local) kp.push([`${pct(arY("hoy")/(rest+arY("hoy")),1)} → ${pct(arY(2035)/(rest+arY(2035)),1)}`,"peso de la Argentina, hoy y en 2035"]);
  const i4=`<b>Cómo se proyecta</b><br>Suma la parte de la empresa en cada proyecto de la tabla.${conR?` «${c.local?"Resto del negocio":"Resto de la empresa"}» es lo que no sale de esos proyectos (${esc(c.base.per)}) y queda fijo: mide escala, no es un pronóstico.`:""}<br><br>Los proyectos sin proyección publicada mantienen el nivel de hoy. «>2035» incluye además los que tienen estudio pero no fecha.<br><br>Son ventas brutas a precios de referencia: pueden diferir de los balances.`;
  el.innerHTML=`
    ${it.length?`<div class="proyblock"><div class="evhead"><div class="fic-h"><p class="eyebrow">Proyección completa · ${esc(m==="ing"?"US$ M por año":c.metN||MET[m].l)}</p>${infoB(i4)}</div>
      <div class="evctl">${conR?`<div class="seg" role="group" aria-label="Alcance"><button data-falc="tot" aria-pressed="${tot}">Toda la empresa</button><button data-falc="ar" aria-pressed="${!tot}">Sus proyectos</button></div>`:""}
        <div class="seg" role="group" aria-label="Abrir por"><button data-fst="proy" aria-pressed="${FE.stack==="proy"}">Por proyecto</button><button data-fst="com" aria-pressed="${FE.stack==="com"}">Por producto</button></div>${m==="ing"?fePrecios():""}</div></div>
      <div class="glkpis fk">${kp.map(([b,s])=>`<div><b>${b}</b><span>${s}</span></div>`).join("")}</div>
      ${feBars(S,FE.y4,"data-fy4",fmt)}
      ${c&&c.meta?`<p class="note" style="margin:0">${esc(c.meta.t)}: sus proyectos argentinos serían el <b>${pct(arY("post")/c.meta.v)}</b> de esa meta.</p>`:""}</div>`:""}
    ${feValorHTML(X,vals)}
    ${c&&c.claves&&c.claves.length?`<details class="tecd"><summary>Claves para leer a la empresa</summary><ul class="glclaves">${c.claves.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></details>`:""}`;
}
// Lo que paga el mercado: valor de empresa (acciones + deuda neta) si los múltiplos alcanzan; si no, capitalización.
function feMercado(k){ const m=typeof MK!=="undefined"&&MK[k]; if(!m||!m.cap) return null;
  if(m.ev!=null&&m.nd!=null&&m.ev-m.nd>.2) return {cap:m.cap,v:m.cap/(m.ev-m.nd)*m.ev,n:"acciones más deuda neta"};
  return {cap:m.cap,v:m.cap,n:"capitalización"}; }
function fePV(X,r){ let s=0; for(let y=VAL_T0+1;y<=FE_FIN;y++) s+=(X.rest+feAnual(X,y))/Math.pow(1+r/100,y-VAL_T0); return s; }
function feValorHTML(X,vals){
  const {k,m,it}=X, mk=feMercado(k); let h="";
  if(vals.length){ const R=vals.map(id=>({id,p:fePart(k,id).v,m:feRun(id,FE.r,GL.pr)})), t=R.reduce((s,x)=>s+x.m.van*x.p/100,0);
    h+=`<div class="proyblock"><div class="evhead"><div class="fic-h"><p class="eyebrow">Cuánto valen sus proyectos con estudio</p>${infoB(FE_VAN+"<br><br>Sólo entran los proyectos con costos e inversión publicados o estimables: es un piso del valor de su cartera.")}</div><div class="evctl">${feTasas()}${m!=="ing"||!it.length?fePrecios():""}</div></div>
      <div class="glkpis fk"><div><b>${fM(t)}</b><span>VAN de su parte al ${FE.r}%</span></div>${mk?`<div><b>${pct(t/mk.cap)}</b><span>de su capitalización (US$ ${fMc(mk.cap)} M)</span></div>`:""}</div>
      <ul class="fe-l">${R.sort((a,b)=>b.m.van*b.p-a.m.van*a.p).map(x=>`<li><span>${esc(CIR_VAL[x.id].n)} <small>${feParte(x.p)}</small></span><b>${fM(x.m.van*x.p/100)}</b></li>`).join("")}</ul>
      ${feGrilla(vals,mk&&mk.cap)}</div>`; }
  if(m==="ing"&&it.length&&(X.rest>0||X.hoyAr>0||!vals.length)){
    const g=FE.mg/100, pv=fePV(X,FE.r), val=pv*g;
    h+=`<div class="proyblock"><div class="evhead"><div class="fic-h"><p class="eyebrow">Cuánto vale toda la proyección</p>${infoB(`Trae a hoy las ventas proyectadas de ${X.rest>0?"toda la empresa":"sus proyectos"} entre ${VAL_T0+1} y ${FE_FIN}, con la tasa elegida, y toma el <b>margen de caja</b> que vos fijes: lo que queda de cada dólar vendido después de costos, impuestos e inversión.<br><br>El margen es un supuesto tuyo, igual todos los años; la página no lo estima. No suma valor después de ${FE_FIN} ni los proyectos sin fecha.<br><br>Sirve para comparar escenarios, no es un precio objetivo ni una recomendación.`)}</div>${vals.length?"":`<div class="evctl">${feTasas()}</div>`}</div>
      <label class="fe-mg"><span>Margen de caja supuesto <b data-fmo>${FE.mg}%</b></span><input type="range" min="2" max="60" step="1" value="${FE.mg}" data-fmg></label>
      <div class="glkpis fk"><div><b data-fpv>${fM(val)}</b><span>valor presente al ${FE.r}%</span></div>${mk&&X.met?`<div><b data-fpc>${pct(val/mk.v)}</b><span>de lo que paga el mercado (${mk.n}: US$ ${fMc(mk.v)} M)</span></div><div><b>${pct(mk.v/pv,1)}</b><span>margen que iguala al mercado</span></div>`:""}</div>
      <div class="vtabw"><table class="ptab gsens"><thead><tr><th>Tasa</th>${FE_T.map(t=>`<th class="n">${t}%</th>`).join("")}</tr></thead><tbody><tr><th scope="row">Valor, US$ M</th>${FE_T.map(t=>`<td class="n${t===FE.r?" cur":""}"><button type="button" data-fr="${t}" data-pv="${fePV(X,t)}" aria-pressed="${t===FE.r}">${fMc(fePV(X,t)*g)}</button></td>`).join("")}</tr></tbody></table></div></div>`; }
  return h;
}

// ---------- armado y eventos ----------
function feMontar(k){
  if(FE.k!==k){ Object.assign(FE,{k,sel:[],col:{},tab:null,y:2035,y4:2035,exp:false,ord:null});
    const c=CIR_EMP[cirKeyOf(k)]; FE.alc=c&&!c.local?"ar":"tot"; }   // en las globales el resto taparía a los proyectos argentinos
  fe3(); fe4();
  const root=document.getElementById("coProf");
  if(root._fe) return; root._fe=true;
  root.addEventListener("click",ev=>{
    const q=s=>ev.target.closest(s); let b;
    // tras redibujar, el foco vuelve al control equivalente para no perder el teclado
    const foco=s=>{ const x=root.querySelector(s); if(x) x.focus({preventScroll:true}); };
    if(q(".ib")) return;
    if(b=q("[data-fo]")){ const c=isNaN(b.dataset.fo)?b.dataset.fo:+b.dataset.fo, num=typeof c==="number"||c==="hoy"||c==="post";
      FE.ord={k:c,d:FE.ord&&FE.ord.k===c?-FE.ord.d:num?-1:1};
      const w=root.querySelector(".ptw"), sx=w.scrollLeft; fe3(); root.querySelector(".ptw").scrollLeft=sx; foco(`[data-fo="${c}"]`); }
    else if(b=q("tr[data-fe]")){ const id=b.dataset.fe, vacio=!FE.sel.length; if(!feTocar(id)){ tipOn(ev,`Hasta ${FE_MAX} proyectos a la vez`); setTimeout(tipOff,1800); return; }
      const w=root.querySelector(".ptw"), sx=w.scrollLeft; fe3(); root.querySelector(".ptw").scrollLeft=sx; foco(`tr[data-fe="${id}"] button`);
      if(vacio) document.getElementById("feFicha").scrollIntoView({behavior:REDUCED?"auto":"smooth",block:"start"}); }
    else if(b=q("[data-fexp]")){ FE.exp=!FE.exp; fe3(); foco("[data-fexp]"); }
    else if(b=q("[data-ftab]")){ FE.tab=b.dataset.ftab; feFicha(); foco(`[data-ftab="${FE.tab}"]`); }
    else if(b=q("[data-fclr]")){ FE.sel=[]; FE.col={}; FE.tab=null; fe3(); root.querySelector(".ptw").scrollIntoView({block:"nearest"}); }
    else if(b=q("[data-fy]")){ const v=b.dataset.fy; FE.y=isNaN(v)?v:+v; feFicha(); foco(`[data-fy="${v}"]`); }
    else if(b=q("[data-fy4]")){ const v=b.dataset.fy4; FE.y4=isNaN(v)?v:+v; fe4(); foco(`[data-fy4="${v}"]`); }
    else if(b=q("[data-falc]")){ FE.alc=b.dataset.falc; fe4(); foco(`[data-falc="${FE.alc}"]`); }
    else if(b=q("[data-fst]")){ FE.stack=b.dataset.fst; fe4(); foco(`[data-fst="${FE.stack}"]`); }
    else if((b=q("[data-fr]"))||(b=q("[data-fg]"))||(b=q("[data-fpr]"))){
      const s=b.closest("#fe4")?"#fe4":"#fe3", at=b.dataset.fg?["data-fg",b.dataset.fg]:b.dataset.fpr?["data-fpr",b.dataset.fpr]:["data-fr",b.dataset.fr];
      if(b.dataset.fg){ const [p,t]=b.dataset.fg.split("|"); GL.pr=p; FE.r=+t; } else if(b.dataset.fpr) GL.pr=b.dataset.fpr; else FE.r=+b.dataset.fr;
      if(b.dataset.fg||b.dataset.fpr){ glSave(); document.querySelectorAll("[data-gp]").forEach(x=>x.setAttribute("aria-pressed",x.dataset.gp===GL.pr)); }
      const w=root.querySelector(".ptw"), sx=w.scrollLeft; fe3(); root.querySelector(".ptw").scrollLeft=sx; fe4(); foco(`${s} [${at[0]}="${at[1]}"]`); }
    else if(b=q("#feFicha [data-onmap]")){ setView("map"); select(b.dataset.onmap); }
    else if(b=q("#feFicha [data-cmap]")){ ev.preventDefault(); setView("map"); select(b.dataset.cmap); }
    else if(b=q("#feFicha [data-cop2]")) openProfile(b.dataset.cop2);
    else if(b=q("#feFicha [data-val2]")){ setView("gl"); valOpen(b.dataset.val2); }
  });
  root.addEventListener("change",ev=>{ const s=ev.target.closest("[data-fadd]"); if(s&&s.value){ feTocar(s.value); const w=root.querySelector(".ptw"), sx=w.scrollLeft; fe3(); root.querySelector(".ptw").scrollLeft=sx; } });
  root.addEventListener("input",ev=>{ const s=ev.target.closest("[data-fmg]"); if(!s) return; FE.mg=+s.value;
    const X=feTotal(), v=fePV(X,FE.r)*FE.mg/100, mk=feMercado(FE.k), f4=document.getElementById("fe4"), c=f4.querySelector("[data-fpc]");
    f4.querySelector("[data-fmo]").textContent=FE.mg+"%"; f4.querySelector("[data-fpv]").textContent=fM(v); if(c) c.textContent=pct(v/mk.v);
    f4.querySelectorAll("[data-pv]").forEach(b=>b.textContent=fMc(+b.dataset.pv*FE.mg/100)); });
  root.addEventListener("pointermove",ev=>{ const e=ev.target.closest("#feFicha [data-tip]"); if(e) tipOn(ev,`<b>${e.dataset.tip}</b>`); else if(root._t) tipOff(); root._t=!!e; });
}
// La ficha pudo abrirse antes de que cargara este archivo: se vuelve a dibujar.
if(st.view==="co" && st.coSel) openProfile(st.coSel);
if(typeof openEmpresaHash==="function") openEmpresaHash();
