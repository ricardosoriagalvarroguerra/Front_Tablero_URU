import type { RefObject } from 'react';
import type { Theme } from '../types';

interface HeaderProps {
  theme: Theme;
  toggleTheme: () => void;
  corte: string;
  source: 'api' | 'mock' | 'loading';
  query: string;
  setQuery: (q: string) => void;
  searchRef: RefObject<HTMLInputElement>;
  alertas: number;
  onAlertas: () => void;
  onNota: () => void;
  onFuentes: () => void;
  onRefresh: () => void;
}

export function Header({ theme, toggleTheme, corte, source, query, setQuery, searchRef, alertas, onAlertas, onNota, onFuentes, onRefresh }: HeaderProps) {
  const origen = source === 'api' ? 'BDR en vivo' : source === 'mock' ? 'datos locales' : 'conectando…';
  return (
    <header className="top">
      <div className="brand">
        <h1>Tablero URU</h1>
        <p>
          Economía de Uruguay · datos al <b>{corte}</b> ·{' '}
          <button className="linkbtn" style={{ fontSize: 12 }} onClick={onFuentes} title="Estado de las fuentes">
            <i className="dot" style={{ background: source === 'api' ? 'var(--up)' : 'var(--axis-cur)', marginRight: 5, marginTop: -2 }} />
            {origen}
          </button>
        </p>
      </div>
      <div className="flex-1" />
      <label className="search" title="Buscar en la biblioteca de gráficos [/]">
        <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden style={{ color: 'var(--fg-3)' }}>
          <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <line x1="11" y1="11" x2="15" y2="15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <input ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar gráfico o indicador…" aria-label="Buscar gráficos" />
        <span className="kbd">/</span>
      </label>
      <nav className="flex items-center gap-4" aria-label="Acciones">
        <button className="linkbtn" onClick={onAlertas} title="Alertas activas">
          Alertas {alertas > 0 && <b style={{ color: 'var(--dn)' }}>{alertas}</b>}
        </button>
        <button className="linkbtn" onClick={onNota} title="Nota ejecutiva imprimible [N]">
          Nota
        </button>
        <button className="linkbtn" onClick={onRefresh} title="Volver a cargar los datos [R]">
          Actualizar
        </button>
        <button className="linkbtn" onClick={toggleTheme} title="Modo claro u oscuro [D]">
          {theme === 'dark' ? 'Claro' : 'Oscuro'}
        </button>
      </nav>
    </header>
  );
}
