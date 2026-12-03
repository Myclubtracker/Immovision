// Construction du prompt IA. Gabarit imposé, jamais modifié : seule la partie "ONLY change" varie.
import { getTravauxOption } from './config';
import { getProduit } from './catalog';

const DEBUT =
  'Edit this exact real photo. Keep EXACTLY the same architecture, walls position, camera angle, perspective, proportions, windows position and ceiling height. Do NOT change the room structure. Do NOT distort. ONLY change : ';
const FIN =
  '. Photorealistic, natural light, high-end interior magazine, 4K, no distortion, no text, no watermark.';

const MAX_LIBRE = 500;

// Catégories FR -> EN
const CATEGORIES_EN = {
  'canapé': 'sofa', 'fauteuil': 'armchair', 'table basse': 'coffee table', 'table à manger': 'dining table',
  'chaise': 'chair', 'lit': 'bed frame', 'armoire': 'wardrobe', 'commode': 'chest of drawers',
  'meuble TV': 'TV unit', 'bibliothèque': 'bookcase', 'bureau': 'desk', 'lampe': 'lamp', 'tapis': 'rug',
  'rideaux': 'curtains', 'cuisine complète': 'fitted kitchen', 'îlot': 'kitchen island',
  'étagère': 'wall shelf', 'table de chevet': 'bedside table', 'déco': 'decorative piece',
};

// Couleurs FR -> EN
const COULEURS_EN = {
  gris: 'grey', beige: 'beige', bleu: 'blue', vert: 'green', noir: 'black', blanc: 'white', rouge: 'red',
  terracotta: 'terracotta', naturel: 'natural', rose: 'pink', moutarde: 'mustard yellow', 'doré': 'gold',
};

// Couleurs qui sont en fait des bois -> matière
const BOIS_EN = { 'chêne': 'oak', noyer: 'walnut', pin: 'pine', manguier: 'solid mango wood', bois: 'wood' };

// Matières détectées dans le nom
const MATIERES_NOM = [
  ['velours', 'velvet'], ['rotin', 'rattan'], ['bambou', 'bamboo'], ['marbre', 'marble'],
  ['cuir', 'leather'], ['lin', 'washed linen'], ['manguier', 'solid mango wood'], ['industria', 'black metal and wood'],
];

function matiereDepuisNom(nom) {
  const n = ` ${nom.toLowerCase()} `;
  const trouve = MATIERES_NOM.find(([fr]) => new RegExp(`[\\s/]${fr}[\\s]`).test(n));
  return trouve ? trouve[1] : null;
}

// Décrit un meuble : marque + nom + catégorie + couleur + matière + dimensions
export function decrireMeuble({ id, couleur, qte = 1 }) {
  const p = getProduit(id);
  if (!p) return null;
  const c = couleur || p.couleurs[0] || '';
  const bois = BOIS_EN[c];
  const couleurEn = bois ? null : COULEURS_EN[c] || c || null;
  const matiere =
    matiereDepuisNom(p.nom) || bois || (['canapé', 'fauteuil'].includes(p.categorie) ? 'fabric' : null);
  const cat = CATEGORIES_EN[p.categorie] || p.categorie;
  const details = [couleurEn, matiere].filter(Boolean).join(' ');
  const quantite = Number(qte) > 1 ? `${qte} x ` : '';
  return `${quantite}${p.marque} "${p.nom}" ${cat}${details ? ` in ${details}` : ''} (${p.dimensions})`;
}

// Nettoie le prompt libre (espaces, longueur, point final)
export function nettoyerLibre(txt = '') {
  return String(txt).replace(/\s+/g, ' ').trim().slice(0, MAX_LIBRE).replace(/[.\s]+$/, '');
}

// modifications : [{ id, qte }] ou [id] ; meubles : [{ id, couleur, qte }]
export function listerChangements({ modifications = [], promptLibre = '', meubles = [] }) {
  const travaux = modifications
    .map((m) => getTravauxOption(typeof m === 'string' ? m : m.id)?.prompt)
    .filter(Boolean);
  const libre = nettoyerLibre(promptLibre);
  const furniture = meubles.map(decrireMeuble).filter(Boolean);
  return [
    ...travaux,
    ...(libre ? [libre] : []),
    ...(furniture.length ? [`furniture (exact products): ${furniture.join(', ')}`] : []),
  ];
}

// true si quelque chose à générer (sert à activer le bouton Générer)
export function peutGenerer(params) {
  return listerChangements(params).length > 0;
}

// Prompt final. Retourne null si aucune modification.
export function buildPrompt(params) {
  const changements = listerChangements(params);
  if (!changements.length) return null;
  return `${DEBUT}${changements.join('; ')}${FIN}`;
}

// Raccourci depuis un objet projet
export function buildPromptFromProjet(projet, promptLibre = '') {
  return buildPrompt({
    modifications: projet?.modifications || [],
    meubles: projet?.meublesSelectionnes || [],
    promptLibre,
  });
}
