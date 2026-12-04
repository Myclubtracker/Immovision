// Construction du prompt IA. Gabarit imposé, jamais modifié : seule la partie "ONLY change" varie.
import { getTravauxOption } from './config';
import { getProduit } from './catalog';
import { suffixePlacement } from './placement';

const DEBUT =
  'Edit this exact real photo. Keep EXACTLY the same architecture, walls position, camera angle, perspective, proportions, windows position and ceiling height. Do NOT change the room structure. Do NOT distort. ONLY change : ';
// Variante quand une fenêtre est agrandie / remplacée : la structure reste identique SAUF les ouvertures demandées
const DEBUT_OUVERTURES =
  'Edit this exact real photo. Keep EXACTLY the same camera angle, perspective, proportions, ceiling height, walls position and room layout. Do NOT distort. The ONLY structural change allowed is the window work described below: make that window change clearly visible and realistic, with correct perspective on its wall. ONLY change : ';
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
export function decrireMeuble({ id, couleur }) {
  const p = getProduit(id);
  if (!p) return null;
  const c = couleur || p.couleurs[0] || '';
  const bois = BOIS_EN[c];
  const couleurEn = bois ? null : COULEURS_EN[c] || c || null;
  const matiere =
    matiereDepuisNom(p.nom) || bois || (['canapé', 'fauteuil'].includes(p.categorie) ? 'fabric' : null);
  const cat = CATEGORIES_EN[p.categorie] || p.categorie;
  const details = [couleurEn, matiere].filter(Boolean).join(' ');
  return `${p.marque} "${p.nom}" ${cat}${details ? ` in ${details}` : ''}${p.dimensions ? ` (${p.dimensions})` : ''}`;
}

// Nettoie le prompt libre (espaces, longueur, point final)
export function nettoyerLibre(txt = '') {
  return String(txt).replace(/\s+/g, ' ').trim().slice(0, MAX_LIBRE).replace(/[.\s]+$/, '');
}

// modifications : [{ id }] ou [id] ; meubles : [{ id, couleur }]
export function listerChangements({ modifications = [], promptLibre = '', meubles = [] }) {
  const travaux = modifications
    .map((m) => {
      const item = typeof m === 'string' ? { id: m } : m;
      const p = getTravauxOption(item.id)?.prompt;
      if (!p) return null;
      const ou = suffixePlacement(item, 'travaux');
      if (ou) return `${p}, applied ${ou}`;
      // Choix "automatique" alors que la même famille est placée ailleurs : il couvre le reste
      const cle = getTravauxOption(item.id)?.cle;
      const freres = cle && modifications.some((x) => typeof x === 'object' && x.zone && getTravauxOption(x.id)?.cle === cle);
      return freres ? `${p}, applied on all the remaining walls` : p;
    })
    .filter(Boolean);
  const placeTravaux = modifications.some((m) => typeof m === 'object' && m.zone);
  const libre = nettoyerLibre(promptLibre);
  const furniture = meubles
    .map((m) => {
      const d = decrireMeuble(m);
      if (!d) return null;
      const ou = suffixePlacement(m, 'meuble');
      return ou ? `${d} ${ou}` : d;
    })
    .filter(Boolean);
  return [
    ...travaux,
    ...(placeTravaux ? ['everything not mentioned keeps its current finish'] : []),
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
  const ouvertures = (params.modifications || []).some((m) => getTravauxOption(typeof m === 'string' ? m : m.id)?.structure);
  return `${ouvertures ? DEBUT_OUVERTURES : DEBUT}${changements.join('; ')}${FIN}`;
}

// Raccourci depuis un objet projet
export function buildPromptFromProjet(projet, promptLibre = '') {
  return buildPrompt({
    modifications: projet?.modifications || [],
    meubles: projet?.meublesSelectionnes || [],
    promptLibre,
  });
}
