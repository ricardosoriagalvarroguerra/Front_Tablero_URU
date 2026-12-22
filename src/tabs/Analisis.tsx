import { Area, Lead, Panel, StatTile, TabGrid } from '../components/ui';
import { derivados, POTENCIAL } from '../analytics';
import { n, sg } from '../fmt';
import { ChartPanel, FitList, type TabProps } from './common';

const CORTO: Record<string, string> = { brecha_meta: 'Brecha IPC vs meta' };

export function Analisis({ d, C, openChart }: TabProps) {
  const der = derivados(d.indicadores, d.fiscal);
  const Z = d.analisis;
  const riesgos = [...Z.riesgos].sort((a, b) => (a.tipo === b.tipo ? 0 : a.tipo === 'riesgo' ? -1 : 1));
  const p = Z.proyecciones.map((x) => x.pib2026).filter((v): v is number => v != null).sort((a, b) => a - b);
  const med = p.length ? (p.length % 2 ? p[(p.length - 1) / 2] : (p[p.length / 2 - 1] + p[p.length / 2]) / 2) : null;
  const base = Z.escenarios.find((e) => e.id === 'base') ?? Z.escenarios[0];
  return (
    <TabGrid areas={['l l l', 'k k k', 'h p r', 'h q e']} cols="1.1fr 1fr 1fr" rows="auto auto minmax(0, 1.1fr) minmax(0, 1fr)">
      <Lead area="l" title={med != null ? `El consenso ve un PIB de ${n(med, 1)}% en 2026, ${med < POTENCIAL ? 'por debajo' : 'por encima'} del potencial de ${n(POTENCIAL, 1)}%` : Z.tesis.titulo}>
        {base && <>Escenario {base.nombre.toLowerCase()} para 2027 ({base.probabilidad}%): PIB {base.pib2027 != null ? `${n(base.pib2027, 1)}%` : 's/d'} e inflación {base.ipc2027 != null ? `${n(base.ipc2027, 1)}%` : 's/d'}. La probabilidad es juicio del tablero, no una estimación estadística.</>}
      </Lead>
      <Area area="k">
        <div className="kpi-row" style={{ ['--n' as string]: der.length }}>
          {der.map((x) => (
            <StatTile key={x.id} label={CORTO[x.id] ?? x.label.replace('Anclaje de expectativas 24m', 'Anclaje 24 meses')} value={x.unit === 'pts' || x.unit === '% PIB' ? n(x.value, 1) : sg(x.value ?? 0, x.id === 'tasa_real' ? 2 : 1)} unit={x.unit} sub={<span title={x.formula}>{x.formula}</span>} tone={x.estado === 'pos' ? 'pos' : x.estado === 'neg' ? 'neg' : 'neutral'} />
          ))}
        </div>
      </Area>
      <ChartPanel c={C.hoy_vs_historia} area="h" openChart={openChart} meta="desvíos estándar" mh={420} />
      <ChartPanel c={C.proy_pib} area="p" openChart={openChart} meta="% · 2026" mh={300} />
      <ChartPanel c={C.proy_ipc} area="q" openChart={openChart} meta="% · cierre 2026" />
      <ChartPanel c={C.escenarios} area="e" openChart={openChart} meta="probabilidad subjetiva" />
      <Panel area="r" title="Riesgos y oportunidades" meta={`${Z.riesgos.length} factores`} mh={300}>
        <FitList
          items={riesgos}
          rowH={31}
          render={(r) => (
            <div key={r.titulo} className="row" title={r.detalle}>
              <span className="k"><i className="dot mr-2" style={{ background: r.tipo === 'riesgo' ? 'var(--dn)' : 'var(--up)' }} />{r.titulo}</span>
              <span className="v font-normal subtle text-[12px]">{r.impacto}</span>
            </div>
          )}
        />
      </Panel>
    </TabGrid>
  );
}
