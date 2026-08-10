/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0A0C11',
          900: '#0F1219',
          800: '#151925',
          700: '#1D2231',
          600: '#2A3040',
        },
        mist: {
          400: '#7A8098',
          300: '#9AA0B5',
          200: '#C4C8D6',
          100: '#E8EAF0',
        },
        voice: {
          DEFAULT: '#4EE1B0',
          soft: '#2FA98A',
          glow: '#8FFFDA',
        },
        amber: {
          DEFAULT: '#F5A65B',
        },
        coral: {
          DEFAULT: '#FF6B6B',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 40px rgba(78, 225, 176, 0.25)',
      },
      keyframes: {
        pulseRing: {
          '0%': { transform: 'scale(1)', opacity: '0.6' },
          '100%': { transform: 'scale(1.8)', opacity: '0' },
        },
        barBounce: {
          '0%, 100%': { transform: 'scaleY(0.3)' },
          '50%': { transform: 'scaleY(1)' },
        },
      },
      animation: {
        pulseRing: 'pulseRing 1.6s cubic-bezier(0.4,0,0.6,1) infinite',
        barBounce: 'barBounce 0.9s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
