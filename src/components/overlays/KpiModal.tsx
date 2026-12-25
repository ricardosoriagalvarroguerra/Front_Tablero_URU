import { useEffect, useState } from 'react';
import type { Kpi } from '../../types';
import { polarityOf, deltaTone } from '../../tone';
import { LineChart } from '../../viz/LineChart';
import { BarChart, toneColor } from '../../viz/BarChart';
import { FEATURED_BAND } from '../../kpiLayout';
import { TONE_CSS } from '../ui';
import { posiciones } from '../../tiempo';

/** Ficha de un indicador: serie reciente o anual, estadísticos, definición y lectura. */
export function KpiModal({ kpi, onClose, lectura, lecturaFecha }: { kpi: Kpi | null; onClose: () => void; lectura?: string; lecturaFecha?: string }) {
  const tieneHist = (kpi?.historico?.length ?? 0) >= 5;
  const [vista, setVista] = useState<'reciente' | 'historico'>('reciente');
  useEffect(() => setVista('reciente'), [kpi]);
  if (!kpi) return null;
  const hist = vista === 'historico' && tieneHist;
  const data = hist ? kpi.historico!.map((h) => h.valor) : kpi.spark;
  const labels = hist ? kpi.historico!.map((h) => h.periodo) : kpi.periodos ?? kpi.spark.map((_, i) => String(i + 1));
  const pol = polarityOf(kpi.id);
  const tone = deltaTone(pol, kpi.delta);
  const f = (v: number) => kpi.fmt(v);
  const band = FEATURED_BAND[kpi.id];
  const neg = data.some((v) => v < 0);
  const min = Math.min(...data);
  const max = Math.max(...data);
  const stats = [
    ['Mínimo', f(min)],
    ['Máximo', f(max)],
    ['Promedio', f(data.reduce((a, b) => a + b, 0) / Math.max(1, data.length))],
    [`${labels[0]} → ${labels[labels.length - 1]}`, (data[data.length - 1] - data[0] > 0 ? '+' : '') + f(data[data.length - 1] - data[0])],
  ];
  return (
    <div className="overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label={kpi.label}>
      <div className="sheet fade" style={{ maxWidth: 860 }} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-h">
          <div className="min-w-0">
            <div className="label">{kpi.label} · {kpi.asof}</div>
            <div className="mt-1 flex items-baseline gap-2 flex-wrap">
              <span className="text-[34px] leading-none font-semibold" style={{ letterSpacing: '-0.02em' }}>{f(kpi.value)}</span>
              {kpi.unit && <span className="text-[13px] subtle">{kpi.unit}</span>}
              <span className="text-[13px] font-medium" style={{ color: TONE_CSS[tone] }}>{kpi.deltaLabel}</span>
            </div>
          </div>
          <button className="linkbtn" onClick={onClose}>
            Cerrar <span className="kbd">esc</span>
          </button>
        </div>
        <div className="sheet-b">
          {tieneHist && (
            <div className="seg mb-3" role="group">
              <button aria-pressed={vista === 'reciente'} onClick={() => setVista('reciente')}>Últimos datos</button>
              <button aria-pressed={vista === 'historico'} onClick={() => setVista('historico')}>{kpi.historico![0].periodo}–hoy</button>
              {hist && kpi.historicoNota && <span className="text-[11.5px] subtle self-center">{kpi.historicoNota}</span>}
            </div>
          )}
          <div className="relative" style={{ height: 'min(280px, 40vh)' }}>
            {neg || hist ? (
              <BarChart labels={labels} values={data} fmt={f} labelMode="last" color={(v, i) => (neg && pol !== 'none' ? toneColor(v, pol, i === data.length - 1) : i === data.length - 1 ? 'var(--fg)' : 'var(--axis-cur)')} />
            ) : (
              <LineChart labels={labels} xs={posiciones(kpi)} series={[{ name: kpi.label, values: data }]} fmt={f} curve={kpi.id === 'tpm' ? 'step' : undefined} band={band ? { from: band[0], to: band[1], label: `rango meta ${band[0]}–${band[1]}%` } : undefined} />
            )}
          </div>
          <div className="grid grid-cols-4 gap-6 mt-4 pt-3" style={{ borderTop: '1px solid var(--line)' }}>
            {stats.map(([k, v]) => (
              <div key={k}>
                <div className="label truncate" title={k}>{k}</div>
                <div className="text-[15px] font-semibold num mt-0.5">{v}</div>
              </div>
            ))}
          </div>
          <p className="text-[13px] leading-relaxed muted mt-4 mb-0">{kpi.def}</p>
          {lectura && (
            <p className="text-[13px] leading-relaxed mt-3 mb-0 pl-3" style={{ borderLeft: '2px solid var(--fg)' }}>
              <span className="label mr-2">Lectura{lecturaFecha ? ` · ${lecturaFecha}` : ''}</span>
              {lectura}
            </p>
          )}
          <div className="mt-4 text-[12px] subtle">Fuente: {kpi.source}</div>
        </div>
      </div>
    </div>
  );
}
