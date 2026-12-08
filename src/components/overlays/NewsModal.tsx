import type { Noticia } from '../../types';

export function NewsModal({ noticia, onClose }: { noticia: Noticia | null; onClose: () => void }) {
  if (!noticia) return null;
  return (
    <div className="overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label={noticia.titular}>
      <div className="sheet fade" style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-h">
          <div className="min-w-0">
            <div className="label">
              {noticia.fuente} · {noticia.tag}
            </div>
            <h2 className="m-0 mt-1 text-[19px] font-semibold leading-snug">{noticia.titular}</h2>
          </div>
          <button className="linkbtn shrink-0" onClick={onClose}>
            Cerrar <span className="kbd">esc</span>
          </button>
        </div>
        <div className="sheet-b">
          <p className="m-0 text-[14px] leading-relaxed">{noticia.body ?? noticia.resumen}</p>
          {noticia.keywords?.length ? <div className="mt-3 text-[12px] subtle">{noticia.keywords.join(' · ')}</div> : null}
          {noticia.url && (
            <a className="linkbtn inline-block mt-4" href={noticia.url} target="_blank" rel="noreferrer">
              Leer en {noticia.fuente} ↗
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
