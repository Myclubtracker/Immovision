'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import EditorPanel, { ONGLETS } from '@/components/EditorPanel';
import CompareSlider from '@/components/CompareSlider';
import SelectionPanel from '@/components/SelectionPanel';
import PromptBar from '@/components/PromptBar';
import UploadDropzone from '@/components/UploadDropzone';
import PhotoReperes from '@/components/PhotoReperes';
import { ajouterTravaux, getTravauxOption, PIECES, UPLOAD } from '@/lib/config';
import { creerSelection, getProduit, resoudrePack } from '@/lib/catalog';
import { cleItem, normaliserPlacement, numeros, placer, travauxPlacable, uid, zoneDepuisPoint } from '@/lib/placement';
import { buildPrompt, peutGenerer as aDesChangements } from '@/lib/promptBuilder';
import { getProjet, nouveauProjet, sauverProjet } from '@/lib/storage';
import { compresser } from '@/lib/image';
import { envoyerPhotoOriginale } from '@/lib/supabase';
import { exporterJpg, exporterPdf, versionActive } from '@/lib/exportPdf';

// Éditeur : gauche (onglets) / centre (avant-après) / droite (sélection + génération)
export default function EditeurProjet() {
  const { id } = useParams();
  const router = useRouter();
  const [projet, setProjet] = useState(null);
  const [introuvable, setIntrouvable] = useState(false);
  const [onglet, setOnglet] = useState('photo');
  const [prompt, setPrompt] = useState('');
  const [enCours, setEnCours] = useState(false);
  const [message, setMessage] = useState('');
  const [cible, setCible] = useState(null); // { kind, key } élément en cours de placement
  const [voirReperes, setVoirReperes] = useState(false);
  const [depuisVersion, setDepuisVersion] = useState(false);

  // Chargement / création
  useEffect(() => {
    let actif = true;
    (async () => {
      if (id === 'nouveau') {
        const p = nouveauProjet();
        await sauverProjet(p);
        router.replace(`/projet/${p.id}`);
        return;
      }
      const p = await getProjet(id);
      if (!actif) return;
      if (p) setProjet(normaliserPlacement(p));
      else setIntrouvable(true);
    })();
    return () => { actif = false; };
  }, [id, router]);

  // Mise à jour + sauvegarde locale
  const maj = useCallback((fn) => {
    setProjet((prev) => {
      const suivant = typeof fn === 'function' ? fn(prev) : { ...prev, ...fn };
      sauverProjet(suivant).then((ok) => {
        if (!ok) flash('Espace de stockage plein : supprimez d’anciens projets.');
      });
      return suivant;
    });
  }, []);

  const flash = (txt) => {
    setMessage(txt);
    setTimeout(() => setMessage(''), 3500);
  };

  // Export PDF depuis le header
  useEffect(() => {
    const h = () => projet && exporterPdf(projet);
    window.addEventListener('immovision:export-pdf', h);
    return () => window.removeEventListener('immovision:export-pdf', h);
  }, [projet]);

  if (introuvable) {
    return (
      <div className="mx-auto max-w-md p-10 text-center">
        <h1 className="titre text-3xl">Projet introuvable</h1>
        <p className="mt-2 text-sm text-doux">En V1, les projets sont enregistrés sur cet appareil uniquement.</p>
        <Link href="/projet/nouveau" className="btn-noir mt-6 inline-block">Nouveau projet</Link>
      </div>
    );
  }
  if (!projet) return <Loader texte="Chargement du projet..." />;

  // --- Actions ---
  const onFile = async (file) => {
    if (projet.photoOriginale) return; // l'original n'est jamais remplacé
    try {
      const { blob, dataUrl } = await compresser(file);
      const url = (await envoyerPhotoOriginale(blob, projet.id)) || dataUrl;
      maj((p) => ({ ...p, photoOriginale: p.photoOriginale || url }));
      setOnglet('travaux');
    } catch {
      flash('Image illisible. Essayez un autre fichier.');
    }
  };

  // Arme un placement ; si un placement précédent n'a pas été fait, il passe en "partout"
  const armer = (suivant) => {
    const prec = cible;
    if (prec && prec.key !== suivant?.key) {
      maj((p) => {
        const c = prec.kind === 'travaux' ? 'modifications' : 'meublesSelectionnes';
        const item = p[c].find((m) => cleItem(m) === prec.key);
        if (!item || item.zone) return p;
        if (prec.kind === 'travaux' && suivant?.kind === 'travaux') {
          const nouveau = p.modifications.find((m) => cleItem(m) === suivant.key);
          const cle = getTravauxOption(item.id)?.cle;
          // Nouveau choix de la même famille : l'ancien non placé est abandonné
          if (cle && nouveau && getTravauxOption(nouveau.id)?.cle === cle) {
            return { ...p, modifications: p.modifications.filter((m) => cleItem(m) !== prec.key) };
          }
        }
        return placer(p, prec.kind, prec.key, { zone: '' });
      });
    }
    setCible(suivant);
  };

  const champ = (kind) => (kind === 'travaux' ? 'modifications' : 'meublesSelectionnes');

  const onToggleTravaux = (tid) => {
    if (projet.modifications.some((m) => m.id === tid)) {
      maj((p) => ({ ...p, modifications: p.modifications.filter((m) => m.id !== tid) }));
      if (cible && projet.modifications.some((m) => m.id === tid && cleItem(m) === cible.key)) setCible(null);
      return;
    }
    const aPlacer = !!projet.photoOriginale && travauxPlacable(tid);
    const liste = ajouterTravaux(projet.modifications, tid, { garder: aPlacer });
    maj((p) => ({ ...p, modifications: liste }));
    if (aPlacer) armer({ kind: 'travaux', key: cleItem(liste.at(-1)) });
  };

  const onAjouterMeuble = (mid) => {
    if (projet.meublesSelectionnes.some((m) => m.id === mid)) return;
    const sel = creerSelection(mid);
    if (!sel) return;
    maj((p) => ({ ...p, meublesSelectionnes: [...p.meublesSelectionnes, sel] }));
    if (projet.photoOriginale) armer({ kind: 'meuble', key: sel.uid });
  };

  const onRetirer = (kind) => (key) => {
    maj((p) => ({ ...p, [champ(kind)]: p[champ(kind)].filter((m) => cleItem(m) !== key) }));
    if (cible?.key === key) setCible(null);
  };

  // Même finition / même meuble à un autre endroit
  const onDupliquer = (kind, key) => {
    const c = champ(kind);
    const i = projet[c].findIndex((m) => cleItem(m) === key);
    if (i < 0) return;
    const copie = { ...projet[c][i], uid: uid(), zone: '', pt: undefined };
    maj((p) => {
      const l = [...p[c]];
      const j = l.findIndex((m) => cleItem(m) === key);
      l.splice(j + 1, 0, copie);
      return { ...p, [c]: l };
    });
    if (projet.photoOriginale) armer({ kind, key: copie.uid });
  };

  const onZone = (kind, key, zone) => {
    maj((p) => placer(p, kind, key, { zone }));
    const item = projet[champ(kind)].find((m) => cleItem(m) === key);
    if (zone === 'point' && !item?.pt && projet.photoOriginale) armer({ kind, key });
  };

  const onPoint = (pt) => {
    if (!cible) return;
    const item = projet[champ(cible.kind)].find((m) => cleItem(m) === cible.key);
    const zone = zoneDepuisPoint(pt, cible.kind, item?.id);
    maj((p) => placer(p, cible.kind, cible.key, { zone, pt }));
    setCible(null);
  };

  const onPack = (packId) => {
    const r = resoudrePack(packId);
    if (!r) return;
    maj((p) => ({ ...p, meublesSelectionnes: r.selection }));
    flash(packId === 'vide' ? 'Meubles retirés.' : `${r.pack.nom} appliqué.`);
  };

  const params = { modifications: projet.modifications, meubles: projet.meublesSelectionnes, promptLibre: prompt };

  const generer = async () => {
    const promptIA = buildPrompt(params);
    if (!promptIA) return;
    setEnCours(true);
    try {
      const base = versionActive(projet);
      const image_url = depuisVersion && base?.url
        ? base.url
        : projet.photoOriginale || new URL(UPLOAD.demoImage, window.location.origin).href;
      const r = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_url, promptIA, typePiece: projet.typePiece }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || 'Erreur IA');
      // Nouvelle version, jamais d'écrasement
      maj((p) => {
        const v = { id: `V${p.versionsIA.length + 1}`, url: data.url, prompt: promptIA, demo: !!data.demo, date: new Date().toISOString() };
        return { ...p, versionsIA: [...p.versionsIA, v], versionActive: v.id };
      });
      if (data.demo) flash('Mode démo : ajoutez FAL_KEY pour la génération réelle.');
    } catch (e) {
      flash(`Génération impossible : ${e.message}`);
    } finally {
      setEnCours(false);
    }
  };

  const partager = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      flash('Lien copié. En V1, il ne s’ouvre que sur cet appareil.');
    } catch {
      flash('Copie impossible sur ce navigateur.');
    }
  };

  const jpg = async () => {
    if (!projet.photoOriginale) return flash('Ajoutez d’abord une photo.');
    try { await exporterJpg(projet); } catch { flash('Export JPG bloqué par l’hébergeur de l’image (CORS).'); }
  };

  const vActive = versionActive(projet);
  const num = numeros(projet);
  const reperes = [
    ...projet.modifications.map((m) => ({ ...m, kind: 'travaux' })),
    ...projet.meublesSelectionnes.map((m) => ({ ...m, kind: 'meuble' })),
  ].map((m) => ({ key: cleItem(m), n: num[cleItem(m)], pt: m.pt, actif: cible?.key === cleItem(m) }));
  const nbReperes = reperes.filter((x) => x.pt).length;
  const itemCible = cible && projet[champ(cible.kind)].find((m) => cleItem(m) === cible.key);
  const labelCible = itemCible
    ? `${num[cible.key]}. ${cible.kind === 'travaux' ? getTravauxOption(itemCible.id)?.label : getProduit(itemCible.id)?.nom}`
    : '';
  const avant = projet.photoOriginale || UPLOAD.demoImage;
  const piece = PIECES.find((p) => p.id === projet.typePiece)?.label;

  const promptBar = (
    <PromptBar
      projet={projet}
      prompt={prompt}
      setPrompt={setPrompt}
      onGenerer={generer}
      enCours={enCours}
      peutGenerer={aDesChangements(params)}
      versionBase={vActive?.id || null}
      depuisVersion={depuisVersion}
      setDepuisVersion={setDepuisVersion}
    />
  );

  return (
    <div className="mx-auto grid max-w-[1600px] grid-cols-[minmax(0,1fr)] pb-20 lg:h-[calc(100vh-4rem)] lg:grid-cols-[320px_minmax(0,1fr)_300px] lg:grid-rows-[minmax(0,1fr)] lg:pb-0">
      {/* CENTRE (en premier sur mobile) */}
      <section className="order-1 flex min-h-0 flex-col gap-3 p-4 lg:order-2 lg:p-6">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <input
              value={projet.nom}
              onChange={(e) => maj({ nom: e.target.value })}
              className="titre w-full truncate bg-transparent text-2xl outline-none lg:text-3xl"
              aria-label="Nom du projet"
            />
            <p className="label mt-0.5">{piece}</p>
          </div>
        </div>

        <div className="relative aspect-[4/3] w-full lg:aspect-auto lg:min-h-0 lg:flex-1">
          {projet.photoOriginale ? (
            <>
              <CompareSlider avant={avant} apres={vActive?.url} badgeApres={vActive?.demo ? 'APRÈS · DÉMO' : 'APRÈS'} />
              <button
                onClick={() => setVoirReperes(true)}
                className="absolute bottom-3 left-3 rounded-full bg-noir/85 px-3 py-1.5 text-xs text-white backdrop-blur hover:bg-noir"
              >
                ⌖ Repères{nbReperes ? ` (${nbReperes})` : ''}
              </button>
              {(itemCible || voirReperes) && (
                <PhotoReperes
                  src={avant}
                  reperes={reperes}
                  cible={itemCible ? { label: labelCible } : null}
                  onPoint={onPoint}
                  onPasser={() => {
                    // Pas d'endroit : s'applique partout (remplace l'ancien choix "partout" de la même famille)
                    if (!itemCible.zone) maj((p) => placer(p, cible.kind, cible.key, { zone: '' }));
                    setCible(null);
                  }}
                  onFermer={() => setVoirReperes(false)}
                />
              )}
            </>
          ) : (
            <div className="relative h-full overflow-hidden rounded-carte bg-lin">
              <img src={UPLOAD.demoImage} alt="Démo" className="absolute inset-0 h-full w-full object-cover opacity-60" />
              <div className="absolute inset-0 flex items-center justify-center p-6">
                <div className="w-full max-w-md rounded-carte bg-white/85 p-3 backdrop-blur">
                  <UploadDropzone onFile={onFile} compact />
                  <p className="mt-2 text-center text-xs text-doux">Glissez une photo de votre bien</p>
                </div>
              </div>
            </div>
          )}
          {enCours && <Loader texte="L’IA remeuble votre pièce..." overlay />}
        </div>

        {/* Carrousel versions */}
        {projet.versionsIA.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {projet.versionsIA.map((v) => (
              <button
                key={v.id}
                onClick={() => maj({ versionActive: v.id })}
                className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-bouton border-2 ${vActive?.id === v.id ? 'border-or' : 'border-transparent'}`}
                title={v.prompt}
              >
                <img src={v.url} alt={v.id} className="h-full w-full object-cover" />
                <span className="absolute bottom-1 left-1 rounded bg-noir px-1.5 text-[10px] text-white">{v.id}</span>
              </button>
            ))}
          </div>
        )}

        {/* Génération sous la photo sur mobile */}
        <div className="carte p-4 lg:hidden">{promptBar}</div>
      </section>

      {/* GAUCHE */}
      <aside className={`order-2 border-ligne lg:order-1 lg:block lg:min-h-0 lg:overflow-hidden lg:border-r ${onglet === 'selection' ? 'hidden' : ''}`}>
        <EditorPanel
          onglet={onglet === 'selection' ? 'photo' : onglet}
          setOnglet={setOnglet}
          projet={projet}
          onFile={onFile}
          onPiece={(typePiece) => maj({ typePiece })}
          onToggleTravaux={onToggleTravaux}
          onAjouterMeuble={onAjouterMeuble}
          onPack={onPack}
        />
      </aside>

      {/* DROITE */}
      <aside className={`order-3 space-y-6 overflow-y-auto bg-white p-5 lg:block lg:min-h-0 lg:border-l lg:border-ligne ${onglet === 'selection' ? '' : 'hidden'}`}>
        <SelectionPanel
          projet={projet}
          aPhoto={!!projet.photoOriginale}
          cible={cible}
          onRetirerTravaux={onRetirer('travaux')}
          onRetirerMeuble={onRetirer('meuble')}
          onZone={onZone}
          onPlacer={(kind, key) => armer({ kind, key })}
          onDupliquer={onDupliquer}
          onExportPdf={() => exporterPdf(projet)}
          onExportJpg={jpg}
          onPartager={partager}
        />
        <div className="hidden border-t border-ligne pt-5 lg:block">{promptBar}</div>
      </aside>

      {/* Onglets bas (mobile) */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-30 flex border-t border-ligne bg-white lg:hidden">
        {[...ONGLETS, { id: 'selection', label: 'Sélection' }].map((o) => (
          <button
            key={o.id}
            onClick={() => setOnglet(o.id)}
            className={`flex-1 py-3.5 text-xs ${onglet === o.id ? 'font-medium text-noir shadow-[inset_0_2px_0_#B9975B]' : 'text-doux'}`}
          >
            {o.label}
          </button>
        ))}
      </nav>

      {message && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-bouton bg-noir px-4 py-2.5 text-sm text-white shadow-douce lg:bottom-6">
          {message}
        </div>
      )}
    </div>
  );
}

function Loader({ texte, overlay = false }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${overlay ? 'absolute inset-0 rounded-carte bg-creme/80 backdrop-blur-sm' : 'h-[60vh]'}`}>
      <div className="loader-or flex gap-1.5">
        <span className="h-2 w-2 rounded-full bg-or" /><span className="h-2 w-2 rounded-full bg-or" /><span className="h-2 w-2 rounded-full bg-or" />
      </div>
      <p className="titre text-lg">{texte}</p>
    </div>
  );
}
