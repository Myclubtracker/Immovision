// Sauvegarde des projets en localStorage (V1). Supabase prévu en V2.
import { MARGE_DEFAUT } from './config';

const CLE = 'immovision:projets';

const lire = () => {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(CLE) || '[]');
  } catch {
    return [];
  }
};

export function listerProjets() {
  return lire().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

export function getProjet(id) {
  return lire().find((p) => p.id === id) || null;
}

// Retourne true si sauvegardé (false si quota dépassé)
export function sauverProjet(projet) {
  const tous = lire().filter((p) => p.id !== projet.id);
  const maj = { ...projet, date: new Date().toISOString() };
  try {
    localStorage.setItem(CLE, JSON.stringify([maj, ...tous]));
    return true;
  } catch (e) {
    console.warn('[storage] Sauvegarde impossible', e);
    return false;
  }
}

export function supprimerProjet(id) {
  localStorage.setItem(CLE, JSON.stringify(lire().filter((p) => p.id !== id)));
}

export function nouveauProjet() {
  const id = (crypto.randomUUID?.() || String(Date.now())).slice(0, 8);
  return {
    id,
    nom: `Projet ${new Date().toLocaleDateString('fr-BE')}`,
    photoOriginale: null,
    typePiece: 'salon',
    modifications: [], // [{ id, qte }]
    meublesSelectionnes: [], // [{ id, couleur, qte }]
    versionsIA: [], // [{ id, url, prompt, date, demo }]
    versionActive: null,
    budget: { margePct: MARGE_DEFAUT },
    date: new Date().toISOString(),
  };
}
