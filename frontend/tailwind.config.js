/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        carvana: {
          blue: '#00AED9',
          'blue-dark': '#008FB3',
          navy: '#1A2B3C',
          mint: '#E8F7FA',
          orange: '#FF6B35',
          gray: '#6B7280',
          light: '#F7F9FC',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
