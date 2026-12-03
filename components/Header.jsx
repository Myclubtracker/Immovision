'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Header fixe noir : logo serif doré + actions
export default function Header() {
  const chemin = usePathname();
  const dansEditeur = chemin?.startsWith('/projet/');

  // L'éditeur écoute cet événement pour lancer l'export PDF
  const exporter = () => window.dispatchEvent(new Event('immovision:export-pdf'));

  return (
    <header className="no-print fixed inset-x-0 top-0 z-40 h-16 bg-noir">
      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between px-4 lg:px-6">
        <Link href="/" className="font-serif text-2xl tracking-wide text-or">ImmoVision</Link>
        <nav className="flex items-center gap-2 text-sm">
          <Link href="/projet/nouveau" className="rounded-bouton px-3 py-2 text-white/90 hover:text-or">Nouveau projet</Link>
          <Link href="/" className="hidden rounded-bouton px-3 py-2 text-white/90 hover:text-or sm:block">Mes projets</Link>
          <button
            onClick={exporter}
            disabled={!dansEditeur}
            className="rounded-bouton border border-or/60 px-3 py-2 text-or transition hover:bg-or hover:text-noir disabled:opacity-30"
          >
            Export PDF
          </button>
        </nav>
      </div>
    </header>
  );
}
