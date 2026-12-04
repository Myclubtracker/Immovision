'use client';
import { getTravauxOption } from '@/lib/config';
import { getProduit, libelleLien } from '@/lib/catalog';
import { echantillon } from '@/lib/swatches';
import { Img } from './CatalogGrid';

// Récapitulatif visuel des choix (sans prix) + exports
export default function SelectionPanel({ projet, onRetirerTravaux, onRetirerMeuble, onExportPdf, onExportJpg, onPartager }) {
  const travaux = projet.modifications.map((m) => getTravauxOption(m.id)).filter(Boolean);
  const meubles = projet.meublesSelectionnes.map((m) => getProduit(m.id)).filter(Boolean);

  return (
    <div className="space-y-5">
      <div>
        <p className="label">Sélection du projet</p>
        <p className="titre mt-1 text-2xl">
          {travaux.length} finition{travaux.length > 1 ? 's' : ''} · {meubles.length} meuble{meubles.length > 1 ? 's' : ''}
        </p>
      </div>

      {travaux.length > 0 && (
        <section className="border-t border-ligne pt-4">
          <p className="label mb-2">Travaux & finitions</p>
          <ul className="space-y-2">
            {travaux.map((o) => (
              <li key={o.id} className="flex items-center gap-2.5">
                <img src={echantillon(o.sw)} alt="" className="h-10 w-10 shrink-0 rounded-lg ring-1 ring-ligne" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{o.label}</p>
                  <p className="truncate text-[10px] text-doux">{o.groupeLabel}</p>
                </div>
                <button onClick={() => onRetirerTravaux(o.id)} aria-label={`Retirer ${o.label}`} className="flex h-7 w-7 items-center justify-center rounded-full text-doux hover:bg-lin hover:text-noir">×</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {meubles.length > 0 && (
        <section className="border-t border-ligne pt-4">
          <p className="label mb-2">Mobilier</p>
          <ul className="space-y-2.5">
            {meubles.map((p) => (
              <li key={p.id} className="flex gap-2.5">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-white ring-1 ring-ligne"><Img src={p.image_url} alt="" /></div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm leading-snug">{p.nom}</p>
                  <a href={p.lien_produit} target="_blank" rel="noopener noreferrer" className="text-[11px] text-or hover:underline">{libelleLien(p)}</a>
                </div>
                <button onClick={() => onRetirerMeuble(p.id)} aria-label={`Retirer ${p.nom}`} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-doux hover:bg-lin hover:text-noir">×</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!travaux.length && !meubles.length && (
        <p className="text-sm text-doux">Choisissez des finitions dans « Travaux » et des meubles dans « Meubles » ou « Packs ».</p>
      )}

      <section className="grid gap-2 border-t border-ligne pt-4">
        <button className="btn-noir" onClick={onExportPdf}>Télécharger PDF client</button>
        <button className="btn-ligne" onClick={onExportJpg}>Télécharger Avant/Après JPG</button>
        <button className="btn-ligne" onClick={onPartager}>Copier lien de partage</button>
      </section>
    </div>
  );
}
