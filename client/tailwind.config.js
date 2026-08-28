/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          900: '#07162c',
          800: '#0B2545',
          700: '#133969',
          600: '#1c4f8f',
          100: '#eaf1fa',
          50: '#f4f8fc',
        },
        saffron: {
          600: '#d97706',
          500: '#f59e0b',
          400: '#fbbf24',
          100: '#fef3c7',
          50: '#fffbeb',
        },
        bis: {
          blue: '#0B2545',
          orange: '#FF9933',
          green: '#138808',
          gold: '#D4AF37',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
