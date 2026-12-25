import { Area, KpiTile, Lead, StatTile, TabGrid } from '../components/ui';
import { derivados, META } from '../analytics';
import { n, sg } from '../fmt';
import { ChartPanel, type TabProps } from './common';

export function Precios({ d, C, K, openKpi, openChart }: TabProps) {
  const tr = derivados(d.indicadores, d.fiscal).find((x) => x.id === 'tasa_real');
  const ids = ['ipc_interanual', 'ipc_mensual', 'expectativas_inflacion', 'tpm', 'tipo_cambio'];
  const ipc = K.ipc_interanual?.value;
  const dentro = ipc != null && ipc >= META.piso && ipc <= META.techo;
  return (
    <TabGrid areas={['l l l', 'k k k', 'a b s', 'd e s']} cols="1.15fr 1.15fr 1fr" rows="auto auto minmax(0, 1fr) minmax(0, 1fr)">
      <Lead area="l" fecha={d.analisis.asof} title={ipc != null ? `Inflación de ${n(ipc, 2)}%: ${dentro ? 'dentro del rango meta' : 'fuera del rango meta'}, ${n(Math.abs(ipc - META.centro), 2)} puntos ${ipc >= META.centro ? 'sobre' : 'bajo'} el centro` : 'Precios y política monetaria'}>
        {d.analisis.kpiLecturas.tpm ?? tr?.lectura}
      </Lead>
      <Area area="k">
        <div className="kpi-row" style={{ ['--n' as string]: 6 }}>
          {ids.map((id) => K[id] && <KpiTile key={id} k={K[id]!} onOpen={openKpi} small />)}
          {tr && <StatTile label="Tasa real ex-ante" value={sg(tr.value ?? 0, 2)} unit="pp" sub="TPM − expectativa 12m" tone="neutral" />}
        </div>
      </Area>
      <ChartPanel c={C.tpm_ipc} area="a" openChart={openChart} />
      <ChartPanel c={C.ipc_meta} area="b" openChart={openChart} />
      <Area area="s" className="flex flex-col gap-5">
        <ChartPanel c={C.expectativas} area="" className="flex-[1]" openChart={openChart} mh={170} />
        <ChartPanel c={C.ipc_rubros} area="" className="flex-[1.05]" openChart={openChart} mh={180} />
        <ChartPanel c={C.ipc_mensual} area="" className="flex-[1.35]" openChart={openChart} mh={220} />
      </Area>
      <ChartPanel c={C.dolar} area="d" openChart={openChart} />
      <ChartPanel c={C.reservas} area="e" openChart={openChart} />
    </TabGrid>
  );
}
