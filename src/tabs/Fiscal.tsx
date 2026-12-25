import { Area, KpiTile, Lead, Panel, StatTile, TabGrid } from '../components/ui';
import { n, sg } from '../fmt';
import { ChartPanel, FitList, type TabProps } from './common';

export function Fiscal({ d, C, K, openKpi, openChart }: TabProps) {
  const F = d.fiscal;
  const R = F.reglaFiscal;
  const pilares = [
    { k: 'Resultado estructural', v: R.resultadoEstructural != null ? `${n(R.resultadoEstructural, 1)}% PIB` : 's/d', ok: R.resultadoEstructural != null ? R.resultadoEstructural >= -4.0 : null, meta: 'meta 2026: −4,0%' },
    { k: 'Gasto primario real', v: R.topeGastoReal != null ? `${sg(R.topeGastoReal, 1)}%` : 's/d', ok: false, meta: 'superó el tope (2025)' },
    { k: 'Endeudamiento neto', v: R.deudaNetaTope != null ? `tope US$ ${n(R.deudaNetaTope, 0)} M` : 's/d', ok: true, meta: 'bajo el tope (2025)' },
    { k: 'Ancla de deuda neta', v: '65% PIB', ok: F.deuda.netaGcPct != null ? F.deuda.netaGcPct <= 65 : null, meta: F.deuda.netaGcPct != null ? `GC-BPS: ${n(F.deuda.netaGcPct, 1)}% (${F.deuda.netaGcAsof})` : 's/d' },
  ];
  const rg = F.resultadoGlobal.pctPib;
  return (
    <TabGrid areas={['l l l', 'k k k', 'b d s', 'a r s']} cols="1.1fr 1.1fr 1fr" rows="auto auto minmax(0, 1fr) minmax(0, 1fr)">
      <Lead area="l" fecha={d.analisis.asof} title={rg != null ? `${rg < 0 ? 'Déficit' : 'Superávit'} de ${n(Math.abs(rg), 1)}% del PIB${F.interesesPct != null ? `; la deuda le cuesta al Gobierno ${n(F.interesesPct, 1)}% en intereses` : ''}` : 'Cuentas públicas'}>
        {d.analisis.lecturas.fiscal}
      </Lead>
      <Area area="k">
        <div className="kpi-row" style={{ ['--n' as string]: 5 }}>
          {K.resultado_fiscal && <KpiTile k={K.resultado_fiscal} onOpen={openKpi} small />}
          <StatTile label="Resultado primario" value={F.resultadoPrimario.pctPib != null ? n(F.resultadoPrimario.pctPib, 1) : 's/d'} unit="% PIB" sub={F.resultadoPrimario.periodo.replace(/^est\.\s*/, '')} />
          <StatTile label="Recaudación DGI" value={F.recaudacion.varRealInteranual != null ? sg(F.recaudacion.varRealInteranual, 1) : 's/d'} unit="% real" right={F.recaudacion.periodo} sub="variación interanual" tone={(F.recaudacion.varRealInteranual ?? 0) >= 0 ? 'pos' : 'neg'} />
          {K.deuda && <KpiTile k={K.deuda} onOpen={openKpi} small />}
          <StatTile label="Deuda en pesos" value={F.deuda.monedaLocalPct != null ? n(F.deuda.monedaLocalPct, 0) : 's/d'} unit="% total" right={F.deuda.asof} sub="moneda local (pesos y UI)" />
        </div>
      </Area>
      <ChartPanel c={C.hist_resultado_fiscal} area="b" openChart={openChart} meta="% PIB · anual" />
      <ChartPanel c={C.hist_deuda} area="d" openChart={openChart} meta="% PIB · anual" />
      <ChartPanel c={C.resultado_12m} area="a" openChart={openChart} />
      <ChartPanel c={C.region_fiscal} area="r" openChart={openChart} mh={300} />
      <Area area="s" className="flex flex-col gap-5">
        <Panel title="Regla fiscal" meta="Ley 20.446" className="flex-[1.4]" mh={230}>
          <FitList
            items={pilares}
            rowH={46}
            render={(p) => (
              <div key={p.k} className="py-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[13px]"><i className="dot mr-2" style={{ background: p.ok == null ? 'var(--axis)' : p.ok ? 'var(--up)' : 'var(--dn)' }} />{p.k}</span>
                  <span className="text-[13px] font-semibold num">{p.v}</span>
                </div>
                <div className="text-[12px] subtle pl-[15px]">{p.meta}</div>
              </div>
            )}
          />
        </Panel>
        <ChartPanel c={C.proy_fiscal} area="" className="flex-1" openChart={openChart} mh={170} />
        <ChartPanel c={C.deuda_ancla} area="" className="flex-1" openChart={openChart} mh={170} />
      </Area>
    </TabGrid>
  );
}
