import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Header } from './components/Header';
import { Tabs, type TabDef } from './components/Tabs';
import { NotaEjecutiva } from './components/overlays/NotaEjecutiva';
import { KpiModal } from './components/overlays/KpiModal';
import { NewsModal } from './components/overlays/NewsModal';
import { ChartModal } from './components/overlays/ChartModal';
import { FuentesModal } from './components/overlays/FuentesModal';
import { useDashboardData, type DashboardData } from './useDashboardData';
import { buildCatalog, type TabId } from './charts/catalog';
import { SOLO_HISTORICO } from './kpiLayout';
import { SNAPSHOT } from './data/mockData';
import { fechaCorta } from './fmt';
import { api } from './api';
import type { TabProps } from './tabs/common';
import { Resumen } from './tabs/Resumen';
import { Precios } from './tabs/Precios';
import { Actividad } from './tabs/Actividad';
import { Fiscal } from './tabs/Fiscal';
import { Agro } from './tabs/Agro';
import { Externo } from './tabs/Externo';
import { Mercados } from './tabs/Mercados';
import { Region } from './tabs/Region';
import { Historico } from './tabs/Historico';
import { Analisis } from './tabs/Analisis';
import { Biblioteca } from './tabs/Biblioteca';
import type { Kpi, Noticia, Theme } from './types';

const TABS: (TabDef & { id: TabId })[] = [
  { id: 'resumen', label: 'Resumen' },
  { id: 'precios', label: 'Precios y BCU' },
  { id: 'actividad', label: 'Actividad' },
  { id: 'fiscal', label: 'Fiscal' },
  { id: 'externo', label: 'Externo' },
  { id: 'agro', label: 'Agro y energía' },
  { id: 'mercados', label: 'Mercados' },
  { id: 'region', label: 'Región' },
  { id: 'analisis', label: 'Análisis' },
  { id: 'historico', label: 'Histórico' },
  { id: 'biblioteca', label: 'Biblioteca de gráficos' },
];

const VIEWS: Record<Exclude<TabId, 'biblioteca'>, (p: TabProps) => JSX.Element> = {
  resumen: Resumen,
  precios: Precios,
  actividad: Actividad,
  fiscal: Fiscal,
  agro: Agro,
  externo: Externo,
  mercados: Mercados,
  region: Region,
  historico: Historico,
  analisis: Analisis,
};

const temaInicial = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light');
const tabInicial = (): TabId => {
  const h = window.location.hash.replace('#', '').replace('energia', 'agro') as TabId; // «Energía» vive ahora en «Agro y energía»
  return TABS.some((t) => t.id === h) ? h : 'resumen';
};

export default function App() {
  const { source, reload, ...data } = useDashboardData();
  const d: DashboardData = data;

  const [theme, setTheme] = useState<Theme>(temaInicial);
  const [tab, setTabState] = useState<TabId>(tabInicial);
  const [query, setQuery] = useState('');
  const [kpi, setKpi] = useState<Kpi | null>(null);
  const [news, setNews] = useState<Noticia | null>(null);
  const [chart, setChart] = useState<{ id: string; list: string[] } | null>(null);
  const [nota, setNota] = useState(false);
  const [fuentes, setFuentes] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const setTab = useCallback((t: TabId) => {
    setTabState(t);
    history.replaceState(null, '', `#${t}`);
  }, []);

  useEffect(() => {
    const onHash = () => setTabState(tabInicial());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('uru_tema', theme);
    } catch {
      /* sin almacenamiento */
    }
  }, [theme]);

  const charts = useMemo(() => buildCatalog(d), [d.indicadores, d.agro, d.mercados, d.actividad, d.energia, d.externo, d.fiscal, d.analisis, d.region]); // eslint-disable-line react-hooks/exhaustive-deps
  const C = useMemo(() => Object.fromEntries(charts.map((c) => [c.id, c])), [charts]);
  const K = useMemo(() => Object.fromEntries(d.indicadores.map((k) => [k.id, k])) as Record<string, Kpi | undefined>, [d.indicadores]);

  const openNews = useCallback(async (n: Noticia) => {
    if (n.body != null) return setNews(n);
    try {
      setNews(await api.noticia(n.id));
    } catch {
      setNews(n);
    }
  }, []);

  // La búsqueda del encabezado lleva a la biblioteca con la misma consulta.
  const buscar = (q: string) => {
    setQuery(q);
    if (q.trim() && tab !== 'biblioteca') setTab('biblioteca');
  };

  const hayModal = !!(kpi || news || chart || nota || fuentes);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) {
        if (e.key === 'Escape') el.blur();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape') {
        setKpi(null);
        setNews(null);
        setChart(null);
        setNota(false);
        setFuentes(false);
        return;
      }
      if (hayModal) return;
      const k = e.key.toLowerCase();
      if (e.key === '/') {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (/^[1-9]$/.test(e.key)) setTab(TABS[Number(e.key) - 1].id);
      else if (e.key === '0' || k === 'b') {
        e.preventDefault(); // la biblioteca enfoca su buscador: que la tecla no se escriba ahí
        setTab('biblioteca');
      } else if (k === 'h') setTab('historico');
      else if (k === 'd') setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
      else if (k === 'n') setNota(true);
      else if (k === 'r') reload();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hayModal, reload, setTab]);

  const props: TabProps = {
    d,
    C,
    K,
    openKpi: setKpi,
    openChart: (id) => setChart({ id, list: charts.filter((c) => c.tab === tab).map((c) => c.id) }),
    openNews,
    go: setTab,
  };
  const View = tab === 'biblioteca' ? null : VIEWS[tab];
  const base = useMemo(() => new Date(`${SNAPSHOT.iso}T12:00:00Z`), []);
  const origen = source === 'api' ? 'Backend (BDR) en vivo' : source === 'mock' ? 'Datos locales embebidos (sin backend)' : 'Conectando con el backend…';

  return (
    <div className="app">
      <Header
        theme={theme}
        toggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        corte={fechaCorta(SNAPSHOT.iso)}
        source={source}
        query={query}
        setQuery={buscar}
        searchRef={searchRef}
        alertas={d.alertas.filter((a) => a.nivel !== 'info').length}
        onAlertas={() => setTab('resumen')}
        onNota={() => setNota(true)}
        onFuentes={() => setFuentes(true)}
        onRefresh={reload}
      />
      <Tabs tabs={TABS} active={tab} onChange={(id) => setTab(id as TabId)} sepBefore="biblioteca" />

      <main className="view" key={tab}>
        {View ? (
          <View {...props} />
        ) : (
          <Biblioteca charts={charts} query={query} setQuery={setQuery} onOpen={(id, list) => setChart({ id, list })} />
        )}
      </main>

      <ChartModal
        c={chart ? C[chart.id] ?? null : null}
        list={chart?.list ?? []}
        onClose={() => setChart(null)}
        onNav={(id) => setChart((c) => (c ? { ...c, id } : c))}
        onGo={(t) => {
          setChart(null);
          setTab(t);
        }}
      />
      <KpiModal kpi={kpi} onClose={() => setKpi(null)} lectura={kpi ? d.analisis.kpiLecturas[kpi.id] : undefined} />
      <NewsModal noticia={news} onClose={() => setNews(null)} />
      <FuentesModal abierta={fuentes} fuentes={d.fuentes} origen={origen} onClose={() => setFuentes(false)} />
      <NotaEjecutiva
        abierta={nota}
        onClose={() => setNota(false)}
        titulo="Tablero URU"
        corte={SNAPSHOT.fecha}
        base={base}
        analisis={d.analisis}
        kpis={d.indicadores.filter((k) => !SOLO_HISTORICO.includes(k.id))}
        alertas={d.alertas}
        eventos={d.eventos}
      />
    </div>
  );
}
