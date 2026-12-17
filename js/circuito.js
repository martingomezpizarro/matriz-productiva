// ============================================================
// CIRCUITO GLOBAL: qué pesa la Argentina dentro de cada empresa con proyectos RIGI,
// dónde está el resto de su negocio y hacia dónde va lo que se produce acá.
// Datos: data/manual/circuito.js (CIR_*) · Mapa: data/geo/mundo.js (MUNDO)
// ============================================================
Object.assign(SRC, CIR_SRC);

const GL = { pr:"estudio", sec:"all", sel:"riotinto", capas:{cap:true, prod:true, act:true}, ready:false };
try{ const g=JSON.parse(localStorage.getItem("mp-gl")||"{}"); if(g.pr&&CIR_META.precios[g.pr]) GL.pr=g.pr; if(g.sel&&CIR_EMP[g.sel]) GL.sel=g.sel; }catch(e){}
const glSave = ()=>{ try{ localStorage.setItem("mp-gl", JSON.stringify({pr:GL.pr, sel:GL.sel})); }catch(e){} };

const SECSYM = { og:d3.symbolCircle, mi:d3.symbolTriangle, ag:d3.symbolCross };
const PCOL = { li:"var(--c1)", cu:"var(--c2)", gas:"var(--c3)", au:"var(--c4)", ag:"var(--c4)", ure:"var(--c5)", oil:"var(--c6)" };
const PNOM = k => (CIR_PROD[k]||CIR_PROD.au).n;
const MET = {
  ing:  { u:"US$ M", l:"ingresos" },
  cu:   { u:"kt Cu", l:"producción de cobre" },
  oz:   { u:"koz Au", l:"producción de oro" },
  kboe: { u:"mil boe/d", l:"producción" },
  bk:   { u:"US$ mil M", l:"backlog de EBITDA" }
};
const nfx = (n,d=0)=> n==null||isNaN(n) ? "–" : n.toLocaleString("es-AR",{minimumFractionDigits:d,maximumFractionDigits:d});
const pct = (x,d)=> x==null ? "–" : nfx(x*100, d!=null?d:(x<0.1&&x>0?1:0))+"%";
const EST = '<span class="est" title="Estimación propia a partir de datos publicados">≈</span>';
const esc = s => String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

// ---------- cálculo ----------
function prodKind(p){
  const q=p.prod||{};
  if(q.lce) return "li"; if(q.cu) return "cu"; if(q.au||q.ag) return "au"; if(q.bbld) return "oil"; if(q.gnl) return "gas"; if(q.urea) return "ure";
  const a=byId[p.id]; if(!a) return "au";
  if(a.s==="og") return /gnl|lng|gas/i.test(a.n+a.prod)?"gas":"oil";
  if(a.s==="ag") return "ure";
  return a.e==="li"?"li":a.e==="cu"?"cu":"au";
}
// Ingreso anual del proyecto a 100% (US$ M) con los precios del escenario.
function ingreso100(p, pr){
  if(p.fijo!=null) return p.fijo/((p.part||100)/100);
  const q=p.prod; if(!q) return null;
  const P=CIR_META.precios[pr]; let v=0;
  if(q.cu) v+=q.cu*P.cu; if(q.au) v+=q.au*P.au; if(q.ag) v+=q.ag*P.ag; if(q.lce) v+=q.lce*P.lce; if(q.mo) v+=q.mo*P.mo;
  if(q.bbld) v+=q.bbld*365*P.brent; if(q.urea) v+=q.urea*P.urea;
  v/=1e6;
  if(q.gnl) v+=q.gnl*52*P.gnl;          // Mtpa × 52 MMBtu/t × US$/MMBtu
  return v;
}
function ingresoAtr(p, pr){ const v=ingreso100(p,pr); return v==null||p.part==null ? null : v*p.part/100; }
function metVal(c, p, pr){
  if(p.m!=null) return p.m;
  if(p.part==null) return null;
  if(c.met==="ing") return ingresoAtr(p,pr);
  if(c.met==="cu") return p.prod&&p.prod.cu ? p.prod.cu*p.part/100/1000 : 0;
  if(c.met==="oz") return p.prod&&p.prod.au ? p.prod.au*p.part/100/1000 : 0;
  return null;
}
function calc(k, pr=GL.pr){
  const c=CIR_EMP[k]; if(!c.met) return null;
  const items=c.ar.map(p=>({p, v:metVal(c,p,pr), ing:ingresoAtr(p,pr), ing100:ingreso100(p,pr), kind:prodKind(p)}));
  const sum=items.reduce((s,x)=>s+(x.v||0),0);
  const base=c.base.v, hoy=c.hoy?c.hoy.v:0;
  const total=base-hoy+sum;
  items.forEach(x=>x.sh = x.v!=null&&total>0 ? x.v/total : null);
  const rigiSum=items.filter(x=>x.p.rigi&&x.p.rigi!=="no").reduce((s,x)=>s+(x.v||0),0);
  return { c, items, base, hoy, sum, total,
    hoySh: c.local ? 1 : (base>0 ? hoy/base : 0),
    proySh: c.local ? 1 : (total>0 ? sum/total : 0),
    rigiSh: total>0 ? rigiSum/total : 0,
    crec: base>0 ? total/base-1 : null };
}

// Activos de la empresa fuera de la Argentina, con su peso hoy y con los proyectos argentinos a régimen.
function mundoRows(k){
  const c=CIR_EMP[k], r=calc(k), m=(typeof CIR_MSH!=="undefined"&&CIR_MSH[k])||{};
  return (c.mundo||[]).map(([n,ll,pr,nt])=>{ const d=m[n]||null; let sh=null, shP=null;
    if(r&&d&&d.v!=null){ sh=r.base>0?d.v/r.base:null; shP=r.total>0?d.v/r.total:null; }
    return {n,ll,pr,nt,d,sh,shP}; });
}
const shTxt = x => x.d&&x.d.fuera ? "otro producto" : x.d&&x.d.con ? "con "+x.d.con : x.sh==null ? "s/d" : x.sh===0 ? "sin ingresos" : pct(x.sh, x.sh<.1?1:0)+(x.d.est?"≈":"");
// ---------- mapa del mundo ----------
const GW=1000, GH=520;
let gProj, gPath, gSvg, gRoot, gZoom, gK=1, gR0=240, gRot=[50,12,0], gPrev=null;   // globo: radio base en px, rotación [−lon, −lat]
const ICO_FULL='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
const ICO_EXIT='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
const ICO_GLOBE='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></svg>';
// Toque o clic sin arrastre: el zoom de d3 cancela el "click" ante el mínimo movimiento del dedo.
function onTap(sel, fn){
  sel.on("pointerdown.tap",function(ev){ this._tp=[ev.clientX,ev.clientY]; })
     .on("pointerup.tap",function(ev){ const s=this._tp; this._tp=null; if(!s) return;
        if(Math.hypot(ev.clientX-s[0],ev.clientY-s[1])<10){ ev.stopPropagation(); fn(ev); } });
}
function llOf(id, fb){ const a=byId[id]; if(a&&a.ll) return a.ll; if(a&&a.path) return a.path[Math.floor(a.path.length/2)]; return fb; }
// Arco por gran círculo; d = {a:[lon,lat], b:[lon,lat], t:0..1} (t < 1 mientras se dibuja la animación)
function arcGeo(d){ const e=d.t>=1?d.b:(d.ip||(d.ip=d3.geoInterpolate(d.a,d.b)))(Math.max(.001,d.t)); return {type:"LineString",coordinates:[d.a,e]}; }
const arcDat=(a,b)=>({a:[a[1],a[0]], b:[b[1],b[0]], t:1});
const gCenter=()=>[-gRot[0],-gRot[1]];
const gVis=ll=>d3.geoDistance([ll[1],ll[0]],gCenter())<Math.PI/2-.02;
function buildMap(el){
  const land=topojson.feature(MUNDO, MUNDO.objects.countries);
  // Globo terráqueo: proyección ortográfica que se gira arrastrando y se acerca con la rueda o pellizcando.
  gProj=d3.geoOrthographic().clipAngle(90).precision(.4).rotate(gRot);
  gPath=d3.geoPath(gProj);
  el.innerHTML=`<svg class="glmap" viewBox="0 0 ${GW} ${GH}" role="img" aria-label="Globo terráqueo: casas matrices de las empresas, sus otros activos y los destinos de lo que se produce en la Argentina. Arrastrá para girarlo."><defs><radialGradient id="glShade" cx="42%" cy="38%" r="62%"><stop offset="0" stop-color="#fff" stop-opacity=".10"/><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient></defs></svg>
    <div class="glzoom"><button data-gz="full" class="gzfull" aria-label="Pantalla completa" title="Pantalla completa">${ICO_FULL}</button><button data-gz="in" aria-label="Acercar" title="Acercar">+</button><button data-gz="out" aria-label="Alejar" title="Alejar">−</button><button data-gz="ar" aria-label="Ir a la Argentina" title="Ir a la Argentina" style="font-size:11px">AR</button><button data-gz="all" aria-label="Ver el globo entero" title="Ver el globo entero">${ICO_GLOBE}</button></div>
    <div class="glpop" id="glPop" hidden></div>
    <div class="glsum" id="glSum"></div>
    <p class="glhint" id="glHint">Arrastrá para girar el globo</p>`;
  gSvg=d3.select(el).select("svg");
  gRoot=gSvg.append("g");
  gRoot.append("path").datum({type:"Sphere"}).attr("class","geo sphere");
  gRoot.append("path").datum(d3.geoGraticule10()).attr("class","geo grat");
  gRoot.append("g").selectAll("path").data(land.features).join("path")
    .attr("class",d=>"geo ctry"+(d.id==="032"?" ar":"")).append("title").text(d=>d.properties.name);
  gRoot.append("circle").attr("class","shade").attr("fill","url(#glShade)");
  ["gProdArc","gCapArc","gAct","gDst","gArP","gHq","gLab"].forEach(n=>gRoot.append("g").attr("class",n));
  gPrev=d3.zoomIdentity;
  gZoom=d3.zoom().scaleExtent([1,14]).clickDistance(8)
    .on("start",ev=>{ if(ev.sourceEvent){ gSvg.interrupt("fly"); const h=document.getElementById("glHint"); if(h) h.hidden=true; gSvg.classed("drag",true); } })
    .on("end",()=>gSvg.classed("drag",false))
    .on("zoom",ev=>{
      const t=ev.transform;
      // arrastre = girar; el punto bajo el dedo sigue al dedo. Con la rueda o el pellizco sólo cambia la escala.
      if(ev.sourceEvent && Math.abs(t.k-gPrev.k)<1e-6){
        const R=gR0*t.k, dg=180/Math.PI;
        gRot=[gRot[0]+(t.x-gPrev.x)/R*dg, Math.max(-88,Math.min(88,gRot[1]-(t.y-gPrev.y)/R*dg)), 0];
      }
      gK=t.k; gPrev=t; glProject();
    });
  gSvg.call(gZoom).on("dblclick.zoom",null);
  onTap(gSvg, ()=>glPopOff());   // tocar el fondo cierra la ventanita
  el.querySelectorAll("[data-gz]").forEach(b=>b.onclick=()=>{
    const z=b.dataset.gz;
    if(z==="full") return glFull();
    if(z==="in") gSvg.transition().duration(350).call(gZoom.scaleBy,1.6);
    else if(z==="out") gSvg.transition().duration(350).call(gZoom.scaleBy,1/1.6);
    else if(z==="all") glGo([gCenter()[0],-12],1,900);
    else glGo([-65,-38],3.4,1000);
  });
  glFit();
}
// El dibujo usa píxeles reales del recuadro: el globo llena el lado corto y los marcadores miden lo mismo en cualquier pantalla.
function glFit(){
  if(!gSvg) return; const n=gSvg.node(), w=n.clientWidth, h=n.clientHeight; if(!w||!h) return;
  gR0=Math.min(w,h)/2-12; gSvg.attr("viewBox",`0 0 ${w} ${h}`); gProj.translate([w/2,h/2]); glProject();
}
// Reproyecta todo con la rotación y la escala actuales; oculta lo que queda del otro lado del globo.
function glProject(){
  if(!gProj||!gRoot) return;
  gProj.scale(gR0*gK).rotate(gRot);
  gSvg.classed("zin",gK>=2.4);   // los nombres de los proyectos argentinos aparecen al acercarse
  const [cx,cy]=gProj.translate();
  gRoot.selectAll(".geo").attr("d",d=>gPath(d));
  gRoot.select(".shade").attr("cx",cx).attr("cy",cy).attr("r",gR0*gK);
  gRoot.selectAll(".arc").attr("d",d=>gPath(arcGeo(d))||"");
  gRoot.selectAll(".sz").each(function(ll){ const on=gVis(ll); this.style.display=on?"":"none";
    if(on){ const q=gProj([ll[1],ll[0]]); this.setAttribute("transform",`translate(${q[0]},${q[1]})`); } });
}
// Vuelo de cámara: gira el globo hasta un centro [lon, lat] y ajusta el acercamiento.
// En viajes largos se aleja un poco a mitad de camino para que se entienda el recorrido.
function glGo(c, k, dur=1100){
  if(!gSvg) return;
  const c0=gCenter(), k0=gK, ip=d3.geoInterpolate(c0,c), far=Math.min(1,d3.geoDistance(c0,c)/1.4);
  gSvg.interrupt("fly").transition("fly").duration(REDUCED?0:dur).ease(d3.easeCubicInOut).tween("fly",()=>t=>{
    const p=ip(t); gRot=[-p[0],-p[1],0];
    gK=Math.max(1,(k0+(k-k0)*t)*(1-.35*far*Math.sin(Math.PI*t)));
    const z=d3.zoomIdentity.scale(gK); gSvg.node().__zoom=z; gPrev=z; glProject(); });
}
function glFull(on){
  const box=document.querySelector(".glmapbox"); if(!box) return;
  on = on==null ? !box.classList.contains("full") : on;
  if(on===box.classList.contains("full")) return;
  // El escenario tiene perspectiva 3D, que encierra a los elementos "fixed": en pantalla completa
  // el recuadro se muda al <body> y al salir vuelve a su lugar.
  if(on){ box._ph=document.createComment("glmapbox"); box.before(box._ph); document.body.appendChild(box); }
  else if(box._ph){ box._ph.replaceWith(box); box._ph=null; }
  box.classList.toggle("full",on); document.body.classList.toggle("gl-full",on);
  const b=box.querySelector(".gzfull"); b.innerHTML=on?ICO_EXIT:ICO_FULL; b.setAttribute("aria-label",on?"Salir de pantalla completa":"Pantalla completa"); b.title=b.getAttribute("aria-label");
  glPopOff(); tipOff();
  requestAnimationFrame(()=>{ glFit(); glFly(CIR_EMP[GL.sel]); });
}
addEventListener("keydown",ev=>{ if(ev.key==="Escape"){ if(document.getElementById("glPop")?.hidden===false) glPopOff(); else if(document.body.classList.contains("gl-full")) glFull(false); } });
// Ventanita fija al tocar un proyecto o una casa matriz (en el celular no hay "pasar el mouse").
function glPop(ev, html){
  const pop=document.getElementById("glPop"), box=pop.parentElement.closest(".glmapbox");
  pop.innerHTML=`<button class="x" data-pop="x" aria-label="Cerrar">×</button>${html}`; pop.hidden=false; tipOff();
  const br=box.getBoundingClientRect(), pr=pop.getBoundingClientRect();
  let x=ev.clientX-br.left+12, y=ev.clientY-br.top+12;
  if(x+pr.width>br.width-8) x=Math.max(8,ev.clientX-br.left-pr.width-12);
  if(y+pr.height>br.height-8) y=Math.max(8,ev.clientY-br.top-pr.height-12);
  pop.style.left=x+"px"; pop.style.top=y+"px";
  pop.querySelector('[data-pop="x"]').onclick=glPopOff;
  pop.querySelectorAll("[data-pk]").forEach(b=>b.onclick=()=>{ glPopOff(); glSelect(b.dataset.pk); });
  pop.querySelectorAll("[data-onmap2]").forEach(b=>b.onclick=()=>{ glFull(false); setView("map"); select(b.dataset.onmap2); });
  pop.querySelectorAll("[data-val]").forEach(b=>b.onclick=()=>{ glFull(false); valOpen(b.dataset.val); });
}
function glPopOff(){ const p=document.getElementById("glPop"); if(p) p.hidden=true; }
function projPop(ev, id, nm){
  const a=byId[id], owners=Object.keys(CIR_EMP).filter(k=>CIR_EMP[k].ar.some(p=>p.id===id));
  glPop(ev, `<b>${esc(a?a.n:nm)}</b>${a?`<span class="pp">${esc(a.prov||"")}</span>`:""}
    <p class="eyebrow" style="margin:8px 0 4px">Empresas · tocá una para ver su circuito</p>
    <div class="pbtns">${owners.map(k=>{ const pp=CIR_EMP[k].ar.find(p=>p.id===id); return `<button data-pk="${k}" aria-current="${k===GL.sel}" style="--c:${cvar(CIR_EMP[k].sec)}"><i></i>${esc(CIR_EMP[k].n)}${pp&&pp.part!=null?` <small>${nfx(pp.part,pp.part%1?1:0)}%</small>`:""}</button>`; }).join("")}</div>
    <div class="pacts">${a?`<button data-onmap2="${id}">Ver en el mapa de la Argentina</button>`:""}${CIR_VAL[id]?`<button data-val="${id}">Valuar el proyecto</button>`:""}</div>`);
}
function marker(sel, ll, cls){ // grupo en píxeles de pantalla; glProject lo ubica y lo oculta si queda del otro lado
  const g=sel.append("g").datum(ll).attr("class","sz "+(cls||""));
  if(gProj){ const q=gProj([ll[1],ll[0]]); g.attr("transform",`translate(${q[0]},${q[1]})`).style("display",gVis(ll)?null:"none"); }
  return g;
}
function drawMap(){
  const keys=glKeys();
  const sel=GL.sel, cs=CIR_EMP[sel];
  const sc=cvar(cs.sec);
  // capital: casa matriz → proyectos argentinos
  const caps=[];
  keys.forEach(k=>{ const c=CIR_EMP[k]; const seen=new Set();
    c.ar.forEach(p=>{ const ll=llOf(p.id); if(!ll||seen.has(p.id)) return; seen.add(p.id); caps.push({k,c,p,ll}); }); });
  const gC=gRoot.select(".gCapArc").html(""); let capN=0;
  if(GL.capas.cap) caps.sort((a,b)=>(a.k===sel)-(b.k===sel)).forEach(o=>{
    const dat=arcDat(o.c.hq.ll,o.ll);
    const pth=gC.append("path").datum(dat).attr("class","arc cap"+(o.k===sel?" on":"")).attr("data-k",o.k).style("--c",cvar(o.c.sec));
    if(o.k===sel && GL.anim==="sel" && !REDUCED){ dat.t=0;
      pth.transition().delay(350+capN++*90).duration(900).ease(d3.easeCubicOut)
        .tween("grow",function(){ const el=this; return t=>{ dat.t=t; el.setAttribute("d",gPath(arcGeo(dat))||""); }; }); }
    pth.attr("d",gPath(arcGeo(dat))||"");
  });
  // producto: Argentina → destinos
  const gP=gRoot.select(".gProdArc").html(""), gD=gRoot.select(".gDst").html("");
  const kindsSel=new Set(calcKinds(sel));
  if(GL.capas.prod) CIR_CADENA.forEach(cd=>{
    if(GL.sec!=="all" && (GL.sec==="mi") !== ["li","cu","au"].includes(cd.k)) return;
    const hi=kindsSel.has(cd.k);
    cd.dest.forEach(([n,ll])=>{
      gP.append("path").datum(arcDat(cd.orig,ll)).attr("class","arc prod"+(hi?" flow":"")).attr("d",d=>gPath(arcGeo(d))||"").style("stroke",PCOL[cd.k]).style("stroke-opacity",hi?.95:.35);
      const m=marker(gD,ll); m.append("circle").attr("r",3).attr("fill",PCOL[cd.k]).attr("class","gas");
      if(hi) m.append("text").attr("class","dst").attr("x",5).attr("y",3).text(n);
    });
  });
  // otros activos de la empresa elegida
  const gA=gRoot.select(".gAct").html("");
  if(GL.capas.act) mundoRows(sel).forEach(x=>{ const {n,ll,pr,nt,d}=x;
    const m=marker(gA,ll,"gact");
    m.append("path").attr("d",d3.symbol(d3.symbolDiamond,70)()).attr("class","gas").attr("fill",sc);
    const st=shTxt(x), lab=m.append("text").attr("x",7).attr("y",4).text(n.replace(/ \(.*\)$/,""));
    if(st!=="s/d"&&st!=="sin ingresos") lab.append("tspan").attr("class","shv").text(" "+st);
    m.append("circle").attr("r",11).attr("class","hit");
    const info=`<b>${esc(n)}</b><div class="r"><span>${esc(pr)}</span></div><div style="color:var(--muted);font-size:12px">${esc(nt||"")} · ${esc(cs.n)}</div>`
      + (d&&!d.fuera&&!d.con&&x.sh!=null ? `<div style="margin-top:6px;font-size:12px">Peso en ${esc(cs.n)}: <b>${pct(x.sh,1)}</b> hoy → <b>${pct(x.shP,1)}</b> con los proyectos argentinos${d.est?" (estimación)":""}</div>` : "")
      + (d ? `<div style="color:var(--muted);font-size:11px;margin-top:4px">${esc(d.t)}</div>` : `<div style="color:var(--muted);font-size:11px;margin-top:4px">La empresa no publica el dato por activo</div>`);
    m.on("mousemove",ev=>{ if(ev.pointerType!=="touch") tipOn(ev,info); }).on("mouseleave",tipOff);
    onTap(m, ev=>glPop(ev, info));
  });
  // proyectos argentinos
  const gR=gRoot.select(".gArP").html(""), rSel=calc(sel);
  const seenP=new Set();
  caps.forEach(o=>{ if(seenP.has(o.p.id)) return; seenP.add(o.p.id);
    const on=CIR_EMP[sel].ar.some(p=>p.id===o.p.id);
    const m=marker(gR,o.ll); if(on) m.append("circle").attr("r",4.2).attr("class","glpulse").style("--c",sc);
    // color y forma por sector del activo (Oil & Gas ●, minería ▲, agro ✚), para no depender sólo del color
    const as=(byId[o.p.id]||{}).s||CIR_EMP[o.k].sec;
    m.append("path").attr("d",d3.symbol(SECSYM[as]||d3.symbolCircle,on?72:46)()).attr("class","arp"+(on?" on":"")).style("--c",cvar(as));
    if(on){ const it=rSel&&rSel.items.find(x=>x.p.id===o.p.id), pp=CIR_EMP[sel].ar.find(p=>p.id===o.p.id);
      const t=m.append("text").attr("class","arlab").attr("x",7).attr("y",4).text((pp?pp.n:o.p.n).replace(/ \(.*\)$/,""));
      if(it&&it.sh) t.append("tspan").attr("class","shv").text(" "+pct(it.sh,1)); }
    m.append("circle").attr("r",12).attr("class","hit");
    m.on("mousemove",ev=>{ const a=byId[o.p.id]; const who=keys.filter(k=>CIR_EMP[k].ar.some(p=>p.id===o.p.id)).map(k=>CIR_EMP[k].n);
      tipOn(ev,`<b>${esc(a?a.n:o.p.n)}</b><div style="color:var(--muted);font-size:12px">${a?esc(a.prov):""}</div><div style="font-size:12px;margin-top:4px">${who.map(esc).join(" · ")}</div><div style="color:var(--muted);font-size:11px;margin-top:4px">Tocá para ver las empresas</div>`); })
     .on("mouseleave",tipOff);
    onTap(m, ev=>projPop(ev, o.p.id, o.p.n));
  });
  // casas matrices
  const gH=gRoot.select(".gHq").html(""), gL=gRoot.select(".gLab").html("");
  const byHq={}; keys.forEach(k=>{ const c=CIR_EMP[k]; const key=c.hq.ll.map(v=>v.toFixed(0)).join(","); (byHq[key]=byHq[key]||[]).push(k); });
  keys.forEach(k=>{ const c=CIR_EMP[k]; const on=k===sel;
    const m=marker(on?gL:gH,c.hq.ll,"hq"+(on?" on":"")); m.style("--c",cvar(c.sec)).attr("data-k",k);
    if(on) m.append("circle").attr("r",5).attr("class","glpulse");
    m.append("rect").attr("x",-4.5).attr("y",-4.5).attr("width",9).attr("height",9).attr("rx",1.5);
    if(on) m.append("text").attr("x",9).attr("y",4).style("font-weight",600).text(c.n);
    m.append("circle").attr("r",12).attr("class","hit");
    const key=c.hq.ll.map(v=>v.toFixed(0)).join(","), grp=byHq[key];
    m.on("mousemove",ev=>tipOn(ev,`<b>${esc(c.hq.c)}</b><div style="font-size:12px">${grp.map(x=>esc(CIR_EMP[x].n)).join(" · ")}</div><div style="color:var(--muted);font-size:11px;margin-top:4px">Tocá para ver la empresa</div>`))
     .on("mouseleave",tipOff);
    // varias casas matrices en la misma ciudad: se elige en la ventanita
    onTap(m, ev=>{ if(grp.length===1) return glSelect(k);
      glPop(ev, `<b>${esc(c.hq.c)}</b><p class="eyebrow" style="margin:8px 0 4px">Casas matrices en esta ciudad</p><div class="pbtns">${grp.map(x=>`<button data-pk="${x}" aria-current="${x===GL.sel}" style="--c:${cvar(CIR_EMP[x].sec)}"><i></i>${esc(CIR_EMP[x].n)}</button>`).join("")}</div>`); });
  });
  glSum();
  if(GL.anim==="sel") glFly(cs);
}
// Panel de la empresa elegida sobre el globo: peso de la Argentina y de cada activo en el mundo.
function glSum(){
  const el=document.getElementById("glSum"); if(!el) return;
  const k=GL.sel, c=CIR_EMP[k], r=calc(k), sc=cvar(c.sec), rows=mundoRows(k);
  const metN=r?(c.metN||MET[c.met].l):"";
  const dato = !r ? "" : c.local ? `Proyectos RIGI: <b>${pct(r.rigiSh)}</b> del total proyectado` : `Argentina: <b>${pct(r.hoySh,1)}</b> hoy → <b>${pct(r.proySh,1)}</b> a régimen`;
  const fly=ll=>`data-fly="${ll[0]},${ll[1]}"`;
  const arRows=(r?r.items:c.ar.map(p=>({p,kind:prodKind(p),sh:null}))).map(x=>{ const ll=llOf(x.p.id);
    return `<li><button ${ll?fly(ll):"disabled"}><i style="background:${PCOL[x.kind]}"></i><span class="n">${esc(x.p.n)}<small>${x.p.rigi&&x.p.rigi!=="no"?esc(RIGI_EST[x.p.rigi]||"RIGI"):x.p.rigi==="no"?"fuera del RIGI":""}</small></span><span class="v">${x.sh?pct(x.sh,1):"s/d"}</span></button></li>`; }).join("");
  const listed=rows.reduce((s,x)=>s+(x.sh||0),0);
  const resto = r&&!c.local&&rows.some(x=>x.sh!=null) ? Math.max(0,1-r.hoySh-listed) : null;
  const mRows=rows.map(x=>`<li><button ${fly(x.ll)}><i class="dia" style="background:${sc}"></i><span class="n">${esc(x.n)}<small>${esc(x.pr)}${x.nt?" · "+esc(x.nt):""}</small></span><span class="v">${x.sh?`${pct(x.sh,1)}${x.d.est?"≈":""}<small>→ ${pct(x.shP,1)}</small>`:esc(shTxt(x))}</span></button></li>`).join("");
  const srcs=[...new Set(rows.map(x=>x.d&&x.d.s).filter(s=>s&&SRC[s]))];
  el.style.setProperty("--c",sc);
  el.innerHTML=`<div class="gshead"><div><b><i></i>${esc(c.n)}</b><span>${esc(c.hq.c)}${dato?" · "+dato:""}</span></div>
      <button class="gsx" aria-expanded="${!!GL.sumOpen}">${GL.sumOpen?"Cerrar":"Detalle"}</button></div>
    <div class="gsbody" ${GL.sumOpen?"":"hidden"}>
      <p class="eyebrow">En la Argentina${r&&!c.local?` · hoy ${pct(r.hoySh,1)} → ${pct(r.proySh,1)}`:""}</p>
      <p class="gsn">Peso de cada proyecto en ${r?esc(metN):"la empresa"} con todo a régimen</p>
      <ul>${arRows}</ul>
      <p class="eyebrow">Resto del mundo</p>
      ${rows.length?`<p class="gsn">Peso hoy${r?` en ${esc(metN)}`:""} → con los proyectos argentinos a régimen</p><ul>${mRows}${resto!=null&&resto>.005?`<li><span class="row0"><i class="dia" style="background:var(--line)"></i><span class="n">Resto de la empresa (operaciones no listadas)</span><span class="v">${pct(resto,1)}</span></span></li>`:""}</ul>`
        :`<p class="gsn">${c.local?"Toda su actividad productiva está en la Argentina.":"Sin otros activos cargados."}</p>`}
      ${srcs.length?`<div class="glsrc">${srcs.map(s=>`<a href="${SRC[s].u}" target="_blank" rel="noopener">${esc(SRC[s].t.split(":")[0])} ↗</a>`).join("")}</div>`:""}
      ${EMP[c.emp]?`<button class="gsgo" data-cop3="${c.emp}">Ver la ficha completa en Empresas →</button>`:`<button class="gsgo" data-sumgo>Ver el detalle</button>`}
    </div>`;
  const tg=el.querySelector(".gsx"); tg.onclick=()=>{ GL.sumOpen=!GL.sumOpen; glSum(); };
  el.querySelectorAll("[data-fly]").forEach(b=>b.onclick=()=>{ const [la,lo]=b.dataset.fly.split(",").map(Number); glGo([lo,la],Math.max(gK,3.2),900); });
  el.querySelectorAll("[data-cop3]").forEach(b=>b.onclick=()=>{ glFull(false); openProfile(b.dataset.cop3); });
  if(el.querySelector("[data-sumgo]")) el.querySelector("[data-sumgo]").onclick=()=>{ glFull(false); requestAnimationFrame(()=>document.getElementById("glCard")?.scrollIntoView({behavior:REDUCED?"auto":"smooth",block:"start"})); };
}
// Vuelo de cámara: gira el globo para encuadrar casa matriz, proyectos y otros activos de la empresa elegida.
function glFly(c){
  const toP=ll=>[ll[1],ll[0]];
  const ar=c.ar.map(p=>llOf(p.id)).filter(Boolean).map(toP);
  const pts=[toP(c.hq.ll), ...ar, ...(GL.capas.act?(c.mundo||[]).map(x=>toP(x[1])):[])];
  if(!pts.length) return;
  let ctr=d3.geoCentroid({type:"MultiPoint",coordinates:pts});
  if(!isFinite(ctr[0])||!isFinite(ctr[1])) ctr=pts[0];
  let maxD=Math.max(...pts.map(p=>d3.geoDistance(ctr,p)));
  // si no entra todo en la cara visible, el centro se corre hacia los proyectos argentinos
  if(maxD>1.25 && ar.length){ const arC=d3.geoCentroid({type:"MultiPoint",coordinates:ar}); ctr=d3.geoInterpolate(arC,ctr)(.55); maxD=Math.max(...pts.map(p=>d3.geoDistance(ctr,p))); }
  const k=Math.max(1,Math.min(5, .86/Math.sin(Math.min(Math.PI/2,maxD+.08))));
  glGo(ctr,k);
}
function calcKinds(k){ return [...new Set(CIR_EMP[k].ar.map(prodKind))]; }

// ---------- secciones ----------
function glKeys(){ return Object.keys(CIR_EMP).filter(k=>GL.sec==="all"||CIR_EMP[k].sec===GL.sec); }
function rankRows(){
  const rows=glKeys().map(k=>({k,r:calc(k)})).filter(x=>x.r);
  const glob=rows.filter(x=>!x.r.c.local).sort((a,b)=>b.r.proySh-a.r.proySh);
  const loc=rows.filter(x=>x.r.c.local).sort((a,b)=>b.r.rigiSh-a.r.rigiSh);
  let ri=0; const row=(k,r,h,p,lab)=>`<button class="glrank" data-gk="${k}" aria-current="${k===GL.sel}" style="--c:${cvar(r.c.sec)};--i:${ri++}">
      <span class="nm"><i></i>${esc(r.c.n)}</span>
      <span class="trk"><span class="b h" style="width:${Math.max(.4,h*100)}%"></span><span class="b p" style="width:${Math.max(.4,p*100)}%"></span></span>
      <span class="v">${lab}</span></button>`;
  return `<div class="glsec"><h2>Peso de la Argentina en cada empresa</h2>
    <p class="note">Empresas globales: qué parte de su negocio es argentino hoy y cuánto sería con sus proyectos a régimen (${esc(CIR_META.precios[GL.pr].n.toLowerCase())}). Tocá una para ver el detalle.</p>
    <div class="glkey"><span><i style="background:color-mix(in srgb,var(--ink) 30%,var(--panel))"></i>Hoy</span><span><i style="background:var(--ink)"></i>Con los proyectos a régimen</span></div>
    <div class="gllist">${glob.map(({k,r})=>row(k,r,r.hoySh,r.proySh,`${pct(r.hoySh)} → <b>${pct(r.proySh)}</b>`)).join("")}</div>
    ${loc.length?`<p class="note" style="margin-top:6px">Empresas argentinas o de un solo país: la Argentina ya es todo su negocio. La barra muestra cuánto pesarían sus proyectos RIGI en los ingresos (o la producción) proyectados.</p>
    <div class="gllist">${loc.map(({k,r})=>row(k,r,0,r.rigiSh,`RIGI <b>${pct(r.rigiSh)}</b>`)).join("")}</div>`:""}
  </div>`;
}
function stackBar(r){
  const segs=r.items.filter(x=>x.sh);
  const rest=Math.max(0,1-segs.reduce((s,x)=>s+x.sh,0));
  return `<div class="glstack" role="img" aria-label="Composición del total proyectado">${segs.map(x=>`<i style="width:${x.sh*100}%;background:${PCOL[x.kind]}" data-tip="${esc(x.p.n)}: ${pct(x.sh,1)}"></i>`).join("")}${rest>0.001?`<i class="rest" style="width:${rest*100}%" data-tip="Resto de la empresa: ${pct(rest,1)}"></i>`:""}</div>
    <div class="glsl">${segs.map(x=>`<span><i style="background:${PCOL[x.kind]}"></i>${esc(x.p.n)} · ${pct(x.sh,1)}</span>`).join("")}${rest>0.001?`<span><i style="background:color-mix(in srgb,var(--ink) 12%,var(--panel))"></i>Resto · ${pct(rest,1)}</span>`:""}</div>`;
}
function volTxt(p){
  const q=p.prod; if(!q) return p.m!=null?"":"s/d";
  const out=[];
  if(q.cu) out.push(nfx(q.cu/1000)+" kt Cu"); if(q.lce) out.push(nfx(q.lce/1000,1).replace(",0","")+" kt LCE"); if(q.au) out.push(nfx(q.au/1000)+" koz Au");
  if(q.ag) out.push(nfx(q.ag/1e6,1)+" Moz Ag"); if(q.mo) out.push(nfx(q.mo/1000,1)+" kt Mo"); if(q.bbld) out.push(nfx(q.bbld/1000)+" mil bbl/d");
  if(q.gnl) out.push(nfx(q.gnl,2)+" Mtpa GNL"); if(q.urea) out.push(nfx(q.urea/1e6,2)+" Mt urea");
  return out.join(" · ");
}
const fmtMet = (v,met)=> v==null?"–": met==="bk"? "US$ "+nfx(v,1)+" mil M" : met==="ing" ? "US$ "+nfx(v)+" M" : nfx(v)+" "+MET[met].u;
function card(k){
  const c=CIR_EMP[k], r=calc(k), sc=cvar(c.sec);
  const E=x=>x?EST:"";
  const srcs=[...new Set([c.base&&c.base.s, c.hoy&&c.hoy.s, c.meta&&c.meta.s, ...c.ar.map(p=>p.s), ...(c.fuentes||[])].filter(x=>x&&SRC[x]))];
  const emp=EMP[c.emp];
  let kp="";
  if(r){
    const metN=c.metN||MET[c.met].l;
    kp = c.local
      ? `<div class="glkpis"><div>${c.localT?`<b>AR</b><span>${esc(c.localT)}</span>`:`<b>100%</b><span>de su negocio está en la Argentina</span>`}</div>
          <div><b style="color:${sc}">${pct(r.rigiSh)}</b><span>pesarían sus proyectos RIGI en el total proyectado</span></div>
          <div><b>${r.crec!=null?(r.crec>=0?"+":"")+pct(r.crec):"–"}</b><span>crecimiento sobre la base (${esc(metN)})</span></div></div>`
      : `<div class="glkpis"><div><b>${pct(r.hoySh,1)}</b><span>Argentina hoy (${esc(metN)}, ${esc(c.base.per)})${E(c.hoy&&c.hoy.est)}</span></div>
          <div><b style="color:${sc}">${pct(r.proySh,1)}</b><span>Argentina con los proyectos a régimen</span></div>
          <div><b>${fmtMet(r.sum,c.met)}</b><span>aporte argentino a régimen${c.met==="ing"?" por año":""}</span></div></div>`;
  }
  const meta = c.meta ? (()=>{ const s=r.sum/c.meta.v; return `<p class="note" style="margin:0">${esc(c.meta.t)}: los proyectos argentinos serían el <b>${pct(s)}</b> de esa meta.</p>`; })() : "";
  const tab = `<div class="glproj"><p class="eyebrow">Proyectos en la Argentina · ingreso atribuible por año y peso en el total proyectado</p>
    ${(r?r.items:c.ar.map(p=>({p,ing:ingresoAtr(p,GL.pr),ing100:ingreso100(p,GL.pr),kind:prodKind(p)}))).map(x=>{ const p=x.p, a=byId[p.id];
      const ingTxt = x.ing!=null ? `US$ ${nfx(x.ing)} M` : p.m!=null&&c.met==="bk" ? `US$ ${nfx(p.m*1000/20)} M EBITDA` : x.v!=null ? fmtMet(x.v,c.met) : x.ing100!=null ? `<span title="Proyecto completo; participación no informada">100%: US$ ${nfx(x.ing100)} M</span>` : "s/d";
      const det=[p.part==null?"participación s/d":"participación "+nfx(p.part,p.part%1?1:0)+"%", volTxt(p)&&volTxt(p)!=="s/d"?"a régimen (100%): "+volTxt(p):"", esc(p.t||""), p.ini?"arranque "+p.ini:""].filter(Boolean).join(" · ");
      return `<div class="gp"><div class="gph"><i style="background:${PCOL[x.kind]}"></i>
          <span class="gpn">${a?`<button data-onmap2="${p.id}" title="Ver en el mapa de la Argentina">${esc(p.n)}</button>`:esc(p.n)}${E(p.est)} <span class="rigipill ${p.rigi||""}">${p.rigi==="no"?"fuera del RIGI":RIGI_EST[p.rigi]||"–"}</span></span>
          ${CIR_VAL[p.id]?`<button class="chip vbtn" data-val="${p.id}" title="Abrir el laboratorio de valuación">Valuar</button>`:""}<span class="gpv">${ingTxt}${r&&x.sh!=null?` · <b>${pct(x.sh,1)}</b>`:""}</span></div>
        <div class="gpd">${det}</div></div>`; }).join("")}
  </div>`;
  return `<div class="glcard" style="--c:${sc}">
    <div><p class="eyebrow">${c.sec==="mi"?"Minería":"Energía"} · casa matriz: ${esc(c.hq.c)}</p><h3>${esc(c.n)}</h3>
      <p class="sub" style="margin:6px 0 0">${esc(c.perfil||"")}</p>
      </div>
    ${kp}
    ${(()=>{ const hr=hoyRows(k); if(!hr) return ""; const top=hr.filter(x=>!x.rest&&x.v>0).slice(0,4); return top.length?`<p class="note" style="margin:0"><b>Dónde produce hoy:</b> ${top.map(x=>`${esc(x.n)} ${pct(x.sh,x.sh<.1?1:0)}`).join(" · ")}</p>`:""; })()}
    ${r&&!c.local?stackBar(r):r&&c.local&&r.items.some(x=>x.sh)?stackBar(r):""}
    ${r?`<p class="note" style="margin:0">Base: ${fmtMet(r.base,c.met)} (${esc(c.base.per)})${E(c.base.est)}. ${c.hoy&&c.hoy.t?`Hoy en la Argentina: ${fmtMet(r.hoy,c.met)} — ${esc(c.hoy.t)}${E(c.hoy.est)}.`:""}</p>`:`<p class="note" style="margin:0">Sin cifras públicas suficientes para calcular su peso: se muestran los proyectos y el contexto.</p>`}
    ${meta}
    ${tab}
    ${emp?`<div class="glgo"><button class="gofull" data-cop3="${c.emp}">Ver la ficha completa en Empresas →</button><span>Situación actual por mina, socios y evolución año por año</span></div>`:""}
  </div>`;
}
// ============================================================
// FICHA UNIFICADA DE EMPRESA (la usan «Empresas», el mapa argentino y el globo)
// situación actual · participaciones · evolución proyectada año por año
// ============================================================
const cirKeyOf = k => CIR_EMP[k] ? k : Object.keys(CIR_EMP).find(x=>CIR_EMP[x].emp===k) || null;
// Socios de un proyecto con su %: sale de las carteras de todas las empresas cargadas en el circuito.
function partnersOf(id){
  const m=new Map();
  Object.entries(CIR_EMP).forEach(([ck,c])=>{ if(c.met==="bk") return;   // Golar: % de los buques, no del proyecto
    c.ar.filter(p=>p.id===id&&p.part!=null).forEach(p=>{ const e=c.emp||ck; if(!m.has(e)||m.get(e)<p.part) m.set(e,p.part); }); });
  const a=byId[id]; let out=[...m].map(([e,part])=>({e,part,n:(EMP[e]||{n:CIR_EMP[e]?CIR_EMP[e].n:e}).n}));
  const sum=out.reduce((s,x)=>s+x.part,0);
  if(sum>100.5) out=out.sort((x,y)=>y.part-x.part).slice(0,1);
  if(a) a.emp.forEach(([e])=>{ if(!out.some(x=>x.e===e)) out.push({e,part:null,n:EMP[e]?EMP[e].n:e}); });
  return out.sort((x,y)=>(y.part||0)-(x.part||0));
}
// Activos de la empresa hoy (mundo + Argentina), con su peso en la base.
function hoyRows(k){
  const c=CIR_EMP[k], r=calc(k); if(!r||r.base<=0||c.local) return null;
  const rows=mundoRows(k).filter(x=>x.d&&x.d.v!=null&&!x.d.fuera).map(x=>({n:x.n,v:x.d.v,sh:x.d.v/r.base,t:x.d.t||x.nt||x.pr,est:x.d.est,ar:false}));
  const cero=rows.filter(x=>x.v===0).map(x=>x.n);
  for(let i=rows.length-1;i>=0;i--) if(rows[i].v===0) rows.splice(i,1);
  rows.cero=cero;
  rows.push({n:"Argentina",v:r.hoy,sh:r.hoy/r.base,t:c.hoy&&c.hoy.t||"",est:c.hoy&&c.hoy.est,ar:true});
  const listed=rows.reduce((s,x)=>s+x.v,0);
  if(r.base-listed>r.base*.005) rows.push({n:"Resto de la empresa",v:r.base-listed,sh:(r.base-listed)/r.base,t:"Operaciones no listadas por separado",rest:true});
  const out=rows.sort((x,y)=>(x.rest?1:0)-(y.rest?1:0)||y.v-x.v); out.cero=cero; return out;
}
// Columnas del gráfico de evolución: hoy, cada año en que arranca un proyecto nuevo, y todo a régimen.
function evolCols(k){
  const c=CIR_EMP[k], r=calc(k); if(!r||r.total<=0) return null;
  const Y0=2025, rest=Math.max(0,r.base-r.hoy);
  const nuevos=r.items.filter(x=>x.p.ini>Y0&&x.v>0).sort((a,b)=>a.p.ini-b.p.ini);
  const viejos=r.items.filter(x=>!(x.p.ini>Y0)&&x.v>0);
  const share=ar=>c.local ? null : ar/(rest+ar);
  const cols=[{l:"Hoy",sub:c.base.per,segs:[{n:c.local?"Negocio actual":"Resto de la empresa",v:rest,cls:"rest"},{n:"Argentina hoy",v:r.hoy,cls:"arhoy"}]}];
  [...new Set(nuevos.map(x=>x.p.ini))].filter(y=>y<=2040).forEach(y=>{
    const xs=nuevos.filter(x=>x.p.ini<=y);
    cols.push({l:String(y),segs:[{n:c.local?"Negocio actual":"Resto de la empresa",v:rest,cls:"rest"},{n:"Argentina hoy",v:r.hoy,cls:"arhoy"},...xs.map(x=>({n:x.p.n,v:x.v,kind:x.kind}))]});
  });
  cols.push({l:"A régimen",sub:"todo",segs:[{n:c.local?"Negocio actual":"Resto de la empresa",v:rest,cls:"rest"},...viejos.map(x=>({n:x.p.n+" (en operación)",v:x.v,cls:"arhoy"})),...nuevos.map(x=>({n:x.p.n,v:x.v,kind:x.kind}))]});
  cols.forEach(col=>{ col.tot=col.segs.reduce((s,x)=>s+(x.v||0),0); const ar=col.tot-rest; col.sh=share(ar); col.crec=r.base>0?col.tot/r.base-1:null; });
  return {cols, r, c};
}
function evolSVG(k){
  const E=evolCols(k); if(!E) return "";
  const {c}=E;
  // empresas globales: se dibuja sólo el aporte argentino (el resto haría invisibles las barras); arriba, su peso en el total
  const cols = c.local ? E.cols : E.cols.map(col=>({...col, segs:col.segs.filter(x=>x.cls!=="rest"), tot:col.segs.filter(x=>x.cls!=="rest").reduce((s,x)=>s+(x.v||0),0)}));
  const W=640, H=230, m={t:26,r:8,b:34,l:8}, n=cols.length;
  const bw=Math.min(72,(W-m.l-m.r)/n*.62), step=(W-m.l-m.r)/n, mx=Math.max(...cols.map(x=>x.tot))||1;
  const y=v=>(H-m.t-m.b)*v/mx;
  const bars=cols.map((col,i)=>{ let acc=0; const x=m.l+step*i+(step-bw)/2;
    const rects=col.segs.filter(s=>s.v>0).map(s=>{ const h=y(s.v), yy=H-m.b-y(acc)-h; acc+=s.v;
      const fill=s.cls==="rest"?"color-mix(in srgb,var(--ink) 12%,var(--panel))":s.cls==="arhoy"?"color-mix(in srgb,var(--c) 55%,var(--panel))":PCOL[s.kind];
      return `<rect x="${x}" y="${yy}" width="${bw}" height="${Math.max(.5,h)}" fill="${fill}" data-tip="${esc(s.n)}: ${esc(fmtMet(s.v,c.met))}"/>`; }).join("");
    const lab = col.sh!=null ? pct(col.sh,1) : col.crec!=null ? (i===0?"base":(col.crec>=0?"+":"")+pct(col.crec)) : "";
    return `${rects}<text x="${x+bw/2}" y="${H-m.b-y(col.tot)-8}" text-anchor="middle" class="ev-v">${lab}</text>
      <text x="${x+bw/2}" y="${H-m.b+15}" text-anchor="middle" class="ev-l">${esc(col.l)}</text>${col.sub?`<text x="${x+bw/2}" y="${H-m.b+28}" text-anchor="middle" class="ev-s">${esc(col.sub)}</text>`:""}`; }).join("");
  return `<svg class="evol" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución proyectada">${bars}<line x1="${m.l}" x2="${W-m.r}" y1="${H-m.b}" y2="${H-m.b}" stroke="var(--line)"/></svg>`;
}
// Resumen corto para el mapa (tooltip, panel del globo y cajón del mapa argentino).
function coResumenHTML(k, opt={}){
  const ck=cirKeyOf(k), e=EMP[k];
  const xs=ALL.filter(a=>a.emp.some(([x])=>x===k));
  const op=xs.filter(a=>a.st==="op").length, rg=xs.filter(a=>a.rigi).length;
  let h="";
  if(ck){ const c=CIR_EMP[ck], r=calc(ck), hr=hoyRows(ck);
    if(r&&!c.local) h+=`<div class="r"><span>Argentina en su negocio</span><em>${pct(r.hoySh,1)} hoy → <b>${pct(r.proySh,1)}</b></em></div>`;
    else if(r&&c.local) h+=`<div class="r"><span>Proyectos RIGI en su total</span><em><b>${pct(r.rigiSh)}</b></em></div>`;
    if(hr){ const top=hr.filter(x=>!x.rest&&x.v>0).slice(0,opt.n||3); if(top.length) h+=`<div class="r"><span>Principales hoy</span><em>${top.map(x=>`${esc(x.n)} ${pct(x.sh)}`).join(" · ")}</em></div>`; }
  }
  if(e&&(e.pq&&e.pq.act)) h+=`<div style="color:var(--muted);margin-top:3px">${esc(e.pq.act.t)}</div>`;
  else if(e&&e.pqo) h+=`<div style="color:var(--muted);margin-top:3px">${esc(e.pqo.t)}</div>`;
  h+=`<div class="r"><span>En el mapa</span><em>${xs.length} activos · ${op} en operación${rg?` · ${rg} RIGI`:""}</em></div>`;
  return h;
}
window.coResumenHTML=coResumenHTML;
// Secciones de la ficha completa en «Empresas».
function coGlobalHTML(k){
  const ck=cirKeyOf(k);
  const xsAr=ALL.filter(a=>a.emp.some(([x])=>x===k));
  // participaciones: todos los proyectos argentinos de la empresa, con socios y %
  const ids=[...new Set([...(ck?CIR_EMP[ck].ar.map(p=>p.id):[]), ...xsAr.filter(a=>a.s==="mi"||a.rigi).map(a=>a.id)])].filter(id=>byId[id]);
  const partRows=ids.map(id=>{ const a=byId[id], ps=partnersOf(id), mine=ps.find(x=>x.e===k);
    const known=ps.filter(x=>x.part!=null).reduce((s,x)=>s+x.part,0);
    const segs=ps.filter(x=>x.part!=null).map((x,i)=>`<i style="width:${x.part}%;background:${x.e===k?"var(--c)":`color-mix(in srgb,var(--ink) ${30-i*6}%,var(--panel))`}" data-tip="${esc(x.n)}: ${nfx(x.part,x.part%1?1:0)}%"></i>`).join("")+(known<99.5?`<i class="rest" style="width:${100-known}%" data-tip="${known?"Resto / sin dato":"Participaciones sin dato"}"></i>`:"");
    const hoy=a.pq&&(a.pq.of||a.pq.act), meta=a.pq&&a.pq.meta;
    return `<div class="pt-row"><div class="pt-h"><button data-onmap="${id}">${esc(a.n)}</button><span class="pill"><span class="dot ${a.st}" style="width:8px;height:8px;border-radius:50%"></span>${ESTADO[a.st]}</span>
        <b class="pt-p">${mine&&mine.part!=null?nfx(mine.part,mine.part%1?1:0)+"%":"s/d"}</b></div>
      ${known>0?`<div class="glstack pt-bar">${segs}</div>`:""}
      <div class="pt-s">${ps.map(x=>`<span ${x.e===k?'class="me"':""}>${x.e!==k&&EMP[x.e]?`<button data-cop2="${x.e}">${esc(x.n)}</button>`:esc(x.n)}${x.part!=null?" "+nfx(x.part,x.part%1?1:0)+"%":""}</span>`).join("")}</div>
      ${hoy||meta?`<dl class="pq">${hoy?`<dt>Hoy</dt><dd>${esc(hoy.t)}</dd>`:""}${meta?`<dt>Objetivo</dt><dd>${esc(meta.t)}</dd>`:""}</dl>`:""}</div>`; }).join("");
  if(!ck) return {hoy:"", part: partRows?`<div class="proyblock"><p class="eyebrow">Participaciones en proyectos argentinos</p>${partRows}</div>`:"", proy:""};
  const c=CIR_EMP[ck], r=calc(ck), hr=hoyRows(ck), metN=r?(c.metN||MET[c.met].l):"";
  const E1=x=>x?EST:"";
  // 1. situación actual
  let hoy="";
  if(hr){ const mx=Math.max(...hr.map(x=>x.v))||1;
    hoy=`<div class="proyblock"><p class="eyebrow">Situación actual · dónde genera su negocio (${esc(metN)}, ${esc(c.base.per)})</p>
      <p class="note" style="margin:0">Base: ${fmtMet(r.base,c.met)}${E1(c.base.est)}. ${c.local?"Toda su actividad está en la Argentina.":`La Argentina aporta hoy el <b>${pct(r.hoySh,1)}</b>${E1(c.hoy&&c.hoy.est)}.`}</p>
      <div class="hoybars">${hr.map(x=>`<div class="hb${x.ar?" ar":""}${x.rest?" rest":""}" title="${esc(x.t||"")}"><span class="n">${esc(x.n)}${x.est?" ≈":""}</span><span class="tr"><i style="width:${Math.max(.5,x.v/mx*100)}%"></i></span><span class="v">${pct(x.sh,x.sh<.1?1:0)}<small>${fmtMet(x.v,c.met)}</small></span></div>`).join("")}</div>
      ${hr.cero&&hr.cero.length?`<p class="note" style="margin:0">Sin ${c.met==="ing"?"ingresos":"producción"} todavía (en desarrollo o arranque): ${hr.cero.map(esc).join(", ")}.</p>`:""}</div>`;
  } else if(c.mundo&&c.mundo.length){
    hoy=`<div class="proyblock"><p class="eyebrow">Situación actual · otros activos en el mundo</p><div class="glmundo">${c.mundo.map(([n,,pr,nt])=>`<span><b>${esc(n)}</b> · ${esc(pr)}${nt?" · "+esc(nt):""}</span>`).join("")}</div></div>`;
  }
  // 3. proyección
  let proy="";
  if(r){ const P=CIR_META.precios;
    const kp = c.local
      ? `<div class="glkpis"><div><b>${pct(r.rigiSh)}</b><span>pesarían sus proyectos RIGI en el total a régimen</span></div><div><b>${r.crec!=null?(r.crec>=0?"+":"")+pct(r.crec):"–"}</b><span>crecimiento sobre la base</span></div><div><b>${fmtMet(r.sum,c.met)}</b><span>aporte de los proyectos a régimen</span></div></div>`
      : `<div class="glkpis"><div><b>${pct(r.hoySh,1)}</b><span>Argentina hoy</span></div><div><b style="color:var(--c)">${pct(r.proySh,1)}</b><span>Argentina con todo a régimen</span></div><div><b>${fmtMet(r.sum,c.met)}</b><span>aporte argentino a régimen${c.met==="ing"?" por año":""}</span></div></div>`;
    proy=`<div class="proyblock"><div class="evhead"><p class="eyebrow">Proyección · ${c.local?"peso de los proyectos":"peso de la Argentina"} año por año</p>
        ${c.met!=="ing"?"":`<div class="seg" role="group" aria-label="Precios de referencia">${Object.entries(P).map(([pk,p])=>`<button data-ppr="${pk}" aria-pressed="${GL.pr===pk}" title="${esc(p.t)}">${esc(p.n)}</button>`).join("")}</div>`}</div>
      ${kp}${evolSVG(ck)}
      <div class="glsl">${c.local?`<span><i style="background:color-mix(in srgb,var(--ink) 12%,var(--panel))"></i>Negocio actual</span>`:""}<span><i style="background:color-mix(in srgb,var(--c) 55%,var(--panel))"></i>Argentina hoy / en operación</span>${[...new Set(r.items.map(x=>x.kind))].map(kd=>`<span><i style="background:${PCOL[kd]}"></i>${esc(PNOM(kd))} (proyectos nuevos)</span>`).join("")}</div>
      <p class="note" style="margin:0">Cada barra suma los proyectos desde el año de arranque que informa la fuente, como si llegaran a régimen ese año (en la práctica tardan 2 a 4 años). La última barra es el cálculo con todo a régimen. El resto de la empresa queda fijo en su último año: mide escala, no es un pronóstico. ${c.local?"Arriba de cada barra: crecimiento sobre la base.":`Las barras muestran sólo el aporte argentino (${esc(metN)}); arriba, el peso de la Argentina en el total de la empresa.`}</p>
      ${c.meta?`<p class="note" style="margin:0">${esc(c.meta.t)}: los proyectos argentinos serían el <b>${pct(r.sum/c.meta.v)}</b> de esa meta.</p>`:""}
      ${CIR_COSTO[ck]?(()=>{ const co=CIR_COSTO[ck]; return `<p class="note" style="margin:0">Costo de producción oficial: <b>US$ ${nfx(co.v,co.v<100?2:0)} ${esc(co.u.replace("US$",""))}</b> — ${esc(co.t)}. <a href="${SRC[co.s].u}" target="_blank" rel="noopener">Fuente ↗</a></p>`; })():""}
      ${c.claves&&c.claves.length?`<ul class="glclaves">${c.claves.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`:""}
      ${c.ar.some(p=>CIR_VAL[p.id])?`<div class="links">${[...new Set(c.ar.filter(p=>CIR_VAL[p.id]).map(p=>p.id))].map(id=>`<button data-val2="${id}">Valuar ${esc((c.ar.find(p=>p.id===id)||{}).n)} →</button>`).join("")}</div>`:""}
    </div>`;
  } else if(c.ar.length){
    proy=`<div class="proyblock"><p class="eyebrow">Proyección · cronograma de sus proyectos</p><ul class="proy">${c.ar.map(p=>`<li><b>${esc(p.n)}</b>${p.ini?` · arranque ${p.ini}`:""}${p.rigi?` · ${p.rigi==="no"?"fuera del RIGI":"RIGI "+(RIGI_EST[p.rigi]||"").toLowerCase()}`:""}${p.t?` — ${esc(p.t)}`:""}</li>`).join("")}</ul><p class="note" style="margin:0">Sin cifras públicas suficientes para calcular el peso de la Argentina en la empresa.</p></div>`;
  }
  const part=partRows?`<div class="proyblock"><p class="eyebrow">Participaciones en la Argentina · su % y el de los socios</p>${partRows}</div>`:"";
  const srcs=[...new Set([c.base&&c.base.s, c.hoy&&c.hoy.s, c.meta&&c.meta.s, ...c.ar.map(p=>p.s), ...(c.fuentes||[]), ...Object.values((typeof CIR_MSH!=="undefined"&&CIR_MSH[ck])||{}).map(d=>d.s)].filter(x=>x&&SRC[x]))];
  return {hoy, part, proy, srcs, anual:anualHTML(ck), valor:valorHTML(ck,k)};
}
window.coGlobalHTML=coGlobalHTML;

// ---------- Ficha de empresa: proyección año por año y valor de los proyectos ----------
// Estado propio de la ficha: tasa de descuento elegida y cómo se abre el gráfico anual.
const COV = { r:8, modo:"com" };
window.COV = COV;
const AN_Y0 = 2025, AN_Y1 = 2035;
// Factor de producción de cada proyecto en un año (0 a 1 de su régimen).
function anFactor(p, y){
  const v=CIR_VAL[p.id];
  if(v&&v.perfil){ const q={}; v.perfil.forEach(([y0,n,qq])=>{ for(let i=0;i<n;i++) q[y0+i]=qq; }); const mx=Math.max(...v.perfil.map(x=>x[2]))||1; return Math.min(1,(q[y]||0)/mx); }
  if(!p.ini||y<p.ini) return 0;
  return Math.min(1,(y-p.ini+1)/3);   // rampa supuesta de 3 años
}
function anSeries(ck){
  const c=CIR_EMP[ck], r=calc(ck); if(!r||r.total<=0) return null;
  const its=r.items.filter(x=>x.v>0);
  const viejos=its.filter(x=>!(x.p.ini>AN_Y0)&&!(CIR_VAL[x.p.id]&&CIR_VAL[x.p.id].perfil)), nuevos=its.filter(x=>!viejos.includes(x));
  const sumOld=viejos.reduce((s,x)=>s+x.v,0), hoy=Math.min(r.hoy,sumOld||r.hoy);
  const rest=Math.max(0,r.base-r.hoy);
  const years=d3.range(AN_Y0,AN_Y1+1).map(y=>{
    const old=sumOld>0 ? hoy+(sumOld-hoy)*Math.min(1,(y-AN_Y0)/3) : 0;
    const segs=[...viejos.map(x=>({n:x.p.n,kind:x.kind,v:x.v*old/sumOld,old:true})), ...nuevos.map(x=>({n:x.p.n,kind:x.kind,v:x.v*anFactor(x.p,y)}))];
    if(!sumOld&&r.hoy>0) segs.unshift({n:"Argentina hoy",kind:null,v:r.hoy,old:true});
    const ar=segs.reduce((s,x)=>s+x.v,0);
    return {y, segs, ar, sh: c.local?null:ar/(rest+ar)};
  });
  return {c, r, rest, years};
}
function anualHTML(ck){
  if(!ck) return "";
  const S=anSeries(ck); if(!S) return "";
  const {c,r,rest,years}=S, P=CIR_META.precios;
  const modo=COV.modo;
  // claves de apilado: por commodity o por proyecto
  const keyOf=s=> modo==="com" ? (s.kind||"_hoy") : s.n;
  const keys=[]; years.forEach(Y=>Y.segs.forEach(s=>{ const k=keyOf(s); if(s.v>0&&!keys.includes(k)) keys.push(k); }));
  const kinds={}; years.forEach(Y=>Y.segs.forEach(s=>{ kinds[keyOf(s)]=s.kind; }));
  const sameKind={}; keys.forEach(k=>{ const kd=kinds[k]||"_"; (sameKind[kd]=sameKind[kd]||[]).push(k); });
  const colOf=k=>{ if(k==="_hoy") return "color-mix(in srgb,var(--c) 55%,var(--panel))"; const kd=kinds[k];
    if(modo==="com") return PCOL[kd]||"var(--muted)";
    const arr=sameKind[kd||"_"], i=arr.indexOf(k); return `color-mix(in srgb,${PCOL[kd]||"var(--ink)"} ${100-i*Math.min(25,60/arr.length)}%,var(--panel))`; };
  const nameOf=k=> k==="_hoy" ? "Argentina hoy" : modo==="com" ? PNOM(k) : k;
  const showRest=c.local&&rest>0;
  const tot=Y=>Y.ar+(showRest?rest:0);
  const W=660,H=240,m={t:24,r:8,b:24,l:8}, n=years.length, step=(W-m.l-m.r)/n, bw=step*.68, mx=Math.max(...years.map(tot))||1;
  const yS=v=>(H-m.t-m.b)*v/mx;
  const bars=years.map((Y,i)=>{ let acc=0; const x=m.l+step*i+(step-bw)/2; const agg={};
    Y.segs.forEach(s=>{ const k=keyOf(s); agg[k]=(agg[k]||0)+s.v; });
    const stack=(showRest?[["_rest",rest]]:[]).concat(keys.filter(k=>agg[k]>0).map(k=>[k,agg[k]]));
    const rects=stack.map(([k,v])=>{ const h=yS(v), yy=H-m.b-yS(acc)-h; acc+=v;
      const fill=k==="_rest"?"color-mix(in srgb,var(--ink) 12%,var(--panel))":colOf(k);
      return `<rect x="${x}" y="${yy}" width="${bw}" height="${Math.max(.5,h)}" fill="${fill}" data-tip="${Y.y} · ${esc(k==="_rest"?"Negocio actual":nameOf(k))}: ${esc(fmtMet(v,c.met))}"/>`; }).join("");
    const lab = Y.sh!=null ? pct(Y.sh,Y.sh<.1?1:0) : (i===0||i===n-1||i%2===0) ? fMc(tot(Y)) : "";
    return `${rects}<text x="${x+bw/2}" y="${H-m.b-yS(tot(Y))-7}" text-anchor="middle" class="ev-v" style="font-size:10.5px">${lab}</text><text x="${x+bw/2}" y="${H-m.b+15}" text-anchor="middle" class="ev-l" style="font-size:11px">${Y.y}</text>`; }).join("");
  const metN = c.met==="ing" ? "Ingresos anuales (US$ M)" : (c.metN||MET[c.met].l);
  const last=years[years.length-1], first=years[0];
  return `<div class="proyblock"><div class="evhead"><p class="eyebrow">Año por año · ${esc(metN)}, ${AN_Y0}–${AN_Y1}</p>
      <div class="evctl"><div class="seg" role="group" aria-label="Abrir por"><button data-anm="com" aria-pressed="${modo==="com"}">Por commodity</button><button data-anm="proy" aria-pressed="${modo==="proy"}">Por proyecto</button></div>
      ${c.met!=="ing"?"":`<div class="seg" role="group" aria-label="Precios de referencia">${Object.entries(P).map(([pk,p])=>`<button data-ppr="${pk}" aria-pressed="${GL.pr===pk}" title="${esc(p.t)}">${esc(p.n)}</button>`).join("")}</div>`}</div></div>
    <svg class="evol" viewBox="0 0 ${W} ${H}" role="img" aria-label="Proyección anual">${bars}<line x1="${m.l}" x2="${W-m.r}" y1="${H-m.b}" y2="${H-m.b}" stroke="var(--line)"/></svg>
    <div class="glsl">${showRest?`<span><i style="background:color-mix(in srgb,var(--ink) 12%,var(--panel))"></i>Negocio actual</span>`:""}${keys.map(k=>`<span><i style="background:${colOf(k)}"></i>${esc(nameOf(k))}</span>`).join("")}</div>
    <p class="note" style="margin:0">${c.local?`De ${fmtMet(tot(first),c.met)} en ${AN_Y0} a <b>${fmtMet(tot(last),c.met)}</b> en ${AN_Y1}. Arriba de las barras: el total del año.`:`Sólo el aporte argentino; arriba de cada barra, su peso en el total de la empresa (el resto queda fijo en su último año).`} Los proyectos con estudio publicado siguen su perfil de producción; el resto sube en 3 años desde su arranque (supuesto). ${c.met==="ing"?"Cambiar el precio mueve los ingresos, no la producción.":""}</p></div>`;
}
// Valor actual neto atribuible de los proyectos valuables, contra la capitalización.
function valorHTML(ck, k){
  if(!ck) return "";
  const ids=valIdsOf(ck); if(!ids.length) return "";
  const P=CIR_META.precios, TASAS=[5,8,10,12];
  const partOf=id=>{ const v=CIR_VAL[id], e=v.emp.find(([x])=>x===ck); if(e) return e[1]; const p=CIR_EMP[ck].ar.find(p=>p.id===id); return p&&p.part!=null?p.part:null; };
  const run=(id,r,pr)=>{ const v=CIR_VAL[id], save=GL.pr; GL.pr=pr; const m=valModel(v,{p:valPrecioEsc(v,pr),r,capexF:100,costF:100,tax:VL.tax}); GL.pr=save; return m; };
  const rows=ids.map(id=>{ const v=CIR_VAL[id], part=partOf(id), m=run(id,COV.r,GL.pr); return {id, v, part, m, atr:part!=null?m.van*part/100:null}; });
  const tot=rows.reduce((s,x)=>s+(x.atr||0),0);
  const mk=typeof MK!=="undefined"&&MK[k]; const capEst=!(mk&&mk.cap)&&ck==="mcewen", cap=(mk&&mk.cap)||(capEst?1200:null);
  const grid=Object.keys(P).map(pr=>({pr, vals:TASAS.map(t=>ids.reduce((s,id)=>{ const pa=partOf(id); return s+(pa!=null?run(id,t,pr).van*pa/100:0); },0))}));
  const cell=x=>`<td class="${x>=0?"pos":"neg"}">${fMc(x)}${cap?`<small>${pct(x/cap)}</small>`:""}</td>`;
  return `<div class="proyblock"><div class="evhead"><p class="eyebrow">Valor de los proyectos · parte de la empresa</p>
      <div class="evctl"><div class="seg" role="group" aria-label="Tasa de descuento">${TASAS.map(t=>`<button data-vr="${t}" aria-pressed="${COV.r===t}">${t}%</button>`).join("")}</div>
      <div class="seg" role="group" aria-label="Precios de referencia">${Object.entries(P).map(([pk,p])=>`<button data-ppr="${pk}" aria-pressed="${GL.pr===pk}" title="${esc(p.t)}">${esc(p.n)}</button>`).join("")}</div></div></div>
    <div class="glkpis"><div><b>${fM(tot)}</b><span>VAN atribuible a ${COV.r}% con ${esc(P[GL.pr].n.toLowerCase())}</span></div>
      <div><b style="color:var(--c)">${cap?pct(tot/cap):"–"}</b><span>${cap?`de su capitalización (${capEst?"≈ ":""}US$ ${fMc(cap)} M${capEst?", punto medio 2026":""})`:"sin capitalización de mercado"}</span></div>
      <div><b>${fM(rows.reduce((s,x)=>s+(x.part!=null?x.m.capTot*x.part/100:0),0))}</b><span>su parte de la inversión inicial de esos proyectos</span></div></div>
    <div class="vtabw"><table class="vtab"><thead><tr><th>Proyecto</th><th>Parte</th><th>VAN 100%</th><th>VAN de la empresa</th><th>TIR</th><th></th></tr></thead><tbody>
      ${rows.map(x=>`<tr><td>${esc(x.v.n)}${x.v.sinEst?' <span class="est" title="Sin estudio público: estimación propia">≈</span>':""}</td><td>${x.part!=null?nfx(x.part,x.part%1?1:0)+"%":"s/d"}</td><td>${fM(x.m.van)}</td><td><b>${x.atr!=null?fM(x.atr):"–"}</b></td><td>${x.m.tir!=null?nfx(x.m.tir,1)+"%":"–"}</td><td><button class="lnk" data-val2="${x.id}">Abrir →</button></td></tr>`).join("")}
    </tbody></table></div>
    <p class="eyebrow" style="margin-top:6px">¿Qué pasa si cambian el precio o la tasa? VAN atribuible total${cap?" y % de la capitalización":""}</p>
    <div class="vtabw"><table class="vtab vsens"><thead><tr><th></th>${TASAS.map(t=>`<th${t===COV.r?' class="on"':""}>${t}%</th>`).join("")}</tr></thead><tbody>
      ${grid.map(g=>`<tr${g.pr===GL.pr?' class="on"':""}><th>${esc(P[g.pr].n)}</th>${g.vals.map(cell).join("")}</tr>`).join("")}
    </tbody></table></div>
    <p class="note" style="margin:0">Flujo de fondos simplificado de cada proyecto (el del laboratorio de valuación), descontado a ${VAL_T0}; la inversión ya hecha no se cuenta. Sólo entran los proyectos con datos para valuarlos, así que es un piso del valor de su cartera argentina. ${cap?"Si el porcentaje es alto, buena parte del precio de la acción depende de estos proyectos; si es bajo, el mercado los paga poco o la empresa es mucho más grande que ellos.":""} No es una recomendación de inversión.</p></div>`;
}
function paisSec(){
  return `<div class="glsec"><h2>La Argentina en el mundo</h2>
    <p class="note">Participación del país en la producción mundial de cada producto, hoy y con la cartera de proyectos (contra el tamaño del mercado actual).</p>
    <div class="glpais">${CIR_PAIS.map(x=>{ const mx=10;  // escala común 0–10% para comparar tarjetas
      return `<div class="tile" style="--c:${PCOL[x.k]}"><span class="l">${esc(x.n)}</span>
        <span class="v">${nfx(x.hoy,1)}<small>% hoy</small>${x.proy!=null?`<em>→</em>${nfx(x.proy,1)}<small>% con la cartera</small>`:""}</span>
        <div class="pb" title="Escala común: 0 a 10% del mundo"><div>Hoy<s class="h" style="width:${x.hoy/mx*100}%"></s></div>${x.proy!=null?`<div>Cartera<s style="width:${x.proy/mx*100}%"></s></div>`:""}</div>
        <span class="p">${esc(x.hoyT)}</span><span class="p" style="color:var(--muted)">${esc(x.proyT)}</span>
        <a href="${SRC[x.s[0]].u}" target="_blank" rel="noopener" title="${x.s.filter(s=>SRC[s]).map(s=>SRC[s].t).join(" · ")}">Fuentes: ${x.s.filter(s=>SRC[s]).map(s=>SRC[s].t.split(" – ")[0]).filter((v,i,a)=>a.indexOf(v)===i).join(", ")} ↗</a></div>`; }).join("")}</div></div>`;
}
function cadenaSec(){
  return `<div class="glsec"><h2>El circuito productivo, eslabón por eslabón</h2>
    <p class="note">Dónde se agrega valor en cada cadena y quién lo captura. En casi todas, la Argentina exporta el primer o segundo eslabón; la refinación y la manufactura final quedan afuera.</p>
    <div class="glcad">${CIR_CADENA.filter(cd=>GL.sec==="all"||(GL.sec==="mi")===["li","cu","au"].includes(cd.k)).map(cd=>`<div class="row" style="--c:${PCOL[cd.k]}"><span class="lab"><i></i>${esc(PNOM(cd.k))}</span>
      <ol>${cd.pasos.map(([t,d])=>`<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join("")}</ol></div>`).join("")}</div></div>`;
}
function methSec(){
  const P=CIR_META.precios;
  return `<div class="glsec"><h2>Cómo se calcula</h2><div class="glmeth">
    <p><b>Peso proyectado</b> = aporte argentino a régimen ÷ (base de la empresa − lo que la Argentina ya aporta + aporte argentino a régimen). El aporte de cada proyecto es su producción anual a régimen × precio de referencia × participación de la empresa. El resto de la empresa queda fijo en su último año: la cifra mide escala, no es un pronóstico de resultados.</p>
    <p><b>Métricas.</b> Se usan ingresos cuando la empresa los publica en una base comparable. Para Glencore (cuyos ingresos incluyen el trading de terceros) y BHP se usa la producción de cobre; para Golar, el backlog de EBITDA de sus buques de licuefacción; para Pluspetrol, la producción que opera en la Argentina; para Shandong Gold, las onzas de oro.</p>
    <p><b>Precios.</b> ${esc(P.estudio.n)}: ${esc(P.estudio.t)}. ${esc(P.alto.n)}: ${esc(P.alto.t)}. ${esc(CIR_META.fx)}</p>
    <p><b>Señales.</b> ${EST} marca una estimación propia a partir de datos publicados. Los proyectos sin participación informada se muestran a 100% pero no entran en la suma. «Fuera del RIGI» indica activos argentinos de la empresa que no pidieron el régimen, incluidos para ver el negocio completo.</p>
    <p class="note">${esc(CIR_META.nota)} Actualizado al ${fechaC(CIR_META.actualizado)}.</p></div></div>`;
}

// ---------- render ----------
function glSelect(k){ const dir=GL.sel===k?"":"sel"; GL.sel=k;
  const vp=CIR_EMP[k].ar.find(p=>CIR_VAL[p.id]); if(vp&&VL.id!==vp.id){ VL.id=vp.id; VL.p=null; VL.capexF=100; VL.costF=100; } glSave(); GL.anim=dir||null; glRefresh(); GL.anim=null; const el=document.getElementById("glCard"); if(el&&window.innerWidth<1100&&!document.body.classList.contains("gl-full")) el.scrollIntoView({behavior:REDUCED?"auto":"smooth",block:"start"}); }
function glRefresh(){
  document.getElementById("glRank").innerHTML=rankRows();
  const gc=document.getElementById("glCard"); gc.innerHTML=card(GL.sel); gc.dataset.anim=GL.anim||"soft";
  document.getElementById("glCad").innerHTML=cadenaSec();
  glFit(); drawMap();
  wireGl();
  countUp(gc, ".glkpis b");
  if(GL.prPrev!==GL.pr){ VL.p=null; GL.prPrev=GL.pr; }
  valRender(GL.anim==="sel");
}
function wireGl(){
  const w=document.getElementById("glWrap");
  w.querySelectorAll("[data-gk]").forEach(b=>b.onclick=()=>glSelect(b.dataset.gk));
  w.querySelectorAll("[data-onmap2]").forEach(b=>b.onclick=()=>{ setView("map"); select(b.dataset.onmap2); });
  w.querySelectorAll("[data-cop3]").forEach(b=>b.onclick=()=>openProfile(b.dataset.cop3));
  w.querySelectorAll("[data-val]").forEach(b=>b.onclick=()=>valOpen(b.dataset.val));
  w.querySelectorAll("[data-tip]").forEach(e=>{ e.onmousemove=ev=>tipOn(ev,`<b>${esc(e.dataset.tip)}</b>`); e.onmouseleave=tipOff; });
  // resaltado sincronizado: pasar por una empresa de la lista ilumina sus flujos en el mapa
  w.querySelectorAll(".glrank").forEach(b=>{ const k=b.dataset.gk;
    b.onmouseenter=()=>{ gRoot.selectAll(`.arc.cap[data-k="${k}"]`).classed("hl",true).raise(); gRoot.selectAll(`.hq[data-k="${k}"]`).classed("hl",true); };
    b.onmouseleave=()=>{ gRoot.selectAll(".arc.cap.hl").classed("hl",false); gRoot.selectAll(".hq.hl").classed("hl",false); }; });
}
function renderCircuito(){
  const w=document.getElementById("glWrap");
  if(!GL.ready){
    const P=CIR_META.precios;
    w.innerHTML=`<div class="glhead"><div><p class="eyebrow">Circuito global de las empresas del RIGI</p><h2>Qué pesa la Argentina en cada empresa</h2>
        <p class="note">Dónde están las casas matrices, qué más produce cada empresa en el mundo, cuánto de su negocio sale de la Argentina hoy y cuánto saldría con sus proyectos a régimen, y hacia dónde va lo que se produce acá.</p></div>
      <div class="glctl">
        <div class="seg" role="group" aria-label="Sector">${[["all","Todas"],["mi","Minería"],["og","Energía"]].map(([k,n])=>`<button data-gs="${k}" aria-pressed="${GL.sec===k}">${n}</button>`).join("")}</div>
        <div class="seg" role="group" aria-label="Precios de referencia">${Object.entries(P).map(([k,p])=>`<button data-gp="${k}" aria-pressed="${GL.pr===k}" title="${esc(p.t)}">${esc(p.n)}</button>`).join("")}</div>
      </div></div>
      <div class="glgrid">
        <div class="glsec" style="gap:10px">
          <div class="glmapbox"><div id="glMap"></div>
            <div class="glleg" id="glLeg">
              <button class="gllegbtn" aria-expanded="false" aria-controls="glLegBody"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg><span>Referencias y capas</span></button>
              <div class="gllegbody" id="glLegBody" hidden>
                <div class="gllegh"><b>Cómo leer el globo</b><button class="x" data-legx aria-label="Ocultar las referencias">×</button></div>
                <div class="gllegend">
                  <span><i class="sq"></i>Casa matriz</span>
                  <span><i style="background:var(--ink);opacity:.4"></i>Capital: casa matriz → proyecto</span>
                  ${["og","mi","ag"].map(k=>`<span><svg width="11" height="11" viewBox="-5.5 -5.5 11 11"><path d="${d3.symbol(SECSYM[k],46)()}" fill="var(--${k})"/></svg>Proyecto en la Argentina · ${SECT[k].n}</span>`).join("")}
                  <span><svg width="10" height="10" viewBox="-5 -5 10 10"><path d="${d3.symbol(d3.symbolDiamond,40)()}" fill="var(--muted)"/></svg>Otros activos de la empresa elegida</span>
                  ${Object.keys(CIR_PROD).map(k=>`<span><i style="background:${PCOL[k]}"></i>${esc(CIR_PROD[k].n)} → destino</span>`).join("")}
                </div>
                <p class="eyebrow" style="margin:10px 0 6px">Capas</p>
                <div class="gllegend glcapas">
                  ${[["cap","Flujos de capital"],["prod","Destinos de exportación"],["act","Otros activos"]].map(([k,n])=>`<label><input type="checkbox" data-gc="${k}" ${GL.capas[k]?"checked":""}>${n}</label>`).join("")}
                </div>
              </div>
            </div>
          </div>
          <div id="glRank"></div>
        </div>
        <div id="glCard"></div>
      </div>
      <div id="glVal"></div>
      ${paisSec()}
      <div id="glCad"></div>
      ${methSec()}`;
    buildMap(document.getElementById("glMap"));
    // Referencias plegables: cerradas por defecto, se recuerda si el usuario las deja abiertas
    { const lb=w.querySelector(".gllegbtn"), body=w.querySelector("#glLegBody");
      const setLeg=o=>{ body.hidden=!o; lb.setAttribute("aria-expanded",o); lb.classList.toggle("on",o); try{ localStorage.setItem("mp-gl-leg",o?"1":"0"); }catch(e){} };
      lb.onclick=()=>setLeg(body.hidden); w.querySelector("[data-legx]").onclick=()=>setLeg(false);
      try{ if(localStorage.getItem("mp-gl-leg")==="1" && window.innerWidth>860) setLeg(true); }catch(e){} }
    w.querySelectorAll("[data-gs]").forEach(b=>b.onclick=()=>{ GL.sec=b.dataset.gs; w.querySelectorAll("[data-gs]").forEach(x=>x.setAttribute("aria-pressed",x===b));
      if(GL.sec!=="all" && CIR_EMP[GL.sel].sec!==GL.sec) GL.sel=glKeys().find(k=>CIR_EMP[k].met)||glKeys()[0]; glRefresh(); });
    w.querySelectorAll("[data-gp]").forEach(b=>b.onclick=()=>{ GL.pr=b.dataset.gp; glSave(); w.querySelectorAll("[data-gp]").forEach(x=>x.setAttribute("aria-pressed",x===b)); glRefresh(); });
    w.querySelectorAll("[data-gc]").forEach(i=>i.onchange=()=>{ GL.capas[i.dataset.gc]=i.checked; drawMap(); });
    GL.ready=true;
    GL.anim="sel"; glRefresh(); GL.anim=null; countUp(w, ".glpais .tile .v"); return;
  }
  glRefresh();
}
window.renderCircuito=renderCircuito;
// (el primer dibujo va al final del archivo: el laboratorio de valuación tiene que estar definido antes)

// ============================================================
// LABORATORIO DE VALUACIÓN: flujo de fondos, VAN, TIR, repago, precio de equilibrio y sensibilidades.
// Datos y supuestos en CIR_VAL (data/manual/circuito.js). Año de valuación: 2026.
// ============================================================
Object.assign(SRC, CIR_SRC);
const VAL_T0 = 2026;
const VL = { id:null, emp:"", p:null, r:8, capexF:100, costF:100, tax:25 };
// proyectos valuables de una empresa (socia según el estudio o con el proyecto en su cartera argentina)
const valIdsOf = k => Object.keys(CIR_VAL).filter(id=>CIR_VAL[id].emp.some(([x])=>x===k) || (CIR_EMP[k]&&CIR_EMP[k].ar.some(p=>p.id===id)));
// precio del escenario en la unidad del proyecto
function valPrecioEsc(v, pr){ const P=CIR_META.precios[pr]; const x=P[v.pk]; return v.pk==="cu" ? x/2204.62 : x; }
function valModel(v, o){
  const P=CIR_META.precios[GL.pr];
  // costo neto: si hay subproductos, el crédito se recalcula con los precios del escenario
  let costo=v.costo.v*o.costF/100;
  if(v.byp){
    const cuLb=v.perfil.reduce((s,[,n,q])=>s+n*q,0)/v.perfil.reduce((s,[,n])=>s+n,0)*v.conv;
    const credEst=(v.byp.au*3300+v.byp.ag*40)/cuLb, credEsc=(v.byp.au*P.au+v.byp.ag*P.ag)/cuLb;
    costo=(v.costo.v+credEst)*o.costF/100-credEsc;
  }
  const q={}; v.perfil.forEach(([y0,n,qq])=>{ for(let i=0;i<n;i++) q[y0+i]=qq; });
  const cap={}; v.capex.forEach(([y,c])=>cap[y]=(cap[y]||0)+c*o.capexF/100);
  const yrs=[...new Set([...Object.keys(q),...Object.keys(cap)].map(Number))].sort((a,b)=>a-b);
  const y0=yrs[0], y1=yrs[yrs.length-1], prod0=Math.min(...Object.keys(q).map(Number));
  const rows=[]; const amort=[];  // [año desde, monto anual, años restantes]
  for(let y=y0;y<=y1;y++){
    const qq=(q[y]||0)*v.conv, venta=qq*o.p*v.real/1e6, reg=venta*(v.regal||0)/100, opx=qq*costo/1e6;
    const margen=venta-reg-opx, cx=cap[y]||0;
    if(cx) amort.push({desde:Math.max(y+1,prod0), anual:cx/5, resta:5});
    let dep=0; amort.forEach(a=>{ if(y>=a.desde && a.resta>0){ dep+=a.anual; a.resta--; } });
    const imp=o.tax/100*Math.max(0,margen-dep);
    rows.push({y, q:q[y]||0, venta, reg, opx, margen, imp, cx, f:margen-imp-cx, hundido:y<VAL_T0});
  }
  const van=rows.filter(r=>!r.hundido).reduce((s,r)=>s+r.f/Math.pow(1+o.r/100, r.y-VAL_T0),0);
  const npvAt=i=>rows.reduce((s,r,k)=>s+r.f/Math.pow(1+i,k),0);
  let tir=null; if(npvAt(-.9)>0 && npvAt(5)<0){ let lo=-.9,hi=5; for(let k=0;k<80;k++){ const m=(lo+hi)/2; npvAt(m)>0?lo=m:hi=m; } tir=(lo+hi)/2*100; }
  let acc=0, pay=null; rows.forEach(r=>{ acc+=r.f; if(pay==null && acc>=0 && r.y>=prod0) pay=r.y-prod0+1; });
  const capTot=v.capex.filter(([y])=>y<=prod0).reduce((s,[,c])=>s+c,0)*o.capexF/100;
  const qMax=Math.max(...v.perfil.map(x=>x[2]));
  return { rows, van, tir, pay, costo, prod0, capTot, qMax, margenU:o.p*v.real*(1-(v.regal||0)/100)-costo };
}
function valEquilibrio(v,o){ let lo=0, hi=o.p*6; if(valModel(v,{...o,p:hi}).van<0) return null;
  for(let k=0;k<60;k++){ const m=(lo+hi)/2; valModel(v,{...o,p:m}).van>0?hi=m:lo=m; } return (lo+hi)/2; }
const fP=(v,x)=> x==null?"–": (v.pk==="cu"?"US$ "+nfx(x,2): v.pk==="ag"?"US$ "+nfx(x,2): v.pk==="brent"?"US$ "+nfx(x,1):"US$ "+nfx(x));
const fMc=x=> x==null?"–":(x<0?"−":"")+(Math.abs(x)>=1000?nfx(Math.abs(x)/1000,1)+" mil":nfx(Math.abs(x)));   // compacto, en US$ M
const fM=x=> x==null?"–":(x<0?"−":"")+"US$ "+nfx(Math.abs(x))+" M";

const GLOSARIO = [
  ["VAN (valor actual neto)","Suma de todos los flujos de fondos futuros traídos a hoy con una tasa de descuento: VAN = Σ flujo_t ÷ (1 + tasa)^t. Si es positivo, el proyecto vale más de lo que cuesta. En minería se publica como «NPV8» (al 8%) o «NPV5» (al 5%, habitual en oro y plata)."],
  ["Tasa de descuento","El rendimiento mínimo que exige el inversor por el tiempo y el riesgo. Las mineras grandes usan 8% para cobre y 5% para metales preciosos; un proyecto en un país con más riesgo o sin financiar suele valuarse a 10–12%. Cuando suben las tasas de interés, sube esta tasa y caen los VAN, sobre todo de los proyectos que producen recién en 4 a 8 años."],
  ["TIR (tasa interna de retorno)","La tasa que hace el VAN igual a cero. Si la TIR supera la tasa exigida, el proyecto conviene. Una TIR de 15–20% es buena para un proyecto de cobre grande."],
  ["Repago (payback)","Años de producción necesarios para recuperar la inversión con el flujo acumulado. Es simple pero no considera el valor del tiempo."],
  ["Costo C1 (cash cost)","Costo en efectivo de producir: mina, planta, energía, personal y transporte, por libra u onza. No incluye inversiones de sostenimiento ni impuestos."],
  ["AISC (costo sostenido total)","C1 + inversión de sostenimiento + regalías + gastos generales. Es el piso de precio para que una mina en operación no pierda caja. La diferencia entre precio y AISC es el margen por unidad."],
  ["Créditos por subproductos","Cuando una mina de cobre también vende oro o plata, esos ingresos se restan del costo. Por eso Vicuña muestra un AISC «neto» muy bajo: si cae el oro, su costo neto sube."],
  ["Precio de equilibrio (breakeven)","El precio del metal con el que el VAN da cero: por debajo, el proyecto destruye valor. Es la medida más útil para comparar la resistencia de los proyectos a una caída de precios."],
  ["Intensidad de capital","Inversión inicial ÷ capacidad anual (US$ por tonelada al año). Permite comparar proyectos de distinto tamaño: un cobre por debajo de US$ 25.000–30.000/t es considerado eficiente."],
  ["P/NAV (precio sobre valor de activos)","Capitalización bursátil ÷ VAN atribuible de los activos. Las productoras grandes cotizan cerca de 1 vez; las desarrolladoras, a 0,3–0,7 vez porque el mercado descuenta riesgo de construcción y financiamiento."],
  ["EV/EBITDA","Valor de la empresa (capitalización + deuda neta) ÷ ganancia operativa antes de amortizaciones. Mide cuántos años de caja paga el mercado; para empresas que ya producen."],
  ["Regalías y RIGI","Las provincias cobran regalías mineras de hasta 3% en boca de mina; en petróleo, 12%. El RIGI baja el impuesto a las ganancias de 35% a 25% y elimina los derechos de exportación a los 3 años (2 en proyectos estratégicos). Probá cambiar la alícuota para ver cuánto valor agrega el régimen."]
];
// ---------- interfaz del laboratorio ----------
// Los controles se arman una vez por proyecto; al mover un deslizador sólo se actualizan las salidas,
// con resortes interrumpibles (Motion) que parten del valor que se ve en pantalla.
const valOpts = ()=>({p:VL.p, r:VL.r, capexF:VL.capexF, costF:VL.costF, tax:VL.tax});
const capUnit = v => v.pk==="cu"?"t de cobre":v.pk==="lce"?"t LCE":v.pk==="brent"?"bbl/d":"oz";
function valSec(){
  // El laboratorio muestra siempre todos los proyectos valuables; el filtro es por empresa, no por sector.
  const all=Object.keys(CIR_VAL);
  const empIds = VL.emp ? valIdsOf(VL.emp) : all;
  const ids = empIds.length ? empIds : all;
  if(!VL.id||!ids.includes(VL.id)){ VL.id=ids[0]; VL.p=null; VL.capexF=100; VL.costF=100; }
  const empOpts=Object.keys(CIR_EMP).map(k=>({k,n:CIR_EMP[k].n,c:valIdsOf(k).length})).sort((a,b)=>(b.c>0)-(a.c>0)||a.n.localeCompare(b.n,"es"));
  const empSel=`<label class="vsel"><span>Empresa</span><select data-vemp aria-label="Elegir empresa">
      <option value="">Todas las empresas · ${all.length} proyectos</option>
      ${empOpts.map(o=>`<option value="${o.k}" ${o.k===VL.emp?"selected":""}>${esc(o.n)} · ${o.c?o.c+(o.c>1?" proyectos":" proyecto"):"sin estudio para valuar"}</option>`).join("")}
    </select></label>`;
  const empNote = VL.emp && !empIds.length ? `<p class="note vcmp" style="margin:0"><b>${esc(CIR_EMP[VL.emp].n)}</b> no tiene proyectos con un estudio económico publicado (costos e inversión oficiales) para armar el flujo de fondos. Se muestran todos los proyectos valuables.</p>` : "";
  const v=CIR_VAL[VL.id]; if(VL.p==null) VL.p=valPrecioEsc(v,GL.pr);
  const pMin=v.pEst*.4, pMax=v.pEst*2.4, stepP=v.pk==="cu"?0.01:v.pk==="ag"||v.pk==="brent"?0.5:v.pk==="au"?10:100;
  const quick=[["Estudio",v.pEst],[CIR_META.precios.estudio.n,valPrecioEsc(v,"estudio")],[CIR_META.precios.alto.n,valPrecioEsc(v,"alto")]].filter((x,i,a)=>a.findIndex(y=>Math.abs(y[1]-x[1])<1e-9)===i);
  const srcs=[...new Set([v.costo.s, v.est&&v.est.s, v.s2, "rigiKPMG", "rigiMarval", v.sec==="og"?"ley17319":"ley24196"].filter(s=>s&&SRC[s]))];
  const fs=[.7,.85,1,1.15,1.3], rs=[5,8,10,12];
  return `<div class="glsec vlab" style="--c:${cvar(v.sec)}"><h2>Laboratorio de valuación</h2>
    <p class="note">Flujo de fondos simplificado de cada proyecto con los costos oficiales de sus estudios. Mové el precio, la tasa de descuento, la inversión o el costo y mirá cuánto vale el proyecto y cuánto le toca a cada empresa. Al final, qué significa cada métrica.</p>
    ${empSel}${empNote}
    <div class="chips vchips" role="group" aria-label="Proyecto">${ids.map(id=>`<button class="chip" data-vid="${id}" aria-pressed="${id===VL.id}"><span class="dot" style="background:${cvar(CIR_VAL[id].sec)};border-radius:2px"></span>${esc(CIR_VAL[id].n)}</button>`).join("")}</div>
    <div class="vgrid2">
      <div class="vctl">
        <label><span>Precio <b data-vo="lp"></b> <small>${esc(v.u)}</small></span><input type="range" data-vk="p" min="${pMin}" max="${pMax}" step="${stepP}" value="${VL.p}"></label>
        <div class="vqk">${quick.map(([n,x])=>`<button class="chip" data-vp="${x}">${esc(n)} · ${fP(v,x)}</button>`).join("")}</div>
        <label><span>Tasa de descuento <b data-vo="lr"></b></span><input type="range" data-vk="r" min="3" max="15" step="0.5" value="${VL.r}"></label>
        <label><span>Inversión <b data-vo="lc"></b> <small>del estudio</small></span><input type="range" data-vk="capexF" min="50" max="200" step="5" value="${VL.capexF}"></label>
        <label><span>Costo unitario <b data-vo="lo"></b> <small>del oficial</small></span><input type="range" data-vk="costF" min="50" max="200" step="5" value="${VL.costF}"></label>
        <div class="seg" role="group" aria-label="Impuesto a las ganancias" style="align-self:flex-start">${[[25,"RIGI 25%"],[35,"Régimen general 35%"]].map(([t,n])=>`<button data-vtax="${t}" aria-pressed="${VL.tax===t}">${n}</button>`).join("")}</div>
        <p class="note" style="margin:0">Costo oficial: <b>${fP(v,v.costo.v)}</b> ${esc(v.u.replace("US$",""))}. ${esc(v.costo.t)}.${v.byp?` <span data-vo="neto"></span>`:""}</p>
      </div>
      <div class="vout">
        <div class="glkpis vk">
          <div><b data-vo="van"></b><span>VAN al <span data-vo="lr2"></span> (100% del proyecto)</span></div>
          <div><b data-vo="tir"></b><span>TIR</span></div>
          <div><b data-vo="pay"></b><span>Repago desde el inicio de la producción</span></div>
          <div><b data-vo="eq"></b><span>Precio de equilibrio (VAN = 0)</span></div>
          <div><b data-vo="mu"></b><span>Margen por unidad después de costo${v.regal?" y regalías":""}</span></div>
          <div><b data-vo="ci"></b><span>Intensidad de capital (US$ por ${esc(capUnit(v))} de capacidad anual)</span></div></div>
        ${v.est?`<p class="note vcmp">Estudio publicado: <b>VAN${v.est.tasa} ${fM(v.est.van)}</b>, TIR ${nfx(v.est.tir,1)}%${v.est.pay?`, repago ${nfx(v.est.pay,1)} años`:""}${v.est.precio?`, con precio ${fP(v,v.est.precio)}`:""}. ${esc(v.est.t)}. <a href="${SRC[v.est.s].u}" target="_blank" rel="noopener">Fuente ↗</a> El modelo de esta página es más simple y descuenta a 2026: sirve para ver sensibilidades, no reemplaza al estudio.</p>`
          :`<p class="note vcmp"><b>Sin estudio económico publicado:</b> el valor es una estimación propia con los supuestos de abajo.</p>`}
        <div class="vatr">${v.emp.map(([k,pa])=>`<div><b>${esc(CIR_EMP[k]?CIR_EMP[k].n:k)}</b> · ${nfx(pa,pa%1?1:0)}% → <b data-vo="at-${k}"></b> <small data-vo="pn-${k}"></small></div>`).join("")}</div>
      </div>
    </div>
    <div class="vcards">
      <div class="vcard wide"><p class="eyebrow">Flujo de fondos anual (US$ M, 100% del proyecto)</p>
        <svg class="vchart" viewBox="0 0 640 230" role="img" aria-label="Flujo de fondos anual y acumulado"><g class="vax"></g><g class="vbars"></g><path class="vcum"/><g class="vxl"></g><g class="vhits"></g></svg>
        <div class="glkey"><span><i style="background:var(--c)"></i>Flujo del año</span><span><i style="background:color-mix(in srgb,var(--ink) 30%,var(--panel))"></i>Inversión (flujo negativo)</span><span><i style="background:var(--ink);height:2px"></i>Acumulado</span><span class="vsunkk" hidden><i style="background:var(--line)"></i>Ya invertido antes de 2026 (no entra en el VAN)</span></div></div>
      <div class="vcard"><p class="eyebrow">Sensibilidad: VAN según precio y tasa (US$ M)</p>
        <div class="vgw"><table class="vgridt"><thead><tr><th>Tasa \\ precio</th>${fs.map((f,j)=>`<th><span data-vo="gh${j}"></span><small>${f===1?"elegido":(f>1?"+":"")+Math.round((f-1)*100)+"%"}</small></th>`).join("")}</tr></thead>
          <tbody>${rs.map((r,i)=>`<tr><th>${r}%</th>${fs.map((f,j)=>`<td data-gi="${i}" data-gj="${j}"></td>`).join("")}</tr>`).join("")}</tbody></table></div>
        <p class="note" style="margin:4px 0 0">VAN a 100% del proyecto. Verde: crea valor; naranja: lo destruye. Recuadrada, la tasa elegida si está en la tabla.</p></div>
      <div class="vcard"><p class="eyebrow">Qué mueve más el valor</p><div class="vtor"></div>
        <p class="note" style="margin:4px 0 0">Cuánto cambia el VAN si cada variable se mueve 10% en contra o a favor (la tasa, 2 puntos). La barra más larga es el riesgo principal.</p></div>
    </div>
    <div class="vsup"><p class="eyebrow">Supuestos de este proyecto</p><ul>${(v.sup||[]).map(t=>`<li>${esc(t)}</li>`).join("")}<li>Producción en ${esc(v.q)}; impuesto a las ganancias del <span data-vo="tx"></span> con la inversión amortizada en 5 años; sin deuda ni capital de trabajo.</li></ul>
      <div class="glsrc">${srcs.map(s=>`<a href="${SRC[s].u}" target="_blank" rel="noopener">${esc(SRC[s].t)} ↗</a>`).join("")}</div></div>
    <details class="vglos"><summary>Aprender: qué significa cada métrica</summary><dl>${GLOSARIO.map(([t,d])=>`<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join("")}</dl></details>
  </div>`;
}
// número que se anima con resorte desde lo que se ve (hereda la velocidad si estaba en movimiento)
function vNum(el, to, fmt){
  if(!el) return;
  if(to==null||!isFinite(to)){ if(el._a) el._a.stop(); el._cur=null; el.textContent="–"; return; }
  const M=window.Motion;
  if(REDUCED||!M||el._cur==null){ el._cur=to; el.textContent=fmt(to); return; }
  if(el._a) el._a.stop();
  let last=el._cur, lt=performance.now();
  el._a=M.animate(el._cur, to, { type:"spring", bounce:0, duration:.4, velocity:el._vel||0,
    onUpdate:x=>{ const now=performance.now(); el._vel=(x-last)/Math.max(.001,(now-lt)/1000); last=x; lt=now; el._cur=x; el.textContent=fmt(x); },
    onComplete:()=>{ el._vel=0; } });
}
function valUpdate(first){
  const el=document.getElementById("glVal"); const v=CIR_VAL[VL.id]; if(!el||!v) return;
  const o=valOpts(), m=valModel(v,o), eq=valEquilibrio(v,o);
  const q=s=>el.querySelector(`[data-vo="${s}"]`);
  q("lp").textContent=fP(v,VL.p); q("lr").textContent=nfx(VL.r,1).replace(",0","")+"%"; q("lr2").textContent=q("lr").textContent;
  q("lc").textContent=VL.capexF+"%"; q("lo").textContent=VL.costF+"%"; q("tx").textContent=VL.tax+"%";
  if(q("neto")) q("neto").innerHTML=`Con el oro y la plata del escenario, el costo neto queda en <b>${fP(v,m.costo)}</b>.`;
  vNum(q("van"), m.van, fM); q("van").style.color=m.van>=0?"var(--op)":"var(--og)";
  vNum(q("tir"), m.tir, x=>nfx(x,1)+"%");
  q("pay").textContent=m.pay==null?"–":m.pay+(m.pay===1?" año":" años");
  vNum(q("eq"), eq, x=>fP(v,x));
  vNum(q("mu"), m.margenU, x=>fP(v,x));
  const ci=m.capTot/m.qMax*1e6/(v.pk==="brent"?1:1);
  vNum(q("ci"), ci, x=> x>=1000?"US$ "+nfx(x/1000,1)+" mil":"US$ "+nfx(x));
  v.emp.forEach(([k,pa])=>{ const at=m.van*pa/100, mk=MK[k]&&MK[k].cap?MK[k]:null;
    vNum(q("at-"+k), at, fM);
    q("pn-"+k).textContent = mk ? `(${pct(at/mk.cap)} de su capitalización de US$ ${nfx(mk.cap)} M)` : k==="mcewen" ? `(capitalización ≈ US$ 1.100–1.300 M en 2026: ${pct(at/1200)} del punto medio)` : ""; });
  // gráfico: d3 join con transiciones interrumpibles
  const svg=d3.select(el).select(".vchart"), W=Math.max(320,Math.round(svg.node().getBoundingClientRect().width)||640), H=W<600?220:250, mL=48,mR=10,mT=12,mB=26;
  svg.attr("viewBox",`0 0 ${W} ${H}`);
  const rows=m.rows; let acc=0; const cum=rows.map(r=>acc+=r.f);
  const x=d3.scaleBand().domain(rows.map(r=>r.y)).range([mL,W-mR]).padding(.18);
  const y=d3.scaleLinear().domain([Math.min(0,...rows.map(r=>r.f),...cum),Math.max(0,...rows.map(r=>r.f),...cum)]).nice(4).range([H-mB,mT]);
  const D=REDUCED||first?0:320;
  svg.select(".vax").html(y.ticks(4).map(t=>`<line x1="${mL}" x2="${W-mR}" y1="${y(t)}" y2="${y(t)}" class="${t===0?"z":"g"}"/><text x="${mL-6}" y="${y(t)+3.5}" text-anchor="end">${nfx(t)}</text>`).join(""));
  const bars=svg.select(".vbars").selectAll("rect").data(rows).join(e=>e.append("rect").attr("rx",2).attr("x",d=>x(d.y)).attr("width",x.bandwidth()).attr("y",y(0)).attr("height",0));
  bars.attr("class",d=>"vb"+(d.f<0?" neg":"")+(d.hundido?" sunk":"")).attr("x",d=>x(d.y)).attr("width",x.bandwidth())
    .transition().duration(first&&!REDUCED?700:D).delay((d,i)=>first&&!REDUCED?i*12:0).ease(d3.easeCubicOut)
    .attr("y",d=>y(Math.max(0,d.f))).attr("height",d=>Math.max(1,Math.abs(y(d.f)-y(0))));
  const line=d3.line().x((d,i)=>x(rows[i].y)+x.bandwidth()/2).y(d=>y(d));
  svg.select(".vcum").transition().duration(first&&!REDUCED?700:D).ease(d3.easeCubicOut).attr("d",line(cum));
  const step=Math.ceil(rows.length/Math.max(4,Math.floor(W/70)));
  svg.select(".vxl").html(rows.map((r,i)=>i%step===0?`<text x="${x(r.y)+x.bandwidth()/2}" y="${H-8}" text-anchor="middle">${r.y}</text>`:"").join(""));
  svg.select(".vhits").selectAll("rect").data(rows).join("rect").attr("x",d=>x(d.y)-x.bandwidth()*.09).attr("y",mT).attr("width",x.bandwidth()*1.18).attr("height",H-mB-mT).attr("fill","transparent")
    .on("mousemove",(ev,d)=>tipOn(ev,`<b>${d.y}${d.hundido?" · ya invertido":""}</b>${trow("Producción",null,d.q?nfx(d.q):"–")}${trow("Ventas",null,fM(d.venta))}${d.reg?trow("Regalías",null,fM(-d.reg)):""}${trow("Costos",null,fM(-d.opx))}${trow("Impuesto a las ganancias",null,fM(-d.imp))}${trow("Inversión",null,fM(-d.cx))}${trow("Flujo del año",null,"<b>"+fM(d.f)+"</b>")}`))
    .on("mouseleave",tipOff);
  el.querySelector(".vsunkk").hidden=!rows.some(r=>r.hundido);
  // sensibilidad
  const fs=[.7,.85,1,1.15,1.3], rs=[5,8,10,12];
  const vals=rs.map(r=>fs.map(f=>valModel(v,{...o,p:o.p*f,r}).van)), mx=Math.max(1,...vals.flat().map(Math.abs));
  fs.forEach((f,j)=>q("gh"+j).textContent=fP(v,o.p*f));
  el.querySelectorAll("td[data-gi]").forEach(td=>{ const i=+td.dataset.gi, j=+td.dataset.gj, val=vals[i][j], a=Math.round(Math.abs(val)/mx*55)+6;
    td.textContent=fMc(val); td.style.background=`color-mix(in srgb,${val>=0?"var(--op)":"var(--og)"} ${a}%,var(--panel))`; td.classList.toggle("cur", rs[i]===VL.r&&j===2); });
  // tornado (transform scaleX, no width)
  const it=[["Precio ±10%",d=>({...o,p:o.p*(1+d)})],["Costo ±10%",d=>({...o,costF:o.costF*(1-d)})],["Inversión ±10%",d=>({...o,capexF:o.capexF*(1-d)})],["Tasa ±2 puntos",d=>({...o,r:o.r-d*20})]]
    .map(([n,f])=>{ const a=valModel(v,f(.1)).van-m.van, b=valModel(v,f(-.1)).van-m.van; return {n,lo:Math.min(a,b),hi:Math.max(a,b)}; });
  const tm=Math.max(1,...it.map(t=>Math.max(-t.lo,t.hi)));
  const tor=d3.select(el).select(".vtor").selectAll(".tr").data(it,d=>d.n).join(e=>{ const g=e.append("div").attr("class","tr"); g.append("span"); const b=g.append("div").attr("class","tb"); b.append("i").attr("class","dn"); b.append("i").attr("class","up"); g.append("em"); return g; });
  tor.sort((a,b)=>Math.max(-b.lo,b.hi)-Math.max(-a.lo,a.hi));
  tor.select("span").text(d=>d.n); tor.select("em").text(d=>`${fM(d.lo)} / +${fM(d.hi).replace(/^−/,"")}`);
  tor.select(".dn").style("transform",d=>`scaleX(${Math.max(0,-d.lo)/tm})`); tor.select(".up").style("transform",d=>`scaleX(${Math.max(0,d.hi)/tm})`);
}
function valRender(anim){
  const el=document.getElementById("glVal"); if(!el) return;
  el.innerHTML=valSec(); el.dataset.anim=anim?"1":"";
  if(!CIR_VAL[VL.id]) return;
  el.querySelectorAll("[data-vid]").forEach(b=>b.onclick=()=>{ VL.id=b.dataset.vid; VL.p=null; VL.capexF=100; VL.costF=100; valRender(true); });
  const sel=el.querySelector("[data-vemp]"); if(sel) sel.onchange=()=>{ VL.emp=sel.value; const ids=VL.emp?valIdsOf(VL.emp):[]; if(ids.length&&!ids.includes(VL.id)){ VL.id=ids[0]; VL.p=null; VL.capexF=100; VL.costF=100; } valRender(true); };
  const sync=()=>el.querySelectorAll("input[data-vk]").forEach(i=>i.value=VL[i.dataset.vk]);
  el.querySelectorAll("[data-vp]").forEach(b=>b.onclick=()=>{ VL.p=+b.dataset.vp; sync(); valUpdate(); });
  el.querySelectorAll("[data-vtax]").forEach(b=>b.onclick=()=>{ VL.tax=+b.dataset.vtax; el.querySelectorAll("[data-vtax]").forEach(x=>x.setAttribute("aria-pressed",x===b)); valUpdate(); });
  el.querySelectorAll("input[data-vk]").forEach(i=>i.oninput=()=>{ VL[i.dataset.vk]=+i.value; valUpdate(); });
  valUpdate(true);
}
function valOpen(id){ if(!CIR_VAL[id]) return; VL.id=id; VL.p=null; VL.capexF=100; VL.costF=100;
  if(VL.emp && !valIdsOf(VL.emp).includes(id)) VL.emp="";
  valRender(true); const el=document.getElementById("glVal"); if(el) el.scrollIntoView({behavior:REDUCED?"auto":"smooth",block:"start"}); }
// el gráfico usa el ancho real en píxeles: se recalcula al cambiar el tamaño de la ventana
{ let rz; addEventListener("resize",()=>{ clearTimeout(rz); rz=setTimeout(()=>{ if(st.view!=="gl") return; glFit(); if(document.getElementById("glVal")?.querySelector(".vchart")) valUpdate(); },150); }); }
// Si la última visita quedó en el Circuito, se dibuja recién ahora que todo está definido.
if(st.view==="gl") renderCircuito();
// La ficha de empresa usa funciones de este archivo: si se abrió antes de que cargara, se vuelve a dibujar.
if(st.view==="co" && st.coSel) openProfile(st.coSel);
if(typeof openEmpresaHash==="function") openEmpresaHash();
