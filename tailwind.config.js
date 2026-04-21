/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1f2933',
        paper: '#fbfaf7',
        moss: '#4f6f52',
        clay: '#9a5b47',
        sea: '#2f6f73'
      },
      boxShadow: {
        soft: '0 18px 45px rgba(31, 41, 51, 0.12)'
      }
    }
  },
  plugins: []
};
