// Sauvegarde des projets dans IndexedDB (plusieurs centaines de Mo, contre ~5 Mo pour localStorage).
// Toutes les fonctions sont asynchrones. Les anciens projets localStorage sont migrés automatiquement.
import { MARGE_DEFAUT } from './config';

const DB = 'immovision';
const STORE = 'projets';
const ANCIENNE_CLE = 'immovision:projets';

let dbPromise = null;

const idbDispo = () => typeof window !== 'undefined' && 'indexedDB' in window;

// Ouvre la base (une seule fois), migre localStorage, demande un stockage persistant
function ouvrir() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((ok, ko) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ko(r.error);
  }).then(async (db) => {
    await migrerDepuisLocalStorage(db);
    navigator.storage?.persist?.().catch(() => {}); // limite l'effacement automatique par le navigateur
    return db;
  });
  dbPromise.catch(() => { dbPromise = null; });
  return dbPromise;
}

// Exécute une opération dans une transaction et renvoie son résultat
function transaction(db, mode, operation) {
  return new Promise((ok, ko) => {
    const t = db.transaction(STORE, mode);
    const requete = operation(t.objectStore(STORE));
    t.oncomplete = () => ok(requete?.result);
    t.onerror = () => ko(t.error);
    t.onabort = () => ko(t.error);
  });
}

// Transfert unique des projets de l'ancien stockage
async function migrerDepuisLocalStorage(db) {
  let anciens = [];
  try {
    anciens = JSON.parse(localStorage.getItem(ANCIENNE_CLE) || '[]');
  } catch {
    return;
  }
  if (!Array.isArray(anciens) || !anciens.length) return;
  await transaction(db, 'readwrite', (s) => {
    anciens.forEach((p) => p?.id && s.put(p));
  });
  localStorage.removeItem(ANCIENNE_CLE);
}

// --- Secours localStorage si IndexedDB indisponible ---
const lireLS = () => {
  try { return JSON.parse(localStorage.getItem(ANCIENNE_CLE) || '[]'); } catch { return []; }
};
const ecrireLS = (liste) => localStorage.setItem(ANCIENNE_CLE, JSON.stringify(liste));

// --- API publique ---
export async function listerProjets() {
  if (!idbDispo()) return lireLS().sort(parDate);
  try {
    const tous = await transaction(await ouvrir(), 'readonly', (s) => s.getAll());
    return (tous || []).sort(parDate);
  } catch {
    return lireLS().sort(parDate);
  }
}

export async function getProjet(id) {
  if (!idbDispo()) return lireLS().find((p) => p.id === id) || null;
  try {
    return (await transaction(await ouvrir(), 'readonly', (s) => s.get(id))) || null;
  } catch {
    return lireLS().find((p) => p.id === id) || null;
  }
}

// Renvoie true si sauvegardé, false si l'espace est plein
export async function sauverProjet(projet) {
  const maj = { ...projet, date: new Date().toISOString() };
  try {
    if (!idbDispo()) {
      ecrireLS([maj, ...lireLS().filter((p) => p.id !== maj.id)]);
      return true;
    }
    await transaction(await ouvrir(), 'readwrite', (s) => s.put(maj));
    return true;
  } catch (e) {
    console.warn('[storage] Sauvegarde impossible', e);
    return false;
  }
}

export async function supprimerProjet(id) {
  if (!idbDispo()) return ecrireLS(lireLS().filter((p) => p.id !== id));
  await transaction(await ouvrir(), 'readwrite', (s) => s.delete(id));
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

function parDate(a, b) {
  return (b.date || '').localeCompare(a.date || '');
}
