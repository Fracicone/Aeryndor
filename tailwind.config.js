/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Palette colori del mondo Aeryndor
      colors: {
        // Sfondi
        'bg-deep': '#0a0a0f',
        'bg-card': '#13131a',
        'bg-elevated': '#1a1a24',
        // Accenti
        'gold': {
          DEFAULT: '#c9a84c',
          light: '#e0c070',
          dark: '#a07030',
        },
        'crimson': {
          DEFAULT: '#8b2500',
          light: '#b03010',
          dark: '#6a1a00',
        },
        // Testo
        'parchment': '#e8dcc8',
        'muted': '#9a9a8e',
        // Bordi
        'border-dark': '#2a2a35',
        'border-gold': '#c9a84c40',
      },
      // Tipografia D&D
      fontFamily: {
        'display': ['"Cinzel"', 'serif'],
        'body': ['"Crimson Text"', 'Georgia', 'serif'],
        'mono': ['"Fira Code"', 'monospace'],
      },
      // Dimensioni sidebar
      width: {
        'sidebar': '260px',
      },
      // Animazioni
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-10px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
