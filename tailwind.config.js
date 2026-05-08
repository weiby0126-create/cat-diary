/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        cream: '#FFF8F0',
        blush: '#FFB6C1',
        coral: '#FF6F61',
        latte: '#FAF5EF',
        warmbrown: '#5D4E37',
      },
      fontFamily: {
        nunito: ['Nunito', 'sans-serif'],
        pingfang: ['PingFang SC', 'sans-serif'],
      },
      borderRadius: {
        'xl': '16px',
        '2xl': '24px',
      },
    },
  },
  plugins: [],
};
