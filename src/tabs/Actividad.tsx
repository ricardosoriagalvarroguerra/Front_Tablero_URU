import { Area, KpiTile, Lead, StatTile, TabGrid } from '../components/ui';
import { n, sg } from '../fmt';
import { ChartPanel, type TabProps } from './common';

export function Actividad({ d, C, K, openKpi, openChart }: TabProps) {
  const A = d.actividad;
  const pib = K.pib?.value;
  const des = K.desempleo;
  const cruce = pib != null && des != null && pib < 0 === des.delta < 0;
  return (
    <TabGrid areas={['l l l', 'k k k', 'h p s', 'u w m']} cols="1fr 1fr 1fr" rows="auto auto minmax(0, 1fr) minmax(0, 1fr)">
      <Lead area="l" fecha={d.analisis.asof} title={pib != null && des ? `El PIB ${pib < 0 ? 'cae' : 'crece'} ${n(Math.abs(pib), 1)}% interanual${cruce ? ', pero' : ' y'} el desempleo ${des.delta < 0 ? 'baja' : 'sube'} a ${n(des.value, 1)}%` : 'Actividad y empleo'}>
        {d.analisis.lecturas.actividad}
      </Lead>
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
      <ChartPanel c={C.hist_pib} area="h" openChart={openChart} meta="% anual" />
      <ChartPanel c={C.pib_trim} area="p" openChart={openChart} />
      <ChartPanel c={C.pib_sectores} area="s" openChart={openChart} />
      <ChartPanel c={C.hist_desempleo} area="u" openChart={openChart} meta="% · promedio anual" />
      <ChartPanel c={C.hist_salario_real} area="w" openChart={openChart} meta="% anual" />
      <ChartPanel c={C.mapa} area="m" openChart={openChart} meta="Montevideo = 100" />
    </TabGrid>
  );
}
