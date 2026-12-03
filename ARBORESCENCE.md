# ImmoVision — Arborescence V1

```
immovision/
├── app/
│   ├── layout.jsx              # Polices (Playfair Display + Inter), header fixe
│   ├── globals.css             # Tailwind + variables palette
│   ├── page.jsx                # Accueil : Mes projets (grille avant/après)
│   ├── projet/[id]/page.jsx    # Éditeur 3 colonnes / mobile 1 colonne
│   └── api/generate/route.js   # POST {image_url, promptIA, typePiece} -> fal.ai FLUX Kontext
├── components/
│   ├── Header.jsx              # Logo serif doré + [Nouveau projet] [Mes projets] [Export PDF]
│   ├── UploadDropzone.jsx      # Drag & drop + clic + Ctrl+V, JPG/PNG/WebP ≤ 10 Mo
│   ├── EditorPanel.jsx         # Onglets [Photo] [Travaux] [Meubles] [Packs]
│   ├── CatalogGrid.jsx         # Recherche + filtres + cartes + fiche détail
│   ├── CompareSlider.jsx       # Avant/après, poignée dorée, carrousel V1 V2 V3
│   ├── BudgetPanel.jsx         # Totaux, marge %, liste, exports
│   └── PromptBar.jsx           # Prompt libre + chips + liste "Modifications en cours"
├── lib/
│   ├── config.js               # Pièces, travaux + prix, packs, budget
│   ├── catalog.js              # Fusion ikea.json + maisonsdumonde.json, filtres, packs
│   ├── promptBuilder.js        # Prompt IA imposé
│   ├── storage.js              # Projets localStorage (V1)
│   ├── supabase.js             # Client Supabase (Auth + Storage photo originale)
│   └── exportPdf.js            # PDF A4 client (window.print, sans librairie lourde)
├── data/
│   ├── ikea.json               # Fourni, lu tel quel
│   └── maisonsdumonde.json     # Fourni, lu tel quel
├── public/demo/
│   ├── salon-demo.jpg          # Photo de démo (sans photo / sans clé API)
│   └── meuble-placeholder.svg  # Image produit de secours
├── tailwind.config.js          # Palette chic + polices
├── jsconfig.json               # Alias "@/"
└── .env.local                  # NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, FAL_KEY, AI_PROVIDER=fal.ai
```
