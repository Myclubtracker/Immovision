// Catalogue fusionné IKEA + Maisons du Monde. Lit les JSON fournis tels quels, aucune régénération.
import ikea from '@/data/ikea.json';
import mdm from '@/data/maisonsdumonde.json';
import { PACKS } from './config';

export const IMAGE_FALLBACK = '/demo/meuble-placeholder.svg';

// Normalise un produit (types sûrs, tableaux garantis)
function normaliser(p) {
  const tab = (v) => (Array.isArray(v) ? v : v ? [v] : []);
  return {
    ...p,
    piece: tab(p.piece),
    couleurs: tab(p.couleurs),
    style: tab(p.style),
    en_stock: p.en_stock !== false,
    image_url: p.image_url || IMAGE_FALLBACK,
  };
}

// Fusion + dédoublonnage par id (le premier gagne)
const vus = new Set();
export const CATALOGUE = [...ikea, ...mdm]
  .filter((p) => p && p.id && !vus.has(p.id) && vus.add(p.id))
  .map(normaliser);

const INDEX = Object.fromEntries(CATALOGUE.map((p) => [p.id, p]));

export function getProduit(id) {
  return INDEX[id] || null;
}

// Valeurs disponibles pour les filtres
const uniques = (fn) => [...new Set(CATALOGUE.flatMap(fn))].sort((a, b) => a.localeCompare(b, 'fr'));
export const FACETTES = {
  marques: uniques((p) => [p.marque]),
  pieces: uniques((p) => p.piece),
  categories: uniques((p) => [p.categorie]),
  styles: uniques((p) => p.style),
  couleurs: uniques((p) => p.couleurs),
};

// Recherche insensible aux accents et à la casse (SÖDERHAMN = soderhamn)
export const sansAccent = (s = '') =>
  String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Filtres : valeur vide ou 'Tous' = pas de filtre
export function filtrerCatalogue({ q = '', marque, piece, categorie, style, couleur, enStock = false } = {}) {
  const actif = (v) => v && v !== 'Tous';
  const termes = sansAccent(q).split(/\s+/).filter(Boolean);
  return CATALOGUE.filter((p) => {
    if (actif(marque) && p.marque !== marque) return false;
    if (actif(piece) && !p.piece.includes(piece)) return false;
    if (actif(categorie) && p.categorie !== categorie) return false;
    if (actif(style) && !p.style.includes(style)) return false;
    if (actif(couleur) && !p.couleurs.includes(couleur)) return false;
    if (enStock && !p.en_stock) return false;
    if (termes.length) {
      const txt = sansAccent([p.nom, p.marque, p.categorie, ...p.couleurs, ...p.style].join(' '));
      if (!termes.every((t) => txt.includes(t))) return false;
    }
    return true;
  });
}

// Sélection meubles = [{ id, couleur }]. Couleur par défaut = première du produit.
export function creerSelection(id, couleur) {
  const p = getProduit(id);
  if (!p) return null;
  return { id, uid: Math.random().toString(36).slice(2, 10), zone: '', couleur: couleur && p.couleurs.includes(couleur) ? couleur : p.couleurs[0] || null };
}

// Résout un pack : produits, sélection, IDs manquants éventuels
export function resoudrePack(packId) {
  const pack = PACKS.find((p) => p.id === packId);
  if (!pack) return null;
  const produits = pack.ids.map(getProduit).filter(Boolean);
  const manquants = pack.ids.filter((id) => !INDEX[id]);
  const selection = produits.map((p) => creerSelection(p.id));
  return { pack, produits, selection, manquants };
}

// Tous les packs résolus (pour l'onglet Packs)
export function listerPacks() {
  return PACKS.map((p) => resoudrePack(p.id));
}

// Libellé du lien externe
export function libelleLien(p) {
  return p?.marque ? `Voir sur ${p.marque}` : 'Voir le produit';
}

// Contrôle dev : IDs de packs introuvables
if (process.env.NODE_ENV !== 'production') {
  PACKS.forEach((p) => p.ids.forEach((id) => !INDEX[id] && console.warn(`[catalog] Pack ${p.id} : ID inconnu ${id}`)));
}
