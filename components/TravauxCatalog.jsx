'use client';
import { useMemo, useState } from 'react';
import { TRAVAUX, getTravauxOption } from '@/lib/config';
import { echantillon } from '@/lib/swatches';
import { sansAccent } from '@/lib/catalog';

// Catalogue travaux : catégories, recherche, tuiles avec échantillon visuel
export default function TravauxCatalog({ modifications = [], onToggle }) {
  const [groupe, setGroupe] = useState(TRAVAUX[0].id);
  const [q, setQ] = useState('');
  const actifs = new Set(modifications.map((m) => m.id));

  // Nombre de choix par groupe (pastille)
  const parGroupe = useMemo(() => {
    const n = {};
    for (const m of modifications) {
      const g = getTravauxOption(m.id)?.groupe;
      if (g) n[g] = (n[g] || 0) + 1;
    }
    return n;
  }, [modifications]);

  // Recherche sur tout le catalogue
  const resultats = useMemo(() => {
    const termes = sansAccent(q).split(/\s+/).filter(Boolean);
    if (!termes.length) return null;
    return TRAVAUX.flatMap((g) =>
      g.sections.flatMap((s) =>
        s.options
          .filter((o) => termes.every((t) => sansAccent(`${o.label} ${s.label} ${g.label}`).includes(t)))
          .map((o) => ({ ...o, contexte: s.label }))
      )
    );
  }, [q]);

  const g = TRAVAUX.find((x) => x.id === groupe) || TRAVAUX[0];

  return (
    <div className="space-y-4">
      <input
        className="champ"
        placeholder="Rechercher : sauge, chevrons, zellige, laiton…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Rechercher dans les travaux"
      />

      {resultats ? (
        <section>
          <p className="label mb-2">{resultats.length} résultat{resultats.length > 1 ? 's' : ''}</p>
          <Grille options={resultats} actifs={actifs} onToggle={onToggle} afficherContexte />
        </section>
      ) : (
        <>
          {/* Catégories */}
          <div className="-mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1">
            {TRAVAUX.map((x) => (
              <button
                key={x.id}
                onClick={() => setGroupe(x.id)}
                className={`pill flex shrink-0 items-center gap-1.5 ${groupe === x.id ? 'pill-actif' : ''}`}
              >
                {x.label}
                {parGroupe[x.id] > 0 && (
                  <span className={`flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] ${groupe === x.id ? 'bg-or text-noir' : 'bg-noir text-white'}`}>
                    {parGroupe[x.id]}
                  </span>
                )}
              </button>
            ))}
          </div>

          {g.note && <p className="text-xs text-doux">{g.note}</p>}

          {g.sections.map((s) => (
            <section key={s.id}>
              <div className="mb-2 flex items-baseline justify-between">
                <h3 className="titre text-base">{s.label}</h3>
                {s.exclusif && <span className="text-[10px] text-doux">1 choix</span>}
              </div>
              <Grille options={s.options} actifs={actifs} onToggle={onToggle} />
            </section>
          ))}
        </>
      )}
    </div>
  );
}

function Grille({ options, actifs, onToggle, afficherContexte = false }) {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      {options.map((o) => {
        const actif = actifs.has(o.id);
        return (
          <button
            key={o.id}
            onClick={() => onToggle(o.id)}
            aria-pressed={actif}
            title={o.label}
            className="group text-left"
          >
            <span className={`relative block aspect-square overflow-hidden rounded-xl ring-offset-2 transition ${actif ? 'ring-2 ring-or' : 'ring-1 ring-ligne group-hover:ring-champagne'}`}>
              <img src={echantillon(o.sw)} alt="" className="h-full w-full object-cover" draggable={false} />
              {actif && (
                <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-or text-[11px] text-white shadow">✓</span>
              )}
            </span>
            <span className={`mt-1 block text-[11px] leading-tight ${actif ? 'font-medium text-noir' : 'text-anthracite'}`}>{o.label}</span>
            {afficherContexte && <span className="block text-[10px] leading-tight text-doux">{o.contexte}</span>}
          </button>
        );
      })}
    </div>
  );
}
