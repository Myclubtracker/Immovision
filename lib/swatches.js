// Échantillons visuels des travaux : petites images SVG générées (couleur, bois, marbre, carrelage, motifs, icônes).
// echantillon(sw) -> data URL utilisable dans <img src>. Résultats mis en cache.

const S = 120; // taille du carré
const cache = new Map();

export function echantillon(sw) {
  if (!sw) return null;
  const cle = JSON.stringify(sw);
  if (cache.has(cle)) return cache.get(cle);
  const corps = (DESSINS[sw.t] || DESSINS.uni)(sw);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}">${corps}</svg>`;
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  cache.set(cle, url);
  return url;
}

// --- Outils couleur ---
function teinte(hex, k) {
  const n = parseInt((hex || '#888888').slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return `#${[n >> 16, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, '0')).join('')}`;
}
const fond = (c) => `<rect width="${S}" height="${S}" fill="${c}"/>`;

// Générateur pseudo-aléatoire stable (même échantillon à chaque affichage)
function aleatoire(graine) {
  let x = 0;
  for (const ch of String(graine)) x = (x * 31 + ch.charCodeAt(0)) >>> 0;
  return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const DESSINS = {
  // Couleur unie avec léger dégradé de lumière
  uni: ({ c }) =>
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".08"/></linearGradient></defs>${fond(c)}<rect width="${S}" height="${S}" fill="url(#g)"/>`,

  // Bois : planches, larges lames, chevrons, point de Hongrie
  bois: ({ c, m = 'planches' }) => {
    const r = aleatoire(c + m);
    const o = [fond(c)];
    const ligne = teinte(c, -0.25);
    if (m === 'chevrons' || m === 'hongrie') {
      const h = 14;
      for (let y = -20; y < S + 20; y += h) {
        for (let x = 0; x < S; x += 30) {
          const t1 = teinte(c, (r() - 0.5) * 0.18), t2 = teinte(c, (r() - 0.5) * 0.18);
          if (m === 'chevrons') {
            o.push(`<polygon points="${x},${y} ${x + 15},${y + 15} ${x + 15},${y + 15 + h} ${x},${y + h}" fill="${t1}" stroke="${ligne}" stroke-width=".8"/>`);
            o.push(`<polygon points="${x + 15},${y + 15} ${x + 30},${y} ${x + 30},${y + h} ${x + 15},${y + 15 + h}" fill="${t2}" stroke="${ligne}" stroke-width=".8"/>`);
          } else {
            o.push(`<polygon points="${x},${y} ${x + 15},${y + 10} ${x + 15},${y + 10 + h} ${x},${y + h}" fill="${t1}" stroke="${ligne}" stroke-width=".8"/>`);
            o.push(`<polygon points="${x + 15},${y + 10} ${x + 30},${y} ${x + 30},${y + h} ${x + 15},${y + 10 + h}" fill="${t2}" stroke="${ligne}" stroke-width=".8"/>`);
          }
        }
      }
    } else {
      const largeur = m === 'large' ? 30 : m === 'lames' ? 15 : 20;
      for (let x = 0; x < S; x += largeur) {
        let y = -r() * 60;
        while (y < S) {
          const long = 50 + r() * 60;
          o.push(`<rect x="${x}" y="${y}" width="${largeur}" height="${long}" fill="${teinte(c, (r() - 0.5) * 0.2)}" stroke="${ligne}" stroke-width=".8"/>`);
          for (let k = 0; k < 2; k++) {
            const gx = x + 3 + r() * (largeur - 6);
            o.push(`<path d="M${gx} ${y + 4} q ${(r() - 0.5) * 6} ${long / 2} 0 ${long - 8}" stroke="${teinte(c, -0.12)}" stroke-width=".7" fill="none" opacity=".6"/>`);
          }
          y += long;
        }
      }
    }
    return o.join('');
  },

  // Marbre : fond + veines
  marbre: ({ c, v = '#B8B4AE' }) => {
    const r = aleatoire(c + v);
    const o = [fond(c)];
    for (let i = 0; i < 5; i++) {
      let d = `M${-10} ${r() * S}`;
      for (let k = 0; k < 4; k++) d += ` Q ${30 * k + 15 + r() * 10} ${r() * S} ${30 * (k + 1) + r() * 10} ${r() * S}`;
      o.push(`<path d="${d}" stroke="${v}" stroke-width="${0.6 + r() * 1.6}" fill="none" opacity="${0.35 + r() * 0.45}"/>`);
    }
    return o.join('');
  },

  // Béton, enduit, chaux : nuages de matière
  beton: ({ c }) => {
    const r = aleatoire(c);
    const o = [fond(c)];
    for (let i = 0; i < 14; i++) {
      o.push(`<circle cx="${r() * S}" cy="${r() * S}" r="${10 + r() * 30}" fill="${r() > 0.5 ? '#fff' : '#000'}" opacity="${0.03 + r() * 0.05}"/>`);
    }
    for (let i = 0; i < 40; i++) o.push(`<circle cx="${r() * S}" cy="${r() * S}" r=".7" fill="${teinte(c, -0.25)}" opacity=".5"/>`);
    return o.join('');
  },

  // Pierre naturelle : dalles irrégulières
  pierre: ({ c }) => {
    const r = aleatoire(c);
    const o = [fond(teinte(c, -0.2))];
    const rangs = [[0, 38], [40, 36], [78, 42]];
    for (const [y, h] of rangs) {
      let x = -r() * 20;
      while (x < S) {
        const w = 28 + r() * 30;
        o.push(`<rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" rx="3" fill="${teinte(c, (r() - 0.5) * 0.22)}"/>`);
        x += w;
      }
    }
    return o.join('');
  },

  // Terrazzo : fond + éclats colorés
  terrazzo: ({ c }) => {
    const r = aleatoire(c);
    const couleurs = ['#B8674A', '#9CAF94', '#2B2B2B', '#C9B99A', '#8E9EAB', '#E2B8AE'];
    const o = [fond(c)];
    for (let i = 0; i < 70; i++) {
      const x = r() * S, y = r() * S, t = 1.5 + r() * 4;
      o.push(`<polygon points="${x},${y} ${x + t},${y + t * 0.3} ${x + t * 0.6},${y + t}" fill="${couleurs[Math.floor(r() * couleurs.length)]}" opacity=".85"/>`);
    }
    return o.join('');
  },

  // Carrelages : carré, métro, grand format, damier, ciment, tomette, zellige
  carrelage: ({ c, c2 = '#2B2B2B', j = '#CFCAC2', f = 'carre' }) => {
    const r = aleatoire(c + f);
    const o = [fond(j)];
    const tuile = (x, y, w, h, coul) => o.push(`<rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h - 2}" fill="${coul}"/>`);
    if (f === 'metro') {
      for (let y = 0, i = 0; y < S; y += 15, i++) for (let x = i % 2 ? -15 : 0; x < S; x += 30) tuile(x, y, 30, 15, teinte(c, (r() - 0.5) * 0.04));
    } else if (f === 'grand') {
      for (let y = 0; y < S; y += 60) for (let x = 0; x < S; x += 60) tuile(x, y, 60, 60, teinte(c, (r() - 0.5) * 0.06));
    } else if (f === 'damier') {
      for (let y = 0, i = 0; y < S; y += 30, i++) for (let x = 0, k = 0; x < S; x += 30, k++) tuile(x, y, 30, 30, (i + k) % 2 ? c2 : c);
    } else if (f === 'ciment') {
      for (let y = 0; y < S; y += 40) {
        for (let x = 0; x < S; x += 40) {
          tuile(x, y, 40, 40, c);
          o.push(`<path d="M${x + 20} ${y + 4} L${x + 36} ${y + 20} L${x + 20} ${y + 36} L${x + 4} ${y + 20}Z" fill="${c2}"/>`);
          o.push(`<circle cx="${x + 20}" cy="${y + 20}" r="5" fill="${c}"/>`);
        }
      }
    } else if (f === 'tomette') {
      const R = 13, w = R * Math.sqrt(3);
      for (let y = 0, i = 0; y < S + R; y += R * 1.5, i++) {
        for (let x = i % 2 ? w / 2 : 0; x < S + w; x += w) {
          const pts = [0, 1, 2, 3, 4, 5].map((k) => {
            const a = (Math.PI / 3) * k + Math.PI / 6;
            return `${x + (R - 1) * Math.cos(a)},${y + (R - 1) * Math.sin(a)}`;
          }).join(' ');
          o.push(`<polygon points="${pts}" fill="${teinte(c, (r() - 0.5) * 0.16)}"/>`);
        }
      }
    } else if (f === 'zellige') {
      for (let y = 0; y < S; y += 20) for (let x = 0; x < S; x += 20) {
        o.push(`<rect x="${x + 1}" y="${y + 1}" width="18" height="18" rx="1.5" fill="${teinte(c, (r() - 0.5) * 0.22)}"/>`);
        o.push(`<rect x="${x + 3}" y="${y + 3}" width="7" height="5" fill="#fff" opacity="${0.1 + r() * 0.2}"/>`);
      }
    } else {
      for (let y = 0; y < S; y += 30) for (let x = 0; x < S; x += 30) tuile(x, y, 30, 30, c);
    }
    return o.join('');
  },

  // Briques
  brique: ({ c, j = '#D8CFC2' }) => {
    const r = aleatoire(c);
    const o = [fond(j)];
    for (let y = 0, i = 0; y < S; y += 14, i++) {
      for (let x = i % 2 ? -14 : 0; x < S; x += 28) {
        o.push(`<rect x="${x + 1}" y="${y + 1}" width="26" height="12" rx="1" fill="${teinte(c, (r() - 0.5) * 0.22)}"/>`);
      }
    }
    return o.join('');
  },

  // Tasseaux verticaux
  tasseaux: ({ c }) => {
    const o = [fond(teinte(c, -0.45))];
    for (let x = 2; x < S; x += 12) o.push(`<rect x="${x}" y="0" width="8" height="${S}" fill="${c}"/><rect x="${x}" y="0" width="2" height="${S}" fill="#fff" opacity=".15"/>`);
    return o.join('');
  },

  // Lambris (lames verticales jointives)
  lambris: ({ c }) => {
    const o = [fond(c)];
    for (let x = 0; x < S; x += 15) o.push(`<line x1="${x}" y1="0" x2="${x}" y2="${S}" stroke="${teinte(c, -0.18)}" stroke-width="1.5"/>`);
    return o.join('');
  },

  // Boiseries moulurées
  boiseries: ({ c }) => {
    const ombre = teinte(c, -0.12);
    return `${fond(c)}<rect x="12" y="12" width="96" height="44" fill="none" stroke="${ombre}" stroke-width="3"/><rect x="16" y="16" width="88" height="36" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/><rect x="12" y="66" width="96" height="42" fill="none" stroke="${ombre}" stroke-width="3"/><rect x="16" y="70" width="88" height="34" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/>`;
  },

  // Textiles : moquette, sisal
  textile: ({ c, m }) => {
    const r = aleatoire(c + m);
    const o = [fond(c)];
    if (m === 'sisal') {
      for (let y = 0; y < S; y += 6) for (let x = 0; x < S; x += 6) {
        o.push(`<rect x="${x}" y="${y}" width="6" height="3" fill="${teinte(c, ((x + y) / 6) % 2 ? -0.1 : 0.05)}"/>`);
      }
    } else {
      for (let i = 0; i < 260; i++) o.push(`<circle cx="${r() * S}" cy="${r() * S}" r=".8" fill="${teinte(c, (r() - 0.5) * 0.3)}"/>`);
    }
    return o.join('');
  },

  // Papiers peints
  papier: ({ m, c, c2 }) => {
    const o = [fond(c)];
    if (m === 'jungle') {
      const feuille = (x, y, a, s) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0 C-10 -14 -6 -34 0 -44 C6 -34 10 -14 0 0Z" fill="${c2}"/><path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0 L0 -42" stroke="${c}" stroke-width="1" opacity=".6"/>`;
      o.push(feuille(25, 60, -30, 1), feuille(70, 40, 20, 0.9), feuille(100, 100, -10, 1.1), feuille(40, 115, 35, 0.8), feuille(95, 20, 60, 0.7));
    } else if (m === 'geo') {
      for (let y = 0; y < S; y += 30) for (let x = 0; x < S; x += 30) o.push(`<path d="M${x} ${y + 15} L${x + 15} ${y} L${x + 30} ${y + 15} L${x + 15} ${y + 30}Z" fill="none" stroke="${c2}" stroke-width="2"/>`);
    } else if (m === 'floral') {
      const fleur = (x, y) => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - 7}" rx="4" ry="7" transform="rotate(${a} ${x} ${y})" fill="${c2}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="3" fill="#E9C46A"/>`;
      o.push(fleur(30, 30), fleur(90, 40), fleur(55, 85), fleur(105, 105), fleur(15, 100));
      o.push(`<path d="M30 40 q 10 25 25 35 M90 50 q -10 20 -30 30" stroke="#7A8F6A" stroke-width="1.5" fill="none"/>`);
    } else if (m === 'rayures') {
      for (let x = 0; x < S; x += 16) o.push(`<rect x="${x}" y="0" width="6" height="${S}" fill="${c2}" opacity=".7"/>`);
    } else if (m === 'jouy') {
      o.push(`<g stroke="${c2}" fill="none" stroke-width="1.3"><path d="M15 80 q 15 -30 30 0 q 10 -20 20 0"/><circle cx="35" cy="40" r="10"/><path d="M35 50 v 18 M70 30 l 10 -15 l 10 15 z M80 30 v 20 M95 95 q 10 -15 20 0"/><path d="M10 110 q 20 -10 40 0 t 40 0"/></g>`);
    } else if (m === 'artdeco') {
      for (let y = 0, i = 0; y < S + 20; y += 20, i++) for (let x = i % 2 ? -20 : 0; x < S + 20; x += 40) {
        o.push(`<path d="M${x} ${y + 20} A20 20 0 0 1 ${x + 40} ${y + 20}" fill="none" stroke="${c2}" stroke-width="1.5"/><path d="M${x + 8} ${y + 20} A12 12 0 0 1 ${x + 32} ${y + 20}" fill="none" stroke="${c2}" stroke-width="1"/>`);
      }
    } else if (m === 'panorama') {
      o.push(`<path d="M0 70 Q 30 40 60 65 T 120 55 V120 H0Z" fill="${c2}" opacity=".55"/><path d="M0 90 Q 40 70 80 88 T 120 80 V120 H0Z" fill="${teinte(c2, -0.25)}" opacity=".7"/><circle cx="90" cy="30" r="10" fill="#fff" opacity=".6"/>`);
    }
    return o.join('');
  },

  // Façade de cuisine
  facade: ({ c }) => {
    const ombre = teinte(c, -0.18);
    const o = [fond(teinte(c, -0.06))];
    for (const [x, y, w, h] of [[6, 6, 52, 52], [62, 6, 52, 52], [6, 62, 52, 52], [62, 62, 52, 52]]) {
      o.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${ombre}" stroke-width="1"/>`);
      o.push(`<rect x="${x + w / 2 - 8}" y="${y + 6}" width="16" height="3" rx="1.5" fill="#B9975B"/>`);
    }
    return o.join('');
  },

  // Icônes (éléments de travaux sans matière)
  icone: ({ i, c = '#2B2B2B' }) => `${fond('#F1ECE6')}${(ICONES[i] || ICONES.defaut)(c)}`,
};

const trait = (d, c, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ICONES = {
  poutres: (c) => `<rect x="0" y="0" width="120" height="120" fill="#F7F6F3"/>${[14, 50, 86].map((y) => `<rect x="0" y="${y}" width="120" height="20" fill="${c}"/><rect x="0" y="${y + 16}" width="120" height="4" fill="#000" opacity=".2"/>`).join('')}`,
  led: (c) => `<rect x="10" y="30" width="100" height="14" fill="#E8E3DA"/><rect x="10" y="44" width="100" height="5" fill="${c}"/><rect x="10" y="49" width="100" height="40" fill="${c}" opacity=".35"/>`,
  rosace: (c) => `<rect x="0" y="0" width="120" height="120" fill="${c}"/><circle cx="60" cy="60" r="30" fill="none" stroke="#C9BFAF" stroke-width="3"/><circle cx="60" cy="60" r="18" fill="none" stroke="#C9BFAF" stroke-width="2"/><rect x="8" y="8" width="104" height="104" fill="none" stroke="#C9BFAF" stroke-width="3"/>`,
  chassis: (c) => `<rect x="28" y="18" width="64" height="84" fill="#CFE0EA"/><rect x="28" y="18" width="64" height="84" fill="none" stroke="${c}" stroke-width="7"/><line x1="60" y1="18" x2="60" y2="102" stroke="${c}" stroke-width="5"/><line x1="28" y1="60" x2="92" y2="60" stroke="${c}" stroke-width="4"/>`,
  agrandir: (c) => `<rect x="40" y="40" width="40" height="40" fill="#CFE0EA" stroke="#555" stroke-width="3"/>${trait('M20 20 L36 36 M20 20 h12 M20 20 v12 M100 100 L84 84 M100 100 h-12 M100 100 v-12', c)}`,
  baie: (c) => `<rect x="14" y="16" width="92" height="94" fill="#CFE0EA"/><rect x="14" y="16" width="92" height="94" fill="none" stroke="${c}" stroke-width="6"/><line x1="44" y1="16" x2="44" y2="110" stroke="${c}" stroke-width="4"/><line x1="76" y1="16" x2="76" y2="110" stroke="${c}" stroke-width="4"/>`,
  portefenetre: (c) => `<rect x="32" y="14" width="56" height="96" fill="#CFE0EA" stroke="${c === '#F4F2EE' ? '#BDB7AD' : c}" stroke-width="6"/><line x1="60" y1="14" x2="60" y2="110" stroke="#BDB7AD" stroke-width="4"/><circle cx="54" cy="64" r="3" fill="#B9975B"/><circle cx="66" cy="64" r="3" fill="#B9975B"/>`,
  arche: (c) => `<path d="M30 108 V50 A30 30 0 0 1 90 50 V108Z" fill="#CFE0EA" stroke="${c}" stroke-width="6"/><line x1="60" y1="20" x2="60" y2="108" stroke="${c}" stroke-width="4"/>`,
  velux: (c) => `<polygon points="20,80 50,30 100,30 70,80" fill="#CFE0EA" stroke="${c}" stroke-width="6"/>`,
  volets: (c) => `<rect x="40" y="20" width="40" height="80" fill="#CFE0EA" stroke="#999" stroke-width="2"/>${[14, 82].map((x) => `<rect x="${x}" y="20" width="24" height="80" fill="${c}" stroke="#8A8A8A" stroke-width="1"/>${[30, 42, 54, 66, 78, 90].map((y) => `<line x1="${x + 3}" y1="${y}" x2="${x + 21}" y2="${y}" stroke="#000" stroke-opacity=".2" stroke-width="2"/>`).join('')}`).join('')}`,
  rideaux: (c) => `<rect x="10" y="16" width="100" height="4" fill="#2B2B2B"/><path d="M14 20 q 6 45 -2 90 h 34 q -10 -45 0 -90Z" fill="${c}" stroke="#000" stroke-opacity=".12"/><path d="M106 20 q -6 45 2 90 h -34 q 10 -45 0 -90Z" fill="${c}" stroke="#000" stroke-opacity=".12"/>`,
  stores: (c) => `<rect x="20" y="16" width="80" height="88" fill="#CFE0EA"/>${Array.from({ length: 11 }, (_, k) => `<rect x="20" y="${18 + k * 8}" width="80" height="5" fill="${c}"/>`).join('')}`,
  porte: (c) => `<rect x="36" y="10" width="48" height="100" fill="${c}" stroke="#000" stroke-opacity=".25" stroke-width="2"/><rect x="42" y="18" width="36" height="36" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="2"/><rect x="42" y="62" width="36" height="40" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="2"/><circle cx="76" cy="60" r="3" fill="#B9975B"/>`,
  grange: (c) => `<rect x="10" y="14" width="100" height="4" fill="#1F1F1F"/><rect x="30" y="18" width="60" height="92" fill="${c}"/>${trait('M30 18 L90 110 M90 18 L30 110', '#000', 3).replace('stroke="#000"', 'stroke="#000" stroke-opacity=".25"')}<rect x="30" y="18" width="60" height="92" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="3"/>`,
  verriere: (c) => `<rect x="14" y="14" width="92" height="92" fill="#DCE7EA" opacity=".8"/><rect x="14" y="14" width="92" height="92" fill="none" stroke="${c}" stroke-width="6"/>${[37, 60, 83].map((x) => `<line x1="${x}" y1="14" x2="${x}" y2="106" stroke="${c}" stroke-width="4"/>`).join('')}<line x1="14" y1="60" x2="106" y2="60" stroke="${c}" stroke-width="4"/>`,
  plinthe: (c) => `<rect x="0" y="0" width="120" height="84" fill="#E9E4DC"/><rect x="0" y="84" width="120" height="22" fill="${c}" stroke="#000" stroke-opacity=".15"/><rect x="0" y="106" width="120" height="14" fill="#C9A274"/>`,
  biblio: (c) => `<rect x="16" y="10" width="88" height="100" fill="${c}" stroke="#000" stroke-opacity=".2" stroke-width="2"/>${[34, 58, 82].map((y) => `<line x1="16" y1="${y}" x2="104" y2="${y}" stroke="#000" stroke-opacity=".2" stroke-width="2"/>`).join('')}${[[22, 18, '#B8674A'], [30, 20, '#5F7559'], [40, 16, '#2B2B2B'], [62, 44, '#C9B99A'], [72, 42, '#3E5A7A'], [26, 66, '#B9975B'], [80, 64, '#9CAF94']].map(([x, y, col]) => `<rect x="${x}" y="${y}" width="7" height="${32 - (y % 10)}" fill="${col}"/>`).join('')}`,
  radiateur: (c) => `${Array.from({ length: 6 }, (_, k) => `<rect x="${28 + k * 11}" y="14" width="7" height="92" rx="3" fill="${c}"/>`).join('')}<rect x="26" y="20" width="68" height="4" fill="${c}"/><rect x="26" y="96" width="68" height="4" fill="${c}"/>`,
  dome: (c) => `<line x1="60" y1="0" x2="60" y2="40" stroke="#2B2B2B" stroke-width="2"/><path d="M24 80 Q 60 20 96 80Z" fill="${c}"/><ellipse cx="60" cy="80" rx="36" ry="6" fill="#FFF1CF"/><circle cx="60" cy="96" r="26" fill="#FFF1CF" opacity=".4"/>`,
  globe: (c) => `<line x1="60" y1="0" x2="60" y2="34" stroke="#2B2B2B" stroke-width="2"/><circle cx="60" cy="66" r="32" fill="${c}" stroke="#000" stroke-opacity=".08"/><circle cx="50" cy="56" r="10" fill="#fff" opacity=".6"/>`,
  cloche: (c) => `<line x1="60" y1="0" x2="60" y2="40" stroke="#2B2B2B" stroke-width="2"/><path d="M40 40 h40 l14 46 h-68Z" fill="${c}"/><ellipse cx="60" cy="86" rx="34" ry="5" fill="#FFF1CF"/>`,
  lustre: (c) => `<line x1="60" y1="0" x2="60" y2="30" stroke="#B9975B" stroke-width="2"/><path d="M30 50 Q 60 70 90 50" stroke="#B9975B" stroke-width="3" fill="none"/>${[30, 45, 60, 75, 90].map((x, k) => `<line x1="${x}" y1="${50 + (k % 2) * 6}" x2="${x}" y2="${80 + (k % 2) * 8}" stroke="${c}" stroke-width="2"/><path d="M${x} ${80 + (k % 2) * 8} l-4 8 l4 8 l4 -8z" fill="${c}" stroke="#AAA" stroke-width=".8"/>`).join('')}`,
  spots: (c) => `<rect x="0" y="0" width="120" height="120" fill="#F7F6F3"/>${[[30, 30], [90, 30], [30, 90], [90, 90], [60, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="14" fill="${c}" opacity=".45"/><circle cx="${x}" cy="${y}" r="7" fill="#fff" stroke="#BBB"/>`).join('')}`,
  rail: (c) => `<rect x="10" y="20" width="100" height="6" fill="${c}"/>${[30, 60, 90].map((x) => `<line x1="${x}" y1="26" x2="${x}" y2="40" stroke="${c}" stroke-width="3"/><rect x="${x - 8}" y="40" width="16" height="22" rx="3" fill="${c}" transform="rotate(${x === 60 ? 0 : x < 60 ? 15 : -15} ${x} 40)"/>`).join('')}`,
  arc: (c) => `<path d="M90 112 V44 Q 90 14 52 20" stroke="${c}" stroke-width="4" fill="none"/><path d="M32 42 Q 50 14 68 42Z" fill="${c}"/><ellipse cx="90" cy="112" rx="16" ry="4" fill="${c}"/><circle cx="50" cy="58" r="20" fill="#FFF1CF" opacity=".5"/>`,
  applique: (c) => `<rect x="54" y="40" width="12" height="40" rx="3" fill="${c}"/><path d="M42 30 h36 l-8 20 h-20Z" fill="#F3EFE6" stroke="${c}" stroke-width="2"/><circle cx="60" cy="40" r="30" fill="#FFF1CF" opacity=".35"/>`,
  hotte: (c) => `<rect x="44" y="0" width="32" height="50" fill="${c}"/><polygon points="20,50 100,50 90,74 30,74" fill="${c}"/><rect x="10" y="98" width="100" height="10" fill="#C9C1B6"/>`,
  robinet: (c) => trait('M40 100 V50 Q 40 26 64 26 H80 V44', c, 8) + `<rect x="30" y="98" width="20" height="8" rx="2" fill="${c}"/><rect x="74" y="44" width="12" height="6" fill="${c}"/>`,
  etageres: (c) => `<rect x="0" y="0" width="120" height="120" fill="#EEE9E1"/>${[40, 80].map((y) => `<rect x="10" y="${y}" width="100" height="7" fill="${c}"/><rect x="20" y="${y - 22}" width="14" height="22" fill="#F3F0EA" stroke="#BBB"/><rect x="40" y="${y - 16}" width="18" height="16" rx="8" fill="#9CAF94"/><rect x="70" y="${y - 26}" width="10" height="26" fill="#B8674A"/>`).join('')}`,
  douche: (c) => `<rect x="20" y="10" width="80" height="100" fill="#E8EEF0"/><rect x="58" y="10" width="42" height="100" fill="#DCE7EA" opacity=".7" stroke="${c}" stroke-width="4"/><path d="M34 22 h16 v6" stroke="#B9975B" stroke-width="4" fill="none"/>${[36, 42, 48].map((x) => `<line x1="${x}" y1="34" x2="${x - 2}" y2="54" stroke="#9AB" stroke-width="1.5"/>`).join('')}`,
  baignoire: (c) => `<path d="M14 54 H106 Q 104 96 76 98 H44 Q 16 96 14 54Z" fill="${c}" stroke="#000" stroke-opacity=".18" stroke-width="2"/><rect x="34" y="98" width="6" height="10" fill="#B9975B"/><rect x="80" y="98" width="6" height="10" fill="#B9975B"/>`,
  vasque: (c) => `<rect x="20" y="64" width="80" height="44" fill="${c}"/><ellipse cx="60" cy="58" rx="26" ry="10" fill="#F4F2EE" stroke="#BBB"/>${trait('M60 48 V30 h10', '#2B2B2B', 3)}`,
  miroir: (c) => `<circle cx="60" cy="60" r="44" fill="${c}"/><circle cx="60" cy="60" r="38" fill="#E3EBEE"/><path d="M40 44 L52 32" stroke="#fff" stroke-width="4" opacity=".7"/>`,
  cloison: (c) => `<rect x="20" y="10" width="20" height="100" fill="#D6D0C6"/><rect x="80" y="10" width="20" height="100" fill="#D6D0C6" stroke="${c}" stroke-dasharray="6 5" stroke-width="2" fill-opacity=".3"/>${trait('M86 40 l8 8 m0 -8 l-8 8', '#9B2C2C', 3)}`,
  ouvrir: (c) => `<rect x="10" y="60" width="44" height="48" fill="#F4F2EE" stroke="#BBB"/><rect x="66" y="74" width="44" height="34" fill="#C9A274"/>${trait('M54 40 h12 m-4 -4 l4 4 l-4 4', c, 3)}`,
  ilot: (c) => `<rect x="18" y="56" width="84" height="12" fill="#F2F0EC" stroke="#BBB"/><rect x="24" y="68" width="72" height="40" fill="${c}"/>${[38, 82].map((x) => `<rect x="${x - 6}" y="74" width="12" height="4" fill="#2B2B2B"/><line x1="${x}" y1="78" x2="${x}" y2="108" stroke="#2B2B2B" stroke-width="2"/>`).join('')}`,
  cuisine: (c) => `<rect x="10" y="16" width="100" height="30" fill="${c}" stroke="#BBB"/><rect x="10" y="66" width="100" height="10" fill="#C9C1B6"/><rect x="10" y="76" width="100" height="34" fill="${c}" stroke="#BBB"/>${[35, 60, 85].map((x) => `<line x1="${x}" y1="76" x2="${x}" y2="110" stroke="#BBB"/><line x1="${x}" y1="16" x2="${x}" y2="46" stroke="#BBB"/>`).join('')}`,
  cheminee: (c) => `<rect x="14" y="30" width="92" height="14" fill="${c}" stroke="#C9BFAF"/><rect x="22" y="44" width="76" height="66" fill="${c}" stroke="#C9BFAF"/><path d="M40 110 V70 Q 60 54 80 70 V110Z" fill="#2B2B2B"/><path d="M52 104 q 8 -22 16 0" fill="#E9A23B"/>`,
  defaut: (c) => `<circle cx="60" cy="60" r="30" fill="${c}"/>`,
};
