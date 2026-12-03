// Exports client sans librairie : PDF A4 via impression navigateur, JPG avant/après via canvas.
import { calculerBudget, formatPrix, getTravauxOption, UNITES, PIECES } from './config';
import { getProduit, totalMeubles } from './catalog';
import { chargerImage } from './image';

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function versionActive(projet) {
  return projet.versionsIA.find((v) => v.id === projet.versionActive) || projet.versionsIA.at(-1) || null;
}

// Ouvre une page A4 chic et lance l'impression (Enregistrer en PDF)
export function exporterPdf(projet) {
  const apres = versionActive(projet)?.url;
  const b = calculerBudget({
    modifications: projet.modifications,
    totalMeubles: totalMeubles(projet.meublesSelectionnes),
    margePct: projet.budget?.margePct,
  });
  const piece = PIECES.find((p) => p.id === projet.typePiece)?.label || '';

  const travaux = projet.modifications.map((m) => {
    const o = getTravauxOption(m.id);
    if (!o) return '';
    const q = o.unite === 'forfait' ? 'forfait' : `${m.qte} ${UNITES[o.unite]}`;
    return `<tr><td>${esc(o.label)}</td><td>${q}</td><td class="p">${formatPrix(o.prix * m.qte)}</td></tr>`;
  }).join('');

  const meubles = projet.meublesSelectionnes.map((m) => {
    const p = getProduit(m.id);
    if (!p) return '';
    return `<tr><td>${esc(p.nom)}<br><a href="${esc(p.lien_produit)}">${esc(p.marque)} · ${esc(p.lien_produit)}</a></td><td>${m.qte || 1}</td><td class="p">${formatPrix(p.prix * (m.qte || 1))}</td></tr>`;
  }).join('');

  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${esc(projet.nom)} — ImmoVision</title>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600&family=Inter:wght@300;400;600&display=swap" rel="stylesheet">
<style>
@page{size:A4;margin:14mm}
*{box-sizing:border-box}body{font-family:Inter,system-ui,sans-serif;font-weight:300;color:#1A1A1A;margin:0;font-size:10.5pt}
h1,h2{font-family:'Playfair Display',Georgia,serif;font-weight:400;margin:0}
.top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1px solid #C9B99A;padding-bottom:8px}
.logo{font-family:'Playfair Display',serif;color:#B9975B;font-size:22pt}
.photos{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0}
.photos figure{margin:0}.photos img{width:100%;height:62mm;object-fit:cover;border-radius:8px;background:#F1ECE6}
figcaption{font-size:8pt;letter-spacing:.18em;color:#8A8A8A;margin-top:4px}
h2{font-size:14pt;margin:14px 0 6px}
table{width:100%;border-collapse:collapse}td{padding:5px 0;border-bottom:1px solid #E8E0D5;vertical-align:top}
td:nth-child(2){width:22mm;color:#8A8A8A}.p{text-align:right;font-weight:600;color:#B9975B;width:28mm}
a{color:#8A8A8A;font-size:8pt;text-decoration:none;word-break:break-all}
.tot{margin-top:14px;background:#F1ECE6;border-radius:10px;padding:12px 14px}
.tot div{display:flex;justify-content:space-between;padding:2px 0}
.big{font-family:'Playfair Display',serif;font-size:18pt;color:#B9975B}
.mention{margin-top:16px;font-size:8pt;color:#8A8A8A;text-align:center}
</style></head><body>
<div class="top"><div><span class="logo">ImmoVision</span></div><div style="text-align:right"><h1 style="font-size:15pt">${esc(projet.nom)}</h1><span style="color:#8A8A8A">${esc(piece)} · ${new Date().toLocaleDateString('fr-BE')}</span></div></div>
<div class="photos">
<figure><img src="${esc(projet.photoOriginale || '')}"><figcaption>AVANT</figcaption></figure>
<figure><img src="${esc(apres || projet.photoOriginale || '')}"><figcaption>APRÈS</figcaption></figure>
</div>
${travaux ? `<h2>Travaux</h2><table>${travaux}</table>` : ''}
${meubles ? `<h2>Mobilier</h2><table>${meubles}</table>` : ''}
<div class="tot">
<div><span>Travaux</span><b>${formatPrix(b.travaux)}</b></div>
<div><span>Mobilier</span><b>${formatPrix(b.meubles)}</b></div>
${b.marge > 0 ? `<div><span>Frais agence (${projet.budget.margePct} %)</span><b>${formatPrix(b.marge)}</b></div>` : ''}
<div style="margin-top:6px"><span class="big">Budget total</span><span class="big">${formatPrix(b.total)}</span></div>
</div>
<p class="mention">Visualisation IA non contractuelle. Prix indicatifs, susceptibles d'évoluer.</p>
<script>window.onload=()=>setTimeout(()=>window.print(),400)</script>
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
