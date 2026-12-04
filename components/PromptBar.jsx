'use client';
import { SUGGESTIONS_PROMPT } from '@/lib/config';

// Résumé de la sélection + prompt libre + bouton Générer
export default function PromptBar({ projet, prompt, setPrompt, onGenerer, enCours, peutGenerer }) {
  return (
    <div className="space-y-3">
      <p className="label">
        {projet.modifications.length} finition{projet.modifications.length > 1 ? 's' : ''} · {projet.meublesSelectionnes.length} meuble{projet.meublesSelectionnes.length > 1 ? 's' : ''} sélectionné{projet.meublesSelectionnes.length > 1 ? 's' : ''}
      </p>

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
