'use client';
import { useEffect, useRef, useState } from 'react';
import { verifierFichier } from '@/lib/image';

// Zone glisser-déposer + clic + coller (Ctrl+V)
export default function UploadDropzone({ onFile, compact = false }) {
  const input = useRef(null);
  const [survol, setSurvol] = useState(false);
  const [erreur, setErreur] = useState('');

  const traiter = (f) => {
    const err = verifierFichier(f);
    setErreur(err || '');
    if (!err) onFile(f);
  };

  // Coller depuis le presse-papier
  useEffect(() => {
    const coller = (e) => {
      const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'));
      if (item) traiter(item.getAsFile());
    };
    window.addEventListener('paste', coller);
    return () => window.removeEventListener('paste', coller);
  });

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setSurvol(true); }}
        onDragLeave={() => setSurvol(false)}
        onDrop={(e) => { e.preventDefault(); setSurvol(false); traiter(e.dataTransfer.files?.[0]); }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-carte border-2 border-dashed text-center transition
          ${compact ? 'px-4 py-6' : 'px-6 py-14'}
          ${survol ? 'border-or bg-lin' : 'border-or/60 bg-creme hover:bg-lin'}`}
      >
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#B9975B" strokeWidth="1.3" aria-hidden>
          <path d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3" />
        </svg>
        <p className="titre mt-3 text-lg">Glissez votre photo ici ou cliquez</p>
        <p className="mt-1 text-xs text-doux">JPG, PNG, WebP · 10 Mo max · Ctrl+V pour coller</p>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => { traiter(e.target.files?.[0]); e.target.value = ''; }}
      />
      {erreur && <p className="mt-2 text-xs text-anthracite">{erreur}</p>}
    </div>
  );
}
