// Agenda: `d` son los días que faltan desde hoy, venga del API o de los datos embebidos.

import { SNAPSHOT } from './data/mockData';
import type { Evento } from './types';

const DIA = 86_400_000;
/** Medianoche UTC de hoy: el mismo «hoy» que usa el API (CURRENT_DATE). */
export const hoyUTC = (): number => Math.floor(Date.now() / DIA) * DIA;

/** Los eventos embebidos cuentan los días desde la fecha del corte: se pasan a «desde hoy» y quedan los próximos 30, como en el API. */
export function desdeHoy(eventos: Evento[]): Evento[] {
  const pasados = (hoyUTC() - Date.parse(`${SNAPSHOT.iso}T00:00:00Z`)) / DIA;
  return eventos.map((e) => ({ ...e, d: e.d - pasados })).filter((e) => e.d >= 0 && e.d <= 30);
}

/** Fecha ISO de un evento que ocurre dentro de `d` días. */
export const fechaEvento = (d: number): string => new Date(hoyUTC() + d * DIA).toISOString().slice(0, 10);
