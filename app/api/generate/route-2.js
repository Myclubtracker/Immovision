// POST /api/generate : édite la photo réelle via IA (fal.ai FLUX Kontext par défaut).
// Body : { image_url, promptIA, typePiece } -> { url, demo, provider }
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 60; // génération 10-20 s

const FAL_MODELE = 'fal-ai/flux-pro/kontext'; // modèle d'édition, pas de génération from scratch

// Lit une variable : process.env (local / Node) puis secrets Cloudflare
async function lireEnv(nom) {
  if (process.env[nom]) return process.env[nom];
  try {
    const { getCloudflareContext } = await import('@opennextjs/cloudflare');
    const { env } = await getCloudflareContext({ async: true });
    return env?.[nom];
  } catch {
    return undefined;
  }
}

// Nettoie une clé collée : retire espaces, retours ligne, guillemets, caractères invisibles,
// et un éventuel préfixe "FAL_KEY=" ou "Key " copié par erreur.
function nettoyerCle(brut) {
  if (!brut) return '';
  return String(brut)
    .replace(/^\s*(FAL_KEY|OPENAI_API_KEY)\s*=\s*/i, '')
    .replace(/^\s*(Key|Bearer)\s+/i, '')
    .replace(/[^\x21-\x7E]/g, '') // garde uniquement l'ASCII visible
    .replace(/^["']+|["']+$/g, '');
}

// GET /api/generate : diagnostic (ne révèle jamais la clé)
export async function GET() {
  const provider = ((await lireEnv('AI_PROVIDER')) || 'fal.ai').toLowerCase();
  const brut = (await lireEnv('FAL_KEY')) || '';
  const cle = nettoyerCle(brut);
  return NextResponse.json({
    provider,
    cleFal: Boolean(cle),
    longueurBrute: brut.length,
    longueurNettoyee: cle.length,
    formatFal: cle.includes(':') ? 'ok' : 'suspect (une clé fal.ai contient normalement ":")',
    cleOpenAI: Boolean(await lireEnv('OPENAI_API_KEY')),
  });
}

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'JSON invalide' }, { status: 400 });
  }
  const { image_url, promptIA, typePiece } = body || {};
  if (!image_url || !promptIA) {
    return NextResponse.json({ error: 'image_url et promptIA requis' }, { status: 400 });
  }

  const provider = ((await lireEnv('AI_PROVIDER')) || 'fal.ai').toLowerCase();

  try {
    if (provider === 'openai') {
      const cle = nettoyerCle(await lireEnv('OPENAI_API_KEY'));
      if (!cle) return demo(image_url, 'openai');
      return NextResponse.json({ url: await openaiEdit(image_url, promptIA, cle), demo: false, provider, typePiece });
    }
    const cle = nettoyerCle(await lireEnv('FAL_KEY'));
    if (!cle) return demo(image_url, 'fal.ai');
    return NextResponse.json({ url: await falKontext(image_url, promptIA, cle), demo: false, provider, typePiece });
  } catch (e) {
    console.error('[generate]', e);
    return NextResponse.json({ error: e.message || 'Erreur IA' }, { status: 502 });
  }
}

// Sans clé : renvoie l'original, marqué démo (l'UI l'affiche clairement)
function demo(image_url, provider) {
  return NextResponse.json({ url: image_url, demo: true, provider });
}

// fal.ai FLUX Kontext : endpoint synchrone
async function falKontext(image_url, prompt, cle) {
  const r = await fetch(`https://fal.run/${FAL_MODELE}`, {
    method: 'POST',
    headers: { Authorization: `Key ${cle}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt,
      image_url, // URL publique ou data URI
      guidance_scale: 3.5,
      num_images: 1,
      output_format: 'jpeg',
      safety_tolerance: '2',
    }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data?.detail?.[0]?.msg || data?.detail || `fal.ai ${r.status}`);
  const url = data?.images?.[0]?.url;
  if (!url) throw new Error('fal.ai : aucune image renvoyée');
  return url;
}

// OpenAI gpt-image-1 (édition) : prévu pour plus tard via AI_PROVIDER=openai
async function openaiEdit(image_url, prompt, cle) {
  const img = await fetch(image_url);
  if (!img.ok) throw new Error('Image source inaccessible');
  const form = new FormData();
  form.append('model', 'gpt-image-1');
  form.append('prompt', prompt);
  form.append('image', new Blob([await img.arrayBuffer()], { type: 'image/jpeg' }), 'photo.jpg');
  const r = await fetch('https://api.openai.com/v1/images/edits', {
    method: 'POST',
    headers: { Authorization: `Bearer ${cle}` },
    body: form,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data?.error?.message || `OpenAI ${r.status}`);
  return `data:image/png;base64,${data.data[0].b64_json}`;
}
