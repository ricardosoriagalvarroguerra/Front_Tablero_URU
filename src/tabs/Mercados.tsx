import { Area, KpiTile, Lead, Panel, StatTile, TabGrid } from '../components/ui';
import { n } from '../fmt';
import { ChartPanel, type TabProps } from './common';

export function Mercados({ d, C, K, openKpi, openChart }: TabProps) {
  const M = d.mercados;
  const reg = [...(M.ubi.regional ?? [])].sort((a, b) => a.pb - b.pb);
  const e = K.embi?.value;
  const primero = reg[0]?.pais === 'Uruguay';
  return (
    <TabGrid areas={['l l l', 'k k k', 'd c b', 'a e f']} cols="1fr 1fr 1fr" rows="auto auto minmax(0, 1fr) minmax(0, 1fr)">
      <Lead area="l" fecha={d.analisis.asof} title={`Riesgo país de ${n(e, 0)} pb${primero ? ', el más bajo de la región' : ''}, con grado inversor en ${M.gradoInversor.agencias} de ${M.ratings.length} agencias`}>
        {d.analisis.lecturas.mercados}
      </Lead>
      <Area area="k">
        <div className="kpi-row" style={{ ['--n' as string]: 1 + M.ratings.length }}>
          {K.embi && <KpiTile k={K.embi} onOpen={openKpi} small />}
          {M.ratings.map((r) => (
            <StatTile key={r.agencia} label={r.agencia} value={r.rating} right={r.actualizado} sub={`perspectiva ${r.outlook.toLowerCase()}`} />
          ))}
        </div>
      </Area>
      <ChartPanel c={C.hist_ubi_hist} area="d" openChart={openChart} meta="UBI · pb a fin de año" />
      <ChartPanel c={C.ratings} area="c" openChart={openChart} />
      <ChartPanel c={C.embi_regional} area="b" openChart={openChart} />
      <ChartPanel c={C.embi} area="a" openChart={openChart} meta={`EMBI · pb · ${M.ubi.asof ?? ''}`} />
      <ChartPanel c={C.bonos} area="e" openChart={openChart} />
      <Panel area="f" title="Bono atado a metas ambientales" meta="SSLB 2034">
        {M.sslb ? (
          <div className="rows">
            <div className="row"><span className="k muted">Cupón</span><span className="v">{M.sslb.cupon.split('·')[0]}</span></div>
            <div className="row"><span className="k muted">Ajuste por metas</span><span className="v">{M.sslb.cupon.split('·')[1]?.trim() ?? '—'}</span></div>
            <div className="row" title={M.sslb.kpi1}><span className="k muted">Meta 1 · emisiones GEI/PIB</span><span className="v t-dn">−48% vs −50%</span></div>
            <div className="row" title={M.sslb.kpi2}><span className="k muted">Meta 2 · bosque nativo</span><span className="v t-up">cumple</span></div>
          </div>
        ) : (
          <div className="subtle text-[13px]">s/d</div>
        )}
      </Panel>
    </TabGrid>
  );
}
