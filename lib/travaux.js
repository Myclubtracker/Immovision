// Catalogue des travaux : couleurs, textures, matériaux (outil de présentation, sans prix).
// Chaque option : id, label (FR), prompt (EN pour l'IA), sw = description de l'échantillon visuel (voir lib/swatches.js).
// Exclusivité : une section "exclusif" n'autorise qu'un choix à la fois (ex. une seule couleur de murs).
// Les anciens identifiants sont conservés pour les projets existants.

// --- Fabriques ---
const peinture = (id, label, hex, en) => ({ id, label, hex, sw: { t: 'uni', c: hex }, prompt: `walls painted ${en} (${hex}), matte finish` });
const accent = (id, label, sw, en) => ({ id, label, sw, prompt: `one single accent wall finished with ${en}, other walls unchanged` });
const mur = (id, label, sw, en) => ({ id, label, sw, prompt: `walls finished with ${en}` });
const sol = (id, label, sw, en) => ({ id, label, sw, prompt: `${en} flooring` });
const opt = (id, label, sw, prompt) => ({ id, label, sw, prompt });
const ic = (i, c) => ({ t: 'icone', i, c });
// Ouverture : modifie la structure (fenêtre plus grande, baie…) -> le prompt autorise ce changement
const ouv = (id, label, sw, prompt) => ({ ...opt(id, label, sw, prompt), structure: true });

const BOIS = {
  clair: '#D9B98E', naturel: '#C49A6C', miel: '#C8914F', blanchi: '#E3D3BC', fume: '#8A6A4E',
  fonce: '#5E4130', noyer: '#6A4A33', bambou: '#D8BE86', gris: '#A9A196',
};

// --- Catalogue ---
export const TRAVAUX = [
  {
    id: 'murs', label: 'Murs', note: 'Clique sur la photo pour choisir le mur, ou « Passer » pour tous les murs',
    sections: [
      {
        id: 'blancs', label: 'Peinture · Blancs', exclusif: 'murs',
        options: [
          peinture('murs-blanc-pur', 'Blanc pur', '#FBFBF9', 'pure white'),
          peinture('murs-blanc-casse', 'Blanc cassé', '#F5F0E8', 'warm off-white'),
          peinture('murs-blanc-coquille', 'Blanc coquille', '#F3EEE3', 'eggshell white'),
          peinture('murs-blanc-craie', 'Blanc craie', '#EEEBE3', 'chalk white'),
          peinture('murs-blanc-lin', 'Blanc lin', '#EFE8DC', 'linen white'),
          peinture('murs-ivoire', 'Ivoire', '#F4EDDC', 'ivory'),
          peinture('murs-blanc-perle', 'Blanc perle', '#ECEAE5', 'pearl white'),
          peinture('murs-blanc-nuage', 'Blanc nuage', '#E9E7E1', 'soft cloud white'),
        ],
      },
      {
        id: 'beiges', label: 'Peinture · Beiges & taupes', exclusif: 'murs',
        options: [
          peinture('murs-beige-lin', 'Beige lin', '#E6DCCB', 'soft linen beige'),
          peinture('murs-sable', 'Sable', '#DCCDB2', 'sand beige'),
          peinture('murs-cachemire', 'Cachemire', '#D9C7B0', 'cashmere beige'),
          peinture('murs-lin-naturel', 'Lin naturel', '#D8CCB8', 'natural linen'),
          peinture('murs-grege', 'Grège', '#CFC5B6', 'greige'),
          peinture('murs-mastic', 'Mastic', '#C8B79E', 'putty beige'),
          peinture('murs-taupe-clair', 'Taupe clair', '#B9AB9A', 'light taupe'),
          peinture('murs-taupe', 'Taupe', '#9C8B7A', 'taupe'),
        ],
      },
      {
        id: 'gris', label: 'Peinture · Gris', exclusif: 'murs',
        options: [
          peinture('murs-gris-perle', 'Gris perle', '#D9D7D3', 'pearl grey'),
          peinture('murs-gris-clair', 'Gris clair', '#CFCECB', 'light grey'),
          peinture('murs-gris-galet', 'Gris galet', '#B8B5AE', 'pebble grey'),
          peinture('murs-gris-tourterelle', 'Gris tourterelle', '#A8A096', 'dove grey'),
          peinture('murs-gris-bleute', 'Gris bleuté', '#A9B2B8', 'blue grey'),
          peinture('murs-gris-souris', 'Gris souris', '#8F8D88', 'mid grey'),
          peinture('murs-gris-ardoise', 'Gris ardoise', '#6B6E70', 'slate grey'),
          peinture('murs-anthracite', 'Anthracite', '#3E4144', 'anthracite grey'),
        ],
      },
      {
        id: 'terres', label: 'Peinture · Terres & ocres', exclusif: 'murs',
        options: [
          peinture('murs-rose-terre', 'Rose terre', '#C99A86', 'earthy pink'),
          peinture('murs-argile', 'Argile', '#C58B6E', 'clay'),
          peinture('murs-terracotta', 'Terracotta', '#B8674A', 'terracotta'),
          peinture('murs-caramel', 'Caramel', '#B9814F', 'caramel'),
          peinture('murs-ocre-rouge', 'Ocre rouge', '#A65D3F', 'red ochre'),
          peinture('murs-rouge-brique', 'Rouge brique', '#9C4A36', 'brick red'),
          peinture('murs-jaune-paille', 'Jaune paille', '#E9D9A6', 'straw yellow'),
          peinture('murs-ocre-jaune', 'Ocre jaune', '#C79A4A', 'yellow ochre'),
          peinture('murs-moutarde', 'Moutarde', '#C69D3B', 'mustard yellow'),
        ],
      },
      {
        id: 'verts', label: 'Peinture · Verts', exclusif: 'murs',
        options: [
          peinture('murs-vert-tilleul', 'Vert tilleul', '#D2D7A7', 'pale lime blossom green'),
          peinture('murs-vert-amande', 'Vert amande', '#C4CFB0', 'almond green'),
          peinture('murs-celadon', 'Céladon', '#B4C8B5', 'celadon green'),
          peinture('murs-vert-sauge', 'Vert sauge', '#9CAF94', 'sage green'),
          peinture('murs-eucalyptus', 'Eucalyptus', '#8FA39A', 'eucalyptus green'),
          peinture('murs-vert-olive', 'Vert olive', '#7D7F52', 'olive green'),
          peinture('murs-kaki', 'Kaki', '#6F6B4B', 'khaki green'),
          peinture('murs-vert-bouteille', 'Vert bouteille', '#2F4A3A', 'bottle green'),
          peinture('murs-vert-foret', 'Vert forêt', '#2C3B2F', 'deep forest green'),
        ],
      },
      {
        id: 'bleus', label: 'Peinture · Bleus', exclusif: 'murs',
        options: [
          peinture('murs-bleu-ciel', 'Bleu ciel pâle', '#C9D8E2', 'pale sky blue'),
          peinture('murs-bleu-lavande', 'Bleu lavande', '#B7BFD6', 'lavender blue'),
          peinture('murs-bleu-gris', 'Bleu gris', '#8E9EAB', 'greyish blue'),
          peinture('murs-bleu-orage', 'Bleu orage', '#4E5D6C', 'stormy blue'),
          peinture('murs-bleu-canard', 'Bleu canard', '#1F5B63', 'teal duck blue'),
          peinture('murs-bleu-petrole', 'Bleu pétrole', '#24525B', 'petrol blue'),
          peinture('murs-bleu-marine', 'Bleu marine', '#1E2B4A', 'navy blue'),
          peinture('murs-bleu-nuit', 'Bleu nuit', '#1F2A44', 'deep midnight blue'),
        ],
      },
      {
        id: 'roses', label: 'Peinture · Roses, rouges & foncés', exclusif: 'murs',
        options: [
          peinture('murs-rose-poudre', 'Rose poudré', '#E6C9C0', 'powder pink'),
          peinture('murs-rose-blush', 'Rose blush', '#E2B8AE', 'blush pink'),
          peinture('murs-vieux-rose', 'Vieux rose', '#C08E8A', 'dusty rose'),
          peinture('murs-prune', 'Prune', '#5B3A4A', 'plum'),
          peinture('murs-bordeaux', 'Bordeaux', '#5C1F2B', 'burgundy'),
          peinture('murs-chocolat', 'Brun chocolat', '#4A3328', 'chocolate brown'),
          peinture('murs-noir-charbon', 'Noir charbon', '#2A2A2A', 'charcoal black'),
          peinture('murs-noir', 'Noir profond', '#1E1E1E', 'deep matte black'),
        ],
      },
      {
        id: 'papiers', label: 'Papiers peints', exclusif: 'murs',
        options: [
          mur('murs-pp-jungle', 'Jungle tropicale', { t: 'papier', m: 'jungle', c: '#E6E2D3', c2: '#5D7A55' }, 'tropical jungle leaf wallpaper'),
          mur('murs-pp-geometrique', 'Géométrique', { t: 'papier', m: 'geo', c: '#EFE9DF', c2: '#C9B99A' }, 'elegant geometric pattern wallpaper'),
          mur('murs-pp-floral', 'Floral anglais', { t: 'papier', m: 'floral', c: '#F1ECE3', c2: '#B9707A' }, 'english floral wallpaper'),
          mur('murs-pp-rayures', 'Rayures fines', { t: 'papier', m: 'rayures', c: '#F2EEE6', c2: '#A7B4A2' }, 'fine vertical stripe wallpaper'),
          mur('murs-pp-toile-jouy', 'Toile de Jouy', { t: 'papier', m: 'jouy', c: '#F3EFE6', c2: '#3E5A7A' }, 'toile de Jouy wallpaper'),
          mur('murs-pp-art-deco', 'Art déco doré', { t: 'papier', m: 'artdeco', c: '#1F2A2E', c2: '#B9975B' }, 'dark art deco wallpaper with gold fan pattern'),
          mur('murs-pp-panoramique', 'Panoramique paysage', { t: 'papier', m: 'panorama', c: '#DCE3DC', c2: '#8FA39A' }, 'panoramic misty landscape mural wallpaper'),
          mur('murs-pp-palmes', 'Palmes beiges', { t: 'papier', m: 'jungle', c: '#EFE7D8', c2: '#C8B391' }, 'soft beige palm leaf wallpaper'),
        ],
      },
      {
        id: 'enduits', label: 'Enduits & effets matière', exclusif: 'murs',
        options: [
          mur('murs-enduit-beton', 'Enduit béton', { t: 'beton', c: '#B8B4AD' }, 'smooth grey concrete-effect plaster'),
          mur('murs-beton-cire-clair', 'Béton ciré clair', { t: 'beton', c: '#D8D3CA' }, 'light polished concrete plaster'),
          mur('murs-chaux', 'Badigeon à la chaux', { t: 'beton', c: '#E7DFD1' }, 'warm textured limewash'),
          mur('murs-tadelakt', 'Tadelakt', { t: 'beton', c: '#D9B99A' }, 'polished tadelakt plaster in warm sand'),
          mur('murs-stuc-venitien', 'Stuc vénitien', { t: 'marbre', c: '#E9E3D8', v: '#C9BFAF' }, 'venetian stucco plaster with subtle marble effect'),
        ],
      },
      {
        id: 'bois-murs', label: 'Bois & boiseries', exclusif: 'murs',
        options: [
          mur('murs-lambris-clair', 'Lambris bois clair', { t: 'lambris', c: BOIS.clair }, 'light natural wood paneling'),
          mur('murs-lambris-blanc', 'Lambris peint blanc', { t: 'lambris', c: '#F1EEE8' }, 'white painted tongue and groove wood paneling'),
          mur('murs-tasseaux-chene', 'Tasseaux chêne', { t: 'tasseaux', c: BOIS.naturel }, 'vertical oak wood slat paneling'),
          mur('murs-boiseries', 'Boiseries moulurées', { t: 'boiseries', c: '#F1EEE8' }, 'classic white wall moldings (Haussmann style boiserie)'),
          mur('murs-panneaux-noyer', 'Panneaux noyer', { t: 'lambris', c: BOIS.noyer }, 'rich walnut wood wall panels'),
        ],
      },
      {
        id: 'pierres', label: 'Briques & pierres', exclusif: 'murs',
        options: [
          mur('murs-brique-rouge', 'Brique rouge apparente', { t: 'brique', c: '#9C4F3A', j: '#D8CFC2' }, 'exposed red brick'),
          mur('murs-brique-blanche', 'Brique peinte blanche', { t: 'brique', c: '#EEEAE3', j: '#D3CEC5' }, 'white painted brick'),
          mur('murs-briquettes-grises', 'Briquettes grises', { t: 'brique', c: '#8E8B86', j: '#C9C6C0' }, 'grey brick slips'),
          mur('murs-pierre-naturelle', 'Pierre naturelle', { t: 'pierre', c: '#C9BBA3' }, 'natural stone cladding'),
          mur('murs-ardoise', 'Parement ardoise', { t: 'pierre', c: '#4F5355' }, 'dark slate stone cladding'),
        ],
      },
      {
        id: 'carreaux-murs', label: 'Carrelage mural', exclusif: 'murs',
        options: [
          mur('murs-zellige-blanc', 'Zellige blanc', { t: 'carrelage', f: 'zellige', c: '#F1EEE7', j: '#D9D3C8' }, 'glossy white zellige tiles'),
          mur('murs-zellige-vert', 'Zellige vert', { t: 'carrelage', f: 'zellige', c: '#3F6B5A', j: '#2E4F42' }, 'glossy green zellige tiles'),
          mur('murs-metro-blanc', 'Métro blanc', { t: 'carrelage', f: 'metro', c: '#F4F2EE', j: '#CFCAC2' }, 'white subway tiles'),
          mur('murs-carreaux-ciment', 'Carreaux de ciment', { t: 'carrelage', f: 'ciment', c: '#E9E2D4', c2: '#2F4A5A', j: '#D6CFC2' }, 'patterned encaustic cement tiles'),
          mur('murs-marbre', 'Marbre mural', { t: 'marbre', c: '#F2F0EC', v: '#B8B4AE' }, 'white marble slabs'),
        ],
      },
    ],
  },
  {
    id: 'accent', label: 'Mur d’accent', note: 'Un seul mur différent des autres',
    sections: [
      {
        id: 'accents', label: 'Mur d’accent', exclusif: 'accent',
        options: [
          accent('acc-vert-foret', 'Vert forêt', { t: 'uni', c: '#2C3B2F' }, 'deep forest green paint'),
          accent('acc-bleu-nuit', 'Bleu nuit', { t: 'uni', c: '#1F2A44' }, 'midnight blue paint'),
          accent('acc-terracotta', 'Terracotta', { t: 'uni', c: '#B8674A' }, 'terracotta paint'),
          accent('acc-bordeaux', 'Bordeaux', { t: 'uni', c: '#5C1F2B' }, 'burgundy paint'),
          accent('acc-noir', 'Noir mat', { t: 'uni', c: '#1E1E1E' }, 'matte black paint'),
          accent('acc-jungle', 'Papier jungle', { t: 'papier', m: 'jungle', c: '#E6E2D3', c2: '#5D7A55' }, 'tropical jungle wallpaper'),
          accent('acc-geo', 'Papier géométrique', { t: 'papier', m: 'geo', c: '#EFE9DF', c2: '#C9B99A' }, 'geometric wallpaper'),
          accent('acc-art-deco', 'Papier art déco', { t: 'papier', m: 'artdeco', c: '#1F2A2E', c2: '#B9975B' }, 'dark art deco wallpaper'),
          accent('acc-tasseaux', 'Tasseaux chêne', { t: 'tasseaux', c: BOIS.naturel }, 'vertical oak slat paneling'),
          accent('acc-brique', 'Brique apparente', { t: 'brique', c: '#9C4F3A', j: '#D8CFC2' }, 'exposed red brick'),
          accent('acc-boiseries', 'Boiseries', { t: 'boiseries', c: '#F1EEE8' }, 'white classic moldings'),
          accent('acc-pierre', 'Pierre naturelle', { t: 'pierre', c: '#C9BBA3' }, 'natural stone cladding'),
        ],
      },
    ],
  },
  {
    id: 'sol', label: 'Sols', note: 'Un seul revêtement de sol',
    sections: [
      {
        id: 'parquets', label: 'Parquets', exclusif: 'sol',
        options: [
          sol('sol-chene-clair', 'Chêne clair', { t: 'bois', c: BOIS.clair, m: 'planches' }, 'light oak wooden plank'),
          sol('sol-chene-naturel', 'Chêne naturel', { t: 'bois', c: BOIS.naturel, m: 'planches' }, 'natural oak wooden plank'),
          sol('sol-chene-miel', 'Chêne miel', { t: 'bois', c: BOIS.miel, m: 'planches' }, 'honey oak wooden plank'),
          sol('sol-chene-blanchi', 'Chêne blanchi', { t: 'bois', c: BOIS.blanchi, m: 'planches' }, 'white-washed oak wooden plank'),
          sol('sol-chene-fume', 'Chêne fumé', { t: 'bois', c: BOIS.fume, m: 'planches' }, 'smoked oak wooden plank'),
          sol('sol-chene-fonce', 'Chêne foncé', { t: 'bois', c: BOIS.fonce, m: 'planches' }, 'dark oak wooden plank'),
          sol('sol-noyer', 'Noyer', { t: 'bois', c: BOIS.noyer, m: 'planches' }, 'walnut wooden plank'),
          sol('sol-grande-largeur', 'Chêne grande largeur', { t: 'bois', c: BOIS.naturel, m: 'large' }, 'wide plank rustic oak'),
          sol('sol-chevrons', 'Chevrons chêne', { t: 'bois', c: BOIS.naturel, m: 'chevrons' }, 'oak herringbone parquet'),
          sol('sol-chevrons-clair', 'Chevrons clairs', { t: 'bois', c: BOIS.clair, m: 'chevrons' }, 'light oak herringbone parquet'),
          sol('sol-chevrons-fonce', 'Chevrons foncés', { t: 'bois', c: BOIS.fonce, m: 'chevrons' }, 'dark oak herringbone parquet'),
          sol('sol-point-hongrie', 'Point de Hongrie', { t: 'bois', c: BOIS.miel, m: 'hongrie' }, 'oak chevron (point de Hongrie) parquet'),
          sol('sol-bambou', 'Bambou', { t: 'bois', c: BOIS.bambou, m: 'lames' }, 'natural bamboo'),
        ],
      },
      {
        id: 'stratifies', label: 'Stratifiés & vinyles', exclusif: 'sol',
        options: [
          sol('sol-stratifie-gris', 'Stratifié chêne gris', { t: 'bois', c: BOIS.gris, m: 'planches' }, 'grey oak laminate'),
          sol('sol-stratifie-naturel', 'Stratifié chêne naturel', { t: 'bois', c: '#C7A57A', m: 'planches' }, 'natural oak laminate'),
          sol('sol-vinyle-beton', 'Vinyle effet béton', { t: 'beton', c: '#A9A7A2' }, 'concrete-look vinyl'),
          sol('sol-vinyle-bois', 'Vinyle effet bois clair', { t: 'bois', c: '#D2B48C', m: 'lames' }, 'light wood-look vinyl plank'),
        ],
      },
      {
        id: 'carrelages', label: 'Carrelages & pierres', exclusif: 'sol',
        options: [
          sol('sol-marbre-blanc', 'Marbre blanc', { t: 'marbre', c: '#F2F0EC', v: '#B8B4AE' }, 'large white marble tile'),
          sol('sol-marbre-noir', 'Marbre noir', { t: 'marbre', c: '#252525', v: '#8C8C8C' }, 'black marble tile'),
          sol('sol-travertin', 'Travertin', { t: 'pierre', c: '#D8C6A8' }, 'honed travertine tile'),
          sol('sol-pierre-bleue', 'Pierre bleue', { t: 'pierre', c: '#5E6468' }, 'Belgian blue stone tile'),
          sol('sol-ardoise', 'Ardoise', { t: 'pierre', c: '#45494B' }, 'slate tile'),
          sol('sol-terrazzo', 'Terrazzo', { t: 'terrazzo', c: '#ECE7DE' }, 'terrazzo'),
          sol('sol-carreaux-ciment', 'Carreaux de ciment', { t: 'carrelage', f: 'ciment', c: '#E9E2D4', c2: '#2F4A5A', j: '#D6CFC2' }, 'patterned encaustic cement tile'),
          sol('sol-tomettes', 'Tomettes terre cuite', { t: 'carrelage', f: 'tomette', c: '#B5643F', j: '#8E4A2E' }, 'hexagonal terracotta tile (tomettes)'),
          sol('sol-damier', 'Damier noir & blanc', { t: 'carrelage', f: 'damier', c: '#F1EEE8', c2: '#1E1E1E', j: '#9A9690' }, 'black and white checkerboard tile'),
          sol('sol-gres-gris', 'Grès gris grand format', { t: 'carrelage', f: 'grand', c: '#A8A6A1', j: '#8F8D88' }, 'large format grey porcelain tile'),
          sol('sol-carrelage-noir', 'Carrelage noir', { t: 'carrelage', f: 'grand', c: '#2A2A2A', j: '#454545' }, 'large matte black tile'),
          sol('sol-carrelage-bois', 'Carrelage effet bois', { t: 'bois', c: '#B89470', m: 'lames' }, 'wood-look porcelain tile'),
        ],
      },
      {
        id: 'continus', label: 'Sols continus', exclusif: 'sol',
        options: [
          sol('sol-beton-cire', 'Béton ciré gris', { t: 'beton', c: '#A9A7A2' }, 'seamless grey polished concrete'),
          sol('sol-beton-cire-blanc', 'Béton ciré blanc', { t: 'beton', c: '#E2DED6' }, 'seamless white polished concrete'),
          sol('sol-resine-blanche', 'Résine blanche', { t: 'uni', c: '#F0EEEA' }, 'seamless glossy white resin'),
          sol('sol-microciment-taupe', 'Microciment taupe', { t: 'beton', c: '#A79A8B' }, 'seamless taupe microcement'),
        ],
      },
      {
        id: 'textiles', label: 'Moquettes & fibres naturelles', exclusif: 'sol',
        options: [
          sol('sol-moquette-beige', 'Moquette beige', { t: 'textile', m: 'moquette', c: '#D8CCB6' }, 'wall-to-wall soft beige carpet'),
          sol('sol-moquette-grise', 'Moquette grise', { t: 'textile', m: 'moquette', c: '#A9A6A0' }, 'wall-to-wall soft grey carpet'),
          sol('sol-jonc-mer', 'Jonc de mer', { t: 'textile', m: 'sisal', c: '#C9B98E' }, 'natural seagrass'),
          sol('sol-sisal', 'Sisal', { t: 'textile', m: 'sisal', c: '#D3C29E' }, 'natural sisal'),
          sol('sol-liege', 'Liège', { t: 'pierre', c: '#B98F62' }, 'natural cork'),
        ],
      },
    ],
  },
  {
    id: 'plafond', label: 'Plafonds', note: 'Un seul traitement de plafond',
    sections: [
      {
        id: 'plafonds', label: 'Plafond', exclusif: 'plafond',
        options: [
          opt('plafond-blanc', 'Plafond blanc', { t: 'uni', c: '#F7F6F3' }, 'clean smooth white ceiling'),
          opt('plafond-tendu', 'Plafond tendu mat', { t: 'uni', c: '#FBFBF9' }, 'flawless matte white stretch ceiling'),
          opt('plafond-poutres-bois', 'Poutres bois apparentes', ic('poutres', '#8A6240'), 'exposed natural wooden ceiling beams'),
          opt('plafond-poutres-chene-fonce', 'Poutres chêne foncé', ic('poutres', '#4E3627'), 'exposed dark oak ceiling beams'),
          opt('plafond-poutres-noires', 'Poutres métal noires', ic('poutres', '#1F1F1F'), 'exposed black industrial steel ceiling beams'),
          opt('plafond-led', 'Faux plafond LED indirecte', ic('led', '#F2E2B8'), 'dropped ceiling edge with warm indirect LED cove lighting'),
          opt('plafond-lambris', 'Lambris bois', { t: 'lambris', c: BOIS.clair }, 'light wood paneled ceiling'),
          opt('plafond-moulures', 'Moulures & rosace', ic('rosace', '#F1EEE8'), 'classic ceiling moldings with a central plaster rosette'),
          opt('plafond-fonce', 'Plafond peint foncé', { t: 'uni', c: '#2F3437' }, 'ceiling painted in deep charcoal'),
        ],
      },
    ],
  },
  {
    id: 'fenetres', label: 'Fenêtres', note: 'Clique sur la fenêtre à transformer. Astuce : génère d’abord les fenêtres seules, puis coche « Partir de la version affichée » pour meubler',
    sections: [
      {
        id: 'chassis', label: 'Couleur des châssis', exclusif: 'chassis',
        options: [
          opt('fen-chassis-blanc', 'Châssis blancs', ic('chassis', '#F4F2EE'), 'window frames in white'),
          opt('fen-chassis-noir', 'Châssis noir mat', ic('chassis', '#1F1F1F'), 'window frames in matte black'),
          opt('fen-chassis-anthracite', 'Châssis anthracite', ic('chassis', '#3E4144'), 'window frames in anthracite grey'),
          opt('fen-chassis-bois', 'Châssis bois', ic('chassis', BOIS.naturel), 'natural wood window frames'),
        ],
      },
      {
        id: 'ouvertures', label: 'Agrandir / remplacer les fenêtres', exclusif: 'ouverture',
        options: [
          ouv('fen-agrandir', 'Fenêtre agrandie', ic('agrandir', '#B9975B'), 'the existing window opening physically enlarged in the wall to about 1.5 times its current width and height, centred on the same spot, fitted with a new large window with slim frames'),
          ouv('fen-tres-grande', 'Grande fenêtre sol-plafond', ic('baie', '#F4F2EE'), 'the existing window replaced by a much larger fixed window going from the floor to the ceiling and spanning about two thirds of the wall width, slim frames'),
          ouv('fen-baie-vitree', 'Baie vitrée coulissante', ic('baie', '#1F1F1F'), 'the existing window replaced by a large sliding glass bay door (baie vitrée) from floor to ceiling, spanning most of the wall width, slim frames, showing the outside view'),
          ouv('fen-baie-panoramique', 'Baie panoramique (mur entier)', ic('baie', '#3E4144'), 'the wall with the window turned into a full panoramic glass wall from floor to ceiling and from corner to corner, slim frames, generous daylight'),
          ouv('fen-verriere-atelier', 'Fenêtre atelier acier', ic('verriere', '#1F1F1F'), 'the existing window replaced by a large black steel atelier-style window with a grid of glass panes, much taller and wider than the original'),
          ouv('fen-porte-fenetre', 'Porte-fenêtre', ic('portefenetre', '#F4F2EE'), 'the existing window extended down to the floor and turned into a double French door with glass panels'),
          ouv('fen-arche', 'Fenêtre en arche', ic('arche', '#1F1F1F'), 'the existing window replaced by a tall arched window with a rounded top, larger than the original'),
        ],
      },
      {
        id: 'ajouts', label: 'Ajouter une ouverture',
        options: [
          ouv('fen-nouvelle', 'Nouvelle fenêtre', ic('agrandir', '#1F1F1F'), 'a new large window with slim frames cut into the wall'),
          ouv('fen-velux', 'Ajouter velux', ic('velux', '#3E4144'), 'a roof skylight window added in the ceiling'),
        ],
      },
      {
        id: 'habillage', label: 'Habillage',
        options: [
          opt('fen-volets-bois', 'Volets bois', ic('volets', BOIS.naturel), 'natural wooden shutters on the windows'),
          opt('fen-volets-blancs', 'Volets intérieurs blancs', ic('volets', '#F4F2EE'), 'white interior plantation shutters'),
          opt('fen-voilages-lin', 'Voilages lin', ic('rideaux', '#EFE8DC'), 'floor-length sheer linen curtains'),
          opt('fen-rideaux-velours', 'Rideaux velours', ic('rideaux', '#5F7559'), 'floor-length green velvet curtains'),
          opt('fen-stores-bois', 'Stores vénitiens bois', ic('stores', BOIS.naturel), 'wooden venetian blinds'),
        ],
      },
    ],
  },
  {
    id: 'portes', label: 'Portes & menuiseries',
    sections: [
      {
        id: 'portes-int', label: 'Portes intérieures', exclusif: 'portes',
        options: [
          opt('porte-blanche-moulures', 'Portes blanches moulurées', ic('porte', '#F4F2EE'), 'white molded interior doors'),
          opt('porte-noire', 'Portes noires', ic('porte', '#1F1F1F'), 'matte black interior doors'),
          opt('porte-chene', 'Portes chêne', ic('porte', BOIS.naturel), 'solid oak interior doors'),
          opt('porte-coulissante', 'Porte coulissante grange', ic('grange', BOIS.fume), 'sliding barn door on black rail'),
        ],
      },
      {
        id: 'menuiseries', label: 'Menuiseries',
        options: [
          opt('men-verriere-bois', 'Verrière bois', ic('verriere', BOIS.naturel), 'a wooden-framed glass partition'),
          opt('men-plinthes', 'Plinthes hautes', ic('plinthe', '#F4F2EE'), 'tall white baseboards'),
          opt('men-bibliotheque', 'Bibliothèque sur mesure', ic('biblio', '#F1EEE8'), 'a built-in floor-to-ceiling bookcase'),
          opt('men-radiateur', 'Radiateur design', ic('radiateur', '#2B2B2B'), 'a slim vertical design radiator'),
        ],
      },
    ],
  },
  {
    id: 'luminaires', label: 'Luminaires',
    sections: [
      {
        id: 'suspensions', label: 'Suspensions & plafonniers',
        options: [
          opt('lum-susp-rotin', 'Suspension rotin', ic('dome', '#C9A66E'), 'a rattan pendant light'),
          opt('lum-susp-laiton', 'Suspension laiton', ic('dome', '#B9975B'), 'a brushed brass pendant light'),
          opt('lum-globe-opaline', 'Globe opaline', ic('globe', '#F3F0EA'), 'an opal glass globe pendant light'),
          opt('lum-susp-beton', 'Suspension béton', ic('cloche', '#8F8D88'), 'a concrete bell pendant light'),
          opt('lum-susp-papier', 'Lanterne papier', ic('globe', '#FBF8F1'), 'a large Japanese paper lantern pendant'),
          opt('lum-lustre', 'Lustre cristal', ic('lustre', '#D9D6CF'), 'a crystal chandelier'),
        ],
      },
      {
        id: 'spots', label: 'Spots, lampes & LED',
        options: [
          opt('lum-spots', 'Spots encastrés', ic('spots', '#F2E2B8'), 'recessed ceiling spotlights'),
          opt('lum-rail', 'Rail de spots noirs', ic('rail', '#1F1F1F'), 'a black track lighting rail with spotlights'),
          opt('lum-lampadaire', 'Lampadaire arc', ic('arc', '#1F1F1F'), 'a slim modern arc floor lamp'),
          opt('lum-appliques', 'Appliques murales', ic('applique', '#B9975B'), 'elegant brass wall sconces'),
          opt('lum-led-indirecte', 'LED indirecte', ic('led', '#F2E2B8'), 'warm indirect LED strip lighting'),
        ],
      },
    ],
  },
  {
    id: 'cuisine', label: 'Cuisine',
    sections: [
      {
        id: 'facades', label: 'Façades', exclusif: 'facades',
        options: [
          opt('cui-facade-blanc', 'Blanc mat', { t: 'facade', c: '#F4F2EE' }, 'kitchen cabinet fronts in matte white'),
          opt('cui-facade-greige', 'Greige', { t: 'facade', c: '#CFC5B6' }, 'kitchen cabinet fronts in greige'),
          opt('cui-facade-sauge', 'Vert sauge', { t: 'facade', c: '#9CAF94' }, 'kitchen cabinet fronts in sage green'),
          opt('cui-facade-bleu-nuit', 'Bleu nuit', { t: 'facade', c: '#1F2A44' }, 'kitchen cabinet fronts in midnight blue'),
          opt('cui-facade-terracotta', 'Terracotta', { t: 'facade', c: '#B8674A' }, 'kitchen cabinet fronts in terracotta'),
          opt('cui-facade-noir', 'Noir mat', { t: 'facade', c: '#1E1E1E' }, 'kitchen cabinet fronts in matte black'),
          opt('cui-facade-chene', 'Chêne', { t: 'facade', c: BOIS.naturel, bois: true }, 'oak veneer kitchen cabinet fronts'),
        ],
      },
      {
        id: 'plans', label: 'Plan de travail', exclusif: 'plan',
        options: [
          opt('cui-plan-marbre', 'Marbre blanc', { t: 'marbre', c: '#F2F0EC', v: '#B8B4AE' }, 'white marble kitchen countertop'),
          opt('cui-plan-quartz-noir', 'Quartz noir', { t: 'marbre', c: '#232323', v: '#5A5A5A' }, 'black quartz kitchen countertop'),
          opt('cui-plan-bois', 'Bois massif', { t: 'bois', c: BOIS.naturel, m: 'lames' }, 'solid oak kitchen countertop'),
          opt('cui-plan-inox', 'Inox', { t: 'uni', c: '#C9CCCE' }, 'brushed stainless steel kitchen countertop'),
          opt('cui-plan-terrazzo', 'Terrazzo', { t: 'terrazzo', c: '#ECE7DE' }, 'terrazzo kitchen countertop'),
          opt('cui-plan-beton', 'Béton', { t: 'beton', c: '#A9A7A2' }, 'concrete kitchen countertop'),
        ],
      },
      {
        id: 'credences', label: 'Crédence', exclusif: 'credence',
        options: [
          opt('cui-cred-zellige-blanc', 'Zellige blanc', { t: 'carrelage', f: 'zellige', c: '#F1EEE7', j: '#D9D3C8' }, 'white zellige tile backsplash'),
          opt('cui-cred-zellige-vert', 'Zellige vert', { t: 'carrelage', f: 'zellige', c: '#3F6B5A', j: '#2E4F42' }, 'green zellige tile backsplash'),
          opt('cui-cred-metro', 'Métro blanc', { t: 'carrelage', f: 'metro', c: '#F4F2EE', j: '#CFCAC2' }, 'white subway tile backsplash'),
          opt('cui-cred-marbre', 'Marbre', { t: 'marbre', c: '#F2F0EC', v: '#B8B4AE' }, 'marble slab backsplash'),
          opt('cui-cred-ciment', 'Carreaux de ciment', { t: 'carrelage', f: 'ciment', c: '#E9E2D4', c2: '#2F4A5A', j: '#D6CFC2' }, 'patterned cement tile backsplash'),
        ],
      },
      {
        id: 'equipements', label: 'Équipements',
        options: [
          opt('cui-hotte', 'Hotte intégrée', ic('hotte', '#2B2B2B'), 'a sleek integrated extractor hood'),
          opt('cui-robinet-laiton', 'Robinetterie laiton', ic('robinet', '#B9975B'), 'brushed brass kitchen faucet'),
          opt('cui-robinet-noir', 'Robinetterie noire', ic('robinet', '#1F1F1F'), 'matte black kitchen faucet'),
          opt('cui-etageres', 'Étagères ouvertes', ic('etageres', BOIS.naturel), 'open wooden kitchen shelves'),
        ],
      },
    ],
  },
  {
    id: 'sdb', label: 'Salle de bain',
    sections: [
      {
        id: 'sdb-carrelage', label: 'Carrelage', exclusif: 'sdb-carrelage',
        options: [
          opt('sdb-metro', 'Métro blanc', { t: 'carrelage', f: 'metro', c: '#F4F2EE', j: '#CFCAC2' }, 'white subway tiles on the bathroom walls'),
          opt('sdb-zellige-vert', 'Zellige vert', { t: 'carrelage', f: 'zellige', c: '#3F6B5A', j: '#2E4F42' }, 'green zellige tiles on the bathroom walls'),
          opt('sdb-marbre', 'Marbre grand format', { t: 'marbre', c: '#F2F0EC', v: '#B8B4AE' }, 'large format white marble tiles'),
          opt('sdb-terrazzo', 'Terrazzo', { t: 'terrazzo', c: '#ECE7DE' }, 'terrazzo tiles'),
          opt('sdb-ciment', 'Carreaux de ciment', { t: 'carrelage', f: 'ciment', c: '#E9E2D4', c2: '#2F4A5A', j: '#D6CFC2' }, 'patterned cement tiles'),
        ],
      },
      {
        id: 'sdb-amenagements', label: 'Aménagements',
        options: [
          opt('sdb-douche-italienne', 'Douche italienne', ic('douche', '#1F1F1F'), 'a walk-in shower with black framed glass screen'),
          opt('sdb-baignoire-ilot', 'Baignoire îlot', ic('baignoire', '#F4F2EE'), 'a freestanding white bathtub'),
          opt('sdb-meuble-bois', 'Meuble vasque bois', ic('vasque', BOIS.naturel), 'a wooden vanity unit with countertop basin'),
          opt('sdb-vasque-pierre', 'Vasque à poser pierre', ic('vasque', '#C9BBA3'), 'a natural stone vessel basin'),
          opt('sdb-miroir-laiton', 'Miroir rond laiton', ic('miroir', '#B9975B'), 'a round brass-framed mirror'),
          opt('sdb-robinet-laiton', 'Robinetterie laiton', ic('robinet', '#B9975B'), 'brushed brass bathroom taps'),
          opt('sdb-robinet-noir', 'Robinetterie noire', ic('robinet', '#1F1F1F'), 'matte black bathroom taps'),
          opt('sdb-seche-serviettes', 'Sèche-serviettes', ic('radiateur', '#B9975B'), 'a brass heated towel rail'),
        ],
      },
    ],
  },
  {
    id: 'divers', label: 'Gros travaux',
    sections: [
      {
        id: 'divers', label: 'Gros travaux',
        options: [
          opt('div-enlever-cloison', 'Enlever cloison', ic('cloison', '#8A8A8A'), 'the non-load-bearing partition wall removed to open the space'),
          opt('div-ouvrir-cuisine', 'Ouvrir cuisine', ic('ouvrir', '#8A8A8A'), 'kitchen opened onto the room'),
          opt('div-ilot', 'Ajouter îlot', ic('ilot', BOIS.naturel), 'a kitchen island added'),
          opt('div-verriere', 'Verrière atelier', ic('verriere', '#1F1F1F'), 'a black steel-framed glass partition (atelier style)'),
          opt('div-cuisine-metod', 'Cuisine METOD posée', ic('cuisine', '#F4F2EE'), 'a new modern fitted kitchen'),
          opt('div-cheminee', 'Cheminée', ic('cheminee', '#F1EEE8'), 'a classic marble fireplace'),
        ],
      },
    ],
  },
];

// Compatibilité : chaque groupe expose aussi la liste à plat de ses options
for (const g of TRAVAUX) g.options = g.sections.flatMap((s) => s.options);
