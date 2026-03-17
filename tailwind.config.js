/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/renderer/**/*.{ts,tsx,html}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#2F6CFF',
          50: '#EEF3FF',
          100: '#D9E4FF',
          200: '#ADC2FF',
          300: '#80A0FF',
          400: '#5480FF',
          500: '#2F6CFF',
          600: '#2054D6',
          700: '#163E99',
          800: '#0E2A66',
          900: '#081A3D'
        }
      }
    }
  },
  plugins: []
};
