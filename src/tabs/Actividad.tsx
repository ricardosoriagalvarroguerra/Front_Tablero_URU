import { Area, KpiTile, StatTile, TabGrid } from '../components/ui';
import { n, sg } from '../fmt';
import { ChartPanel, type TabProps } from './common';

export function Actividad({ d, C, K, openKpi, openChart }: TabProps) {
  const A = d.actividad;
  return (
    <TabGrid areas={['k k k k', 'p s s m', 'u w h m']} cols="1fr 1fr 1fr 0.95fr" rows="auto minmax(0, 1fr) minmax(0, 1fr)">
      <Area area="k">
        <div className="kpi-row" style={{ ['--n' as string]: 6 }}>
          {K.pib && <KpiTile k={K.pib} onOpen={openKpi} small />}
          <StatTile label="Industria" value={A.industria.varInteranual != null ? sg(A.industria.varInteranual, 1) : 's/d'} unit="% i/a" right={A.industria.asof} sub={A.industria.source.replace(/^INE · IVFIM\s*/, '')} />
          {K.desempleo && <KpiTile k={K.desempleo} onOpen={openKpi} small />}
          <StatTile label="Tasa de empleo" value={A.social.empleo != null ? n(A.social.empleo, 1) : 's/d'} unit="%" right={A.social.desempleoPeriodo} sub="ECH · INE" />
          {K.salario_real && <KpiTile k={K.salario_real} onOpen={openKpi} small />}
          {K.pobreza && <KpiTile k={K.pobreza} onOpen={openKpi} small />}
        </div>
      </Area>
      <ChartPanel c={C.pib_trim} area="p" openChart={openChart} />
      <ChartPanel c={C.pib_sectores} area="s" openChart={openChart} />
      <ChartPanel c={C.mapa} area="m" openChart={openChart} meta="índice · Montevideo = 100" />
      <ChartPanel c={C.desempleo} area="u" openChart={openChart} />
      <ChartPanel c={C.salario_real} area="w" openChart={openChart} />
      <ChartPanel c={C.hist_pib} area="h" openChart={openChart} meta="anual 2015–2026" />
    </TabGrid>
  );
}
