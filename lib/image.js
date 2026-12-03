// Outils image côté navigateur (sans librairie)
import { UPLOAD } from './config';

// Vérifie type + taille. Retourne un message d'erreur ou null.
export function verifierFichier(f) {
  if (!f) return 'Aucun fichier.';
  if (!UPLOAD.types.includes(f.type)) return 'Format accepté : JPG, PNG ou WebP.';
  if (f.size > UPLOAD.maxBytes) return 'Fichier trop lourd (10 Mo maximum).';
  return null;
}

// Charge une image (CORS anonyme pour pouvoir dessiner dans un canvas)
export function chargerImage(src) {
  return new Promise((ok, ko) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => ok(img);
    img.onerror = ko;
    img.src = src;
  });
}

// Redimensionne (côté max) et compresse en JPEG. Retourne { blob, dataUrl }.
export async function compresser(file, coteMax = 2000, qualite = 0.85) {
  const src = URL.createObjectURL(file);
  try {
    const img = await chargerImage(src);
    const r = Math.min(1, coteMax / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * r);
    c.height = Math.round(img.height * r);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const dataUrl = c.toDataURL('image/jpeg', qualite);
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', qualite));
    return { blob, dataUrl };
  } finally {
    URL.revokeObjectURL(src);
  }
}
