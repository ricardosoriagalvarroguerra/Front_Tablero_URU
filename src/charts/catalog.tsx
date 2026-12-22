// Catálogo único de gráficos. Cada pestaña compone sus paneles con estas
// definiciones y la «Biblioteca de gráficos» las lista todas para buscar y
// ampliar: un gráfico se define una sola vez y se ve igual en ambos lugares.

import type { ReactNode } from 'react';
import type { DashboardData } from '../useDashboardData';
import type { Kpi } from '../types';
import { LineChart } from '../viz/LineChart';
import { BarChart, HBars, toneColor } from '../viz/BarChart';
import { DotScale } from '../viz/DotScale';
import { MapaUY } from '../viz/MapaUY';
import { Scatter } from '../viz/Scatter';
import { HeatGrid } from '../viz/HeatGrid';
import { derivados, META, POTENCIAL } from '../analytics';
import { polarityOf } from '../tone';
import { n, sg } from '../fmt';

export type TabId =
  | 'resumen' | 'precios' | 'actividad' | 'fiscal' | 'agro' | 'externo' | 'mercados'
  | 'region' | 'historico' | 'analisis' | 'biblioteca';

export const CATEGORIAS = [
  'Precios y BCU', 'Actividad y empleo', 'Fiscal y deuda', 'Agro', 'Externo', 'Mercados', 'Energía', 'Región', 'Histórico', 'Análisis',
] as const;
export type Categoria = (typeof CATEGORIAS)[number];

export type Forma = 'Línea' | 'Barras' | 'Ranking' | 'Escala' | 'Dispersión' | 'Calor' | 'Mapa';
export const FORMAS: Forma[] = ['Línea', 'Barras', 'Ranking', 'Escala', 'Dispersión', 'Calor', 'Mapa'];

export interface ChartDef {
  id: string;
  title: string;
  cat: Categoria;
  tab: TabId;
  forma: Forma;
  source: string;
  asof: string;
  /** Una línea de contexto (se muestra en la biblioteca y al ampliar). */
  note?: string;
  tags?: string[];
  render: () => ReactNode;
}

const p1 = (v: number) => `${n(v, 1)}%`;
const p2 = (v: number) => `${n(v, 2)}%`;
const s1 = (v: number) => `${sg(v, 1)}%`;
const usdM = (v: number) => `${n(v, 0)}`;

/** Años del histórico: «2026*» = dato vigente del año en curso. Un año sin dato queda como hueco visible. */
function hist(k: Kpi | undefined) {
  const h = k?.historico ?? [];
  const labels: string[] = [];
  const values: (number | null)[] = [];
  h.forEach((p, i) => {
    const a = Number(p.periodo.slice(0, 4));
    const prev = i ? Number(h[i - 1].periodo.slice(0, 4)) : NaN;
    for (let y = prev + 1; y < a; y++) {
      labels.push(String(y));
      values.push(null);
    }
    labels.push(p.periodo);
    values.push(p.valor);
  });
  return { labels, values };
}
const prom = (vals: (number | null)[]) => {
  const v = vals.filter((x): x is number => x != null);
  return v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
};

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
/** Mes corrido de cada etiqueta («ago», «jun*»); null si alguna no es un mes. */
function corridos(per: string[]): number[] | null {
  let vuelta = 0;
  let ant = -1;
  const out: number[] = [];
  for (const p of per) {
    const m = MESES.indexOf(p.replace('*', ''));
    if (m < 0) return null;
    if (m <= ant) vuelta += 12;
    ant = m;
    out.push(m + vuelta);
  }
  return out;
}
/** Posición real en el tiempo de una serie corta: por fecha exacta o por mes. */
const posiciones = (k: Kpi) => k.fechas?.map((f) => Date.parse(f)) ?? corridos(k.periodos ?? []) ?? undefined;
/** Columnas mensuales con los meses sin dato como hueco, no comprimidos. */
function conHuecos(k: Kpi): { labels: string[]; values: (number | null)[] } {
  const per = k.periodos ?? [];
  const c = corridos(per);
  if (!c) return { labels: per, values: k.spark };
  const labels: string[] = [];
  const values: (number | null)[] = [];
  for (let m = c[0]; m <= c[c.length - 1]; m++) {
    const i = c.indexOf(m);
    labels.push(i >= 0 ? per[i] : MESES[m % 12]);
    values.push(i >= 0 ? k.spark[i] : null);
  }
  return { labels, values };
}

const NOTCH_SP = ['BBB−', 'BBB', 'BBB+', 'A−'];
const NOTCH_MO = ['Baa3', 'Baa2', 'Baa1', 'A3'];
const notch = (r: string, scale: string[]) => {
  const base = r.replace(/\s*\(.*\)/, '').replace('-', '−').trim();
  const i = scale.indexOf(base);
  return i < 0 ? null : i + 1;
};

export function buildCatalog(d: DashboardData): ChartDef[] {
  const K = Object.fromEntries(d.indicadores.map((k) => [k.id, k])) as Record<string, Kpi | undefined>;
  const out: ChartDef[] = [];
  const add = (c: ChartDef) => out.push(c);
  const kp = (id: string) => K[id];

  // ── Precios y BCU ──────────────────────────────────────────────────
  const ipc = kp('ipc_interanual');
  if (ipc) {
    add({
      id: 'ipc_meta', title: 'Inflación interanual vs meta', cat: 'Precios y BCU', tab: 'precios', forma: 'Línea',
      source: ipc.source, asof: ipc.asof, note: 'IPC a 12 meses frente al rango meta del BCU (3–6%, centro 4,5%).', tags: ['ipc', 'inflación', 'meta', 'bcu'],
      render: () => (
        <LineChart labels={ipc.periodos ?? []} series={[{ name: 'IPC i/a', values: ipc.spark }]} fmt={p2} tickFmt={(v) => n(v, 1)}
          band={{ from: META.piso, to: META.techo, label: 'rango meta 3–6%' }} refs={[{ value: META.centro, label: 'centro 4,5%' }]} />
      ),
    });
  }
  const ipcm = kp('ipc_mensual');
  if (ipcm) {
    add({
      id: 'ipc_mensual', title: 'Inflación mensual', cat: 'Precios y BCU', tab: 'precios', forma: 'Barras',
      source: ipcm.source, asof: ipcm.asof, note: 'Variación del IPC en cada mes.', tags: ['ipc', 'inflación', 'mensual'],
      render: () => <BarChart {...conHuecos(ipcm)} fmt={p2} tickFmt={(v) => n(v, 1)} />,
    });
  }
  if (d.actividad.ipcRubros.length) {
    add({
      id: 'ipc_rubros', title: 'Incidencia por rubro', cat: 'Precios y BCU', tab: 'precios', forma: 'Ranking',
      source: 'INE · IPC (vía El Observador)', asof: K.ipc_mensual?.asof ?? 'último mes', note: 'Aporte de cada rubro a la variación mensual del IPC, en puntos porcentuales.', tags: ['ipc', 'rubros', 'alimentos', 'incidencia'],
      render: () => <HBars items={d.actividad.ipcRubros.map((r) => ({ label: r.label, value: r.value }))} fmt={(v) => `${sg(v, 2)} pp`} />,
    });
  }
  const tpm = kp('tpm');
  if (tpm && ipc) {
    const hi = hist(ipc);
    const ht = hist(tpm);
    add({
      id: 'tpm_ipc', title: 'Inflación y tasa de política', cat: 'Precios y BCU', tab: 'precios', forma: 'Línea',
      source: 'INE · BCU', asof: `${hi.labels[0]}–2026`, note: 'IPC dic/dic y TPM a fin de año; antes de sep-2020 el BCU no usaba tasa. Banda: rango meta vigente (3–6%).', tags: ['tpm', 'tasa', 'copom', 'ipc', 'histórico'],
      render: () => (
        <LineChart labels={hi.labels} series={[{ name: 'Inflación', values: hi.values }, { name: 'Tasa de política', values: hi.labels.map((a) => { const k = ht.labels.findIndex((x) => x.slice(0, 4) === a.slice(0, 4)); return k >= 0 ? ht.values[k] : null; }), color: 'var(--c2)' }]}
          fmt={p2} tickFmt={(v) => n(v, 0)} band={{ from: META.piso, to: META.techo, label: 'meta 3–6%' }} endLabels="all" zero />
      ),
    });
  }
  const der = derivados(d.indicadores, d.fiscal);
  const dmon = der.filter((x) => ['tasa_real', 'brecha_meta', 'anclaje'].includes(x.id));
  if (dmon.length) {
    add({
      id: 'postura_monetaria', title: 'Postura monetaria', cat: 'Precios y BCU', tab: 'precios', forma: 'Escala',
      source: 'Cálculo del tablero (BCU · INE)', asof: ipc?.asof ?? '', note: 'Tasa real ex-ante, brecha del IPC y anclaje de expectativas, en puntos porcentuales.', tags: ['tasa real', 'expectativas', 'anclaje'],
      render: () => (
        <DotScale rows={dmon.map((x) => ({ label: x.label.replace('Brecha vs centro de la meta', 'Brecha IPC vs centro').replace('Anclaje de expectativas 24m', 'Expectativas 24m vs centro'), value: x.value, display: `${sg(x.value ?? 0, 2)} pp`, tone: x.estado === 'pos' ? 'up' : x.estado === 'neg' ? 'dn' : 'ink', note: x.formula }))}
          domain={[-1.5, 2.5]} fmt={(v) => sg(v, 1)} cuts={[{ value: 0 }]} />
      ),
    });
  }
  const exp = kp('expectativas_inflacion');
  if (ipc) {
    const rows = [
      { label: 'IPC último dato', value: ipc.value },
      { label: 'Expectativa 12 meses', value: d.fiscal.expectativas.inflacion12m },
      { label: 'Expectativa 24 meses', value: d.fiscal.expectativas.inflacion24m ?? exp?.value ?? null },
    ];
    add({
      id: 'expectativas', title: 'Inflación y expectativas vs meta', cat: 'Precios y BCU', tab: 'precios', forma: 'Escala',
      source: 'INE · BCU (encuesta de expectativas)', asof: d.fiscal.expectativas.asof, note: 'El tramo gris es el rango meta; la muesca, su centro (4,5%).', tags: ['expectativas', 'meta', 'anclaje'],
      render: () => (
        <DotScale rows={rows.map((r) => ({ ...r, tone: r.value == null ? 'ink' : r.value > META.techo || r.value < META.piso ? 'dn' : Math.abs(r.value - META.centro) <= 0.3 ? 'up' : 'ink' }))}
          domain={[2, 7]} fmt={p2} band={{ from: META.piso, to: META.techo }} cuts={[{ value: META.centro }]} ticks={[2, 3, 4, 5, 6, 7]} />
      ),
    });
  }
  const tc = kp('tipo_cambio');
  if (tc) {
    add({
      id: 'dolar', title: 'Dólar interbancario', cat: 'Precios y BCU', tab: 'precios', forma: 'Línea',
      source: tc.source, asof: tc.asof, note: 'Pesos por dólar; peso en flotación, sin intervención del BCU.', tags: ['dólar', 'tipo de cambio', 'peso'],
      render: () => <LineChart labels={tc.periodos ?? []} xs={posiciones(tc)} series={[{ name: 'UYU/USD', values: tc.spark }]} fmt={(v) => n(v, 2)} tickFmt={(v) => n(v, 1)} />,
    });
  }
  const res = kp('reservas');
  if (res) {
    add({
      id: 'reservas', title: 'Reservas internacionales', cat: 'Precios y BCU', tab: 'precios', forma: 'Línea',
      source: res.source, asof: res.asof, note: 'Activos de reserva del BCU a fin de mes, en millones de US$.', tags: ['reservas', 'bcu'],
      render: () => <LineChart labels={res.periodos ?? []} xs={posiciones(res)} series={[{ name: 'US$ M', values: res.spark }]} fmt={usdM} />,
    });
  }

  // ── Actividad y empleo ─────────────────────────────────────────────
  const A = d.actividad;
  add({
    id: 'pib_trim', title: 'PIB trimestral (i/a)', cat: 'Actividad y empleo', tab: 'actividad', forma: 'Barras',
    source: A.pib.source, asof: A.pib.asof, note: 'Variación interanual del PIB por trimestre.', tags: ['pib', 'crecimiento', 'actividad'],
    render: () => <BarChart labels={A.pib.periodos ?? []} values={A.pib.series} fmt={s1} color={(v, i) => toneColor(v, 'up', i === A.pib.series.length - 1)} />,
  });
  if (A.pibSectores.length) {
    add({
      id: 'pib_sectores', title: 'PIB por sector', cat: 'Actividad y empleo', tab: 'actividad', forma: 'Ranking',
      source: A.pib.source, asof: A.pib.asof, note: 'Variación interanual de cada sector en el último trimestre.', tags: ['pib', 'sectores', 'agro', 'construcción'],
      render: () => <HBars items={A.pibSectores.map((s) => ({ label: s.label, value: s.value }))} fmt={s1} mode="diverging" polarity="up" />,
    });
  }
  add({
    id: 'mapa', title: 'Peso por departamento', cat: 'Actividad y empleo', tab: 'actividad', forma: 'Mapa',
    source: 'OPP · est. PIB departamental', asof: 'Montevideo = 100', note: 'Índice de peso económico; más oscuro = mayor peso económico (escala logarítmica).', tags: ['mapa', 'departamentos', 'territorio'],
    render: () => <MapaUY departamentos={A.departamentos} />,
  });
  const des = kp('desempleo');
  if (des) {
    add({
      id: 'desempleo', title: 'Desempleo', cat: 'Actividad y empleo', tab: 'actividad', forma: 'Línea',
      source: des.source, asof: des.asof, note: 'Tasa de desempleo mensual (ECH).', tags: ['desempleo', 'empleo', 'ech', 'trabajo'],
      render: () => <LineChart labels={des.periodos ?? []} xs={posiciones(des)} series={[{ name: 'Desempleo', values: des.spark }]} fmt={p1} />,
    });
  }
  const sal = kp('salario_real');
  if (sal) {
    add({
      id: 'salario_real', title: 'Salario real (i/a)', cat: 'Actividad y empleo', tab: 'actividad', forma: 'Barras',
      source: sal.source, asof: sal.asof, note: 'Variación interanual del salario real (IMS deflactado por IPC).', tags: ['salario', 'ingresos', 'ims'],
      render: () => { const c = conHuecos(sal); return <BarChart {...c} fmt={(v) => `${sg(v, 2)}%`} color={(v, i) => toneColor(v, 'up', i === c.values.length - 1)} />; },
    });
  }

  // ── Fiscal y deuda ─────────────────────────────────────────────────
  const F = d.fiscal;
  add({
    id: 'resultado_12m', title: 'Resultado fiscal (12 meses)', cat: 'Fiscal y deuda', tab: 'fiscal', forma: 'Línea',
    source: F.resultadoGlobal.source, asof: F.resultadoGlobal.periodo, note: 'Resultado global del Sector Público, % del PIB, año móvil.', tags: ['déficit', 'fiscal', 'resultado'],
    render: () => <LineChart labels={F.resultadoGlobal.periodos ?? []} series={[{ name: '% PIB', values: F.resultadoGlobal.series }]} fmt={p1} />,
  });
  if (F.deuda.brutaPct != null) {
    add({
      id: 'deuda_ancla', title: 'Deuda frente al ancla', cat: 'Fiscal y deuda', tab: 'fiscal', forma: 'Escala',
      source: F.deuda.source, asof: F.deuda.asof, note: 'Deuda del Sector Público Global en % del PIB; la muesca es el ancla de deuda neta (65%).', tags: ['deuda', 'ancla', 'regla fiscal'],
      render: () => (
        <DotScale rows={[
          { label: 'Deuda bruta', value: F.deuda.brutaPct, tone: 'ink' },
          { label: 'Deuda neta', value: F.deuda.netaPct, tone: (F.deuda.netaPct ?? 0) > 65 ? 'dn' : 'ink', note: 'ancla de deuda neta: 65% del PIB' },
          { label: 'En moneda local', value: F.deuda.monedaLocalPct, tone: 'up', note: '% del total' },
        ]} domain={[0, 100]} fmt={p1} cuts={[{ value: 65 }]} ticks={[0, 25, 50, 65, 75, 100]} />
      ),
    });
  }

  const fisP = d.analisis.proyecciones.filter((p) => p.fiscal2026 != null);
  if (fisP.length) {
    add({
      id: 'proy_fiscal', title: 'Déficit 2026 según cada fuente', cat: 'Fiscal y deuda', tab: 'fiscal', forma: 'Escala',
      source: 'MEF · FMI · calificadoras', asof: d.analisis.asof, note: 'Resultado fiscal proyectado para 2026, % del PIB; el anillo es el último dato (12 meses).', tags: ['déficit', 'proyecciones', 'fiscal'],
      render: () => (
        <DotScale rows={fisP.map((p) => ({ label: p.fuente, value: p.fiscal2026, tone: 'ink', ref: F.resultadoGlobal.pctPib, refLabel: 'último dato', note: p.fecha }))}
          domain={[-5.5, -3]} fmt={p1} />
      ),
    });
  }

  // ── Agro ───────────────────────────────────────────────────────────
  const G = d.agro;
  const nov = kp('novillo');
  if (nov) {
    add({
      id: 'novillo', title: 'Novillo gordo', cat: 'Agro', tab: 'agro', forma: 'Línea',
      source: nov.source, asof: nov.asof, note: 'US$ por kg carcasa (grilla ACG).', tags: ['novillo', 'carne', 'ganado', 'precio'],
      render: () => <LineChart labels={nov.periodos ?? []} xs={posiciones(nov)} series={[{ name: 'US$/kg', values: nov.spark }]} fmt={(v) => n(v, 2)} tickFmt={(v) => n(v, 1)} />,
    });
  }
  const prodExp = G.productos.filter((p) => p.exportUsd != null).sort((a, b) => (b.exportUsd ?? 0) - (a.exportUsd ?? 0));
  add({
    id: 'agro_export', title: 'Exportaciones por producto', cat: 'Agro', tab: 'agro', forma: 'Ranking',
    source: G.fuente, asof: G.asof, note: 'Millones de US$ en el acumulado del año.', tags: ['exportaciones', 'carne', 'celulosa', 'soja', 'lácteos'],
    render: () => <HBars items={prodExp.map((p) => ({ label: p.nombre, value: p.exportUsd, note: p.participacion != null ? `${n(p.participacion, 1)}% del total` : undefined }))} fmt={usdM} />,
  });
  const prodVar = G.productos.filter((p) => p.varPrecio != null);
  add({
    id: 'agro_precios', title: 'Variación de precios agro', cat: 'Agro', tab: 'agro', forma: 'Ranking',
    source: G.fuente, asof: G.asof, note: 'Cambio del precio de referencia desde el corte anterior.', tags: ['precios', 'commodities', 'agro'],
    render: () => <HBars items={prodVar.map((p) => ({ label: p.nombre, value: p.varPrecio, note: p.precio != null ? `${n(p.precio, p.precio < 50 ? 2 : 0)} ${p.precioUnidad}` : undefined }))} fmt={s1} mode="diverging" polarity="up" />,
  });
  add({
    id: 'agro_destinos', title: 'Destinos del agro', cat: 'Agro', tab: 'agro', forma: 'Ranking',
    source: G.fuente, asof: G.destinosAsof ?? G.asof, note: '% de las exportaciones del complejo.', tags: ['destinos', 'china', 'ue', 'brasil'],
    render: () => <HBars items={G.destinos.map((x) => ({ label: x.pais, value: x.valor }))} fmt={(v) => `${n(v, 0)}%`} />,
  });

  // ── Externo ────────────────────────────────────────────────────────
  const E = d.externo;
  const ex = kp('exportaciones');
  if (ex) {
    add({
      id: 'export_mensual', title: 'Exportaciones mensuales', cat: 'Externo', tab: 'externo', forma: 'Barras',
      source: ex.source, asof: ex.asof, note: 'Millones de US$ por mes (incluye zonas francas).', tags: ['exportaciones', 'comercio'],
      render: () => <BarChart {...conHuecos(ex)} fmt={usdM} />,
    });
  }
  add({
    id: 'export_destinos', title: 'Destinos de exportación', cat: 'Externo', tab: 'externo', forma: 'Ranking',
    source: 'Uruguay XXI', asof: E.destinosAsof ?? G.asof, note: '% de las exportaciones de bienes del mes.', tags: ['destinos', 'comercio', 'china', 'ue'],
    render: () => <HBars items={E.destinos.map((x) => ({ label: x.pais, value: x.valor }))} fmt={(v) => `${n(v, Number.isInteger(v) ? 0 : 1)}%`} />,
  });
  if (E.competitividad.tcrBrecha != null || E.competitividad.ipfFrontera != null) {
    add({
      id: 'competitividad', title: 'Competitividad', cat: 'Externo', tab: 'externo', forma: 'Escala',
      source: E.competitividad.source, asof: E.competitividad.asof, note: 'Desalineación del tipo de cambio real y brecha de precios con Argentina (Salto vs Concordia).', tags: ['tcr', 'atraso cambiario', 'frontera'],
      render: () => (
        <DotScale rows={[
          { label: 'Desalineación del TCR', value: E.competitividad.tcrBrecha, display: E.competitividad.tcrBrecha != null ? `${sg(E.competitividad.tcrBrecha, 1)}%` : undefined, tone: 'dn', note: 'negativo = peso sobrevaluado' },
          { label: 'Salto vs Concordia', value: E.competitividad.ipfFrontera, display: E.competitividad.ipfFrontera != null ? `${sg(E.competitividad.ipfFrontera, 0)}%` : undefined, tone: 'dn', note: 'cuánto más caro es comprar en Salto' },
        ]} domain={[-30, 30]} fmt={(v) => `${sg(v, 0)}%`} cuts={[{ value: 0 }]} ticks={[-30, -15, 0, 15, 30]} />
      ),
    });
  }

  // ── Mercados ───────────────────────────────────────────────────────
  const M = d.mercados;
  add({
    id: 'embi', title: 'Riesgo país', cat: 'Mercados', tab: 'mercados', forma: 'Línea',
    source: M.ubi.indice ?? 'JP Morgan · EMBI', asof: M.ubi.asof ?? '', note: 'Spread soberano en puntos básicos.', tags: ['embi', 'riesgo país', 'spread', 'ubi'],
    render: () => <LineChart labels={M.ubi.periodos ?? []} series={[{ name: 'pb', values: M.ubi.series }]} fmt={(v) => n(v, 0)} zero />,
  });
  if (M.ubi.regional?.length) {
    const reg = [...M.ubi.regional].sort((a, b) => a.pb - b.pb);
    add({
      id: 'embi_regional', title: 'Riesgo país en la región', cat: 'Mercados', tab: 'mercados', forma: 'Ranking',
      source: M.ubi.indice ?? 'JP Morgan · EMBI', asof: M.ubi.asof ?? '', note: 'Puntos básicos; menor es mejor.', tags: ['embi', 'región', 'argentina', 'brasil', 'chile'],
      render: () => <HBars items={reg.map((r) => ({ label: r.pais, value: r.pb, strong: r.pais === 'Uruguay' }))} fmt={(v) => n(v, 0)} />,
    });
  }
  if (M.ratingsHistoria?.length) {
    const rh = M.ratingsHistoria;
    add({
      id: 'ratings', title: 'Calificación soberana', cat: 'Mercados', tab: 'mercados', forma: 'Línea',
      source: 'S&P · Moody’s', asof: M.ratings[0]?.actualizado ?? '', note: 'Escalón a fin de cada año; BBB− / Baa3 es el umbral del grado inversor.', tags: ['rating', 'calificación', 'grado inversor', 's&p', 'moodys'],
      render: () => (
        <LineChart labels={rh.map((r) => String(r.anio))} curve="step" domain={[0.6, 4.4]} ticks={[1, 2, 3, 4]}
          tickFmt={(v) => `${NOTCH_SP[v - 1] ?? ''}`} fmt={(v) => `${NOTCH_SP[Math.round(v) - 1]} / ${NOTCH_MO[Math.round(v) - 1]}`}
          series={[{ name: 'S&P', values: rh.map((r) => notch(r.sp, NOTCH_SP)) }, { name: 'Moody’s', values: rh.map((r) => notch(r.moodys, NOTCH_MO)), dash: true }]} endLabels="none" />
      ),
    });
  }
  const bonos = M.bonos.filter((b) => b.yield != null);
  if (bonos.length) {
    add({
      id: 'bonos', title: 'Rendimiento de bonos soberanos', cat: 'Mercados', tab: 'mercados', forma: 'Ranking',
      source: 'MEF · colocaciones', asof: 'última colocación', note: 'TIR en % por moneda de emisión (UI = real).', tags: ['bonos', 'tasas', 'deuda', 'ui'],
      render: () => <HBars items={bonos.map((b) => ({ label: `${b.name}`, value: b.yield, note: b.moneda }))} fmt={p2} />,
    });
  }

  // ── Energía ────────────────────────────────────────────────────────
  const N = d.energia;
  add({
    id: 'matriz', title: 'Matriz de generación eléctrica', cat: 'Energía', tab: 'agro', forma: 'Ranking',
    source: N.source, asof: N.asof.split('·')[0].trim(), note: '% de la generación por fuente.', tags: ['energía', 'renovable', 'eólica', 'hidráulica'],
    render: () => <HBars items={[...N.matriz].sort((a, b) => b.pct - a.pct).map((m) => ({ label: m.nombre, value: m.pct, strong: m.id !== 'termica' }))} fmt={p1} emphasis={false} />,
  });
  add({
    id: 'combustibles', title: 'Precios de combustibles', cat: 'Energía', tab: 'agro', forma: 'Ranking',
    source: 'URSEA · ANCAP', asof: (N.asof.split('·')[1] ?? N.asof).trim(), note: 'Pesos por litro (supergás por kg), precio máximo de venta al público.', tags: ['combustibles', 'nafta', 'gasoil', 'ancap'],
    render: () => <HBars items={N.combustibles.map((c) => ({ label: c.producto, value: c.precio, note: c.unidad }))} fmt={(v) => n(v, 2)} />,
  });

  // ── Histórico (series anuales de cada indicador) ───────────────────
  d.indicadores.forEach((k) => {
    const h = hist(k);
    if (h.values.length < 5) return;
    const pol = polarityOf(k.id);
    const base = h.values.slice(0, h.labels.findIndex((l) => l.includes('*')) >= 0 ? h.labels.findIndex((l) => l.includes('*')) : undefined);
    const avg = prom(base.length ? base : h.values);
    // Solo se colorea cuando la serie cambia de signo (si todo es déficit, el color no informa).
    const neg = h.values.some((v) => v != null && v < 0) && h.values.some((v) => v != null && v > 0);
    add({
      id: `hist_${k.id}`, title: `${k.label} · serie anual`, cat: 'Histórico', tab: 'historico', forma: 'Barras',
      source: k.source, asof: k.historicoNota ?? k.asof, note: k.historicoNota, tags: ['histórico', 'anual', k.label.toLowerCase()],
      render: () => (
        <BarChart labels={h.labels.map((l) => (l.length > 4 ? l.replace(/^20/, '’') : l.replace(/^20/, '’')))} values={h.values} fmt={(v) => k.fmt(v).replace(/^-/, '−')}
          refs={[{ value: avg, label: `prom. ${n(avg, Math.abs(avg) >= 100 ? 0 : 1)}` }]}
          color={(v, i) => (neg && pol !== 'none' ? toneColor(v, pol, i === h.values.length - 1) : i === h.values.length - 1 ? 'var(--fg)' : 'var(--axis-cur)')} />
      ),
    });
  });

  // ── Región (FMI WEO) ───────────────────────────────────────────────
  const R = d.region;
  R.indicadores.forEach((ind) => {
    const serie = R.datos[ind.id] ?? {};
    const anios = [...new Set(Object.values(serie).flatMap((s) => s.map((p) => p.anio)))].sort((a, b) => a - b);
    if (!anios.length) return;
    const reales = anios.filter((a) => Object.values(serie).some((s) => s.some((p) => p.anio === a && !p.proyeccion)));
    const ult = reales.length ? reales[reales.length - 1] : anios[anios.length - 1];
    const nombre = (iso: string) => R.paises.find((p) => p.iso === iso)?.nombre ?? iso;
    const u = ind.unidad === '%' ? '%' : '';
    const f = (v: number) => `${n(v, 1)}${u}`;
    add({
      id: `region_rank_${ind.id}`, title: `${ind.label} · ranking ${ult}`, cat: 'Región', tab: 'region', forma: 'Ranking',
      source: 'FMI · WEO', asof: R.vintage ?? '', note: `${ind.unidad}; ordenado de mejor a peor.`, tags: ['región', 'fmi', ind.label.toLowerCase()],
      render: () => <RegionRanking data={R} indId={ind.id} anio={ult} />,
    });
    add({
      id: `region_tray_${ind.id}`, title: `${ind.label} · Uruguay vs región`, cat: 'Región', tab: 'region', forma: 'Línea',
      source: 'FMI · WEO', asof: R.vintage ?? '', note: 'Uruguay frente a la mediana de nueve países, Brasil y Paraguay; zona sombreada = proyección.', tags: ['región', 'fmi', ind.label.toLowerCase()],
      render: () => <RegionTrayectoria data={R} indId={ind.id} />,
    });
    void nombre; void f;
  });

  const val = (ind: string, iso: string, a: number) => R.datos[ind]?.[iso]?.find((p) => p.anio === a)?.valor ?? null;
  const anioR = Math.max(0, ...Object.values(R.datos.NGDP_RPCH ?? {}).flatMap((s) => s.filter((p) => p.anio <= 2026).map((p) => p.anio)));
  if (anioR && R.datos.GGXCNL_NGDP && R.datos.GGXWDG_NGDP) {
    add({
      id: 'region_fiscal', title: 'Déficit y deuda en la región', cat: 'Región', tab: 'region', forma: 'Dispersión',
      source: 'FMI · WEO', asof: `${anioR} (proy.)`, note: 'Resultado fiscal y deuda bruta del gobierno, % del PIB. Cruces: mediana de los nueve países.', tags: ['fiscal', 'deuda', 'comparación', 'región'],
      render: () => {
        const pts = R.paises.flatMap((p) => { const x = val('GGXCNL_NGDP', p.iso, anioR); const y = val('GGXWDG_NGDP', p.iso, anioR); return x != null && y != null ? [{ id: p.iso, label: p.nombre, x, y, strong: p.iso === 'URY' }] : []; });
        return <Scatter points={pts} xLabel="resultado fiscal, % PIB" yLabel="deuda, % PIB" xFmt={s1} yFmt={p1} xRef={mediana(pts.map((p) => p.x)) ?? undefined} yRef={mediana(pts.map((p) => p.y)) ?? undefined} corners={['más deuda y déficit', 'más deuda, menos déficit', 'menos deuda, más déficit', 'más holgura']} />;
      },
    });
    add({
      id: 'region_panorama', title: 'Panorama regional', cat: 'Región', tab: 'region', forma: 'Calor',
      source: 'FMI · WEO', asof: String(anioR), note: 'Color según la distancia al promedio de los nueve países: azul favorable, naranja desfavorable.', tags: ['comparación', 'países', 'región'],
      render: () => <RegionPanorama data={R} anio={anioR} />,
    });
  }

  // ── Análisis ───────────────────────────────────────────────────────
  const Z = d.analisis;
  const sig = d.indicadores.flatMap((k) => {
    const h = (k.historico ?? []).filter((p) => !p.periodo.includes('*')).map((p) => p.valor);
    if (h.length < 6 || ['tipo_cambio', 'exportaciones', 'novillo', 'ubi_hist'].includes(k.id)) return [];
    const m = prom(h);
    const sd = Math.sqrt(prom(h.map((v) => (v - m) ** 2)));
    return sd > 0 ? [{ k, z: (k.value - m) / sd, m, desde: k.historico![0].periodo }] : [];
  });
  if (sig.length >= 4) {
    add({
      id: 'hoy_vs_historia', title: 'Hoy frente a su historia', cat: 'Análisis', tab: 'analisis', forma: 'Escala',
      source: 'Cálculo propio con las series anuales', asof: Z.asof, note: 'Distancia del dato actual al promedio 2015–2025 de cada serie, en desvíos estándar. Más allá de ±1 es inusual.', tags: ['desvíos', 'histórico', 'comparación'],
      render: () => (
        <DotScale domain={[-3, 3]} ticks={[-2, -1, 0, 1, 2]} fmt={(v) => sg(v, 0)} band={{ from: -1, to: 1 }} cuts={[{ value: 0 }]}
          rows={[...sig].sort((a, b) => b.z - a.z).map(({ k, z, m, desde }) => { const pol = polarityOf(k.id); return { label: k.label, value: Math.max(-3, Math.min(3, z)), display: `${sg(z, 1)} σ`, tone: Math.abs(z) < 1 || pol === 'none' ? 'ink' as const : (pol === 'up') === z > 0 ? 'up' as const : 'dn' as const, note: `hoy ${k.fmt(k.value)}${k.unit ? ' ' + k.unit : ''} · promedio ${n(m, 1)} desde ${desde}` }; })} />
      ),
    });
  }
  add({
    id: 'semaforo', title: 'Semáforo macro', cat: 'Análisis', tab: 'resumen', forma: 'Escala',
    source: 'Lectura del tablero', asof: Z.asof, note: 'Puntaje 1 (frágil) a 5 (sólido) por dimensión; azul sólido, naranja frágil.', tags: ['semáforo', 'diagnóstico'],
    render: () => (
      <DotScale rows={Z.semaforo.map((s) => ({ label: s.dimension, value: s.score, display: `${s.score}/5 ${s.tendencia === 'mejora' ? '↑' : s.tendencia === 'empeora' ? '↓' : '→'}`, tone: s.estado === 'pos' ? 'up' : s.estado === 'neg' ? 'dn' : 'ink', note: s.ancla }))}
        domain={[1, 5]} fmt={(v) => String(v)} ticks={[1, 2, 3, 4, 5]} />
    ),
  });
  const pibP = Z.proyecciones.filter((p) => p.pib2026 != null);
  if (pibP.length) {
    add({
      id: 'proy_pib', title: 'PIB 2026 según cada fuente', cat: 'Análisis', tab: 'analisis', forma: 'Escala',
      source: 'MEF · BCU · FMI · calificadoras', asof: Z.asof, note: `Proyecciones de crecimiento 2026; la muesca es el potencial (~${n(POTENCIAL, 1)}%).`, tags: ['proyecciones', 'pib', 'consenso'],
      render: () => <DotScale rows={pibP.map((p) => ({ label: p.fuente, value: p.pib2026, tone: (p.pib2026 ?? 0) < 1 ? 'dn' : 'ink', note: p.fecha }))} domain={[0, 2.5]} fmt={p1} cuts={[{ value: POTENCIAL }]} />,
    });
  }
  const ipcP = Z.proyecciones.filter((p) => p.ipc2026 != null);
  if (ipcP.length) {
    add({
      id: 'proy_ipc', title: 'Inflación 2026 según cada fuente', cat: 'Análisis', tab: 'analisis', forma: 'Escala',
      source: 'BCU · FMI · analistas', asof: Z.asof, note: 'Inflación esperada al cierre de 2026 frente al rango meta.', tags: ['proyecciones', 'inflación', 'consenso'],
      render: () => <DotScale rows={ipcP.map((p) => ({ label: p.fuente, value: p.ipc2026, tone: (p.ipc2026 ?? 0) > META.techo ? 'dn' : 'ink', note: p.fecha }))} domain={[3, 6.5]} fmt={p1} band={{ from: META.piso, to: META.techo }} cuts={[{ value: META.centro }]} />,
    });
  }
  if (Z.escenarios.length) {
    add({
      id: 'escenarios', title: 'Escenarios 2027', cat: 'Análisis', tab: 'analisis', forma: 'Escala',
      source: 'Lectura del tablero', asof: Z.asof, note: 'PIB 2027 de cada escenario (la probabilidad es juicio del tablero).', tags: ['escenarios', 'riesgo', '2027'],
      render: () => (
        <DotScale rows={Z.escenarios.map((e) => ({ label: `${e.nombre} · ${e.probabilidad}%`, value: e.pib2027, display: `PIB ${e.pib2027 != null ? n(e.pib2027, 1) + '%' : 's/d'}`, tone: e.id === 'riesgo' ? 'dn' : e.id === 'optimista' ? 'up' : 'ink', note: `IPC ${e.ipc2027 != null ? n(e.ipc2027, 1) + '%' : 's/d'}` }))}
          domain={[0, 3]} fmt={p1} cuts={[{ value: POTENCIAL }]} />
      ),
    });
  }
  return out;
}

// ─── Región: piezas propias (usan los datos del FMI directamente) ───────
import type { RegionData } from '../types';

function mediana(vals: number[]): number | null {
  if (!vals.length) return null;
  const s = [...vals].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function RegionRanking({ data, indId, anio }: { data: RegionData; indId: string; anio: number }) {
  const ind = data.indicadores.find((i) => i.id === indId);
  const serie = data.datos[indId] ?? {};
  const nombre = (iso: string) => data.paises.find((p) => p.iso === iso)?.nombre ?? iso;
  const fila = Object.entries(serie)
    .map(([iso, s]) => ({ iso, v: s.find((p) => p.anio === anio)?.valor }))
    .filter((x): x is { iso: string; v: number } => x.v != null)
    .sort((a, b) => (ind?.polaridad === 'up' ? b.v - a.v : a.v - b.v));
  const u = ind?.unidad === '%' ? '%' : '';
  return <HBars items={fila.map((f) => ({ label: nombre(f.iso), value: f.v, strong: f.iso === 'URY' }))} fmt={(v) => `${n(v, 1)}${u}`} mode="diverging" />;
}

export function RegionTrayectoria({ data, indId }: { data: RegionData; indId: string }) {
  const ind = data.indicadores.find((i) => i.id === indId);
  const serie = data.datos[indId] ?? {};
  const anios = [...new Set(Object.values(serie).flatMap((s) => s.map((p) => p.anio)))].sort((a, b) => a - b);
  const val = (iso: string, a: number) => serie[iso]?.find((p) => p.anio === a)?.valor ?? null;
  const med = anios.map((a) => mediana(Object.keys(serie).map((iso) => val(iso, a)).filter((v): v is number => v != null)));
  const firstProj = anios.findIndex((a) => serie.URY?.some((p) => p.anio === a && p.proyeccion));
  const u = ind?.unidad === '%' ? '%' : '';
  return (
    <LineChart labels={anios.map(String)} fmt={(v) => `${n(v, 1)}${u}`} tickFmt={(v) => n(v, 0)} shadeFrom={firstProj >= 0 ? firstProj : undefined}
      series={[
        { name: 'Uruguay', values: anios.map((a) => val('URY', a)) },
        { name: 'Mediana regional', values: med, color: 'var(--fg-3)', dash: true },
        { name: 'Brasil', values: anios.map((a) => val('BRA', a)), color: 'var(--c2)' },
        { name: 'Paraguay', values: anios.map((a) => val('PRY', a)), color: 'var(--c3)' },
      ]} />
  );
}

/** Nueve países por seis indicadores en un año: dónde está mejor y peor cada uno. */
export function RegionPanorama({ data, anio }: { data: RegionData; anio: number }) {
  const cols = data.indicadores.map((i) => ({ id: i.id, label: ({ NGDP_RPCH: 'PIB', PCPIEPCH: 'Inflación', GGXWDG_NGDP: 'Deuda', GGXCNL_NGDP: 'Fiscal', BCA_NGDPD: 'Cta. cte.', LUR: 'Desempleo' } as Record<string, string>)[i.id] ?? i.label, polarity: i.polaridad }));
  const celda = (ind: string, iso: string) => data.datos[ind]?.[iso]?.find((p) => p.anio === anio)?.valor ?? null;
  // Distancia robusta (mediana y desvío absoluto mediano): Argentina no tapa a los demás.
  const est = Object.fromEntries(cols.map((c) => {
    const v = data.paises.map((p) => celda(c.id, p.iso)).filter((x): x is number => x != null);
    const m = mediana(v) ?? 0;
    return [c.id, { m, s: (mediana(v.map((x) => Math.abs(x - m))) ?? 0) * 1.4826 || 1 }];
  }));
  const rows = [...data.paises].sort((a, b) => Number(b.iso === 'URY') - Number(a.iso === 'URY')).map((p) => ({
    id: p.iso, label: p.nombre, strong: p.iso === 'URY',
    cells: Object.fromEntries(cols.map((c) => { const v = celda(c.id, p.iso); return [c.id, { v, z: v != null ? (v - est[c.id].m) / est[c.id].s : null }]; })),
  }));
  return <HeatGrid cols={cols} rows={rows} fmt={(v) => n(v, 1)} />;
}
