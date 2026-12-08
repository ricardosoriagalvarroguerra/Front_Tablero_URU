import { Panel, TabGrid } from '../components/ui';
import type { TabProps } from './common';

export function Historico({ d, C, openChart }: TabProps) {
  const items = d.indicadores.filter((k) => C[`hist_${k.id}`]);
  const cols = 5;
  const rows = Math.ceil(items.length / cols);
  const names = items.map((_, i) => `h${i}`);
  while (names.length < rows * cols) names.push('.');
  const areas = Array.from({ length: rows }, (_, r) => names.slice(r * cols, r * cols + cols).join(' '));
  return (
    <TabGrid areas={areas} cols={`repeat(${cols}, minmax(0, 1fr))`} rows={`repeat(${rows}, minmax(0, 1fr))`}>
      {items.map((k, i) => {
        const h = k.historico ?? [];
        const last = h[h.length - 1];
        return (
          <Panel key={k.id} area={`h${i}`} title={k.label} meta={last ? `${last.periodo} ${k.fmt(last.valor)}${k.unit && k.unit.length < 6 ? ' ' + k.unit : ''}` : undefined} onTitle={() => openChart(`hist_${k.id}`)} mh={200}>
            {C[`hist_${k.id}`].render()}
          </Panel>
        );
      })}
    </TabGrid>
  );
}
