import { Area, KpiTile, Lead, Panel, StatTile, TabGrid } from '../components/ui';
import { n, sg } from '../fmt';
import { ChartPanel, type TabProps } from './common';

/** Agro y energía: lo que el país produce y con qué lo mueve. */
export function Agro({ d, C, K, openKpi, openChart }: TabProps) {
  const G = d.agro;
  const N = d.energia;
  const H = N.hidrogeno;
  return (
    <TabGrid areas={['l l l', 'k k k', 'a t t', 'e m c']} cols="1fr 1fr 1fr" rows="auto auto minmax(0, 1.35fr) minmax(0, 1fr)">
      <Lead area="l" title={`El agro aporta ${n(G.participacionAgro, 0)}% de las exportaciones y la electricidad es ${n(N.renovablePct, 0)}% renovable`}>
        {d.analisis.lecturas.agro} {d.analisis.lecturas.energia}
      </Lead>
      <Area area="k">
        <div className="kpi-row" style={{ ['--n' as string]: 6 }}>
          {K.novillo && <KpiTile k={K.novillo} onOpen={openKpi} small />}
          <StatTile label="Faena vacuna" value={G.faena != null ? n(G.faena, 1) : 's/d'} unit="mil cab." sub={G.faenaPeriodo.split(/[;:]/)[0]} />
          <StatTile label="Exportación agro" value={G.exportTotalAgro != null ? n(G.exportTotalAgro, 0) : 's/d'} unit="US$ M" sub={G.asof} />
          <StatTile label="Demanda eléctrica máx." value={N.demandaMax != null ? n(N.demandaMax, 0) : 's/d'} unit="MW" sub={`potencia ${n(N.potenciaInstalada, 0)} MW`} />
          <StatTile label="Exportación eléctrica" value={N.exportacion.valorGwh != null ? n(N.exportacion.valorGwh, 0) : 's/d'} unit="GWh" right="2025" sub={N.exportacion.destino} />
          <StatTile label="Hidrógeno verde" value={H.inversionUsd != null ? n(H.inversionUsd, 0) : 's/d'} unit="US$ M" sub={H.estado} />
        </div>
      </Area>
      <ChartPanel c={C.novillo} area="a" openChart={openChart} meta="US$/kg carcasa" />
      <Panel area="t" title="Productos de exportación" meta={G.asof}>
        <table className="tbl">
          <thead><tr><th>Producto</th><th>Precio</th><th>Var.</th><th>Export. US$ M</th><th style={{ width: '30%' }}>% del total</th></tr></thead>
          <tbody>
            {G.productos.map((p) => (
              <tr key={p.id} title={p.nota}>
                <td>{p.nombre}</td>
                <td>
                  {p.precio != null ? n(p.precio, p.precio < 50 ? 2 : 0) : <span className="subtle">s/d</span>}
                  {p.precio != null && <span className="subtle"> {p.precioUnidad.replace('USD/', '/')}</span>}
                </td>
                <td className={p.varPrecio == null ? 'subtle' : p.varPrecio >= 0 ? 't-up' : 't-dn'}>{p.varPrecio != null ? `${sg(p.varPrecio, 1)}%` : '—'}</td>
                <td>{p.exportUsd != null ? n(p.exportUsd, 0) : <span className="subtle">s/d</span>}</td>
                <td>
                  {p.participacion != null ? (
                    <span className="flex items-center gap-2 justify-end">
                      <span className="flex-1" style={{ maxWidth: 170 }}><i className="block" style={{ height: 6, borderRadius: '0 3px 3px 0', background: 'var(--fg-2)', width: `${(p.participacion / 20) * 100}%` }} /></span>
                      <span className="num" style={{ minWidth: 30 }}>{n(p.participacion, 1)}</span>
                    </span>
                  ) : <span className="subtle">—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
      <ChartPanel c={C.agro_destinos} area="e" openChart={openChart} />
      <ChartPanel c={C.matriz} area="m" openChart={openChart} />
      <ChartPanel c={C.combustibles} area="c" openChart={openChart} />
    </TabGrid>
  );
}
