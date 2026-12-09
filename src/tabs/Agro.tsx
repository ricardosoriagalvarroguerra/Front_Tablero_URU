import { Area, KpiTile, Panel, StatTile, TabGrid } from '../components/ui';
import { n, sg } from '../fmt';
import { ChartPanel, type TabProps } from './common';

export function Agro({ d, C, K, openKpi, openChart }: TabProps) {
  const G = d.agro;
  return (
    <TabGrid areas={['k k k', 'a b t', 'd e t']} cols="1fr 1fr 1.3fr" rows="auto minmax(0, 1fr) minmax(0, 1fr)">
      <Area area="k">
        <div className="kpi-row" style={{ ['--n' as string]: 5 }}>
          {K.novillo && <KpiTile k={K.novillo} onOpen={openKpi} small />}
          <StatTile label="Faena vacuna" value={G.faena != null ? n(G.faena, 1) : 's/d'} unit="mil cab." right="semanal" sub={G.faenaPeriodo.split(';')[0]} />
          <StatTile label="Exportación agro" value={G.exportTotalAgro != null ? n(G.exportTotalAgro, 0) : 's/d'} unit="US$ M" right={G.asof} sub="6 principales rubros" />
          <StatTile label="Peso del agro" value={G.participacionAgro != null ? n(G.participacionAgro, 0) : 's/d'} unit="% export." right={G.asof} sub="de las exportaciones de bienes" />
          {K.exportaciones && <KpiTile k={K.exportaciones} onOpen={openKpi} small />}
        </div>
      </Area>
      <ChartPanel c={C.novillo} area="a" openChart={openChart} />
      <ChartPanel c={C.agro_export} area="b" openChart={openChart} />
      <ChartPanel c={C.agro_precios} area="d" openChart={openChart} />
      <ChartPanel c={C.agro_destinos} area="e" openChart={openChart} />
      <Panel area="t" title="Productos" meta={G.fuente}>
        <table className="tbl">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Precio</th>
              <th>Var.</th>
              <th>Export. US$ M</th>
              <th>% total</th>
            </tr>
          </thead>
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
                <td className="muted">{p.participacion != null ? n(p.participacion, 1) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </TabGrid>
  );
}
