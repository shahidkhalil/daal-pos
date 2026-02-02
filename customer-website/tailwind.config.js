/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef3e2',
          100: '#fde4b8',
          200: '#fbcb7e',
          300: '#f9a842',
          400: '#f78b1e',
          500: '#f66f0e',
          600: '#e75509',
          700: '#c03f0b',
          800: '#993210',
          900: '#7a2a0f',
        },
      },
    },
  },
  plugins: [],
}
