import type { Fuente } from '../../types';

const ESTADO: Record<string, [string, string]> = {
  live: ['var(--up)', 'en vivo'],
  ok: ['var(--fg-2)', 'al día'],
  lag: ['var(--dn)', 'con rezago'],
  cold: ['var(--axis)', 'en espera'],
  down: ['var(--dn)', 'caída'],
};

export function FuentesModal({ abierta, fuentes, origen, onClose }: { abierta: boolean; fuentes: Fuente[]; origen: string; onClose: () => void }) {
  if (!abierta) return null;
  return (
    <div className="overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Fuentes">
      <div className="sheet fade" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-h">
          <div>
            <div className="label">Origen: {origen}</div>
            <h2 className="m-0 mt-1 text-[19px] font-semibold">Fuentes de datos</h2>
          </div>
          <button className="linkbtn" onClick={onClose}>
            Cerrar <span className="kbd">esc</span>
          </button>
        </div>
        <div className="sheet-b">
          <div className="rows">
            {fuentes.map((f) => (
              <div key={f.id} className="row">
                <span className="k">
                  <i className="dot mr-2" style={{ background: ESTADO[f.status]?.[0] ?? 'var(--axis)' }} />
                  {f.name}
                </span>
                <span className="v font-normal subtle">
                  {ESTADO[f.status]?.[1]} · {f.last}
                </span>
              </div>
            ))}
          </div>
          <p className="text-[12px] subtle mt-3 mb-0">Regla del tablero: no se inventan datos. Lo no corroborable figura como s/d.</p>
        </div>
      </div>
    </div>
  );
}
