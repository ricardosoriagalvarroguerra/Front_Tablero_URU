# Diseño, análisis y decisiones · Tablero URU

Estado al **24-dic-2026**. La sección 00 documenta la versión 1.0 (una pantalla por
pestaña + biblioteca de gráficos); la 0 la versión 0.9 y la 0.b la 0.2 (capa analítica);
las secciones 1–6 conservan las decisiones de la adaptación BOL/ARG → URU.

## 00. Versión 1.0 — una pantalla por pestaña y biblioteca de gráficos

| Decisión | Detalle |
|---|---|
| Sistema de diseño | Tinta sobre papel (claro) o papel sobre tinta (oscuro), Archivo, regla de 1 px bajo cada título de panel, etiquetas en versalitas de 11 px. El color sólo comunica: azul = favorable, naranja = desfavorable; el resto es gris o tinta. Tokens en `src/index.css`. |
| Sin desplazamiento | Con ventana ≥ 1100 × 600 px la app ocupa `100dvh` y cada pestaña es una grilla (`TabGrid`) con filas en fracciones. Los gráficos (`src/viz/`) miden su panel con `ResizeObserver` y se dibujan al tamaño real; las listas (`FitList`) muestran sólo las filas que caben y un «+N». Por debajo de ese tamaño los paneles se apilan con alto mínimo. |
| Menos texto | Las lecturas largas pasan a los modales (KPI, gráfico, noticia, nota ejecutiva). En pestaña quedan cifras, gráficos y una línea por punto. |
| Catálogo único | `src/charts/catalog.tsx` define cada gráfico una vez (título, tema, forma, fuente, fecha, etiquetas de búsqueda y `render`). Las pestañas y la **Biblioteca de gráficos** usan el mismo catálogo. |
| Biblioteca | Búsqueda sin tildes por título, tema, forma, fuente y etiquetas; filtros por forma y tema; tarjetas con miniatura viva; vista ampliada con ← → entre los gráficos filtrados. La búsqueda del encabezado abre la biblioteca. |
| Marcas | Un solo eje por gráfico, grilla fina, barras ≤ 24 px con extremo redondeado, líneas de 2 px con punto final y su valor, leyenda sólo con ≥ 2 series, tooltip al pasar el mouse. |

## 0. Versión 0.9 — «tablero vivo» (coordinada con el Tablero BOL)

Misma forma de API y piezas reutilizables en ambos tableros:

| Pieza | URU | Detalle |
|---|---|---|
| Ingesta automática | backend `src/ingest/` | BCU (dólar interbancario, web service SOAP) y FMI WEO (región). `npm run ingest`, `POST /api/ingesta` (Bearer `INGEST_TOKEN`), bitácora `ingesta_corridas`, UPSERT en `indicador_observaciones` con recálculo del delta y `fuente_estado` real. Corre también al arrancar, después del seed. |
| Comparador regional | `GET /api/region` · pestaña Región | ARG BOL BRA CHL COL ECU PER PRY URY; PIB, inflación, deuda, resultado fiscal, cuenta corriente y desempleo 2015–2027 (proyección desde 2026). |
| Alertas | `src/alertas.ts` (idéntico en front y back) · `GET /api/alertas` | Umbrales explícitos: inflación vs rango meta, expectativas > 4,75%, tasa real < 0,5 pp, PIB < 1% (< 0 alta), déficit > 3,5% (> 4,5% alta), deuda > 70%, desempleo > 8,5%, salario real < 0, riesgo país > 150 pb o +20 pb, reservas −5% vs máximo, indicadores desactualizados. |
| Frescura | `src/frescura.ts` (idéntico en front y back) | Umbral = vigencia + rezago habitual de publicación: diaria 4 días, semanal 14, mensual 75, trimestral 170, semestral 290, anual 500. Hasta 2× = «con rezago»; más = «desactualizado». |
| Nota ejecutiva | `NotaEjecutiva.tsx` | Hoja imprimible con CSS de impresión propio. |

> Diferencia deliberada con la propuesta inicial de BOL: los umbrales de frescura suman el rezago de
> publicación (un dato mensual de 48 días, como el desempleo de septiembre publicado a fines de octubre,
> está «al día»), y se agregan semanal y semestral.

## 0.b Versión 0.2 — «llevar el tablero a otro nivel»

### 0.1 Capa analítica (Módulo Z, pestaña **Análisis**)

El tablero pasó de *mostrar datos* a *interpretarlos*, manteniendo separado el dato
de fuente del juicio:

| Pieza | Qué es | Dónde |
|---|---|---|
| **Tesis** | Lectura de conjunto: titular, bajada y 6 puntos clave | `ANALISIS.tesis` |
| **Semáforo macro** | 8 dimensiones con estado, score 1–5, tendencia y dato ancla | `ANALISIS.semaforo` |
| **Indicadores derivados** | Tasa real ex-ante, brecha vs centro de la meta, anclaje de expectativas, índice de miseria, carga de intereses (MEF), crecimiento vs potencial — **calculados en vivo** con fórmula visible y reglas de interpretación | `src/analytics.ts` |
| **Proyecciones** | Tabla MEF / BCU / encuesta / FMI / calificadoras / CEPAL / BBVA, con rango de dispersión | `ANALISIS.proyecciones` |
| **Escenarios 2027** | Base / optimista / riesgo con probabilidad subjetiva y gatillos observables | `ANALISIS.escenarios` |
| **Riesgos y catalizadores** | Mapa filtrable ordenado por impacto | `ANALISIS.riesgos` |
| **Lecturas** | Párrafo analítico al tope de cada pestaña y por KPI (en el modal) | `ANALISIS.lecturas`, `kpiLecturas` |

En la BDR vive como documento `jsonb` en la tabla `analisis` (clave `vigente`) y se sirve
en `GET /api/analisis`. Si el backend no expone el endpoint, el front usa la capa
embebida (no rompe el resto de los datos en vivo).

Reglas de los derivados (umbrales explícitos en `analytics.ts`): tasa real contra una
neutral de ~2,5% (con la TPM en 6,25% faltaban ~0,8 puntos): ±0,5 pp «cerca de la neutral»,
por debajo «todavía expansiva» · brecha |≤0,25 pp| «en el centro» · anclaje |≤0,3 pp|
«anclado» · índice de miseria ≤11 bajo / ≤13,5 intermedio · potencial 1,9% (Comité de
Expertos del MEF).

### 0.2 Rediseño de la interfaz

- **Tokens nuevos:** neutros fríos, acento ámbar «sol» + celeste informativo, tonos
  `*-soft` para rellenos, sombras sutiles y degradé de fondo; tarjetas `card` (radio 10px).
- **Encabezado:** marca con sol, estado de la conexión y fecha de corte, búsqueda
  ampliada (también busca en definiciones) y **cinta de cotizaciones** animada.
- **Pestañas** tipo «pill» con código de módulo y atajos `1–8`.
- **KPIs:** destacados = IPC (con banda del rango meta), PIB y TPM; grupos con etiqueta
  completa (antes se truncaba a «I…»), fecha por indicador y delta compacto.
- **Gráficos** (`SeriesChart`): ejes con períodos reales, banda meta, líneas de
  referencia, barras ± para déficit/PIB y tooltip. Las series ahora llevan `periodos`.
- **Paneles:** Monetario con inflación vs meta, trayectoria del COPOM y regla de
  anclaje; Fiscal con barras del déficit vs meta estructural y pilares visuales;
  Actividad con barras divergentes por sector; Agro con ranking de exportaciones y
  notas por producto; Mercados con escalones sobre grado inversor; agenda semanal sin
  solapes; feed con altura fija y filtros tipo chip; modal de KPI con min/máx/promedio,
  cambio en la ventana y lectura.
- **Honestidad visual:** los datos que no pudieron re-verificarse muestran su fecha
  original y la etiqueta «sin actualizar» (UBI, turismo, competitividad).

## Adaptación BOL / ARG → URU

Cómo se adaptaron los Tableros Inteligentes BOL y ARG a la coyuntura uruguaya.

## 1. Qué se conservó (1:1)

- **Estética y paleta:** tokens monocromáticos + acento ámbar, modo claro/oscuro,
  Inter + JetBrains Mono, densidad Bloomberg. Primitivos (`Sparkline`, `Delta`,
  `Donut`, `Panel`, `Tag`, `SectionTitle`), `Header`, `Tabs`, `KpiCard`/`KpiGroup`,
  `KpiModal`, `NewsPanel`/`NewsModal`, `CalendarioPanel`, `HealthFooter`.
- **Arquitectura:** React + Vite + Tailwind ↔ Fastify + `pg` ↔ PostgreSQL con
  vistas `v_*`; fallback offline a `mockData.ts`; seed generado desde el mock.
- **Lógica:** color direccional por polaridad (`tone.ts`), tira de KPIs siempre
  visible + pestañas, búsqueda, atajos de teclado, mapa coroplético + leyenda.
- **Regla de oro:** no inventar; todo corroborado (ver `SOURCES.md`).

## 2. Qué cambió (contexto uruguayo)

| Bolivia / Argentina | Uruguay | Por qué |
|---|---|---|
| Mapa de **bloqueos** (BOL) / pestaña **Dólar** con brecha y bandas (ARG) | Pestaña **Agro** (complejo agroexportador) | El peso uruguayo flota libre y es convertible: no hay brecha. El eje real es el agroexportador, motor de divisas. |
| Riesgo país alto, ratings basura (ARG B-/Caa1) | **Grado inversor** (UBI ~53 pb, S&P BBB+, Moody's Baa1, Fitch BBB, DBRS BBB) + **SSLB** | Uruguay es el espejo positivo: la historia es la solidez crediticia, no la fragilidad. |
| Energía = **Vaca Muerta** (petróleo/gas, ARG) | Pestaña **Energía** = matriz **~98% renovable** + hidrógeno verde | El diferencial energético uruguayo es la generación limpia, no los hidrocarburos. |
| Mapa provincial de **inflación** (24 jurisdicciones, ARG) | Mapa departamental de **actividad económica** (19 deptos) | Uruguay no publica IPC por departamento; el dato relevante y disponible es el peso económico-productivo. |
| Ancla fiscal = **superávit** (ARG) | **Regla fiscal** (3 pilares) con **déficit ~4,7% PIB** y tensión política | En Uruguay el frente fiscal es el principal riesgo del rating, no un logro. |
| Externo con **FMI** (ARG) | Externo con **turismo** (sensible a Argentina), IED, destinos | Uruguay no tiene programa con el FMI; su externo gira en torno al comercio agro y el turismo. |

## 3. KPIs de la tira (15)

Destacados: **IPC interanual · PIB · TPM**. Grupos: Precios y monetario (IPC m/m,
expectativas, dólar, reservas) · Empleo, ingresos y agro (desempleo, salario real,
pobreza, novillo) · Fiscal, crédito y externo (resultado fiscal, deuda, UBI,
exportaciones).

## 4. Módulo estrella: Agro

Reemplaza al Dólar de Argentina. Hero del **novillo** (referencia carne) + faena +
**donut de destinos del complejo cárnico** (EE.UU./NAFTA, China, UE) + grilla de
7 productos (carne, celulosa, soja, lácteos, trigo, madera, arroz) con precio,
exportaciones, participación y sparkline. Header con la coyuntura del complejo.

## 5. Mapa departamental

19 departamentos coloreados por **índice de actividad económica** (base 100 =
Montevideo). Geometría real de geoBoundaries (ODbL), proyectada con Mercator en
build-time. Zonas (Montevideo, Metropolitana, Litoral, Centro, Norte, Este) para
agrupar la leyenda. El `valor_alt` muestra el peso aproximado en el PIB nacional.

## 6. Pendiente (decisión del usuario)

- **Ingesta en vivo:** conectores automáticos a INE, BCU, MEF/UGD,
  INAC/Uruguay XXI, DGI, MIEM/ADME y República AFAP/BEVSA.
- **PIB departamental:** hoy el mapa usa un índice de peso económico relativo
  (ilustrativo); falta una serie oficial de actividad por departamento.
- **Precios ANCAP, base monetaria, importaciones mensuales, precios secundarios de
  bonos y demanda eléctrica** quedan en `s/d` hasta tener fuente puntual.
