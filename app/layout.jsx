import { Playfair_Display, Inter } from 'next/font/google';
import Header from '@/components/Header';
import './globals.css';

// Polices : serif pour les titres, sans-serif fin pour le reste
const serif = Playfair_Display({ subsets: ['latin'], variable: '--font-serif', display: 'swap' });
const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap', weight: ['300', '400', '500', '600'] });

export const metadata = {
  title: 'ImmoVision',
  description: 'Visualisation avant / après travaux et ameublement',
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#1A1A1A' };

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${serif.variable} ${sans.variable}`}>
      <body className="font-sans font-light min-h-screen">
        <Header />
        <main className="pt-16">{children}</main>
      </body>
    </html>
  );
}
