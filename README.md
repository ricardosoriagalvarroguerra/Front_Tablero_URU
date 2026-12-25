# Tablero Inteligente URU · Command Center

Dashboard de inteligencia económica sobre Uruguay: un *command center* que
consolida, en una sola vista, las señales relevantes para decisiones
financieras, institucionales y de planificación.

Diseño **minimalista, tinta sobre papel**: tipografía Archivo, fondo claro u oscuro,
reglas finas bajo cada título y color **sólo con significado** (azul = favorable,
naranja = desfavorable). Cada pestaña **cabe en una pantalla sin desplazamiento**
(≥ 1100 × 600 px): la grilla reparte el alto disponible, los gráficos se dibujan
al tamaño real de su panel y las listas muestran sólo las filas que entran
(«+N» indica las ocultas). Debajo de ese tamaño los paneles se apilan.
**React 18 + TypeScript + Vite + Tailwind CSS + d3**, backend **Fastify + `pg`**,
BDR **PostgreSQL** (`uruguay`).

> **Regla de oro (igual que BOL/ARG): no inventar datos.** Cada cifra está
> corroborada contra fuente oficial/primaria (INE, BCU, MEF/UGD, INAC, Uruguay
> XXI, DGI, MIEM/ADME, República AFAP) o medio reputado que la cita, con
> verificación cruzada de las cifras titulares. Lo no corroborable se marca `s/d`.
> Ver [`docs/SOURCES.md`](docs/SOURCES.md).

## Coyuntura (snapshot 24-dic-2026)

Yamandú Orsi (Frente Amplio) cerca de cumplir dos años de gobierno, con Gabriel Oddone
en Economía. El **BCU subió la tasa de política a 6,25%** el 23-dic, la segunda suba en tres
reuniones, con la **inflación en 5,04%** (nov), sobre el centro de la meta (4,5%) y dentro del
rango 3–6%; espera un techo cerca de 6% en febrero. La próxima decisión es el 11-feb-2027. El
**PIB del 3T creció 1,5% i/a** (+1,1% desestacionalizado), con energía, construcción y refinería
al frente y el comercio en baja; en nueve meses suma +0,7%. El **dólar** tocó $41,81 el 15-dic,
máximo del año, y cedió a **$41,30**. El **desempleo subió a 6,9%** (nov) porque más gente busca
trabajo. La DGI sumó su segundo mes en alza (+4,7% real), pero el déficit del SPG sigue en
**−4,7% del PIB** (12m a oct). El novillo se estabilizó en US$5,68 y el riesgo país (**86 pb**)
sigue siendo el menor de la región.

De los 17 indicadores principales, 14 se actualizan solos dos veces por día desde la fuente
oficial (ver el README de **Back_Tablero_URU**). El novillo de la ACG, el riesgo país (EMBI y UBI), las
noticias, la agenda y el análisis se cargan a mano y llevan su fecha.

## Adaptación respecto de los tableros de Bolivia y Argentina

Bolivia tenía un **mapa de bloqueos**; Argentina lo reemplazó por el módulo
estrella **Dólar** (multi-cotización + brecha + bandas). Para Uruguay nada de eso
aplica (no hay brecha cambiaria), así que se reemplazó por lo verdaderamente
distintivo de su realidad económica:

- **Módulo estrella `Agro y energía`** — el complejo agroexportador (carne/novillo,
  celulosa, soja, lácteos, arroz, trigo, madera): precios, exportaciones,
  participación y destinos (China/UE/EE.UU.). Es el motor de divisas del país.
- **`Mercados` en clave grado inversor** — UBI (riesgo país), bonos globales en
  USD/pesos/UI, el **SSLB** (1er bono soberano del mundo atado a metas
  ambientales) y los ratings BBB de las 4 calificadoras.
- **Energía junto al agro** — la matriz eléctrica **~98% renovable**, exportación de
  excedentes y proyectos de hidrógeno verde (un diferencial global de Uruguay).
- **Mapa departamental de actividad** — coroplético de los **19 departamentos**
  por índice de actividad económica (reemplaza el mapa de inflación regional
  manteniendo la identidad visual del mapa).

## Pestañas

Todas comparten el mismo esqueleto: una frase con la conclusión, una fila de
indicadores sin recuadros y una grilla de paneles. El título de cada gráfico lo amplía
(con navegación ← →) y cada indicador abre su serie, definición y lectura. Los años y
meses sin dato se dibujan como hueco: nunca se unen puntos que no existen.

| Tecla | Pestaña | Contenido |
|---|---------|-----------|
| 1 | Resumen | 7 indicadores, inflación y tasa de política 2015→hoy, PIB anual, semáforo macro, lectura con alertas, noticias y agenda. |
| 2 | Precios y BCU | Inflación vs rango meta, expectativas, incidencia por rubro, inflación mensual, dólar y reservas. |
| 3 | Actividad | PIB anual, trimestral y por sector, desempleo, salario real y mapa departamental. |
| 4 | Fiscal | Resultado y deuda (serie anual y 12 meses), déficit 2026 según cada fuente, regla fiscal, déficit y deuda en la región. |
| 5 | Externo | Exportaciones anuales y mensuales, destinos, cuenta corriente, competitividad, dólar y precios de exportación. |
| 6 | Agro y energía | Novillo, productos de exportación, destinos del agro, matriz eléctrica y combustibles. |
| 7 | Mercados | Riesgo país propio y regional, calificaciones 2015→hoy, rendimiento de bonos y bono atado a metas ambientales. |
| 8 | Región | Uruguay frente a 8 países (FMI WEO 2015–2027): ranking por año, trayectoria, panorama en mapa de calor y déficit vs deuda. |
| 9 | Análisis | Hoy frente a su historia (en desvíos estándar), proyecciones por fuente, riesgos y oportunidades, escenarios 2027. |
| H | Histórico | Series anuales 2015 → hoy de cada indicador, con promedio. |
| 0 / B | **Biblioteca de gráficos** | Todos los gráficos del tablero: búsqueda por texto (sin tildes), filtro por tipo y por tema; cada tarjeta se amplía. |

Los gráficos salen de un único catálogo (`src/charts/catalog.tsx`), de modo que la
pestaña y la biblioteca muestran exactamente lo mismo. La nota ejecutiva (`N`) arma
una hoja imprimible con tesis, KPIs, semáforo, alertas y agenda; «Fuentes» (en el
encabezado) muestra el estado de cada fuente.

## Arquitectura (full-stack)

```
React (src/) ──fetch──> Fastify (server/) ──pg──> PostgreSQL (db/ · uruguay · vistas v_*)
        └── fallback a mockData si la API no responde ──┘
```

Correr todo:

```bash
# 1) BDR (una vez)
psql -d uruguay -f db/schema.sql && node db/generate-seed.mjs && psql -d uruguay -f db/seed.sql
# 2) API
cd server && npm install && npm run dev      # :5174
# 3) Frontend
npm install && npm run dev                   # :5180
```

Si la API no responde, el frontend usa los datos embebidos
(`src/data/mockData.ts`); el encabezado indica el origen («BDR en vivo» / «datos
locales»).

> El **backend** vive en su propio repo (**Back_Tablero_URU**) y la **BDR** se
> aprovisiona en Railway con `db/schema.sql` + `db/seed.sql`.

## Despliegue (Railway)

- **Frontend** (este repo): build estático con `npm run build` → servir `dist/`.
  Start command sugerido en Railway: `npx serve -s dist -l $PORT`. En producción usa
  el backend de Railway; para apuntar a otro, setear `VITE_API_URL` **antes del
  build** (Vite la inlinea). Si el backend no responde, el front cae a los datos
  locales.
- **Backend** (`Back_Tablero_URU`): Node + `npm start`; setear `DATABASE_URL`,
  `CORS_ORIGIN` (la URL de este front) y dejar que Railway inyecte `PORT`.
- **BDR**: el backend aplica `db/schema.sql` + `db/seed.sql` **automáticamente al arrancar** cuando cambia la versión del seed (ver Back_Tablero_URU · `src/bootstrap.ts`). Tras regenerar el seed aquí, copiarlo al backend con `npm run sync:db` en ese repo. Manual: `psql "$DATABASE_URL" -f db/schema.sql && psql "$DATABASE_URL" -f db/seed.sql`.

## Atajos de teclado

- `/` — buscar gráficos (abre la biblioteca) · `1–9` — cambiar de pestaña · `0` o `B` — biblioteca de gráficos · `N` — nota ejecutiva · `D` — modo claro/oscuro · `R` — refrescar · `←/→` — gráfico anterior/siguiente en la vista ampliada · `Esc` — cerrar

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:5180
npm run build      # type-check + build de producción a dist/
npm run typecheck  # solo verificación de tipos
npm run gen:map    # regenerar el mapa departamental (scripts/generate-uruguay-map.mjs)
```

## Mapa de Uruguay · datos geográficos

El mapa usa **geometría cartográfica real** de los 19 departamentos. Pipeline
(build-time, `npm run gen:map`):

1. Fuente: **geoBoundaries · gbOpen URY ADM1** (OpenStreetMap / Wambacher, ODbL
   1.0) → [`scripts/uruguay-adm1.geojson`](scripts/uruguay-adm1.geojson).
2. Simplificación Douglas–Peucker + reorientación de winding por anillo.
3. Proyección **Mercator** ajustada al viewBox → paths SVG compactos.
4. Salida: [`src/data/uruguayGeo.ts`](src/data/uruguayGeo.ts) con paths,
   centroides de etiqueta, la zona económica de cada departamento y
   `project(lon,lat)`.

Cada departamento se colorea por su **índice de actividad económica** (peso
relativo, base 100 = Montevideo). Las zonas (Montevideo, Metropolitana, Litoral,
Centro, Norte, Este) agrupan los departamentos para la leyenda.

> **Atribución:** límites departamentales de **geoBoundaries** (ODbL 1.0,
> OpenStreetMap). `d3-geo` se usa sólo en build-time; no entra al bundle.

## Integración de datos reales (próxima fase)

Los puntos de conexión están marcados con `// TODO` en `src/data/mockData.ts`:

- **INE** — IPC, IVFIM industria, empleo (ECH), pobreza, IMS salario real.
- **BCU** — PIB (Cuentas Nacionales), tipo de cambio, reservas, TPM (COPOM),
  encuesta de expectativas, balanza de pagos.
- **MEF / UGD** — resultado fiscal, regla fiscal, deuda soberana, ratings.
- **INAC / Uruguay XXI** — carne (novillo, faena, exportaciones), comercio
  exterior por producto y destino, IED.
- **DGI** — recaudación. **MIEM / ADME / UTE** — matriz de generación, demanda.
- **República AFAP / BEVSA** — UBI / IRU (riesgo país).
- **Agregador RSS** — El País, El Observador, Búsqueda, la diaria, Montevideo
  Portal, Ámbito Uruguay.
