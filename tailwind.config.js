/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#d4af37', // Gold accent
        secondary: '#e7d5cf', // Dusty rose
        tertiary: '#fcfcfc', // Off white
        dark: '#2c2c2c', // Soft black
        'rose-soft': '#fff0f0',
        'stone-warm': '#fdfbf7',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['"Lato"', 'sans-serif'],
        display: ['"Cinzel"', 'serif'],
      }
    },
  },
  plugins: [],
}