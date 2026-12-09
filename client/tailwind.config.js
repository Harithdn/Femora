/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#faf8f6',
        ink: { DEFAULT: '#2b2a33', soft: '#55535f', faint: '#7a7885' },
        lavender: { 50: '#f5f2fb', 100: '#ebe5f7', 200: '#d8cdef', 500: '#7c65b8', 600: '#6a54a6', 700: '#574489' },
        rose: { 50: '#fbf1f2', 100: '#f6dfe2', 500: '#b5566a', 600: '#9f4658', 700: '#833a49' },
        sage: { 50: '#f1f6f2', 100: '#dde9df', 500: '#5f8a69', 600: '#4b7255', 700: '#3c5b45' },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'],
        display: ['"DM Serif Display"', 'Georgia', 'serif'],
      },
      borderRadius: { xl: '0.875rem', '2xl': '1.125rem' },
    },
  },
  plugins: [],
};
