// Configuration centrale ImmoVision : pièces, travaux (prix modifiables), packs, upload.
// Aucune dépendance : importable côté client et côté serveur.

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

// Unités affichées dans le budget
export const UNITES = { m2: 'm²', ml: 'ml', unite: 'unité', forfait: 'forfait' };

// Travaux : chaque option = libellé FR, texte prompt EN, prix unitaire, unité, quantité par défaut.
// exclusif: true => une seule option du groupe à la fois (ex. une couleur de murs).
export const TRAVAUX = [
  {
    id: 'murs', label: 'Murs', exclusif: true,
    options: [
      { id: 'murs-blanc-casse', label: 'Blanc cassé', hex: '#F5F0E8', prompt: 'walls painted warm off-white (#F5F0E8), matte finish', prix: 35, unite: 'm2', qte: 40 },
      { id: 'murs-blanc-pur', label: 'Blanc pur', hex: '#FFFFFF', prompt: 'walls painted pure white, matte finish', prix: 35, unite: 'm2', qte: 40 },
      { id: 'murs-beige-lin', label: 'Beige lin', hex: '#E6DCCB', prompt: 'walls painted soft linen beige, matte finish', prix: 35, unite: 'm2', qte: 40 },
      { id: 'murs-gris-perle', label: 'Gris perle', hex: '#D9D7D3', prompt: 'walls painted pearl grey, matte finish', prix: 35, unite: 'm2', qte: 40 },
      { id: 'murs-terracotta', label: 'Terracotta', hex: '#B8674A', prompt: 'walls painted terracotta, matte finish', prix: 35, unite: 'm2', qte: 40 },
      { id: 'murs-vert-sauge', label: 'Vert sauge', hex: '#9CAF94', prompt: 'walls painted sage green, matte finish', prix: 35, unite: 'm2', qte: 40 },
      { id: 'murs-bleu-nuit', label: 'Bleu nuit', hex: '#1F2A44', prompt: 'walls painted deep midnight blue, matte finish', prix: 35, unite: 'm2', qte: 40 },
      { id: 'murs-pp-jungle', label: 'Papier peint jungle', prompt: 'tropical jungle leaf wallpaper on the walls', prix: 45, unite: 'm2', qte: 40 },
      { id: 'murs-pp-geometrique', label: 'Papier peint géométrique', prompt: 'elegant geometric pattern wallpaper on the walls', prix: 45, unite: 'm2', qte: 40 },
      { id: 'murs-enduit-beton', label: 'Enduit béton', prompt: 'walls finished with smooth grey concrete-effect plaster', prix: 70, unite: 'm2', qte: 40 },
    ],
  },
  {
    id: 'sol', label: 'Sol', exclusif: true,
    options: [
      { id: 'sol-chene-clair', label: 'Parquet chêne clair', prompt: 'light oak wooden plank flooring', prix: 65, unite: 'm2', qte: 25 },
      { id: 'sol-chene-fonce', label: 'Parquet chêne foncé', prompt: 'dark oak wooden plank flooring', prix: 65, unite: 'm2', qte: 25 },
      { id: 'sol-chevrons', label: 'Parquet chevrons', prompt: 'oak herringbone parquet flooring', prix: 90, unite: 'm2', qte: 25 },
      { id: 'sol-beton-cire', label: 'Béton ciré gris', prompt: 'seamless grey polished concrete floor', prix: 85, unite: 'm2', qte: 25 },
      { id: 'sol-marbre-blanc', label: 'Carrelage blanc marbre', prompt: 'large white marble-effect floor tiles', prix: 75, unite: 'm2', qte: 25 },
      { id: 'sol-carrelage-noir', label: 'Carrelage noir', prompt: 'large matte black floor tiles', prix: 70, unite: 'm2', qte: 25 },
      { id: 'sol-moquette-beige', label: 'Moquette beige', prompt: 'wall-to-wall soft beige carpet', prix: 35, unite: 'm2', qte: 25 },
    ],
  },
  {
    id: 'plafond', label: 'Plafond', exclusif: true,
    options: [
      { id: 'plafond-poutres-bois', label: 'Poutres bois apparentes', prompt: 'exposed natural wooden ceiling beams', prix: 120, unite: 'ml', qte: 12 },
      { id: 'plafond-blanc', label: 'Plafond blanc', prompt: 'clean smooth white ceiling', prix: 25, unite: 'm2', qte: 25 },
      { id: 'plafond-led', label: 'Faux plafond LED indirecte', prompt: 'dropped ceiling edge with warm indirect LED cove lighting', prix: 95, unite: 'm2', qte: 25 },
      { id: 'plafond-poutres-noires', label: 'Poutres noires industrielles', prompt: 'exposed black industrial steel ceiling beams', prix: 140, unite: 'ml', qte: 12 },
    ],
  },
  {
    id: 'fenetres', label: 'Fenêtres', exclusif: false,
    options: [
      { id: 'fen-agrandir', label: 'Agrandir fenêtres', prompt: 'existing windows enlarged in place', prix: 1200, unite: 'unite', qte: 1 },
      { id: 'fen-velux', label: 'Ajouter velux', prompt: 'a roof skylight window added in the ceiling', prix: 950, unite: 'unite', qte: 1 },
      { id: 'fen-chassis-noir', label: 'Châssis noir mat', prompt: 'window frames in matte black', prix: 650, unite: 'unite', qte: 2 },
      { id: 'fen-volets-bois', label: 'Volets bois', prompt: 'natural wooden shutters on the windows', prix: 450, unite: 'unite', qte: 2 },
      { id: 'fen-baie-vitree', label: 'Baies vitrées', prompt: 'existing window replaced by a floor-to-ceiling glass bay door', prix: 3500, unite: 'unite', qte: 1 },
    ],
  },
  {
    id: 'luminaires', label: 'Luminaires', exclusif: false,
    options: [
      { id: 'lum-susp-rotin', label: 'Suspension rotin', prompt: 'a rattan pendant light', prix: 99, unite: 'unite', qte: 1 },
      { id: 'lum-susp-laiton', label: 'Suspension laiton', prompt: 'a brushed brass pendant light', prix: 180, unite: 'unite', qte: 1 },
      { id: 'lum-spots', label: 'Spots encastrés', prompt: 'recessed ceiling spotlights', prix: 60, unite: 'unite', qte: 6 },
      { id: 'lum-lampadaire', label: 'Lampadaire', prompt: 'a slim modern floor lamp', prix: 120, unite: 'unite', qte: 1 },
      { id: 'lum-led-indirecte', label: 'LED indirecte', prompt: 'warm indirect LED strip lighting', prix: 45, unite: 'ml', qte: 8 },
      { id: 'lum-appliques', label: 'Appliques murales', prompt: 'elegant wall sconces', prix: 90, unite: 'unite', qte: 2 },
    ],
  },
  {
    id: 'divers', label: 'Travaux divers', exclusif: false,
    options: [
      { id: 'div-enlever-cloison', label: 'Enlever cloison', prompt: 'the non-load-bearing partition wall removed to open the space', prix: 2500, unite: 'forfait', qte: 1 },
      { id: 'div-ouvrir-cuisine', label: 'Ouvrir cuisine', prompt: 'kitchen opened onto the room', prix: 3500, unite: 'forfait', qte: 1 },
      { id: 'div-ilot', label: 'Ajouter îlot', prompt: 'a kitchen island added', prix: 2000, unite: 'forfait', qte: 1 },
      { id: 'div-verriere', label: 'Ajouter verrière', prompt: 'a black steel-framed glass partition (atelier style)', prix: 1800, unite: 'forfait', qte: 1 },
      { id: 'div-cuisine-metod', label: 'Cuisine METOD posée', prompt: 'a new modern fitted kitchen', prix: 2499, unite: 'forfait', qte: 1 },
    ],
  },
];

// Index rapide id -> { ...option, groupe, exclusif }
const INDEX_TRAVAUX = Object.fromEntries(
  TRAVAUX.flatMap((g) => g.options.map((o) => [o.id, { ...o, groupe: g.id, exclusif: g.exclusif }]))
);

export function getTravauxOption(id) {
  return INDEX_TRAVAUX[id] || null;
}

// Ajoute une option à la liste ; remplace l'option du même groupe si exclusif. Retourne une nouvelle liste.
export function ajouterTravaux(liste, id) {
  const opt = getTravauxOption(id);
  if (!opt || liste.some((m) => m.id === id)) return liste;
  const base = opt.exclusif ? liste.filter((m) => getTravauxOption(m.id)?.groupe !== opt.groupe) : liste;
  return [...base, { id, qte: opt.qte }];
}

// Total travaux : liste [{ id, qte }]
export function totalTravaux(liste = []) {
  return arrondi(
    liste.reduce((s, m) => {
      const o = getTravauxOption(m.id);
      return o ? s + o.prix * (Number(m.qte) || o.qte) : s;
    }, 0)
  );
}

// Packs : listes d'IDs du catalogue. Prix calculés dynamiquement (lib/catalog.js).
// Produits demandés absents des JSON fournis => remplacés par l'équivalent le plus proche (voir "remplacements").
export const PACKS = [
  {
    id: 'studio-ikea', nom: 'Pack Studio IKEA', prixIndicatif: 1200,
    ids: ['IKEA-001', 'IKEA-007', 'IKEA-017', 'IKEA-023'],
    remplacements: { 'Meuble TV LACK': 'Meuble TV BESTÅ (IKEA-017)' },
  },
  {
    id: 'scandinave', nom: 'Pack Scandinave', prixIndicatif: 2500,
    ids: ['IKEA-002', 'IKEA-005', 'IKEA-008', 'IKEA-024'],
  },
  {
    id: 'familial-bali', nom: 'Pack Familial Bali', prixIndicatif: 2800,
    ids: ['MDSM-002', 'MDSM-006', 'MDSM-016', 'MDSM-022'],
    remplacements: { 'Canapé Bali': "Canapé d'angle Oslo (MDSM-002)" },
  },
  {
    id: 'luxe-celeste', nom: 'Pack Luxe Céleste', prixIndicatif: 3500,
    ids: ['MDSM-001', 'MDSM-007', 'MDSM-027', 'MDSM-023'],
    remplacements: {
      'Canapé Céleste': 'Canapé Rafaelle velours (MDSM-001)',
      'Suspension Elio laiton': 'Miroir soleil Bali doré (MDSM-027)',
    },
  },
  {
    id: 'industriel', nom: 'Pack Industriel', prixIndicatif: 2200,
    ids: ['MDSM-003', 'MDSM-009', 'MDSM-019', 'IKEA-021'],
    remplacements: { 'Canapé Sacha cuir': 'Canapé convertible Billy (MDSM-003)' },
  },
  { id: 'vide', nom: 'Pack Vide', prixIndicatif: 0, ids: [] },
];

// Chips de prompt libre
export const SUGGESTIONS_PROMPT = [
  'Murs blanc cassé, parquet chêne clair, poutres bois, canapé Rafaelle vert',
  'Style scandinave lumineux, sol clair, meubles chêne',
  'Style luxe, murs beige, marbre, laiton doré',
];

// Frais d'agence par défaut (%)
export const MARGE_DEFAUT = 0;

// Budget complet
export function calculerBudget({ modifications = [], totalMeubles = 0, margePct = MARGE_DEFAUT }) {
  const travaux = totalTravaux(modifications);
  const sousTotal = travaux + totalMeubles;
  const marge = arrondi((sousTotal * (Number(margePct) || 0)) / 100);
  return { travaux, meubles: arrondi(totalMeubles), marge, total: arrondi(sousTotal + marge) };
}

// Format prix belge : 1 299,00 €
export function formatPrix(n) {
  return new Intl.NumberFormat('fr-BE', { style: 'currency', currency: 'EUR' }).format(n || 0);
}

function arrondi(n) {
  return Math.round(n * 100) / 100;
}
