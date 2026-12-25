import { Area, KpiTile, Lead, Panel, StatTile, TabGrid } from '../components/ui';
import { n, sg } from '../fmt';
import { ChartPanel, FitTable, type TabProps } from './common';

export function Externo({ d, C, K, openKpi, openChart }: TabProps) {
  const E = d.externo;
  const T = E.turismo;
  const x = K.exportaciones;
  const cc = K.cuenta_corriente;
  return (
    <TabGrid areas={['l l l', 'k k k', 'b d t', 'a c s']} cols="1fr 1fr 1.15fr" rows="auto auto minmax(0, 1fr) minmax(0, 1.05fr)">
      <Lead area="l" fecha={d.analisis.asof} title={x && cc ? `Exportaciones de US$ ${n(x.value, 0)} M en ${x.asof} (${x.deltaLabel}) y cuenta corriente de ${n(cc.value, 1)}% del PIB` : 'Sector externo'}>
        {d.analisis.lecturas.externo}
      </Lead>
      <Area area="k">
        <div className="kpi-row" style={{ ['--n' as string]: 6 }}>
          {x && <KpiTile k={x} onOpen={openKpi} small />}
          <StatTile label="Saldo comercial" value={E.balanza.saldo != null ? sg(E.balanza.saldo, 0) : 's/d'} unit="US$ M" right={E.balanza.periodo.split('·')[0].trim()} sub={`exp. ${n(E.balanza.exportaciones, 0)} · imp. ${n(E.balanza.importaciones, 0)}`} />
          {cc && <KpiTile k={cc} onOpen={openKpi} small />}
          <StatTile label="Inversión extranjera" value={E.ied.pctPib != null ? n(E.ied.pctPib, 1) : 's/d'} unit="% PIB" right={E.ied.asof} sub="IED neta (BCU)" />
          <StatTile label="Turismo receptivo" value={T.ingresosUsd != null ? n(T.ingresosUsd, 0) : 's/d'} unit="US$ M" right={T.asof} sub={T.visitantes != null ? `${n(T.visitantes, 0)} mil visitantes` : undefined} />
          {K.reservas && <KpiTile k={K.reservas} onOpen={openKpi} small />}
        </div>
      </Area>
      <ChartPanel c={C.hist_exportaciones} area="b" openChart={openChart} meta="US$ M · anual" />
      <ChartPanel c={C.hist_cuenta_corriente} area="d" openChart={openChart} meta="% PIB · anual" />
      <ChartPanel c={C.export_mensual} area="a" openChart={openChart} meta={`US$ M · ${x?.asof ?? ''}`} />
      <ChartPanel c={C.export_destinos} area="c" openChart={openChart} />
      <Area area="s" className="flex flex-col gap-5">
        <ChartPanel c={C.competitividad} area="" className="flex-1" openChart={openChart} mh={150} />
        <ChartPanel c={C.hist_tipo_cambio} area="" className="flex-[1.3] solo-alto" openChart={openChart} meta="pesos por dólar · fin de año" mh={180} />
      </Area>
      <Panel area="t" title="Precios de exportación" meta="último dato" mh={300}>
        <FitTable
          head={<><th>Producto</th><th>Valor</th><th>Var.</th><th>Fecha</th></>}
          items={E.commodities}
          render={(c) => {
              const ch = c.chgMensual ?? c.chgAnual;
              return (
                <tr key={c.id} title={c.nota}>
                  <td>{c.label.replace(/ \(.*\)/, '')}</td>
                  <td>{n(c.value, c.value < 50 ? 2 : 0)} <span className="subtle">{c.unit.replace('USD/', '/')}</span></td>
                  <td className={ch == null ? 'subtle' : ch >= 0 ? 't-up' : 't-dn'}>{ch != null ? (c.chgMensual == null ? `${sg(ch, 0)}% i/a` : `${sg(ch, 1)}%`) : '—'}</td>
                  <td className="subtle">{c.asof}</td>
                </tr>
              );
          }}
        />
      </Panel>
    </TabGrid>
  );
}
