import { Area, Panel, StatTile, TabGrid } from '../components/ui';
import { n } from '../fmt';
import { ChartPanel, type TabProps } from './common';

export function Energia({ d, C, openChart }: TabProps) {
  const N = d.energia;
  const H = N.hidrogeno;
  return (
    <TabGrid areas={['k k k', 'a b c', 'a b e']} cols="1fr 1fr 1fr" rows="auto minmax(0, 150px) minmax(0, 130px)">
      <Area area="k">
        <div className="kpi-row" style={{ ['--n' as string]: 5 }}>
          <StatTile label="Generación renovable" value={N.renovablePct != null ? n(N.renovablePct, 1) : 's/d'} unit="%" right={N.asof.split('·')[0]} sub="de la generación eléctrica" tone="pos" />
          <StatTile label="Demanda máxima" value={N.demandaMax != null ? n(N.demandaMax, 0) : 's/d'} unit="MW" sub="récord histórico" />
          <StatTile label="Potencia instalada" value={N.potenciaInstalada != null ? n(N.potenciaInstalada, 0) : 's/d'} unit="MW" sub="todas las fuentes" />
          <StatTile label="Exportación eléctrica" value={N.exportacion.valorGwh != null ? n(N.exportacion.valorGwh, 0) : 's/d'} unit="GWh" right="2025" sub={N.exportacion.destino} />
          <StatTile label="Hidrógeno verde" value={H.inversionUsd != null ? n(H.inversionUsd, 0) : 's/d'} unit="US$ M" sub={H.proyecto} />
        </div>
      </Area>
      <ChartPanel c={C.matriz} area="a" openChart={openChart} />
      <ChartPanel c={C.combustibles} area="b" openChart={openChart} />
      <Panel area="c" title="Intercambio con la región" meta={N.exportacion.destino}>
        <div className="text-[13px] leading-relaxed muted" style={{ display: '-webkit-box', WebkitLineClamp: 6, WebkitBoxOrient: 'vertical', overflow: 'hidden' }} title={N.exportacion.nota}>
          {N.exportacion.nota.split('. ').slice(0, 2).join('. ')}.
        </div>
      </Panel>
      <Panel area="e" title="Proyectos" meta="hidrógeno y datos">
        <div className="rows">
          <div className="row" title={H.nota}><span className="k">{H.proyecto}</span><span className="v">{H.inversionUsd != null ? `US$ ${n(H.inversionUsd, 0)} M` : 's/d'}</span></div>
          <div className="row"><span className="k muted">Estado</span><span className="v font-normal">{H.estado}</span></div>
        </div>
      </Panel>
    </TabGrid>
  );
}
