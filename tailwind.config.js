/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Hiragino Sans', 'Yu Gothic', 'Meiryo', 'system-ui', 'sans-serif'],
      },
      lineHeight: {
        'loose-jp': '2',
      },
      letterSpacing: {
        'jp': '0.02em',
      },
    },
  },
  plugins: [],
};
