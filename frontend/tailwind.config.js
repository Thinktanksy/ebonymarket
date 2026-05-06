/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#1a1a1a',
          light: '#2d2d2d',
        },
        orange: {
          DEFAULT: '#F68B1E',
          dark: '#d4720e',
          light: '#FFF3E0',
          pale: '#fff8f0',
        },
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Syne', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
