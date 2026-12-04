// Placement : où appliquer chaque finition / où poser chaque meuble.
// Chaque élément peut porter : uid, zone ('' = automatique), pt {x,y} (0..1 sur la photo d'origine).
import { getTravauxOption } from './config';

export const ZONES = [
  { id: '', label: 'Partout / auto' },
  { id: 'mur-gauche', label: 'Mur de gauche', mur: 'on the left wall only', meuble: 'against the left wall' },
  { id: 'mur-fond', label: 'Mur du fond', mur: 'on the back wall facing the camera only', meuble: 'against the back wall facing the camera' },
  { id: 'mur-droit', label: 'Mur de droite', mur: 'on the right wall only', meuble: 'against the right wall' },
  { id: 'point', label: 'Au repère sur la photo' },
];

// Groupes de travaux qui couvrent toute une surface : pas de placement
const SANS_PLACEMENT = ['sol', 'plafond'];
const GROUPES_MURS = ['murs', 'accent'];

export const uid = () => Math.random().toString(36).slice(2, 10);

export const cleItem = (m) => m.uid || m.id;

export function travauxPlacable(id) {
  const o = getTravauxOption(id);
  return !!o && !SANS_PLACEMENT.includes(o.groupe);
}

// Zone proposée à partir d'un clic (les murs pour les peintures, sinon le repère)
export function zoneDepuisPoint(pt, kind, id) {
  if (kind === 'travaux' && GROUPES_MURS.includes(getTravauxOption(id)?.groupe)) {
    if (pt.x < 0.3) return 'mur-gauche';
    if (pt.x > 0.7) return 'mur-droit';
    return 'mur-fond';
  }
  return 'point';
}

// Position en anglais pour l'IA
export function decrirePoint(pt) {
  const h = pt.x < 0.33 ? 'on the left side' : pt.x < 0.67 ? 'in the center' : 'on the right side';
  const d = pt.y > 0.72 ? 'in the foreground' : pt.y > 0.5 ? 'in the middle of the room' : 'in the background';
  return `${d} ${h} of the image (around ${Math.round(pt.x * 100)}% from the left and ${Math.round(pt.y * 100)}% from the top)`;
}

// Texte ajouté au prompt pour un élément placé
export function suffixePlacement(m, kind) {
  const z = ZONES.find((x) => x.id === (m.zone || ''));
  if (!z || !z.id) return '';
  if (z.id === 'point') return m.pt ? (kind === 'meuble' ? `placed ${decrirePoint(m.pt)}` : `only at the spot ${decrirePoint(m.pt)}`) : '';
  return kind === 'meuble' ? `placed ${z.meuble}` : z.mur;
}

// Libellé FR court (sélection, PDF)
export function libelleZone(m, n) {
  if (!m.zone) return '';
  if (m.zone === 'point') return m.pt ? `Repère ${n}` : '';
  return ZONES.find((z) => z.id === m.zone)?.label || '';
}

// Ajoute uid aux anciens éléments
export function normaliserPlacement(projet) {
  const f = (l) => (l || []).map((m) => (m.uid ? m : { ...m, uid: uid() }));
  return { ...projet, modifications: f(projet.modifications), meublesSelectionnes: f(projet.meublesSelectionnes) };
}

// Numérotation commune : finitions puis meubles
export function numeros(projet) {
  const out = {};
  let n = 0;
  for (const m of projet.modifications) out[cleItem(m)] = ++n;
  for (const m of projet.meublesSelectionnes) out[cleItem(m)] = ++n;
  return out;
}

// Applique une zone / un point à un élément ; une même finition exclusive (ex. peinture) ne peut exister
// qu'une fois par zone : l'ancienne est remplacée.
export function placer(projet, kind, key, { zone, pt }) {
  const champ = kind === 'travaux' ? 'modifications' : 'meublesSelectionnes';
  let liste = projet[champ].map((m) => (cleItem(m) === key ? { ...m, zone: zone ?? m.zone ?? '', pt: pt === undefined ? m.pt : pt } : m));
  if (kind === 'travaux') {
    const cible = liste.find((m) => cleItem(m) === key);
    const cle = getTravauxOption(cible?.id)?.cle;
    if (cible && cle && cible.zone !== 'point') {
      liste = liste.filter((m) => cleItem(m) === key || getTravauxOption(m.id)?.cle !== cle || (m.zone || '') !== (cible.zone || ''));
    }
  }
  return { ...projet, [champ]: liste };
}
