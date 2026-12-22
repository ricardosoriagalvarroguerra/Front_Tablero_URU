// Posición en el tiempo de las series cortas, cuyas observaciones no son equidistantes.

import type { Kpi } from './types';

export const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
/** Mes corrido de cada etiqueta («ago», «jun*»); null si alguna no es un mes. */
export function corridos(per: string[]): number[] | null {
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
export const posiciones = (k: Kpi) => k.fechas?.map((f) => Date.parse(f)) ?? corridos(k.periodos ?? []) ?? undefined;
