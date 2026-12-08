import { Area, KpiTile, StatTile, TabGrid } from '../components/ui';
import { derivados } from '../analytics';
import { sg } from '../fmt';
import { ChartPanel, type TabProps } from './common';

export function Precios({ d, C, K, openKpi, openChart }: TabProps) {
  const tr = derivados(d.indicadores, d.fiscal).find((x) => x.id === 'tasa_real');
  const ids = ['ipc_interanual', 'ipc_mensual', 'expectativas_inflacion', 'tpm', 'tipo_cambio'];
  return (
    <TabGrid areas={['k k k k', 'a a b c', 'm r d e']} cols="repeat(4, minmax(0, 1fr))" rows="auto minmax(0, 1.15fr) minmax(0, 1fr)">
      <Area area="k">
        <div className="kpi-row" style={{ ['--n' as string]: 6 }}>
          {ids.map((id) => K[id] && <KpiTile key={id} k={K[id]!} onOpen={openKpi} small />)}
          {tr && (
            <StatTile label="Tasa real ex-ante" value={`${sg(tr.value ?? 0, 2)}`} unit="pp" sub={tr.formula} tone={tr.estado === 'pos' ? 'pos' : tr.estado === 'neg' ? 'neg' : 'neutral'} />
          )}
        </div>
      </Area>
      <ChartPanel c={C.ipc_meta} area="a" openChart={openChart} />
      <ChartPanel c={C.tpm_ipc} area="b" openChart={openChart} />
      <ChartPanel c={C.expectativas} area="c" openChart={openChart} />
      <ChartPanel c={C.ipc_mensual} area="m" openChart={openChart} />
      <ChartPanel c={C.ipc_rubros} area="r" openChart={openChart} />
      <ChartPanel c={C.dolar} area="d" openChart={openChart} />
      <ChartPanel c={C.reservas} area="e" openChart={openChart} />
    </TabGrid>
  );
}
