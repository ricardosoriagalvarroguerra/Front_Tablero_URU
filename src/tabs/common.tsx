import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { DashboardData } from '../useDashboardData';
import type { ChartDef, TabId } from '../charts/catalog';
import type { Kpi, Noticia } from '../types';
import { Panel } from '../components/ui';
import { useSize } from '../viz/useSize';

export interface TabProps {
  d: DashboardData;
  C: Record<string, ChartDef>;
  K: Record<string, Kpi | undefined>;
  openKpi: (k: Kpi) => void;
  openChart: (id: string) => void;
  openNews: (n: Noticia) => void;
  go: (t: TabId) => void;
}

/** Panel que dibuja un gráfico del catálogo; el título lo amplía. */
export function ChartPanel({ c, area, openChart, meta, mh, foot, className }: { c?: ChartDef; area: string; openChart: (id: string) => void; meta?: ReactNode; mh?: number; foot?: ReactNode; className?: string }) {
  if (!c) return null;
  return (
    <Panel area={area || undefined} className={className} title={c.title} meta={meta ?? c.asof} onTitle={() => openChart(c.id)} mh={mh} foot={foot}>
      {c.render()}
    </Panel>
  );
}

/** Lista que muestra solo las filas que caben (nada cortado a la mitad, sin desplazamiento).
 *  Mide las filas reales: `rowH` es sólo la estimación inicial. */
export function FitList<T>({ items, rowH, render, empty }: { items: T[]; rowH: number; render: (it: T, i: number) => ReactNode; empty?: ReactNode }) {
  const [ref, { h }] = useSize<HTMLDivElement>();
  const list = useRef<HTMLDivElement>(null);
  const [nFit, setNFit] = useState<number | null>(null);
  // Cada cambio de alto o de datos vuelve a medir con todas las filas.
  useLayoutEffect(() => setNFit(null), [h, items]);
  useLayoutEffect(() => {
    if (nFit != null || !list.current || h <= 0) return;
    const rows = Array.from(list.current.children) as HTMLElement[];
    const top = list.current.getBoundingClientRect().top;
    const fits = (limit: number) => rows.filter((r) => r.getBoundingClientRect().bottom - top <= limit + 0.5).length;
    let k = fits(h);
    if (k < items.length) k = fits(h - 18); // espacio para «+N»
    setNFit(Math.max(1, k));
  }, [nFit, h, items]);
  const est = h > 0 ? Math.max(1, Math.floor(h / rowH)) : items.length;
  const shown = items.slice(0, nFit ?? Math.max(est, items.length));
  return (
    <div ref={ref} className="absolute inset-0 pegado overflow-hidden">
      <div ref={list} className="rows">
        {shown.length ? shown.map(render) : empty}
      </div>
      {nFit != null && items.length > nFit && (
        <div className="absolute bottom-0 right-0 text-[11.5px] subtle" style={{ background: 'var(--bg)', paddingLeft: 8 }}>
          +{items.length - nFit}
        </div>
      )}
    </div>
  );
}

/** Tabla que muestra sólo las filas que entran en el panel; «+N» cuenta las ocultas. En pantallas apiladas entran todas. */
export function FitTable<T>({ head, items, render }: { head: ReactNode; items: T[]; render: (it: T) => ReactNode }) {
  const [ref, { h }] = useSize<HTMLDivElement>();
  const tabla = useRef<HTMLTableElement>(null);
  const [nFit, setNFit] = useState(items.length);
  useLayoutEffect(() => {
    const t = tabla.current;
    const fila = t?.tBodies[0].rows[0]?.offsetHeight;
    if (!t || !fila || h <= 0) return;
    const entran = (alto: number) => Math.floor((alto - t.tHead!.offsetHeight + 1) / fila);
    setNFit(entran(h) >= items.length ? items.length : Math.max(1, entran(h - 18)));
  }, [h, items]);
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <table ref={tabla} className="tbl">
        <thead><tr>{head}</tr></thead>
        <tbody>{items.slice(0, nFit).map(render)}</tbody>
      </table>
      {items.length > nFit && (
        <div className="absolute bottom-0 right-0 text-[11.5px] subtle" style={{ background: 'var(--bg)', paddingLeft: 8 }}>+{items.length - nFit}</div>
      )}
    </div>
  );
}
