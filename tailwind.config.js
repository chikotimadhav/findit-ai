/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 950: '#0a1230', 900: '#0f1b4a', 800: '#16266b' },
        brand: { 50: '#eef4ff', 100: '#dbe7ff', 500: '#3b6df0', 600: '#2d56d6', 700: '#2644b0' },
        sky: { 50: '#f1f7ff' },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      boxShadow: { card: '0 1px 2px rgba(15,27,74,.06), 0 4px 16px rgba(15,27,74,.05)' },
    },
  },
  plugins: [],
}
