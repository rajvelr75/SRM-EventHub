/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        srm: {
          primary: '#0C4DA2',
          bgBlue: '#E6F2FF',
          yellow: '#F9B001',
          gold: '#E4B316',
          white: '#FFFFFF',
          bgWhite: '#F6F6F6',
          bgGrey: '#E8E8E8',
          lightBlue: '#E0E8F2',
          darkGrey: '#313131'
        },
        status: {
          planned: '#3b82f6',    // Blue
          happening: '#10b981',  // Emerald
          completed: '#6366f1',  // Indigo
          cancelled: '#ef4444',  // Red
          postponed: '#f59e0b',  // Amber
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
      }
    },
  },
  plugins: [],
}
