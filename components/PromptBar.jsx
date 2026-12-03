'use client';
import { SUGGESTIONS_PROMPT, getTravauxOption } from '@/lib/config';
import { getProduit } from '@/lib/catalog';

// Modifications en cours + prompt libre + bouton Générer
export default function PromptBar({ projet, prompt, setPrompt, onRetirerTravaux, onRetirerMeuble, onGenerer, enCours, peutGenerer }) {
  const items = [
    ...projet.modifications.map((m) => ({ cle: m.id, label: getTravauxOption(m.id)?.label, onX: () => onRetirerTravaux(m.id) })),
    ...projet.meublesSelectionnes.map((m) => ({ cle: m.id, label: getProduit(m.id)?.nom, onX: () => onRetirerMeuble(m.id) })),
  ].filter((i) => i.label);

  return (
    <div className="space-y-3">
      <div>
        <p className="label mb-2">Modifications en cours</p>
        {items.length ? (
          <ul className="flex flex-wrap gap-1.5">
            {items.map((i) => (
              <li key={i.cle} className="flex items-center gap-1 rounded-full border border-champagne bg-creme py-1 pl-3 pr-1 text-xs">
                {i.label}
                <button onClick={i.onX} aria-label={`Retirer ${i.label}`} className="flex h-5 w-5 items-center justify-center rounded-full text-doux hover:bg-lin hover:text-noir">×</button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-doux">Aucune. Choisissez des travaux, des meubles ou décrivez la transformation.</p>
        )}
      </div>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={3}
        maxLength={500}
        placeholder="Décris la transformation... ex: murs blanc cassé, parquet chêne clair, canapé vert velours"
        className="champ resize-none"
      />
      <div className="flex flex-wrap gap-1.5">
        {SUGGESTIONS_PROMPT.map((s) => (
          <button key={s} onClick={() => setPrompt(s)} className="pill text-left whitespace-normal">{s}</button>
        ))}
      </div>

      <button
        onClick={onGenerer}
        disabled={!peutGenerer || enCours}
        className="w-full rounded-bouton bg-noir py-3.5 font-serif text-base tracking-wide text-or transition hover:bg-anthracite disabled:cursor-not-allowed disabled:opacity-40"
      >
        {enCours ? 'Génération en cours...' : 'Générer visualisation'}
      </button>
    </div>
  );
}
