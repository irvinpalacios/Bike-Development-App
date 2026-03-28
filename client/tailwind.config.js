/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // ── Kinetic Neon color palette ─────────────────────────────────────────
      colors: {
        // Surface hierarchy — nested physical layers
        'surface-dim':    '#0a0a0b', // The road (darkest)
        'surface':        '#0e0e0f', // Base
        'surface-low':    '#131314', // Section
        'surface-mid':    '#1a1a1b', // Card
        'surface-high':   '#202021', // Elevated card
        'surface-bright': '#2a2a2b', // Active / illuminated

        // Brand accents
        'primary':           '#FF5D23', // The engine — high-action orange
        'primary-container': '#7a2000', // Darker engine
        'secondary':         '#CCFF00', // The reward — cyber lime
        'tertiary':          '#8B5CF6', // The rhythm — purple
        'tertiary-container':'#3b1a8a', // Deep purple

        // Text
        'on-surface':        '#e8e5e6', // Primary text
        'on-muted':          '#adaaab', // Secondary text (never pure white)
      },

      // ── Typography ─────────────────────────────────────────────────────────
      fontFamily: {
        lexend:  ['Lexend', 'sans-serif'],
        jakarta: ['"Plus Jakarta Sans"', 'sans-serif'],
      },

      // ── Luminous elevation shadows (no heavy drop shadows) ─────────────────
      boxShadow: {
        'glow-primary':       '0 0 24px rgba(255, 93, 35, 0.15)',
        'glow-primary-md':    '0 0 16px rgba(255, 93, 35, 0.30)',
        'glow-primary-focus': '0 0 0 3px rgba(255, 93, 35, 0.30)',
        'glow-secondary':     '0 0 12px rgba(204, 255, 0, 0.45)',
        'glow-tertiary':      '0 0 12px rgba(139, 92, 246, 0.25)',
      },

      // ── Animations ─────────────────────────────────────────────────────────
      animation: {
        'streak-pulse': 'streak-pulse 2s ease-in-out infinite',
        'fade-up':      'fade-up 0.35s ease-out both',
      },
      keyframes: {
        'streak-pulse': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%':       { opacity: '0.85', transform: 'scale(1.03)' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
