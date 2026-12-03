'use client';
import { PIECES, TRAVAUX, formatPrix } from '@/lib/config';
import { listerPacks } from '@/lib/catalog';
import UploadDropzone from './UploadDropzone';
import CatalogGrid, { Img } from './CatalogGrid';

export const ONGLETS = [
  { id: 'photo', label: 'Photo' },
  { id: 'travaux', label: 'Travaux' },
  { id: 'meubles', label: 'Meubles' },
  { id: 'packs', label: 'Packs' },
];

const PACKS = listerPacks();

// Panneau gauche : onglets Photo / Travaux / Meubles / Packs
export default function EditorPanel({ onglet, setOnglet, projet, onFile, onPiece, onToggleTravaux, onAjouterMeuble, onPack }) {
  const actifs = new Set(projet.modifications.map((m) => m.id));

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Onglets (desktop) */}
      <div className="hidden border-b border-ligne lg:flex">
        {ONGLETS.map((o) => (
          <button
            key={o.id}
            onClick={() => setOnglet(o.id)}
            className={`flex-1 py-3.5 text-sm transition ${onglet === o.id ? 'border-b-2 border-or font-medium text-noir' : 'text-doux hover:text-noir'}`}
          >
            {o.label}
          </button>
        ))}
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-5">
        {onglet === 'photo' && (
          <>
            <h3 className="titre text-xl">Photo du bien</h3>
            {projet.photoOriginale ? (
              <div className="overflow-hidden rounded-carte bg-lin">
                <img src={projet.photoOriginale} alt="Photo originale" className="w-full object-cover" />
              </div>
            ) : (
              <UploadDropzone onFile={onFile} />
            )}
            <div>
              <p className="label mb-2">Type de pièce</p>
              <div className="grid grid-cols-2 gap-2">
                {PIECES.map((p) => (
                  <button key={p.id} onClick={() => onPiece(p.id)} className={`btn-ligne ${projet.typePiece === p.id ? 'btn-actif' : ''}`}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            {projet.photoOriginale && (
              <p className="text-xs leading-relaxed text-doux">
                La photo originale est conservée telle quelle pour le comparateur. Pour une autre photo, créez un nouveau projet.
              </p>
            )}
          </>
        )}

        {onglet === 'travaux' && TRAVAUX.map((g) => (
          <section key={g.id}>
            <div className="mb-2 flex items-baseline justify-between">
              <h3 className="titre text-lg">{g.label}</h3>
              {g.exclusif && <span className="text-[10px] text-doux">1 choix</span>}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {g.options.map((o) => (
                <button
                  key={o.id}
                  onClick={() => onToggleTravaux(o.id)}
                  className={`pill flex items-center gap-1.5 ${actifs.has(o.id) ? 'pill-actif' : ''}`}
                  title={`${formatPrix(o.prix)} / ${o.unite === 'm2' ? 'm²' : o.unite}`}
                >
                  {o.hex && <span className="h-3 w-3 rounded-full border border-ligne" style={{ background: o.hex }} />}
                  {o.label}
                </button>
              ))}
            </div>
          </section>
        ))}

        {onglet === 'meubles' && (
          <CatalogGrid selection={projet.meublesSelectionnes} onAjouter={onAjouterMeuble} />
        )}

        {onglet === 'packs' && (
          <>
            <h3 className="titre text-xl">Packs en un clic</h3>
            <p className="text-xs text-doux">Appliquer un pack remplace les meubles sélectionnés.</p>
            {PACKS.map(({ pack, produits, total }) => (
              <article key={pack.id} className="carte overflow-hidden">
                {produits.length > 0 && (
                  <div className="grid grid-cols-4 gap-px bg-ligne">
                    {produits.map((p) => <div key={p.id} className="aspect-square bg-lin"><Img src={p.image_url} alt={p.nom} /></div>)}
                  </div>
                )}
                <div className="space-y-2 p-4">
                  <div className="flex items-baseline justify-between">
                    <h4 className="titre text-lg">{pack.nom}</h4>
                    <span className="font-semibold text-or">{formatPrix(total)}</span>
                  </div>
                  <p className="text-xs text-doux">{produits.length ? produits.map((p) => p.nom).join(' · ') : 'Retire tous les meubles'}</p>
                  <button className="btn-noir w-full" onClick={() => onPack(pack.id)}>
                    {pack.id === 'vide' ? 'Tout retirer' : 'Appliquer le pack'}
                  </button>
                </div>
              </article>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
