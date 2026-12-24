/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        display: ['"Syne"', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        obsidian: '#111317',
        surface: '#171B21',
        'studio-teal': '#0DD9B8',
        'studio-cobalt': '#157AFB',
        'studio-crimson': '#DC2626',
        'studio-lime': '#84CC16',
      },
    },
  },
  plugins: [],
};
