import { Area, KpiTile, Panel, StatTile, TabGrid } from '../components/ui';
import { derivados } from '../analytics';
import { n, sg } from '../fmt';
import { ChartPanel, FitList, type TabProps } from './common';

export function Fiscal({ d, C, K, openKpi, openChart }: TabProps) {
  const F = d.fiscal;
  const intereses = derivados(d.indicadores, F).find((x) => x.id === 'intereses');
  const R = F.reglaFiscal;
  const pilares = [
    { k: 'Resultado estructural', v: R.resultadoEstructural != null ? `${n(R.resultadoEstructural, 1)}% PIB` : 's/d', ok: R.resultadoEstructural != null ? R.resultadoEstructural >= -4.0 : null, meta: 'meta 2026: −4,0%' },
    { k: 'Gasto primario real', v: R.topeGastoReal != null ? `${sg(R.topeGastoReal, 1)}%` : 's/d', ok: false, meta: 'superó el tope (2025)' },
    { k: 'Endeudamiento neto', v: R.deudaNetaTope != null ? `tope US$ ${n(R.deudaNetaTope, 0)} M` : 's/d', ok: true, meta: 'bajo el tope (2025)' },
    { k: 'Ancla de deuda neta', v: '65% PIB', ok: (F.deuda.netaPct ?? 0) <= 65, meta: `hoy ${n(F.deuda.netaPct, 1)}%` },
  ];
  return (
    <TabGrid areas={['k k k', 'a b c', 'd e f']} cols="1fr 1fr 1fr" rows="auto minmax(0, 1fr) minmax(0, 1fr)">
      <Area area="k">
        <div className="kpi-row" style={{ ['--n' as string]: 6 }}>
          {K.resultado_fiscal && <KpiTile k={K.resultado_fiscal} onOpen={openKpi} small />}
          <StatTile label="Resultado primario" value={F.resultadoPrimario.pctPib != null ? n(F.resultadoPrimario.pctPib, 1) : 's/d'} unit="% PIB" right={F.resultadoPrimario.periodo.replace(/^est\.\s*/, '')} sub={F.resultadoPrimario.source} />
          {intereses && <StatTile label="Intereses implícitos" value={n(intereses.value, 1)} unit="% PIB" sub={intereses.formula} tone="neg" />}
          <StatTile label="Recaudación DGI" value={F.recaudacion.varRealInteranual != null ? sg(F.recaudacion.varRealInteranual, 1) : 's/d'} unit="% real" right={F.recaudacion.periodo} sub="variación interanual" tone={(F.recaudacion.varRealInteranual ?? 0) >= 0 ? 'pos' : 'neg'} />
          {K.deuda && <KpiTile k={K.deuda} onOpen={openKpi} small />}
          <StatTile label="Deuda en pesos" value={F.deuda.monedaLocalPct != null ? n(F.deuda.monedaLocalPct, 0) : 's/d'} unit="% total" right={F.deuda.asof} sub="moneda local (pesos y UI)" />
        </div>
      </Area>
      <ChartPanel c={C.resultado_12m} area="a" openChart={openChart} />
      <ChartPanel c={C.hist_resultado_fiscal} area="b" openChart={openChart} meta="anual 2015–2026" />
      <Panel area="f" title="Regla fiscal" meta="Ley 20.446">
        <FitList
          items={pilares}
          rowH={46}
          render={(p) => (
            <div key={p.k} className="py-1.5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[13px]">
                  <i className="dot mr-2" style={{ background: p.ok == null ? 'var(--axis)' : p.ok ? 'var(--up)' : 'var(--dn)' }} />
                  {p.k}
                </span>
                <span className="text-[13px] font-semibold num">{p.v}</span>
              </div>
              <div className="text-[12px] subtle pl-[15px]">{p.meta}</div>
            </div>
          )}
        />
      </Panel>
      <ChartPanel c={C.proy_fiscal} area="c" openChart={openChart} />
      <ChartPanel c={C.hist_deuda} area="d" openChart={openChart} meta="% PIB · anual" />
      <ChartPanel c={C.deuda_ancla} area="e" openChart={openChart} />
    </TabGrid>
  );
}
