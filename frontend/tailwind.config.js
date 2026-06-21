/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        /* ── Primary: Electric Violet ── */
        primary: {
          50: '#f5f0ff',
          100: '#ede5ff',
          200: '#dcceff',
          300: '#c4a8ff',
          400: '#a875ff',
          500: '#8b3dff',
          600: '#7c1fff',
          700: '#6d0eef',
          800: '#5b0cc8',
          900: '#4b0ba3',
          950: '#2d0070',
        },
        /* ── Secondary: Cyan ── */
        secondary: {
          50: '#ecfeff',
          100: '#cffafe',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
          700: '#0e7490',
          800: '#155e75',
          900: '#164e63',
          950: '#083344',
        },
        /* ── Semantic surface tokens ── */
        background: 'var(--background)',
        surface: 'var(--surface)',
        'surface-raised': 'var(--surface-raised)',
        foreground: 'var(--foreground)',
        'foreground-muted': 'var(--foreground-muted)',
        border: 'var(--border)',
        ring: 'var(--ring)',
        /* ── Status ── */
        success: {
          DEFAULT: '#22c55e',
          foreground: '#ffffff',
          light: '#dcfce7',
        },
        warning: {
          DEFAULT: '#f59e0b',
          foreground: '#ffffff',
          light: '#fef3c7',
        },
        error: {
          DEFAULT: '#ef4444',
          foreground: '#ffffff',
          light: '#fee2e2',
        },
        info: {
          DEFAULT: '#3b82f6',
          foreground: '#ffffff',
          light: '#dbeafe',
        },
      },
      fontFamily: {
        display: ['Clash Display', 'Satoshi', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        xl: '12px',
        '2xl': '16px',
        '3xl': '20px',
      },
      boxShadow: {
        glow: '0 0 15px -3px rgba(139, 61, 255, 0.3)',
        'glow-lg': '0 0 30px -5px rgba(139, 61, 255, 0.4)',
        'glow-cyan': '0 0 15px -3px rgba(6, 182, 212, 0.3)',
        'glow-cyan-lg': '0 0 30px -5px rgba(6, 182, 212, 0.4)',
        'soft': '0 2px 8px -2px rgba(0, 0, 0, 0.15)',
        'soft-lg': '0 4px 16px -4px rgba(0, 0, 0, 0.2)',
        'elevated': '0 8px 30px -8px rgba(0, 0, 0, 0.3)',
      },
    },
  },
  plugins: [],
};
