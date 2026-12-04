// Configuration centrale ImmoVision : pièces, catalogue travaux, packs, upload.
// Outil de présentation : aucun prix ni calcul de devis.
import { TRAVAUX } from './travaux';

export { TRAVAUX };

// Types de pièce (id = valeur du champ "piece" des catalogues JSON)
export const PIECES = [
  { id: 'salon', label: 'Salon', en: 'living room' },
  { id: 'chambre', label: 'Chambre', en: 'bedroom' },
  { id: 'cuisine', label: 'Cuisine', en: 'kitchen' },
  { id: 'salle à manger', label: 'Salle à manger', en: 'dining room' },
  { id: 'salle de bain', label: 'Salle de bain', en: 'bathroom' },
  { id: 'entrée', label: 'Entrée', en: 'entrance hall' },
];

// Upload photo
export const UPLOAD = {
  maxBytes: 10 * 1024 * 1024, // 10 Mo
  types: ['image/jpeg', 'image/png', 'image/webp'],
  bucket: 'photos-originales', // Supabase Storage, jamais écrasé
  demoImage: '/demo/salon-demo.jpg',
};

// Index rapide id -> { ...option, groupe, section, cle }
// cle = clé d'exclusivité : deux options de même clé ne peuvent pas être choisies ensemble
const INDEX_TRAVAUX = {};
for (const g of TRAVAUX) {
  for (const s of g.sections) {
    for (const o of s.options) {
      INDEX_TRAVAUX[o.id] = { ...o, groupe: g.id, groupeLabel: g.label, section: s.id, sectionLabel: s.label, cle: s.exclusif || null };
    }
  }
}

export function getTravauxOption(id) {
  return INDEX_TRAVAUX[id] || null;
}

// Ajoute une option ; remplace celle de même clé d'exclusivité. Retourne une nouvelle liste [{ id }].
export function ajouterTravaux(liste, id, { garder = false } = {}) {
  const opt = getTravauxOption(id);
  if (!opt) return liste;
  // Exclusif : remplace seulement le choix "automatique" de la même famille (les murs placés restent)
  // garder : on attend que l'utilisateur place l'élément avant de remplacer
  const base = opt.cle && !garder ? liste.filter((m) => getTravauxOption(m.id)?.cle !== opt.cle || (m.zone && m.zone !== '')) : liste;
  return [...base, { id, uid: Math.random().toString(36).slice(2, 10), zone: '' }];
}

// Packs : listes d'IDs du catalogue meubles (vrais produits IKEA et Maisons du Monde)
export const PACKS = [
  { id: 'studio-ikea', nom: 'Studio IKEA', ids: ['IKEA-001', 'IKEA-013', 'IKEA-034', 'IKEA-044', 'IKEA-040'] },
  { id: 'scandinave', nom: 'Scandinave lumineux', ids: ['IKEA-002', 'IKEA-009', 'IKEA-014', 'IKEA-045', 'IKEA-042'] },
  { id: 'familial', nom: 'Salon familial', ids: ['MDM-005', 'MDM-015', 'MDM-038', 'MDM-052', 'MDM-047'] },
  { id: 'boheme', nom: 'Bohème naturel', ids: ['MDM-002', 'MDM-013', 'MDM-016', 'MDM-049', 'MDM-053'] },
  { id: 'luxe', nom: 'Luxe velours & doré', ids: ['MDM-006', 'MDM-010', 'MDM-018', 'MDM-059', 'IKEA-043', 'MDM-055'] },
  { id: 'industriel', nom: 'Industriel', ids: ['MDM-004', 'MDM-011', 'IKEA-015', 'MDM-048', 'IKEA-046'] },
  { id: 'chambre', nom: 'Chambre douce', ids: ['IKEA-025', 'IKEA-050', 'IKEA-030', 'MDM-054', 'MDM-051'] },
  { id: 'salle-a-manger', nom: 'Salle à manger chêne', ids: ['IKEA-017', 'MDM-024', 'MDM-050'] },
  { id: 'vide', nom: 'Pièce vide', ids: [] },
];

// Chips de prompt libre
export const SUGGESTIONS_PROMPT = [
  'Murs blanc cassé, parquet chêne clair, poutres bois, canapé vert velours',
  'Style scandinave lumineux, sol clair, meubles chêne',
  'Style luxe, murs beige, marbre, laiton doré',
];
