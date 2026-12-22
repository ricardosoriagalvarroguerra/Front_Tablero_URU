import { Area, KpiTile, Lead, Panel, TabGrid } from '../components/ui';
import { SNAPSHOT } from '../data/mockData';
import { fechaCorta } from '../fmt';
import { ChartPanel, FitList, type TabProps } from './common';

/** Las siete cifras que definen la coyuntura; el resto vive en su pestaña. */
const CLAVE = ['ipc_interanual', 'pib', 'tpm', 'tipo_cambio', 'desempleo', 'resultado_fiscal', 'embi'];
const CORTE: React.CSSProperties = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };

export function Resumen({ d, C, K, openKpi, openChart, openNews }: TabProps) {
  const base = new Date(`${SNAPSHOT.iso}T12:00:00Z`);
  const fecha = (dd: number) => new Date(base.getTime() + dd * 86400000).toISOString().slice(0, 10);
  const eventos = [...d.eventos].sort((a, b) => a.d - b.d).filter((e) => e.d >= 0);
  const alertas = d.alertas.filter((a) => a.nivel !== 'info');
  const T = d.analisis.tesis;
  return (
    <TabGrid areas={['l l l', 'k k k', 'g s n', 'h t a']} cols="1.25fr 1fr 1fr" rows="auto auto minmax(0, 1fr) minmax(0, 1fr)">
      <Lead area="l" title={T.titulo}>{T.bajada}</Lead>
      <Area area="k">
        <div className="kpi-row" style={{ ['--n' as string]: CLAVE.length }}>
          {CLAVE.map((id) => K[id] && <KpiTile key={id} k={K[id]!} onOpen={openKpi} />)}
        </div>
      </Area>
      <ChartPanel c={C.tpm_ipc} area="g" openChart={openChart} />
      <ChartPanel c={C.hist_pib} area="h" openChart={openChart} meta="% anual" />
      <ChartPanel c={C.semaforo} area="s" openChart={openChart} meta={`al ${fechaCorta(SNAPSHOT.iso, false)}`} mh={300} />
      <Panel area="t" title="Lectura" meta={alertas.length ? `${alertas.length} alertas` : undefined} mh={280}>
        <FitList
          items={[...alertas.map((a) => ({ id: a.id, t: a.titulo, alta: a.nivel === 'alta', d: a.detalle })), ...T.puntos.map((p) => ({ id: p, t: p, alta: null, d: p }))]}
          rowH={31}
          render={(p) => (
            <div key={p.id} className="py-1.5 text-[13px] leading-snug" title={p.d} style={{ color: p.alta == null ? 'var(--fg-2)' : 'var(--fg)' }}>
              {p.alta != null && <i className="dot mr-2" style={{ background: p.alta ? 'var(--dn)' : 'var(--fg-2)' }} />}
              {p.t}
            </div>
          )}
        />
      </Panel>
      <Panel area="n" title="Noticias" meta={`${d.noticias.length} titulares`}>
        <FitList
          items={d.noticias}
          rowH={48}
          render={(nw) => (
            <button key={nw.id} className="block w-full text-left py-1.5" onClick={() => openNews(nw)} style={{ background: 'none', border: 0, borderBottom: '1px solid var(--line)', cursor: 'pointer' }}>
              <span className="block text-[13px] leading-snug" style={CORTE} title={nw.titular}>{nw.titular}</span>
              <span className="block text-[11.5px] subtle">{nw.fuente}</span>
            </button>
          )}
        />
      </Panel>
      <Panel area="a" title="Agenda" meta="próximos 30 días">
        <FitList
          items={eventos}
          rowH={31}
          render={(e, i) => (
            <div key={i} className="row" title={e.title}>
              <span className="k" style={{ fontWeight: e.tone === 'accent' ? 600 : 400 }}>{e.title.replace(' (estim.)', '')}</span>
              <span className="subtle num shrink-0">{fechaCorta(fecha(e.d), false)}</span>
            </div>
          )}
        />
      </Panel>
    </TabGrid>
  );
}
