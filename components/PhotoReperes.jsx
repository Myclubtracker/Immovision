'use client';
import { useEffect, useRef, useState } from 'react';

// Photo d'origine entière (sans recadrage) avec repères numérotés.
// En mode placement (cible), un clic pose le repère de l'élément choisi.
export default function PhotoReperes({ src, reperes = [], cible = null, onPoint, onPasser, onFermer }) {
  const boite = useRef(null);
  const [nat, setNat] = useState(null); // { w, h } taille réelle de l'image
  const [taille, setTaille] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setTaille({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (cible) boite.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [cible]);

  useEffect(() => {
    const k = (e) => e.key === 'Escape' && (cible ? onPasser?.() : onFermer?.());
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [cible, onPasser, onFermer]);

  // Rectangle réellement occupé par l'image (object-contain)
  const r = (() => {
    if (!nat || !taille.w) return null;
    const s = Math.min(taille.w / nat.w, taille.h / nat.h);
    const w = nat.w * s, h = nat.h * s;
    return { x: (taille.w - w) / 2, y: (taille.h - h) / 2, w, h };
  })();

  const clic = (e) => {
    if (!cible || !r) return;
    const b = boite.current.getBoundingClientRect();
    const x = (e.clientX - b.left - r.x) / r.w;
    const y = (e.clientY - b.top - r.y) / r.h;
    if (x < 0 || x > 1 || y < 0 || y > 1) return;
    onPoint?.({ x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000 });
  };

  return (
    <div className="absolute inset-0 z-10 flex flex-col overflow-hidden rounded-carte bg-noir">
      <div className="flex items-center gap-3 bg-noir px-4 py-2.5 text-white">
        <p className="line-clamp-2 min-w-0 flex-1 text-sm leading-snug">
          {cible ? (
            <>Clique sur la photo pour placer <b className="font-medium text-or">{cible.label}</b></>
          ) : (
            'Repères de placement'
          )}
        </p>
        {cible ? (
          <button onClick={onPasser} className="shrink-0 rounded-bouton border border-white/30 px-3 py-1 text-xs hover:bg-white/10">
            Passer (auto)
          </button>
        ) : (
          <button onClick={onFermer} className="shrink-0 rounded-bouton border border-white/30 px-3 py-1 text-xs hover:bg-white/10">
            Fermer
          </button>
        )}
      </div>
      <div ref={boite} onClick={clic} className={`relative min-h-0 flex-1 ${cible ? 'cursor-crosshair' : ''}`}>
        <img
          src={src}
          alt="Photo d’origine"
          draggable={false}
          onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          className="absolute inset-0 h-full w-full select-none object-contain"
        />
        {r &&
          reperes
            .filter((p) => p.pt)
            .map((p) => (
              <span
                key={p.key}
                className={`pointer-events-none absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white text-xs font-semibold shadow-douce ${p.actif ? 'bg-or text-white' : 'bg-noir/85 text-white'}`}
                style={{ left: r.x + p.pt.x * r.w, top: r.y + p.pt.y * r.h }}
              >
                {p.n}
              </span>
            ))}
      </div>
    </div>
  );
}
