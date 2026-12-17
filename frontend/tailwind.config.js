/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sky: { DEFAULT: '#92C5DE', soft: '#D7EAF3' },
        mist: '#F4F9FC',
        lime: { DEFAULT: '#B8BE5D', soft: '#EEF0CF' },
        olive: '#8D9432',
        forest: '#3B4616',
        ink: '#141517',
      },
      fontFamily: { sans: ['"Manrope Variable"', 'Manrope', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'] },
      borderRadius: { card: '22px' },
    },
  },
  plugins: [],
};
