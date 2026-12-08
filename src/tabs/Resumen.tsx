import { Area, KpiTile, Panel, TabGrid } from '../components/ui';
import { SOLO_HISTORICO } from '../kpiLayout';
import { SNAPSHOT } from '../data/mockData';
import { fechaCorta } from '../fmt';
import { ChartPanel, FitList, type TabProps } from './common';

const NIVEL = { alta: 'var(--dn)', media: 'var(--fg-2)', info: 'var(--fg-3)' } as const;

export function Resumen({ d, C, openKpi, openChart, openNews, go }: TabProps) {
  const kpis = d.indicadores.filter((k) => !SOLO_HISTORICO.includes(k.id)).slice(0, 15);
  const base = new Date(`${SNAPSHOT.iso}T12:00:00Z`);
  const fecha = (dd: number) => new Date(base.getTime() + dd * 86400000).toISOString().slice(0, 10);
  const alertas = d.alertas.filter((a) => a.nivel !== 'info');
  const eventos = [...d.eventos].sort((a, b) => a.d - b.d).filter((e) => e.d >= 0);
  return (
    <TabGrid areas={['k k k k', 't s n a']} cols="1.15fr 1fr 1.2fr 0.85fr" rows="auto minmax(0, 1fr)">
      <Area area="k">
        <div className="kpi-row" style={{ ['--n' as string]: 5 }}>
          {kpis.map((k) => (
            <KpiTile key={k.id} k={k} onOpen={openKpi} />
          ))}
        </div>
      </Area>
      <Area area="t" className="flex flex-col gap-5">
        <Panel title="Lectura" meta={<button className="linkbtn" onClick={() => go('analisis')}>Análisis</button>} mh={260} className="flex-[1.5]">
          <div className="absolute inset-0 flex flex-col pt-2.5">
            <p className="m-0 text-[15px] font-semibold leading-snug" style={{ textWrap: 'balance' }}>{d.analisis.tesis.titulo}</p>
            <div className="relative flex-1 min-h-0 mt-2">
              <FitList
                items={d.analisis.tesis.puntos}
                rowH={42}
                render={(p) => (
                  <div key={p} className="py-1.5 text-[13px] leading-snug muted" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }} title={p}>
                    {p}
                  </div>
                )}
              />
            </div>
          </div>
        </Panel>
        <Panel title="Alertas" meta={`${alertas.length} activas`} mh={160} className="flex-1">
          <FitList
            items={alertas}
            rowH={30}
            empty={<div className="row subtle">Sin alertas activas</div>}
            render={(a) => (
              <div key={a.id} className="row" title={a.detalle}>
                <span className="k">
                  <i className="dot mr-2" style={{ background: NIVEL[a.nivel] }} />
                  {a.titulo}
                </span>
              </div>
            )}
          />
        </Panel>
      </Area>
      <ChartPanel c={C.semaforo} area="s" openChart={openChart} meta={`al ${fechaCorta(SNAPSHOT.iso, false)}`} />
      <Panel area="n" title="Noticias" meta={`${d.noticias.length} titulares`}>
        <FitList
          items={d.noticias}
          rowH={50}
          render={(nw) => (
            <button key={nw.id} className="block w-full text-left py-1.5" onClick={() => openNews(nw)} style={{ background: 'none', border: 0, borderBottom: '1px solid var(--line)', cursor: 'pointer' }}>
              <span className="block text-[11px] subtle">
                {nw.fuente} · {nw.tag}
              </span>
              <span className="block text-[13px] leading-snug" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={nw.titular}>
                {nw.titular}
              </span>
            </button>
          )}
        />
      </Panel>
      <Panel area="a" title="Agenda" meta="próximos 30 días">
        <FitList
          items={eventos}
          rowH={46}
          render={(e, i) => (
            <div key={i} className="py-1.5" title={e.title}>
              <span className="block text-[11px] subtle num">
                {fechaCorta(fecha(e.d), false)} · {e.tag}
              </span>
              <span className="block text-[13px] leading-snug" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: e.tone === 'accent' ? 600 : 400 }}>
                {e.title}
              </span>
            </div>
          )}
        />
      </Panel>
    </TabGrid>
  );
}
