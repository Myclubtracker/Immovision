// Palette chic ImmoVision
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        creme: '#FAF8F5',
        lin: '#F1ECE6',
        noir: '#1A1A1A',
        anthracite: '#2B2B2B',
        champagne: '#C9B99A',
        or: '#B9975B',
        doux: '#8A8A8A',
        ligne: '#E8E0D5',
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      borderRadius: { carte: '16px', bouton: '12px' },
      boxShadow: { douce: '0 4px 24px rgba(26,26,26,0.06)' },
    },
  },
  plugins: [],
};
