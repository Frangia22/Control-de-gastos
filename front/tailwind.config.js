/** @type {import('tailwindcss').Config} */
export default {
  // darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' }
        }
      },
      animation: {
        slideUp: 'slideUp 0.3s ease-out forwards'
      }
    }
  },
  plugins: [
    require('tailwindcss'),
    require('autoprefixer')
  ]
}
