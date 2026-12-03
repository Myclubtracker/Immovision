'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { listerProjets, supprimerProjet } from '@/lib/storage';
import { calculerBudget, formatPrix, PIECES, UPLOAD } from '@/lib/config';
import { totalMeubles } from '@/lib/catalog';
import { versionActive } from '@/lib/exportPdf';

// Accueil : Mes projets (miniature avant / après)
export default function Accueil() {
  const [projets, setProjets] = useState(null);
  const [aConfirmer, setAConfirmer] = useState(null); // id du projet en attente de confirmation
  useEffect(() => {
    listerProjets().then(setProjets);
  }, []);

  // Suppression avec confirmation intégrée (pas de fenêtre du navigateur)
  const supprimer = async (id) => {
    await supprimerProjet(id);
    setAConfirmer(null);
    setProjets(await listerProjets());
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 lg:px-6 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ligne pb-6">
        <div>
          <p className="label">Visualisation avant / après</p>
          <h1 className="titre mt-1 text-4xl lg:text-5xl">Mes projets</h1>
        </div>
        <Link href="/projet/nouveau" className="btn-noir">Nouveau projet</Link>
      </div>

      {projets && projets.length === 0 && (
        <div className="mt-16 text-center">
          <p className="titre text-2xl">Aucun projet pour l’instant</p>
          <p className="mt-2 text-sm text-doux">Photographiez une pièce en visite, déposez-la et projetez votre acheteur.</p>
          <Link href="/projet/nouveau" className="btn-noir mt-6 inline-block">Commencer</Link>
        </div>
      )}

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {projets?.map((p) => {
          const apres = versionActive(p)?.url;
          const total = calculerBudget({ modifications: p.modifications, totalMeubles: totalMeubles(p.meublesSelectionnes), margePct: p.budget?.margePct }).total;
          return (
            <article key={p.id} className="carte relative overflow-hidden">
              {/* Croix de suppression rapide */}
              <button
                onClick={() => setAConfirmer(p.id)}
                aria-label={`Supprimer ${p.nom}`}
                title="Supprimer ce projet"
                className="absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-xl leading-none text-noir shadow-douce transition hover:bg-[#9B2C2C] hover:text-white"
              >
                ×
              </button>
              <Link href={`/projet/${p.id}`} className="grid grid-cols-2 gap-px bg-ligne">
                <Mini src={p.photoOriginale || UPLOAD.demoImage} badge="AVANT" />
                <Mini src={apres || p.photoOriginale || UPLOAD.demoImage} badge="APRÈS" />
              </Link>
              <div className="flex items-start justify-between gap-3 p-4">
                <div className="min-w-0">
                  <Link href={`/projet/${p.id}`} className="titre block truncate text-lg hover:text-or">{p.nom}</Link>
                  <p className="text-xs text-doux">
                    {PIECES.find((x) => x.id === p.typePiece)?.label} · {new Date(p.date).toLocaleDateString('fr-BE')} · {p.versionsIA.length} version{p.versionsIA.length > 1 ? 's' : ''}
                  </p>
                </div>
                <p className="shrink-0 font-semibold text-or">{formatPrix(total)}</p>
              </div>
              <div className="flex gap-2 border-t border-ligne px-4 py-3">
                {aConfirmer === p.id ? (
                  <>
                    <span className="flex-1 self-center text-sm">Supprimer définitivement ?</span>
                    <button onClick={() => setAConfirmer(null)} className="btn-ligne px-3 py-2">Annuler</button>
                    <button onClick={() => supprimer(p.id)} className="rounded-bouton bg-[#9B2C2C] px-3 py-2 text-sm font-medium text-white hover:bg-[#7F1D1D]">Supprimer</button>
                  </>
                ) : (
                  <Link href={`/projet/${p.id}`} className="btn-noir flex-1 text-center">Ouvrir</Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function Mini({ src, badge }) {
  return (
    <div className="relative aspect-[4/3] bg-lin">
      <img src={src} alt={badge} className="h-full w-full object-cover" />
      <span className="absolute left-2 top-2 rounded-full bg-noir px-2 py-0.5 text-[9px] tracking-[0.16em] text-white">{badge}</span>
    </div>
  );
}
