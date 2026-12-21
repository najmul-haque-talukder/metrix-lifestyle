/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          950: '#081411',
          900: '#0d1f1b',
          850: '#102420',
          800: '#142c27',
          700: '#1c3a33',
          600: '#274d44',
        },
        gold: {
          300: '#f5d285',
          400: '#efbe5e',
          500: '#e5ad43',
          600: '#c9902a',
        },
        crimson: {
          500: '#b83737',
          600: '#a32c2c',
          700: '#872222',
        },
        canvas: {
          50: '#fafbf9',
          100: '#f4f5f2',
          200: '#eaece7',
          300: '#d8ddd8',
        },
      },
      fontFamily: {
        sans: ['"Anek Bangla"', 'sans-serif'],
        display: ['"Anek Bangla"', 'sans-serif'],
        body: ['"Anek Bangla"', 'sans-serif'],
        expanded: ['"Anek Bangla"', 'sans-serif'],
      },
      boxShadow: {
        megamenu: '0 24px 60px -15px rgba(8, 20, 17, 0.25)',
        ticket: '0 20px 50px -12px rgba(8, 20, 17, 0.35)',
        card: '0 8px 30px -12px rgba(8, 20, 17, 0.1)',
      },
    },
  },
  plugins: [],
};
