/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#fff9f4', cream: '#fff4ec', paper: '#fffefc', peach: '#f8ddc8', dusty: '#d99baf',
        ink: { DEFAULT: '#514343', soft: '#695a57', faint: '#756663' },
        lavender: { 50: '#f4eef8', 100: '#ebe1f2', 200: '#ddd5f0', 500: '#80678e', 600: '#765980', 700: '#665078' },
        rose: { 50: '#fcecef', 100: '#f2c6d2', 500: '#b5566a', 600: '#9f4658', 700: '#833a49' },
        sage: { 50: '#f1f6f2', 100: '#d6e5d5', 500: '#5f8a69', 600: '#4b7255', 700: '#3c5b45' },
      },
      fontFamily: {
        sans: ['DM Sans Variable', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'],
        display: ['"Lora Variable"', 'Georgia', 'serif'],
      },
      borderRadius: { xl: '0.875rem', '2xl': '1.125rem' },
    },
  },
  plugins: [],
};
