import { Area, KpiTile, Panel, StatTile, TabGrid } from '../components/ui';
import { ChartPanel, type TabProps } from './common';

export function Mercados({ d, C, K, openKpi, openChart }: TabProps) {
  const M = d.mercados;
  return (
    <TabGrid areas={['k k k', 'a b c', 'd e f']} cols="1fr 1fr 1fr" rows="auto minmax(0, 1fr) minmax(0, 1fr)">
      <Area area="k">
        <div className="kpi-row" style={{ ['--n' as string]: 1 + M.ratings.length }}>
          {K.embi && <KpiTile k={K.embi} onOpen={openKpi} small />}
          {M.ratings.map((r) => (
            <StatTile key={r.agencia} label={r.agencia} value={r.rating} right={r.actualizado} sub={`perspectiva ${r.outlook.toLowerCase()}`} />
          ))}
        </div>
      </Area>
      <ChartPanel c={C.embi} area="a" openChart={openChart} />
      <ChartPanel c={C.embi_regional} area="b" openChart={openChart} />
      <ChartPanel c={C.ratings} area="c" openChart={openChart} />
      <ChartPanel c={C.hist_ubi_hist} area="d" openChart={openChart} meta="UBI · pb a fin de año" />
      <ChartPanel c={C.bonos} area="e" openChart={openChart} />
      <Panel area="f" title="Bono atado a metas ambientales" meta="SSLB 2034">
        {M.sslb ? (
          <div className="rows">
            <div className="row"><span className="k muted">Cupón</span><span className="v">{M.sslb.cupon.split('·')[0]}</span></div>
            <div className="row"><span className="k muted">Ajuste por metas</span><span className="v">{M.sslb.cupon.split('·')[1]?.trim() ?? '—'}</span></div>
            <div className="row" title={M.sslb.kpi1}><span className="k muted">Meta 1 · emisiones GEI/PIB</span><span className="v t-dn">−48% vs −50%</span></div>
            <div className="row" title={M.sslb.kpi2}><span className="k muted">Meta 2 · bosque nativo</span><span className="v t-up">cumple</span></div>
            <div className="row"><span className="k muted">Agencias con grado inversor</span><span className="v">{M.gradoInversor.agencias} de {M.ratings.length}</span></div>
          </div>
        ) : (
          <div className="subtle text-[13px]">s/d</div>
        )}
      </Panel>
    </TabGrid>
  );
}
