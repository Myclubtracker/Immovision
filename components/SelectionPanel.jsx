'use client';
import { getTravauxOption } from '@/lib/config';
import { getProduit, libelleLien } from '@/lib/catalog';
import { echantillon } from '@/lib/swatches';
import { Img } from './CatalogGrid';
import { cleItem, numeros, travauxPlacable, ZONES } from '@/lib/placement';

// Récapitulatif visuel des choix (sans prix) + placement + exports
export default function SelectionPanel({
  projet, aPhoto = false, cible = null,
  onRetirerTravaux, onRetirerMeuble, onZone, onPlacer, onDupliquer,
  onExportPdf, onExportJpg, onPartager,
}) {
  const num = numeros(projet);
  const travaux = projet.modifications
    .map((m) => ({ m, o: getTravauxOption(m.id) }))
    .filter((x) => x.o);
  const meubles = projet.meublesSelectionnes
    .map((m) => ({ m, p: getProduit(m.id) }))
    .filter((x) => x.p);

  const outils = (kind, m, label, placable = true) => (
    <Placement
      kind={kind} m={m} n={num[cleItem(m)]} label={label} placable={placable} aPhoto={aPhoto}
      actif={cible?.key === cleItem(m)} onZone={onZone} onPlacer={onPlacer} onDupliquer={onDupliquer}
    />
  );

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
            {travaux.map(({ m, o }) => (
              <li key={cleItem(m)} className="flex gap-2.5">
                <Numero n={num[cleItem(m)]} place={!!m.pt} />
                <img src={echantillon(o.sw)} alt="" className="h-10 w-10 shrink-0 rounded-lg ring-1 ring-ligne" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{o.label}</p>
                  <p className="truncate text-[10px] text-doux">{o.groupeLabel}</p>
                  {outils('travaux', m, o.label, travauxPlacable(o.id))}
                </div>
                <button onClick={() => onRetirerTravaux(cleItem(m))} aria-label={`Retirer ${o.label}`} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-doux hover:bg-lin hover:text-noir">×</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {meubles.length > 0 && (
        <section className="border-t border-ligne pt-4">
          <p className="label mb-2">Mobilier</p>
          <ul className="space-y-2.5">
            {meubles.map(({ m, p }) => (
              <li key={cleItem(m)} className="flex gap-2.5">
                <Numero n={num[cleItem(m)]} place={!!m.pt} />
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-white ring-1 ring-ligne"><Img src={p.image_url} alt="" /></div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm leading-snug">{p.nom}</p>
                  <a href={p.lien_produit} target="_blank" rel="noopener noreferrer" className="text-[11px] text-or hover:underline">{libelleLien(p)}</a>
                  {outils('meuble', m, p.nom)}
                </div>
                <button onClick={() => onRetirerMeuble(cleItem(m))} aria-label={`Retirer ${p.nom}`} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-doux hover:bg-lin hover:text-noir">×</button>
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

function Numero({ n, place }) {
  return (
    <span className={`mt-2.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${place ? 'bg-or text-white' : 'bg-lin text-doux'}`}>
      {n}
    </span>
  );
}

// Choix de l'endroit : menu de zones + repère sur la photo + dupliquer
function Placement({ kind, m, n, label, placable, aPhoto, actif, onZone, onPlacer, onDupliquer }) {
  const cle = cleItem(m);
  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
      {placable && (
        <select
          value={m.zone || ''}
          onChange={(e) => onZone?.(kind, cle, e.target.value)}
          aria-label={`Endroit pour ${label}`}
          className="w-full rounded-md border border-ligne bg-white px-1.5 py-1 text-[11px] text-anthracite outline-none focus:border-or"
        >
          {ZONES.filter((z) => z.id !== 'point' || aPhoto).map((z) => (
            <option key={z.id} value={z.id}>{z.id === 'point' ? `Au repère ${n}` : z.label}</option>
          ))}
        </select>
      )}
      {placable && aPhoto && (
        <button
          onClick={() => onPlacer?.(kind, cle)}
          title="Cliquer sur la photo pour placer"
          className={`rounded-md border px-1.5 py-1 text-[11px] ${actif ? 'border-or bg-or text-white' : 'border-ligne text-anthracite hover:border-or'}`}
        >
          {m.pt ? 'Déplacer' : 'Placer'} ⌖
        </button>
      )}
      <button
        onClick={() => onDupliquer?.(kind, cle)}
        title={kind === 'meuble' ? 'En ajouter un autre ailleurs' : 'Appliquer aussi à un autre endroit'}
        className="rounded-md border border-ligne px-1.5 py-1 text-[11px] text-anthracite hover:border-or"
      >
        + autre endroit
      </button>
    </div>
  );
}
