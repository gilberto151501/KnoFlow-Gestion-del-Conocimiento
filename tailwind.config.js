/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        coppelYellow: '#FFD400', // El amarillo corporativo de Coppel
        coppelBlue: '#005596',   // El azul corporativo de Coppel
      },
    },
  },
  plugins: [],
}
