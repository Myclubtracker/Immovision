'use client';
import { useMemo, useState } from 'react';
import { FACETTES, filtrerCatalogue, IMAGE_FALLBACK, libelleLien } from '@/lib/catalog';
import { formatPrix } from '@/lib/config';

// Catalogue IKEA + Maisons du Monde : recherche, filtres, grille, fiche détail
export default function CatalogGrid({ selection = [], onAjouter, pieceParDefaut }) {
  const [f, setF] = useState({
    q: '', marque: 'Tous', piece: pieceParDefaut || 'Tous', categorie: 'Tous',
    style: 'Tous', couleur: 'Tous', prixMax: FACETTES.prixMax,
  });
  const [detail, setDetail] = useState(null);
  const maj = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const produits = useMemo(() => filtrerCatalogue(f), [f]);
  const ids = new Set(selection.map((m) => m.id));

  return (
    <div className="space-y-4">
      <input className="champ" placeholder="Rechercher : KLIPPAN, velours, chêne..." value={f.q} onChange={(e) => maj('q', e.target.value)} />

      {/* Marque en pills */}
      <div className="flex flex-wrap gap-1.5">
        {['Tous', ...FACETTES.marques].map((m) => (
          <button key={m} onClick={() => maj('marque', m)} className={`pill ${f.marque === m ? 'pill-actif' : ''}`}>{m}</button>
        ))}
      </div>

      {/* Autres filtres */}
      <div className="grid grid-cols-2 gap-2">
        <Select label="Pièce" valeur={f.piece} options={FACETTES.pieces} onChange={(v) => maj('piece', v)} />
        <Select label="Catégorie" valeur={f.categorie} options={FACETTES.categories} onChange={(v) => maj('categorie', v)} />
        <Select label="Style" valeur={f.style} options={FACETTES.styles} onChange={(v) => maj('style', v)} />
        <Select label="Couleur" valeur={f.couleur} options={FACETTES.couleurs} onChange={(v) => maj('couleur', v)} />
      </div>
      <div>
        <div className="flex justify-between"><span className="label">Prix max</span><span className="text-xs font-semibold text-or">{formatPrix(f.prixMax)}</span></div>
        <input type="range" min="0" max={FACETTES.prixMax} step="10" value={f.prixMax} onChange={(e) => maj('prixMax', Number(e.target.value))} className="mt-1 w-full accent-[#B9975B]" />
      </div>

      <p className="label">{produits.length} produit{produits.length > 1 ? 's' : ''}</p>

      {/* Grille */}
      <div className="grid grid-cols-2 gap-3">
        {produits.map((p) => (
          <article key={p.id} className="carte group cursor-pointer overflow-hidden" onClick={() => setDetail(p)}>
            <div className="relative aspect-square bg-lin">
              <Img src={p.image_url} alt={p.nom} />
              <button
                aria-label={`Ajouter ${p.nom}`}
                onClick={(e) => { e.stopPropagation(); onAjouter(p.id); }}
                className={`absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full text-lg transition
                  ${ids.has(p.id) ? 'bg-or text-white' : 'bg-noir text-white hover:bg-anthracite'}`}
              >
                {ids.has(p.id) ? '✓' : '+'}
              </button>
            </div>
            <div className="p-3">
              <p className="text-[10px] uppercase tracking-[0.14em] text-doux">{p.marque}</p>
              <h4 className="titre mt-0.5 line-clamp-2 text-sm leading-snug">{p.nom}</h4>
              <p className="mt-1 text-sm font-semibold text-or">{formatPrix(p.prix)}</p>
              <p className="text-[11px] text-doux">{p.dimensions}</p>
            </div>
          </article>
        ))}
      </div>

      {detail && <FicheDetail p={detail} dansSelection={ids.has(detail.id)} onFermer={() => setDetail(null)} onAjouter={onAjouter} />}
    </div>
  );
}

function Select({ label, valeur, options, onChange }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select value={valeur} onChange={(e) => onChange(e.target.value)} className="champ mt-1 py-2 capitalize">
        <option value="Tous">Tous</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}

// Image produit avec repli si l'URL est cassée
export function Img({ src, alt, className = '' }) {
  return (
    <img
      src={src || IMAGE_FALLBACK}
      alt={alt}
      loading="lazy"
      onError={(e) => { if (!e.currentTarget.src.endsWith(IMAGE_FALLBACK)) e.currentTarget.src = IMAGE_FALLBACK; }}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}

function FicheDetail({ p, dansSelection, onFermer, onAjouter }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-noir/40 p-4 sm:items-center" onClick={onFermer}>
      <div className="carte w-full max-w-md overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="aspect-[4/3] bg-lin"><Img src={p.image_url} alt={p.nom} /></div>
        <div className="space-y-3 p-5">
          <p className="label">{p.marque} · {p.categorie}</p>
          <h3 className="titre text-2xl">{p.nom}</h3>
          <p className="text-xl font-semibold text-or">{formatPrix(p.prix)}</p>
          <dl className="grid grid-cols-2 gap-y-1 text-sm">
            <dt className="text-doux">Dimensions</dt><dd>{p.dimensions}</dd>
            <dt className="text-doux">Couleurs</dt><dd className="capitalize">{p.couleurs.join(', ')}</dd>
            <dt className="text-doux">Style</dt><dd className="capitalize">{p.style.join(', ')}</dd>
            <dt className="text-doux">Stock</dt><dd>{p.en_stock ? 'Disponible' : 'Indisponible'}</dd>
          </dl>
          <div className="flex gap-2 pt-2">
            <button className="btn-noir flex-1" onClick={() => { onAjouter(p.id); onFermer(); }} disabled={dansSelection}>
              {dansSelection ? 'Déjà ajouté' : 'Ajouter au projet'}
            </button>
            <a href={p.lien_produit} target="_blank" rel="noopener noreferrer" className="btn-ligne flex-1 text-center">{libelleLien(p)}</a>
          </div>
          <button onClick={onFermer} className="w-full pt-1 text-xs text-doux hover:text-noir">Fermer</button>
        </div>
      </div>
    </div>
  );
}
