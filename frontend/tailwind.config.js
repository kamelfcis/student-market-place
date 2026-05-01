/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#030712',
          surface: '#0d1117',
          elevated: '#161b27',
          card: '#1a2030',
        },
        primary: {
          DEFAULT: '#818cf8',
          dark: '#6366f1',
          light: '#a5b4fc',
          glow: 'rgba(99,102,241,0.4)',
        },
        cyan: {
          DEFAULT: '#22d3ee',
          glow: 'rgba(34,211,238,0.4)',
        },
        violet: {
          DEFAULT: '#a78bfa',
          glow: 'rgba(167,139,250,0.4)',
        },
        border: {
          DEFAULT: 'rgba(129,140,248,0.15)',
          bright: 'rgba(129,140,248,0.4)',
        },
        text: {
          primary: '#f1f5f9',
          secondary: '#94a3b8',
          muted: '#475569',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'cyber-grid': 'linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(to right, rgba(99,102,241,0.04) 1px, transparent 1px)',
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'hero-gradient': 'linear-gradient(135deg, #030712 0%, #0d1117 50%, #0a0d1a 100%)',
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'glow-pulse': 'glow-pulse 3s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s linear infinite',
        'spin-slow': 'spin 8s linear infinite',
        'slide-in-right': 'slide-in-right 0.6s ease-out',
        'slide-in-left': 'slide-in-left 0.6s ease-out',
        'fade-up': 'fade-up 0.7s ease-out',
        'border-glow': 'border-glow 3s ease-in-out infinite alternate',
        'particle-float': 'particle-float 8s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 10px rgba(99,102,241,0.2), 0 0 20px rgba(99,102,241,0.1)' },
          '50%': { boxShadow: '0 0 20px rgba(99,102,241,0.5), 0 0 40px rgba(99,102,241,0.2), 0 0 60px rgba(99,102,241,0.1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(60px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        'slide-in-left': {
          '0%': { transform: 'translateX(-60px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        'fade-up': {
          '0%': { transform: 'translateY(30px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'border-glow': {
          '0%': { borderColor: 'rgba(99,102,241,0.2)' },
          '100%': { borderColor: 'rgba(99,102,241,0.6)' },
        },
        'particle-float': {
          '0%, 100%': { transform: 'translate(0, 0) rotate(0deg)', opacity: '0.3' },
          '33%': { transform: 'translate(30px, -30px) rotate(120deg)', opacity: '0.8' },
          '66%': { transform: 'translate(-20px, 20px) rotate(240deg)', opacity: '0.5' },
        },
      },
      boxShadow: {
        'glow': '0 0 20px rgba(99,102,241,0.3)',
        'glow-lg': '0 0 40px rgba(99,102,241,0.3), 0 0 80px rgba(99,102,241,0.1)',
        'glow-cyan': '0 0 20px rgba(34,211,238,0.3)',
        'glow-violet': '0 0 20px rgba(167,139,250,0.3)',
        'card': '0 4px 24px rgba(0,0,0,0.4)',
        'card-hover': '0 8px 40px rgba(0,0,0,0.6), 0 0 20px rgba(99,102,241,0.2)',
      },
    },
  },
  plugins: [],
}
