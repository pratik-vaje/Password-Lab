/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#050607',
        charcoal: '#0f1114',
        neon: '#39ff88',
        electric: '#2fb8ff',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'Consolas', 'monospace'],
      },
      backdropBlur: { glass: '18px' },
      keyframes: {
        fadeUp: { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'none' } },
        pulseGlow: { '0%,100%': { boxShadow: '0 0 0 0 rgba(57,255,136,0.25)' }, '50%': { boxShadow: '0 0 24px 2px rgba(57,255,136,0.35)' } },
      },
      animation: {
        fadeUp: 'fadeUp .45s ease-out both',
        pulseGlow: 'pulseGlow 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
