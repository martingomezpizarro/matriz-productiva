# Circuito global de las empresas del RIGI

Análisis al 5-nov-2026. Los números de este documento son los que calcula la vista **Circuito global** del sitio (`js/circuito.js` sobre `data/manual/circuito.js`). Cada cifra tiene su fuente en ese archivo.

## Cómo leerlo

- **Peso de la Argentina hoy:** lo que el país aporta dentro de la última cifra anual de la empresa (ingresos, producción o backlog).
- **Peso proyectado:** aporte argentino a régimen ÷ (base − aporte actual + aporte a régimen). El aporte de cada proyecto es su producción anual a régimen × el precio de referencia × la participación de la empresa. El resto de la empresa queda fijo en su último año. Mide escala; no pronostica resultados.
- **Precios de los estudios:** cobre US$ 4,50/lb, oro US$ 3.300/oz, plata US$ 40/oz, carbonato de litio US$ 15.000/t, Brent US$ 65, GNL US$ 8/MMBtu.
- **Precios 2026:** cobre US$ 6,00/lb, oro US$ 5.000/oz, plata US$ 80/oz, litio US$ 20.141/t, Brent US$ 82, GNL US$ 10/MMBtu.
- ≈ marca una estimación propia hecha con datos publicados.

## 1. Minería: cuánto pesa la Argentina en cada empresa

| Empresa | Métrica | Argentina hoy | Con los proyectos (precios de los estudios) | Con los proyectos (precios 2026) | Proyectos argentinos |
|---|---|---|---|---|---|
| McEwen | ingresos económicos | ≈ 42% (San José) | **≈ 81%** (Los Azules ≈ 67%) | ≈ 84% | Los Azules (≈ 46,3% vía McEwen Copper), San José (49%) |
| Lundin Mining | ingresos | 0% | **47%** | 56% | Vicuña (50%) |
| Glencore | cobre propio | 0% | **36%** del cobre (≈ 30% de su meta de 1,6 Mt para 2035) | igual | El Pachón (338 kt), MARA (150 kt) |
| Ganfeng Lithium | ingresos | ≈ 4,5% | **≈ 22%** | ≈ 27% | Cauchari-Olaroz (46,7%), Mariana |
| Shandong Gold | oro | ≈ 14% | ≈ 13% (baja confianza) | igual | Veladero (50%) |
| BHP | cobre | 0% | **9%** | igual | Vicuña (50%) |
| Barrick | ingresos | ≈ 4,7% | 3,7% | 5,5% | Veladero (50%) |
| Rio Tinto | ingresos | ≈ 0,7% | **4,4%** | 5,8% | Rincón, Fénix, Olaroz (66,5%), Sal de Vida, Los Azules (35,4% vía McEwen Copper) |
| POSCO Holdings | ingresos | 0% | 1,4% | 1,8% | Sal de Oro I y II |
| Zijin Mining | ingresos | 0% | 1,2% | 1,6% | Tres Quebradas (3Q) |
| Lithium Argentina, Galan, AbraSilver, Minas Argentinas, PSJ | — | 100% | 100% | 100% | empresas de un solo país o un solo activo |

### Lo que muestran los números

1. **Hay dos tipos de empresas.** Para las gigantes (Rio Tinto, BHP, Zijin, POSCO, Barrick), la Argentina es una apuesta de crecimiento en un mineral específico que pesa poco en sus ingresos totales. Para las medianas (Lundin, McEwen, Ganfeng) y las de un solo activo, la Argentina **es** la empresa.
2. **Litio: la Argentina ya es casi todo el litio de Rio Tinto.** Con Mt Cattlin (Australia) parado, sus 46 kt atribuibles de 2025 salieron de Fénix y Olaroz. Con Rincón, Fénix, Olaroz y Sal de Vida a régimen suma ≈ 141 kt LCE: alrededor del 70% de su meta de 200 kt hacia 2028. Aun así, el litio argentino es entre 3% y 5% de los ingresos del grupo: el hierro de Pilbara sigue mandando.
3. **Cobre: la Argentina es el plan de crecimiento de Glencore.** No produce cobre en el país hoy, pero El Pachón y MARA suman ≈ 490 kt/año: ≈ 30% de su meta de 1,6 Mt para 2035. Ningún otro país le agrega tanto cobre nuevo. Compró el 56,25% de MARA a Pan American Silver y reabre Alumbrera como puente (2028).
4. **Vicuña transforma a Lundin.** La mitad de Vicuña (≈ 198 kt de cobre, 355 mil oz de oro y 11 Moz de plata por año) generaría ingresos del tamaño de toda la Lundin de hoy. A precios de 2026, el VAN del proyecto pasa de US$ 9.500 M a US$ 28.800 M: el precio del cobre define a la empresa. Para BHP, la misma mitad equivale a ≈ 10% de su cobre, y más a medida que baja la ley de Escondida.
5. **McEwen Copper → McEwen Mining.** Los Azules (cátodos SX-EW, 148 kt/año de promedio y 205 kt/año los primeros 5 años) convierte a una productora chica de oro en una empresa de cobre:
   - su parte del proyecto generaría ≈ US$ 680 M por año, ≈ 2 veces los ingresos económicos del grupo hoy (≈ US$ 341 M incluido el 49% de San José);
   - con San José, la Argentina sería ≈ 80% del negocio;
   - el VAN atribuible (46,3% de US$ 2.940 M ≈ US$ 1.360 M) es más del doble de la capitalización bursátil de McEwen (≈ US$ 626 M en dic-2026);
   - su parte de la inversión inicial (≈ US$ 1.470 M de US$ 3.168 M) también es mayor que su valor de mercado. Por eso el plan de salida a bolsa de McEwen Copper y el ingreso de socios (Rio Tinto tiene 35,4% desde dic-2026, tras comprar la parte de Stellantis) diluyen su participación. Para el accionista de McEwen Mining, Los Azules es a la vez la mayor fuente de valor y el mayor riesgo de financiamiento.
6. **Oro y plata: extender, no crecer.** El RIGI de Veladero cubre nuevas pilas de lixiviación (+1,63 Moz) y alarga la vida de la mina; Veladero fue ≈ 7% de las onzas de Barrick en 2025.

## 2. Energía: el RIGI cambia el destino, no el país

| Empresa | Peso de los proyectos RIGI en el total proyectado (precios de los estudios) | Proyectos |
|---|---|---|
| Golar LNG | **≈ 81% del backlog de EBITDA de sus FLNG** | Hilli (US$ 285 M/año) y MK II (US$ 400 M/año), 20 años cada uno |
| Pampa Energía | **≈ 61%** (≈ 65% con precios 2026) | Rincón de Aranda, Fértil Pampa (urea), 20% de Southern Energy |
| Pluspetrol | ≈ 40% de lo que opera en la Argentina | Bajo del Choique – La Invernada |
| Vista Energy | ≈ 21% (≈ 25%) | 35% de Bajo del Toro |
| YPF | ≈ 9% (≈ 11%), sin contar Argentina LNG | 65% de Bajo del Toro, 25% de Southern Energy; Argentina LNG (US$ 50.750 M, Res. ME 2027/2026) sin participación informada |

- **Golar es, proporcionalmente, la empresa global más expuesta al RIGI**: la Argentina es ≈ 80% de su backlog y además cobra ≈ US$ 100 M por año por cada dólar que el GNL supere los US$ 8/MMBtu.
- **Pampa es la empresa local más transformada**: pasa de vender electricidad y gas en el mercado interno a exportar petróleo, GNL y urea.
- **Las globales del petróleo** (Chevron, Shell, TotalEnergies) tienen en la Argentina ≈ 1–2% de su producción; entran al circuito sobre todo como accionistas de VMOS.
- **BP** llega por PAE (50%), el mayor socio de Southern Energy. **Eni y XRG (ADNOC)** entran con Argentina LNG; Eni aporta su experiencia en FLNG (Coral Sul, Congo LNG).

## 3. La Argentina en el mundo

| Producto | Hoy | Con la cartera (contra el mercado actual) |
|---|---|---|
| Litio | 7,9% (23.000 t de litio contenido en 2025, USGS) | 573 kt LCE en 2035 si avanzan 15 proyectos: casi 5 veces lo de hoy |
| Cobre | 0% | ≈ 4–5% (≈ 1 Mt/año con Vicuña, El Pachón, MARA y Los Azules, contra 23 Mt mundiales, USGS) |
| Oro | ≈ 1,1% (1,18 Moz en 2025 contra 3.300 t mundiales, USGS) | sobre todo compensa la caída de las minas maduras |
| Plata | 3,1% (800 t en 2025, USGS; la CAEM informa 22,1 Moz) | Diablillos sumaría ≈ 14 Moz/año en sus primeros años |
| Petróleo | ≈ 0,9% (939 mil bbl/d, ago-2026) | ≈ 1,5% si se duplica el shale hacia 2030 |
| GNL | 0% | ≈ 4% del comercio mundial actual (Southern Energy + Argentina LNG ≈ 18 Mtpa) |

## 4. El circuito productivo: dónde queda el valor

- **Litio:** salmuera de la Puna → carbonato, cloruro o hidróxido en el salar (hidróxido en Güemes) → puertos del norte de Chile y Buenos Aires → cátodos y celdas en China, Corea y Japón → baterías. El mayor margen queda afuera.
- **Cobre:** pórfidos de alta cordillera → concentrado (Vicuña, MARA, El Pachón) o cátodo listo (Los Azules) → fundiciones de China, Japón, Corea, India o Alemania → cables, redes eléctricas y electrificación.
- **Oro y plata:** doré en la mina → refinerías de Suiza y de América del Norte.
- **Petróleo:** Vaca Muerta → VMOS hasta Punta Colorada → refinerías de EE.UU., Chile, Brasil y Asia.
- **Gas:** Vaca Muerta → gasoductos dedicados → FLNG en el Golfo San Matías → Alemania (SEFE, 2 Mt/año) y Asia.
- **Urea:** gas → amoníaco y urea en Ingeniero White → Brasil, EE.UU. y el agro local. Es la cadena RIGI que más valor industrial agrega dentro del país.

## Límites

- Las participaciones y capacidades son las publicadas por las empresas y las resoluciones del Boletín Oficial. Cuando faltan, el proyecto se muestra sin entrar en la suma.
- Las cifras con ≈ son estimaciones: ingresos de Vista (desde su EBITDA y margen), de Pampa (orden de magnitud), el 49% de San José en McEwen, la producción minera de Shandong Gold y el aporte actual de Veladero a Barrick.
- Monedas: RMB 7,19 y KRW 1.420 por dólar (promedios 2025).

## 5. Laboratorio de valuación

En la vista **Circuito global**, debajo del mapa, cada proyecto con datos públicos suficientes tiene un flujo de fondos simplificado: producción × (precio − costo oficial) − regalías − impuesto a las ganancias − inversión, descontado a 2026. Se pueden mover el precio, la tasa de descuento, la inversión, el costo y la alícuota (RIGI 25% contra régimen general 35%). Muestra VAN, TIR, repago, precio de equilibrio, margen por unidad, intensidad de capital, una tabla de sensibilidad precio × tasa, un gráfico de qué variable mueve más el valor y el VAN que le corresponde a cada empresa (y qué parte de su capitalización representa).

Resultado del modelo con el precio de cada estudio, contra lo que publicó la empresa (VAN a 100% del proyecto):

| Proyecto | Costo oficial | Modelo | Estudio publicado |
|---|---|---|---|
| Los Azules | AISC US$ 2,11/lb | VAN8 ≈ US$ 2.500 M, TIR 19%, equilibrio US$ 3,21/lb | VAN8 US$ 2.940 M, TIR 19,8%, equilibrio US$ 3,10/lb |
| Vicuña | AISC neto US$ 0,47/lb | VAN8 ≈ US$ 10.900 M | VAN8 US$ 9.500 M (PEA) |
| Diablillos | AISC US$ 19,89/oz AgEq | VAN5 ≈ US$ 2.800 M | VAN5 US$ 3.003 M |
| Hombre Muerto Oeste (fase 1) | US$ 3.963/t | VAN8 ≈ US$ 400 M | VAN8 US$ 460 M |
| MARA | AISC US$ 1,44/lb (2020) | VAN8 ≈ US$ 3.300 M | US$ 1.906 M con precios de 2020 |
| Rincón, Cauchari-Olaroz etapa 2, Veladero, Bajo del Toro | ver supuestos | estimación propia | sin estudio económico público |

El modelo es más simple que los estudios (sin capital de trabajo, deuda ni quebrantos), así que sirve para ver sensibilidades y órdenes de magnitud, no para reemplazarlos. Los supuestos propios de cada proyecto están escritos en la ficha.

**McEwen:** con el precio del estudio, su 46,3% de Los Azules vale ≈ US$ 1.160 M en el modelo, casi el doble de su capitalización (≈ US$ 626 M en dic-2026). Con 2 puntos más de tasa (de 8% a 10%), el VAN a 100% cae ≈ US$ 750 M, un 30%: casi lo mismo que una baja de 10% en el precio del cobre (≈ US$ 900 M). Por eso las desarrolladoras sufren tanto cuando suben las tasas, aunque el metal no caiga.

## 6. Movimiento

La vista usa el mismo lenguaje de movimiento que el resto del sitio (aparición en cascada, barras que crecen con `scaleX`, flujos de exportación animados, pulso en los proyectos de la empresa elegida, vuelo de cámara del mapa hacia su huella global) y [Motion](https://motion.dev) 14.4.0 para los números del laboratorio: resortes sin rebote que parten del valor que se ve en pantalla y heredan la velocidad, de modo que mover un deslizador nunca produce saltos. Todo respeta «reducir movimiento».
