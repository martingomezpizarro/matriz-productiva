import requests, io, pandas as pd, re, os
UA={"User-Agent":"Mozilla/5.0"}; B="https://www.indec.gob.ar/ftp/cuadros/economia/"
out=[]
for n in ["sh_ipi_manufacturero_2026.xls","sh_ipi_manufacturero_2026.xlsx","sh_ipi_manufacturero_2025.xls","sh_ipi_manufacturero.xls","sh_ipi_manufacturero_2024.xls","serie_ipi_manufacturero.xlsx","sh_isac_2026.xls"]:
    try:
        r=requests.get(B+n,headers=UA,timeout=60); out.append(f"## {n} {r.status_code} {len(r.content)} {r.headers.get('content-type')}")
        if r.ok and "html" not in r.headers.get('content-type',''):
            os.makedirs("data/_dbg",exist_ok=True); open("data/_dbg/"+n,"wb").write(r.content)
    except Exception as e: out.append(f"## {n} {e}")
for u in ["https://www.indec.gob.ar/indec/web/Nivel4-Tema-3-6-14","https://www.indec.gob.ar/Nivel4/Tema/3/6/14"]:
    try:
        r=requests.get(u,headers=UA,timeout=60); out.append(f"## {u} {r.status_code} "+" ".join(re.findall(r'[^"\']+\.xlsx?',r.text)))
    except Exception as e: out.append(str(e))
os.makedirs("data/_dbg",exist_ok=True); open("data/_dbg/log.txt","w").write("\n".join(out))
