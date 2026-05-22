import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        mono: ['Courier New', 'monospace'],
      },
      colors: {
        primary: {
          DEFAULT: '#C8102E',
          dark:    '#A00D24',
          light:   '#E8304A',
          50:      '#FFF0F2',
          100:     '#FFD6DC',
        },
        dark: {
          bg:      '#0D0D0D',
          surface: '#161616',
          border:  '#2A2A2A',
          text:    '#F5F5F5',
          muted:   '#888888',
        },
        status: {
          pending:     '#D97706',
          'in-progress': '#2563EB',
          'on-hold':   '#EA580C',
          completed:   '#16A34A',
          cancelled:   '#6B7280',
          delayed:     '#DC2626',
        },
      },
      borderRadius: {
        'xl':  '12px',
        '2xl': '16px',
        '3xl': '24px',
      },
      boxShadow: {
        'glass':      '0 4px 24px rgba(200, 16, 46, 0.08), 0 1px 4px rgba(0,0,0,0.06)',
        'glass-dark': '0 4px 24px rgba(0,0,0,0.4)',
        'card':       '0 2px 16px rgba(200, 16, 46, 0.10)',
        'elevated':   '0 8px 32px rgba(0, 0, 0, 0.12)',
      },
      backdropBlur: {
        'glass': '12px',
      },
      animation: {
        'pulse-red': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in':   'fadeIn 0.3s ease-out',
        'slide-up':  'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

export default config
