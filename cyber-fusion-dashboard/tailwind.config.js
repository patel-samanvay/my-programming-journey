/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        bg: '#0b0f14',
        panel: '#111821',
        accent: '#1f6feb',
        critical: '#ff4d4f',
        high: '#ff9f43',
        medium: '#ffd166',
        low: '#2ecc71',
      },
      boxShadow: {
        glow: '0 0 24px rgba(31, 111, 235, 0.25)',
      },
    },
  },
  plugins: [],
};
