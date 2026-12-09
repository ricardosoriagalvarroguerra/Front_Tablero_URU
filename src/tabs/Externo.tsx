import { Area, KpiTile, Panel, StatTile, TabGrid } from '../components/ui';
import { n, sg } from '../fmt';
import { ChartPanel, type TabProps } from './common';

export function Externo({ d, C, K, openKpi, openChart }: TabProps) {
  const E = d.externo;
  const T = E.turismo;
  return (
    <TabGrid areas={['k k k k', 'a b c t', 'd e f t']} cols="1fr 1fr 1fr 1.2fr" rows="auto minmax(0, 1fr) minmax(0, 1fr)">
      <Area area="k">
        <div className="kpi-row" style={{ ['--n' as string]: 6 }}>
          {K.exportaciones && <KpiTile k={K.exportaciones} onOpen={openKpi} small />}
          <StatTile label="Saldo comercial" value={E.balanza.saldo != null ? sg(E.balanza.saldo, 0) : 's/d'} unit="US$ M" right={E.balanza.periodo.split('·')[0].trim()} sub={`exp. ${n(E.balanza.exportaciones, 0)} · imp. ${n(E.balanza.importaciones, 0)}`} />
          {K.cuenta_corriente && <KpiTile k={K.cuenta_corriente} onOpen={openKpi} small />}
          <StatTile label="Inversión extranjera" value={E.ied.pctPib != null ? n(E.ied.pctPib, 1) : 's/d'} unit="% PIB" right={E.ied.asof} sub="IED neta (BCU)" />
          <StatTile label="Turismo receptivo" value={T.ingresosUsd != null ? n(T.ingresosUsd, 0) : 's/d'} unit="US$ M" right={T.asof} sub={T.visitantes != null ? `${n(T.visitantes, 0)} mil visitantes` : undefined} />
          <StatTile label="Tipo de cambio real" value={E.competitividad.tcrBrecha != null ? sg(E.competitividad.tcrBrecha, 1) : 's/d'} unit="%" right="desalineación" sub="vs fundamentos (BCU)" tone="neg" />
        </div>
      </Area>
      <ChartPanel c={C.export_mensual} area="a" openChart={openChart} />
      <ChartPanel c={C.hist_exportaciones} area="b" openChart={openChart} meta="US$ M · anual" />
      <ChartPanel c={C.export_destinos} area="c" openChart={openChart} />
      <ChartPanel c={C.hist_cuenta_corriente} area="d" openChart={openChart} meta="% PIB · anual" />
      <ChartPanel c={C.competitividad} area="e" openChart={openChart} />
      <Panel area="f" title="Turismo" meta={T.asof}>
        <div className="rows">
          <div className="row"><span className="k muted" title="Cálculo del tablero con el acumulado de Mintur">Ingresos (est.)</span><span className="v">{T.ingresosUsd != null ? `US$ ${n(T.ingresosUsd, 0)} M` : 's/d'}</span></div>
          <div className="row"><span className="k muted">Visitantes</span><span className="v">{T.visitantes != null ? `${n(T.visitantes, 0)} mil` : 's/d'}</span></div>
          <div className="row"><span className="k muted">Saldo turístico</span><span className="v">{T.saldoUsd != null ? `US$ ${sg(T.saldoUsd, 0)} M` : 's/d'}</span></div>
          <div className="row"><span className="k muted">Fuente</span><span className="v font-normal subtle">{T.source}</span></div>
        </div>
      </Panel>
      <Panel area="t" title="Precios de exportación" meta="último dato">
        <table className="tbl">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Valor</th>
              <th>Var.</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            {E.commodities.map((c) => {
              const ch = c.chgMensual ?? c.chgAnual;
              return (
                <tr key={c.id} title={c.nota}>
                  <td>{c.label}</td>
                  <td>
                    {n(c.value, c.value < 50 ? 2 : 0)} <span className="subtle">{c.unit.replace('USD/', '/')}</span>
                  </td>
                  <td className={ch == null ? 'subtle' : ch >= 0 ? 't-up' : 't-dn'}>{ch != null ? (c.chgMensual == null ? `${sg(ch, 0)}% i/a` : `${sg(ch, 1)}%`) : '—'}</td>
                  <td className="subtle">{c.asof}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Panel>
    </TabGrid>
  );
}
