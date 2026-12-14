/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        arena: {
          bg: '#09090A',
          secondary: '#100D0B',
          card: '#191512',
          elevated: '#241C17',
          orange: '#FF8239',
          electric: '#FF5817',
          light: '#FFAB69',
          gold: '#FF9959',
          text: '#FFF4EA',
          muted: '#C8BDB5',
          border: 'rgba(255, 130, 57, 0.25)',
        },
        semantic: {
          success: '#4ADE80',
          warning: '#FBBF24',
          error: '#FF5757',
        },
      },
      fontFamily: {
        display: ['Orbitron', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'orange-glow': '0 0 24px rgba(255, 130, 57, 0.35)',
        'orange-soft': '0 8px 32px rgba(255, 88, 23, 0.18)',
        'arena-card': '0 16px 40px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 171, 105, 0.08)',
      },
      animation: {
        float: 'float 4.2s ease-in-out infinite',
        'spin-slow': 'spin 18s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};
