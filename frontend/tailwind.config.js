/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#090A0C',
          900: '#111216',
          850: '#16181E',
          800: '#1F222A',
          700: '#2C303B',
          600: '#3F4454'
        },
        ivory: {
          50: '#FDFCFB',
          100: '#F4F3F0',
          200: '#E6E4DF',
          300: '#D5D2CA',
          400: '#A3A097'
        },
        brand: {
          blue: '#0A66C2',
          accent: '#FFFFFF',
          muted: '#94A3B8'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      }
    },
  },
  plugins: [],
}
