/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        night: '#04211C',
        gold: '#E6C45C',
        mist: '#EDF5F2',
      },
      fontFamily: {
        display: ['Sora', 'system-ui', 'sans-serif'],
        sans: ['Figtree', 'system-ui', 'sans-serif'],
        arab: ['Amiri', 'serif'],
      },
    },
  },
  plugins: [],
}
