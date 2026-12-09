/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx}', './src/**/*.{js,jsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        'travix-cyan': '#00D4FF',
        'travix-navy': '#020024',
        'travix-ocean': '#006B91',
        'travix-card': '#071B36',
      },
    },
  },
  plugins: [],
};
