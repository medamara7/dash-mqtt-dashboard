/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        talan: {
          bg: '#0F172A',
          card: '#1E293B',
          border: '#334155',
          blue: '#2563EB',
          magenta: '#EC4899',
          olive: '#84CC16',
          alert: '#EF4444',
          subtext: '#94A3B8'
        }
      },
      fontFamily: {
        sans: ['Inter', 'Roboto', 'sans-serif']
      },
      animation: {
        'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-red': 'glowRed 1.5s ease-in-out infinite alternate',
      },
      keyframes: {
        glowRed: {
          '0%': { boxShadow: '0 0 5px rgba(239, 68, 68, 0.4), inset 0 0 5px rgba(239, 68, 68, 0.2)' },
          '100%': { boxShadow: '0 0 20px rgba(239, 68, 68, 0.8), inset 0 0 10px rgba(239, 68, 68, 0.5)' },
        }
      }
    },
  },
  plugins: [],
}
