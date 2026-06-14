/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        neon: '0 0 22px rgba(168, 85, 247, 0.35)',
        glow: '0 0 50px rgba(168, 85, 247, 0.22)'
      },
      colors: {
        neon: {
          500: '#a855f7',
          400: '#c084fc',
          300: '#d8b4fe'
        }
      }
    }
  },
  plugins: []
}

