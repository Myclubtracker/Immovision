// Client Supabase (Auth + Storage). Si non configuré, l'app fonctionne en local.
import { createClient } from '@supabase/supabase-js';
import { UPLOAD } from './config';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const cle = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = url && cle ? createClient(url, cle) : null;

// Envoie la photo originale. Chemin unique => jamais d'écrasement (upsert: false).
// Retourne l'URL publique, ou null si Supabase absent / erreur.
export async function envoyerPhotoOriginale(blob, projetId) {
  if (!supabase) return null;
  const chemin = `${projetId}/original-${Date.now()}.jpg`;
  const { error } = await supabase.storage
    .from(UPLOAD.bucket)
    .upload(chemin, blob, { contentType: 'image/jpeg', upsert: false });
  if (error) {
    console.warn('[supabase] Upload échoué', error.message);
    return null;
  }
  return supabase.storage.from(UPLOAD.bucket).getPublicUrl(chemin).data.publicUrl;
}
