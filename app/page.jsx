'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { listerProjets, nouveauProjet, sauverProjet, supprimerProjet } from '@/lib/storage';
import { PIECES, UPLOAD } from '@/lib/config';
import { versionActive } from '@/lib/exportPdf';

// Accueil : Mes projets (miniature avant / après)
export default function Accueil() {
  const [projets, setProjets] = useState(null);
  const [aConfirmer, setAConfirmer] = useState(null); // id du projet en attente de confirmation
  useEffect(() => {
    listerProjets().then(setProjets);
  }, []);

  const [message, setMessage] = useState('');
  const [occupe, setOccupe] = useState(false);
  const fichier = useRef(null);

  const flash = (txt) => {
    setMessage(txt);
    setTimeout(() => setMessage(''), 4000);
  };

  // Sauvegarde : télécharge un fichier .json avec tous les projets et leurs images
  const sauvegarder = async () => {
    setOccupe(true);
    try {
      const tous = await listerProjets();
      const complets = [];
      for (const p of tous) {
        complets.push({
          ...p,
          photoOriginale: await enDataUrl(p.photoOriginale),
          versionsIA: await Promise.all((p.versionsIA || []).map(async (v) => ({ ...v, url: await enDataUrl(v.url) }))),
        });
      }
      const contenu = JSON.stringify({ app: 'ImmoVision', format: 1, date: new Date().toISOString(), projets: complets });
      const url = URL.createObjectURL(new Blob([contenu], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `immovision-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      flash(`${complets.length} projet${complets.length > 1 ? 's' : ''} sauvegardé${complets.length > 1 ? 's' : ''}.`);
    } catch {
      flash('Sauvegarde impossible.');
    } finally {
      setOccupe(false);
    }
  };

  // Restauration : relit un fichier de sauvegarde (les projets de même nom de code sont remplacés)
  const restaurer = async (f) => {
    if (!f) return;
    setOccupe(true);
    try {
      const data = JSON.parse(await f.text());
      const liste = Array.isArray(data) ? data : data?.projets;
      if (!Array.isArray(liste)) throw new Error('format');
      let n = 0;
      for (const brut of liste) {
        if (!brut || typeof brut.id !== 'string') continue;
        const base = nouveauProjet();
        const p = {
          ...base,
          ...brut,
          modifications: Array.isArray(brut.modifications) ? brut.modifications : [],
          meublesSelectionnes: Array.isArray(brut.meublesSelectionnes) ? brut.meublesSelectionnes : [],
          versionsIA: Array.isArray(brut.versionsIA) ? brut.versionsIA : [],
        };
        if (await sauverProjet(p)) n++;
      }
      setProjets(await listerProjets());
      flash(n ? `${n} projet${n > 1 ? 's' : ''} restauré${n > 1 ? 's' : ''}.` : 'Aucun projet trouvé dans ce fichier.');
    } catch {
      flash('Fichier illisible : choisissez un fichier de sauvegarde ImmoVision (.json).');
    } finally {
      setOccupe(false);
    }
  };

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
        <div className="flex flex-wrap gap-2">
          <button onClick={sauvegarder} disabled={occupe || !projets?.length} className="btn-ligne disabled:opacity-40">
            {occupe ? 'Patientez…' : 'Sauvegarder mes projets'}
          </button>
          <button onClick={() => fichier.current?.click()} disabled={occupe} className="btn-ligne disabled:opacity-40">Restaurer</button>
          <input
            ref={fichier}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => { restaurer(e.target.files?.[0]); e.target.value = ''; }}
          />
          <Link href="/projet/nouveau" className="btn-noir">Nouveau projet</Link>
        </div>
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
                <p className="shrink-0 text-xs text-doux">{p.modifications.length} fin. · {p.meublesSelectionnes.length} meub.</p>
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

      {message && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-bouton bg-noir px-4 py-2.5 text-sm text-white shadow-douce">
          {message}
        </div>
      )}
    </div>
  );
}

// Convertit une image distante en données intégrées (pour une sauvegarde complète)
async function enDataUrl(url) {
  if (!url || url.startsWith('data:')) return url;
  try {
    const r = await fetch(url);
    if (!r.ok) return url;
    const blob = await r.blob();
    return await new Promise((ok) => {
      const lecteur = new FileReader();
      lecteur.onload = () => ok(lecteur.result);
      lecteur.onerror = () => ok(url);
      lecteur.readAsDataURL(blob);
    });
  } catch {
    return url; // garde le lien si l'image n'est pas téléchargeable
  }
}

function Mini({ src, badge }) {
  return (
    <div className="relative aspect-[4/3] bg-lin">
      <img src={src} alt={badge} className="h-full w-full object-cover" />
      <span className="absolute left-2 top-2 rounded-full bg-noir px-2 py-0.5 text-[9px] tracking-[0.16em] text-white">{badge}</span>
    </div>
  );
}
