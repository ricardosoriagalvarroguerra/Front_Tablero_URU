import { Area, Panel, StatTile, TabGrid } from '../components/ui';
import { derivados } from '../analytics';
import { n, sg } from '../fmt';
import { ChartPanel, FitList, type TabProps } from './common';

export function Analisis({ d, C, openChart }: TabProps) {
  const der = derivados(d.indicadores, d.fiscal);
  const Z = d.analisis;
  const riesgos = [...Z.riesgos].sort((a, b) => (a.tipo === b.tipo ? 0 : a.tipo === 'riesgo' ? -1 : 1));
  return (
    <TabGrid areas={['k k k k', 'p q e r']} cols="1fr 1fr 1fr 1.1fr" rows="auto minmax(0, 1fr)">
      <Area area="k">
        <div className="kpi-row" style={{ ['--n' as string]: der.length }}>
          {der.map((x) => (
            <StatTile key={x.id} label={x.label.replace('Brecha vs centro de la meta', 'Brecha IPC vs meta').replace('Anclaje de expectativas 24m', 'Anclaje 24m')} value={x.unit === 'pts' || x.unit === '% PIB' ? n(x.value, 1) : sg(x.value ?? 0, x.id === 'tasa_real' ? 2 : 1)} unit={x.unit} sub={x.formula} tone={x.estado === 'pos' ? 'pos' : x.estado === 'neg' ? 'neg' : 'neutral'} />
          ))}
        </div>
      </Area>
      <ChartPanel c={C.proy_pib} area="p" openChart={openChart} meta="% · 2026" />
      <ChartPanel c={C.proy_ipc} area="q" openChart={openChart} meta="% · cierre 2026" />
      <ChartPanel c={C.escenarios} area="e" openChart={openChart} meta="probabilidad subjetiva" />
      <Panel area="r" title="Riesgos y oportunidades" meta={`${Z.riesgos.length} factores`}>
        <FitList
          items={riesgos}
          rowH={31}
          render={(r) => (
            <div key={r.titulo} className="row" title={r.detalle}>
              <span className="k">
                <i className="dot mr-2" style={{ background: r.tipo === 'riesgo' ? 'var(--dn)' : 'var(--up)' }} />
                {r.titulo}
              </span>
              <span className="v font-normal subtle text-[12px]">{r.impacto}</span>
            </div>
          )}
        />
      </Panel>
    </TabGrid>
  );
}
