/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'etmos-purple': '#2D1B4D',
        'etmos-gold': '#D4AF37',
        'etmos-dark': '#1A1A1A',
        // New magical color palette from redesign
        'deep-purple': '#1B132D',
        'lilac': '#B19CD9',
        'gold': '#FFD700',
        'soft-white': '#F8F9FA',
      },
      fontFamily: {
        'cinzel': ['Cinzel', 'serif'],
        'inter': ['Inter', 'sans-serif'],
        'playfair': ['Playfair Display', 'serif'],
        'serif': ['"Playfair Display"', 'serif'],
      },
      backgroundImage: {
        'card-gradient': 'linear-gradient(135deg, rgba(27, 19, 45, 0.5) 0%, rgba(27, 19, 45, 0.2) 100%)',
      }
    },
  },
  plugins: [
    require('tailwind-scrollbar-hide'),
  ],
} 