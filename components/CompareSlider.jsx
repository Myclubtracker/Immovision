'use client';
import { useRef, useState } from 'react';

// Comparateur AVANT / APRÈS : poignée ronde dorée à double flèche
export default function CompareSlider({ avant, apres, badgeApres = 'APRÈS' }) {
  const zone = useRef(null);
  const [pos, setPos] = useState(50);
  const [drag, setDrag] = useState(false);

  const deplacer = (clientX) => {
    const r = zone.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <div
      ref={zone}
      className="relative h-full w-full select-none overflow-hidden rounded-carte bg-lin touch-none"
      onPointerDown={(e) => { setDrag(true); e.currentTarget.setPointerCapture(e.pointerId); deplacer(e.clientX); }}
      onPointerMove={(e) => drag && deplacer(e.clientX)}
      onPointerUp={() => setDrag(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - 5));
        if (e.key === 'ArrowRight') setPos((p) => Math.min(100, p + 5));
      }}
      tabIndex={0}
      role="slider"
      aria-valuenow={Math.round(pos)}
      aria-label="Comparer avant et après"
    >
      {/* APRÈS en fond */}
      <img src={apres || avant} alt="Après" className="absolute inset-0 h-full w-full object-cover" draggable={false} />
      {/* AVANT découpé */}
      <img
        src={avant}
        alt="Avant"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        draggable={false}
      />
      <span className="absolute left-4 top-4 rounded-full bg-noir px-3 py-1 text-[11px] tracking-[0.18em] text-white">AVANT</span>
      <span className="absolute right-4 top-4 rounded-full bg-noir px-3 py-1 text-[11px] tracking-[0.18em] text-white">{badgeApres}</span>
      {/* Ligne + poignée */}
      <div className="pointer-events-none absolute inset-y-0" style={{ left: `${pos}%` }}>
        <div className="absolute inset-y-0 -ml-px w-0.5 bg-white/90" />
        <div className="absolute top-1/2 -ml-6 -mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-or shadow-douce">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" aria-hidden>
            <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
          </svg>
        </div>
      </div>
    </div>
  );
}
