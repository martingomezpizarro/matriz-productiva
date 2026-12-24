#!/usr/bin/env python3
"""Regenera data/auto/consorcios.js con dos tablas ya bajadas del portal de Energía, sin conectarse a él.

Lo usa la tarea semanal de Claude: el portal sólo responde desde Argentina, así que las tablas se bajan con la
herramienta datos_ar de la PC de Martín y acá se arman igual que en el paso «consorcios» de actualizar.py.

  python scripts/consorcios_desde_tabla.py PRODUCCION CONSORCIOS AAAA-MM

PRODUCCION: salida de datos_ar.tabla del Capítulo IV, filtrada por mes y agrupada por
            idareapermisoconcesion, areapermisoconcesion y empresa, sumando prod_pet y prod_gas.
CONSORCIOS: salida de datos_ar.tabla de «Conformación de consorcios (Listado Oficial)», completa.
Si algo no cierra corta con error y no escribe nada.
"""
import datetime as dt
import json
import re
import sys
from pathlib import Path

import pandas as pd

import actualizar as X


def filas(ruta):
    d = json.JSONDecoder()
    t = Path(ruta).read_text(encoding="utf-8")
    o = d.raw_decode(t[min(i for i in (t.find("{"), t.find("[")) if i >= 0):])[0]
    if isinstance(o, list):  # sobre [{type:text, text:"…"}]
        o = json.loads(o[0]["text"])
    if "datos" not in o:
        sys.exit(f"{ruta}: no trae 'datos' ({str(o)[:200]})")
    if len(o["datos"]) < o["filas_resultado"]:
        sys.exit(f"{ruta}: llegó cortada, {len(o['datos'])} de {o['filas_resultado']} filas; subí el límite")
    return pd.DataFrame(o["datos"])


def main():
    prod, cons, ym = filas(sys.argv[1]), filas(sys.argv[2]), sys.argv[3]
    anio, mes = map(int, ym.split("-"))
    areas, avisos = X.armar_consorcios(prod, cons, anio, mes)
    ant = X.leer_js(X.AUTO / "consorcios.js", "CONS")
    if ym < ant["mes"]:
        sys.exit(f"{ym} es anterior a lo publicado ({ant['mes']})")
    s = lambda l, k: sum(a[k] for a in l)
    a, b = s(ant["areas"], "pet"), s(areas, "pet")
    if len(areas) < 200 or abs(b / a - 1) > 0.1:
        sys.exit(f"No cierra: {len(areas)} áreas y {b} bbl/d contra {a} en {ant['mes']}")
    vieja = {x["c"]: x["p"] for x in ant["areas"]}
    X.escribir_consorcios(areas, anio, mes)
    i = X.AUTO.parents[1] / "index.html"
    h = re.sub(r"consorcios\.js\?v=\w+", f"consorcios.js?v={dt.datetime.now():%Y%m%d%H%M}", i.read_text(encoding="utf-8"))
    i.write_text(h, encoding="utf-8")
    print(f"{ant['mes']} → {ym}: {len(areas)} áreas, {b} bbl/d ({b / a - 1:+.1%})")
    for k in ("ypf", "vista", "pae", "pluspetrol", "shell"):
        print(f"  opera {k}: {s([x for x in ant['areas'] if x['op'] == k], 'pet')} → {s([x for x in areas if x['op'] == k], 'pet')}")
    print("Cambios de participación:", [f"{x['n']}: {vieja[x['c']]} → {x['p']}" for x in areas if x["c"] in vieja and vieja[x["c"]] != x["p"]] or "ninguno")
    print("Áreas sin participación completa:", avisos or "ninguna")


if __name__ == "__main__":
    main()
