'use client';
import { PIECES } from '@/lib/config';
import { listerPacks } from '@/lib/catalog';
import UploadDropzone from './UploadDropzone';
import CatalogGrid, { Img } from './CatalogGrid';
import TravauxCatalog from './TravauxCatalog';

export const ONGLETS = [
  { id: 'photo', label: 'Photo' },
  { id: 'travaux', label: 'Travaux' },
  { id: 'meubles', label: 'Meubles' },
  { id: 'packs', label: 'Packs' },
];

const PACKS = listerPacks();

// Panneau gauche : onglets Photo / Travaux / Meubles / Packs
export default function EditorPanel({ onglet, setOnglet, projet, onFile, onPiece, onToggleTravaux, onAjouterMeuble, onPack }) {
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

        {onglet === 'travaux' && <TravauxCatalog modifications={projet.modifications} onToggle={onToggleTravaux} />}

        {onglet === 'meubles' && <CatalogGrid selection={projet.meublesSelectionnes} onAjouter={onAjouterMeuble} />}

        {onglet === 'packs' && (
          <>
            <h3 className="titre text-xl">Packs en un clic</h3>
            <p className="text-xs text-doux">Appliquer un pack remplace les meubles sélectionnés.</p>
            {PACKS.map(({ pack, produits }) => (
              <article key={pack.id} className="carte overflow-hidden">
                {produits.length > 0 && (
                  <div className="grid grid-cols-3 gap-px bg-ligne">
                    {produits.slice(0, 6).map((p) => <div key={p.id} className="aspect-square bg-white p-1"><Img src={p.image_url} alt={p.nom} /></div>)}
                  </div>
                )}
                <div className="space-y-2 p-4">
                  <h4 className="titre text-lg">{pack.nom}</h4>
                  <p className="text-xs leading-relaxed text-doux">{produits.length ? produits.map((p) => p.nom.split(/ - |,/)[0]).join(' · ') : 'Retire tous les meubles'}</p>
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
