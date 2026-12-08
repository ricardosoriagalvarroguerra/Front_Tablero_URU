import { useMemo, useState } from 'react';
import { Area, Panel, StatTile, TabGrid } from '../components/ui';
import { RegionRanking, RegionTrayectoria } from '../charts/catalog';
import { n, sg } from '../fmt';
import type { TabProps } from './common';

export function Region({ d, openChart }: TabProps) {
  const R = d.region;
  const [indId, setInd] = useState(R.indicadores[0]?.id ?? '');
  const ind = R.indicadores.find((i) => i.id === indId) ?? R.indicadores[0];
  const serie = R.datos[ind?.id ?? ''] ?? {};
  const anios = useMemo(() => [...new Set(Object.values(serie).flatMap((s) => s.map((p) => p.anio)))].sort((a, b) => a - b), [serie]);
  const reales = anios.filter((a) => Object.values(serie).some((s) => s.some((p) => p.anio === a && !p.proyeccion)));
  const [anioSel, setAnio] = useState<number | null>(null);
  const anio = anioSel != null && anios.includes(anioSel) ? anioSel : reales[reales.length - 1] ?? anios[anios.length - 1];
  if (!ind || !anios.length) {
    return <div className="subtle text-[13px] pt-10 text-center">Sin datos regionales todavía (se cargan con la ingesta del FMI).</div>;
  }
  const fila = Object.entries(serie)
    .map(([iso, s]) => ({ iso, v: s.find((p) => p.anio === anio)?.valor }))
    .filter((x): x is { iso: string; v: number } => x.v != null)
    .sort((a, b) => (ind.polaridad === 'up' ? b.v - a.v : a.v - b.v));
  const pos = fila.findIndex((f) => f.iso === 'URY');
  const vals = fila.map((f) => f.v).sort((a, b) => a - b);
  const med = vals.length ? (vals.length % 2 ? vals[(vals.length - 1) / 2] : (vals[vals.length / 2 - 1] + vals[vals.length / 2]) / 2) : null;
  const ury = fila[pos]?.v ?? null;
  const proj = serie.URY?.find((p) => p.anio === anio)?.proyeccion;
  const u = ind.unidad === '%' ? '%' : ` ${ind.unidad}`;
  return (
    <TabGrid areas={['c c', 'k k', 'r t']} cols="0.85fr 1.15fr" rows="auto auto minmax(0, 1fr)">
      <Area area="c" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {R.indicadores.map((i) => (
            <button key={i.id} className="chip" aria-pressed={i.id === ind.id} onClick={() => setInd(i.id)}>
              {i.label}
            </button>
          ))}
        </div>
        <div className="seg" role="group" aria-label="Año">
          {anios.map((a) => (
            <button key={a} aria-pressed={a === anio} onClick={() => setAnio(a)} className="num" title={reales.includes(a) ? 'dato' : 'proyección FMI'}>
              {String(a).slice(2)}
              {reales.includes(a) ? '' : '*'}
            </button>
          ))}
        </div>
      </Area>
      <Area area="k">
        <div className="kpi-row" style={{ ['--n' as string]: 4 }}>
          <StatTile label={`Uruguay ${anio}${proj ? ' (proy.)' : ''}`} value={ury != null ? n(ury, 1) : 's/d'} unit={u.trim()} sub={ind.label} />
          <StatTile label="Puesto en la región" value={pos >= 0 ? `${pos + 1}º` : 's/d'} unit={`de ${fila.length}`} sub={ind.polaridad === 'up' ? 'mayor es mejor' : 'menor es mejor'} />
          <StatTile label="Mediana regional" value={med != null ? n(med, 1) : 's/d'} unit={u.trim()} sub="9 países" />
          <StatTile
            label="Uruguay vs mediana"
            value={ury != null && med != null ? sg(ury - med, 1) : 's/d'}
            unit={ind.unidad === '%' ? 'pp' : ''}
            sub={ury != null && med != null ? ((ind.polaridad === 'up' ? ury >= med : ury <= med) ? 'mejor que la mediana' : 'peor que la mediana') : (R.vintage ?? 'FMI · WEO')}
            tone={ury != null && med != null ? ((ind.polaridad === 'up' ? ury >= med : ury <= med) ? 'pos' : 'neg') : 'neutral'}
          />
        </div>
      </Area>
      <Panel area="r" title={`Ranking ${anio}`} meta={ind.unidad} onTitle={() => openChart(`region_rank_${ind.id}`)}>
        <RegionRanking data={R} indId={ind.id} anio={anio} />
      </Panel>
      <Panel area="t" title="Uruguay frente a la región" meta="FMI · WEO" onTitle={() => openChart(`region_tray_${ind.id}`)}>
        <RegionTrayectoria data={R} indId={ind.id} />
      </Panel>
    </TabGrid>
  );
}
