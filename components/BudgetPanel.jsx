'use client';
import { calculerBudget, formatPrix, getTravauxOption, UNITES } from '@/lib/config';
import { getProduit, totalMeubles } from '@/lib/catalog';
import { Img } from './CatalogGrid';

// Budget en direct : travaux + meubles + marge, liste détaillée, exports
export default function BudgetPanel({ projet, onQteTravaux, onQteMeuble, onMarge, onExportPdf, onExportJpg, onPartager }) {
  const b = calculerBudget({
    modifications: projet.modifications,
    totalMeubles: totalMeubles(projet.meublesSelectionnes),
    margePct: projet.budget?.margePct,
  });

  return (
    <div className="space-y-5">
      <div>
        <p className="label">Total projet</p>
        <p className="titre mt-1 text-4xl text-or">{formatPrix(b.total)}</p>
        <div className="mt-3 space-y-1 text-sm">
          <Ligne l="Travaux" v={b.travaux} />
          <Ligne l="Meubles" v={b.meubles} />
          {b.marge > 0 && <Ligne l={`Frais agence (${projet.budget.margePct} %)`} v={b.marge} />}
        </div>
        <label className="mt-3 flex items-center justify-between gap-3 text-sm">
          <span className="text-doux">Marge / frais agence %</span>
          <input
            type="number" min="0" max="100" step="0.5"
            value={projet.budget?.margePct ?? 0}
            onChange={(e) => onMarge(Math.max(0, Number(e.target.value) || 0))}
            className="champ w-20 py-1.5 text-right"
          />
        </label>
      </div>

      {projet.modifications.length > 0 && (
        <section className="border-t border-ligne pt-4">
          <p className="label mb-2">Travaux</p>
          <ul className="space-y-2">
            {projet.modifications.map((m) => {
              const o = getTravauxOption(m.id);
              if (!o) return null;
              return (
                <li key={m.id} className="text-sm">
                  <p className="leading-snug">{o.label}</p>
                  <div className="mt-1 flex items-center gap-1.5">
                    {o.unite !== 'forfait' ? (
                      <input
                        type="number" min="0" value={m.qte}
                        onChange={(e) => onQteTravaux(m.id, Math.max(0, Number(e.target.value) || 0))}
                        className="w-16 rounded-lg border border-ligne px-1.5 py-1 text-right text-xs"
                        aria-label={`Quantité ${o.label}`}
                      />
                    ) : null}
                    <span className="text-[11px] text-doux">{UNITES[o.unite]} · {formatPrix(o.prix)}</span>
                    <span className="ml-auto font-semibold text-or">{formatPrix(o.prix * (m.qte || 0))}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {projet.meublesSelectionnes.length > 0 && (
        <section className="border-t border-ligne pt-4">
          <p className="label mb-2">Meubles</p>
          <ul className="space-y-2.5">
            {projet.meublesSelectionnes.map((m) => {
              const p = getProduit(m.id);
              if (!p) return null;
              return (
                <li key={m.id} className="flex gap-2.5">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-lin"><Img src={p.image_url} alt="" /></div>
                  <div className="min-w-0 flex-1">
                    <a href={p.lien_produit} target="_blank" rel="noopener noreferrer" className="line-clamp-2 text-sm leading-snug hover:text-or">{p.nom}</a>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="text-[10px] text-doux">{p.marque} · qté</span>
                      <input
                        type="number" min="1" value={m.qte || 1}
                        onChange={(e) => onQteMeuble(m.id, Math.max(1, Number(e.target.value) || 1))}
                        className="w-11 rounded-lg border border-ligne px-1 py-0.5 text-right text-xs"
                        aria-label={`Quantité ${p.nom}`}
                      />
                      <span className="ml-auto text-sm font-semibold text-or">{formatPrix(p.prix * (m.qte || 1))}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="grid gap-2 border-t border-ligne pt-4">
        <button className="btn-noir" onClick={onExportPdf}>Télécharger PDF client</button>
        <button className="btn-ligne" onClick={onExportJpg}>Télécharger Avant/Après JPG</button>
        <button className="btn-ligne" onClick={onPartager}>Copier lien de partage</button>
      </section>
    </div>
  );
}

function Ligne({ l, v }) {
  return (
    <div className="flex justify-between">
      <span className="text-doux">{l}</span>
      <span className="font-semibold text-anthracite">{formatPrix(v)}</span>
    </div>
  );
}
