/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#d9e4ff',
          200: '#bccfff',
          300: '#8eb1ff',
          400: '#5a87ff',
          500: '#3260f5',
          600: '#1f44db',
          700: '#1934ad',
          800: '#192d85',
          900: '#192a68',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}