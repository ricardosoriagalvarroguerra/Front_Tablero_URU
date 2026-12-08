// Mapa de Uruguay — geometría real de los 19 departamentos (geoBoundaries gbOpen
// URY ADM1, OpenStreetMap / Wambacher, ODbL 1.0; proyectada en build-time por
// scripts/generate-uruguay-map.mjs → data/uruguayGeo.ts). Escala secuencial de
// una sola tinta: más oscuro = más peso económico.

import { useMemo, useState } from 'react';
import { DEPARTAMENTOS, ZONAS, MAP_VIEWBOX } from '../data/uruguayGeo';
import { Frame, useFrame } from './Frame';
import type { DepartamentoActividad } from '../types';
import { n } from '../fmt';

export function MapaUY({ departamentos }: { departamentos: DepartamentoActividad[] }) {
  return <Frame>{(w, h) => <MapPlot departamentos={departamentos} w={w} h={h} />}</Frame>;
}

function MapPlot({ departamentos, w, h }: { departamentos: DepartamentoActividad[]; w: number; h: number }) {
  const { setTip } = useFrame();
  const [hot, setHot] = useState<string | null>(null);
  const by = useMemo(() => Object.fromEntries(departamentos.map((d) => [d.codigo, d])), [departamentos]);
  const zona = useMemo(() => Object.fromEntries(ZONAS.map((z) => [z.codigo, z.nombre])), []);
  const vals = departamentos.map((d) => d.valor).filter((v): v is number => v != null);
  // escala logarítmica: Montevideo (100) no aplasta al resto (2,5–28)
  const lmin = Math.log(Math.min(...vals));
  const lmax = Math.log(Math.max(...vals));
  const op = (code: string) => {
    const v = by[code]?.valor;
    if (v == null) return 0.04;
    return 0.1 + ((Math.log(v) - lmin) / (lmax - lmin || 1)) * 0.8;
  };
  const s = Math.min(w / MAP_VIEWBOX.width, h / MAP_VIEWBOX.height);
  const ox = (w - MAP_VIEWBOX.width * s) / 2;
  const oy = (h - MAP_VIEWBOX.height * s) / 2;
  return (
    <svg width={w} height={h} className="block" role="img" aria-label="Peso económico por departamento">
      <g transform={`translate(${ox},${oy}) scale(${s})`}>
        {DEPARTAMENTOS.map((p) => (
          <path
            key={p.id}
            d={p.d}
            strokeWidth={(hot === p.id ? 1.6 : 0.8) / s}
            onMouseEnter={() => {
              setHot(p.id);
              const d = by[p.id];
              setTip({
                x: ox + p.labelX * s,
                y: oy + p.labelY * s,
                title: `${p.name} · ${zona[p.zona] ?? p.zona}`,
                lines: [
                  { k: 'índice', v: d?.valor != null ? n(d.valor, d.valor % 1 ? 1 : 0) : 's/d' },
                  { k: '% PIB', v: d?.valorAlt != null ? n(d.valorAlt, 1) + '%' : 's/d' },
                ],
              });
            }}
            onMouseLeave={() => {
              setHot(null);
              setTip(null);
            }}
            style={{ cursor: 'default', fill: 'var(--fg)', fillOpacity: op(p.id), stroke: hot === p.id ? 'var(--fg)' : 'var(--bg)', strokeLinejoin: 'round' }}
          />
        ))}
      </g>
    </svg>
  );
}
