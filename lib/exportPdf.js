// Exports client sans librairie : PDF A4 via impression navigateur, JPG avant/après via canvas. Sans prix.
import { getTravauxOption, PIECES } from './config';
import { getProduit } from './catalog';
import { echantillon } from './swatches';
import { chargerImage } from './image';
import { cleItem, libelleZone, numeros } from './placement';

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function versionActive(projet) {
  return projet.versionsIA.find((v) => v.id === projet.versionActive) || projet.versionsIA.at(-1) || null;
}

// Ouvre une page A4 chic (avant/après + finitions + mobilier) et lance l'impression (Enregistrer en PDF)
export function exporterPdf(projet) {
  const apres = versionActive(projet)?.url;
  const piece = PIECES.find((p) => p.id === projet.typePiece)?.label || '';

  const num = numeros(projet);
  const ou = (m) => {
    const z = libelleZone(m, num[cleItem(m)]);
    return z ? ` · ${esc(z)}` : '';
  };

  const travaux = projet.modifications.map((m) => ({ m, o: getTravauxOption(m.id) })).filter((x) => x.o).map(({ m, o }) =>
    `<div class="t"><img src="${echantillon(o.sw)}"><div><b>${esc(o.label)}</b><span>${esc(o.groupeLabel)}${ou(m)}</span></div></div>`
  ).join('');

  const meubles = projet.meublesSelectionnes.map((m) => ({ m, p: getProduit(m.id) })).filter((x) => x.p).map(({ m, p }) =>
    `<div class="m"><img src="${esc(p.image_url)}" referrerpolicy="no-referrer"><b>${esc(p.nom)}</b><span>${esc(p.marque)}${p.dimensions ? ' · ' + esc(p.dimensions) : ''}${ou(m)}</span><a href="${esc(p.lien_produit)}">${esc(p.lien_produit.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60))}</a></div>`
  ).join('');

  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${esc(projet.nom)} — ImmoVision</title>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600&family=Inter:wght@300;400;600&display=swap" rel="stylesheet">
<style>
@page{size:A4;margin:14mm}
*{box-sizing:border-box}body{font-family:Inter,system-ui,sans-serif;font-weight:300;color:#1A1A1A;margin:0;font-size:10pt}
h1,h2{font-family:'Playfair Display',Georgia,serif;font-weight:400;margin:0}
.top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1px solid #C9B99A;padding-bottom:8px}
.logo{font-family:'Playfair Display',serif;color:#B9975B;font-size:22pt}
.photos{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0}
.photos figure{margin:0}.photos img{width:100%;height:64mm;object-fit:cover;border-radius:8px;background:#F1ECE6}
figcaption{font-size:8pt;letter-spacing:.18em;color:#8A8A8A;margin-top:4px}
h2{font-size:14pt;margin:14px 0 8px}
.tg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.t{display:flex;gap:8px;align-items:center}.t img{width:34px;height:34px;border-radius:6px;border:1px solid #E8E0D5}
.t b{display:block;font-weight:600;font-size:9pt}.t span,.m span{display:block;color:#8A8A8A;font-size:8pt}
.mg{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.m{break-inside:avoid}.m img{width:100%;height:34mm;object-fit:contain;background:#fff;border:1px solid #E8E0D5;border-radius:6px}
.m b{display:block;font-weight:600;font-size:8.5pt;line-height:1.25;margin-top:4px}
a{color:#B9975B;font-size:7pt;text-decoration:none;word-break:break-all}
.mention{margin-top:16px;font-size:8pt;color:#8A8A8A;text-align:center}
</style></head><body>
<div class="top"><span class="logo">ImmoVision</span><div style="text-align:right"><h1 style="font-size:15pt">${esc(projet.nom)}</h1><span style="color:#8A8A8A">${esc(piece)} · ${new Date().toLocaleDateString('fr-BE')}</span></div></div>
<div class="photos">
<figure><img src="${esc(projet.photoOriginale || '')}"><figcaption>AVANT</figcaption></figure>
<figure><img src="${esc(apres || projet.photoOriginale || '')}"><figcaption>APRÈS</figcaption></figure>
</div>
${travaux ? `<h2>Finitions & travaux</h2><div class="tg">${travaux}</div>` : ''}
${meubles ? `<h2>Mobilier</h2><div class="mg">${meubles}</div>` : ''}
<p class="mention">Visualisation générée par IA, non contractuelle. Produits et disponibilités à vérifier auprès des enseignes.</p>
<script>window.onload=()=>setTimeout(()=>window.print(),600)</script>
</body></html>`;

  const w = window.open('', '_blank');
  if (!w) return alert('Autorisez les fenêtres pop-up pour exporter le PDF.');
  w.document.open();
  w.document.write(html);
  w.document.close();
}

// JPG côte à côte AVANT | APRÈS
export async function exporterJpg(projet) {
  const apres = versionActive(projet)?.url || projet.photoOriginale;
  const [a, b] = await Promise.all([chargerImage(projet.photoOriginale), chargerImage(apres)]);
  const h = 1200;
  const wa = Math.round((a.width / a.height) * h);
  const wb = Math.round((b.width / b.height) * h);
  const c = document.createElement('canvas');
  c.width = wa + wb + 24;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FAF8F5';
  ctx.fillRect(0, 0, c.width, h);
  ctx.drawImage(a, 0, 0, wa, h);
  ctx.drawImage(b, wa + 24, 0, wb, h);
  // Badges
  const badge = (txt, x) => {
    ctx.font = '600 28px Inter, sans-serif';
    const w = ctx.measureText(txt).width + 40;
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(x, 28, w, 52);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(txt, x + 20, 64);
  };
  badge('AVANT', 28);
  badge('APRÈS', wa + 52);
  // toDataURL échoue si une image distante n'autorise pas le CORS
  const lien = document.createElement('a');
  lien.download = `${projet.nom.replace(/\s+/g, '-')}-avant-apres.jpg`;
  lien.href = c.toDataURL('image/jpeg', 0.9);
  lien.click();
}
