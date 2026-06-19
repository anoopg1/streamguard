/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#9147ff',
          dark: '#772ce8',
          light: '#a970ff',
        },
      },
    },
  },
  plugins: [],
};
