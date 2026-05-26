/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#EBF5FB',
          100: '#D6EAF8',
          500: '#2980B9',
          600: '#1F618D',
          900: '#1A3A5C',
        },
        gold: {
          50:  '#FEF9E7',
          400: '#D4AC0D',
        },
        success: '#1E8449',
        warning: '#CA6F1E',
        danger:  '#922B21',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        'card':  '0 2px 8px 0 rgba(26,58,92,0.08)',
        'modal': '0 8px 32px 0 rgba(26,58,92,0.18)',
        'btn':   '0 2px 6px 0 rgba(41,128,185,0.25)',
      },
      animation: {
        'slide-up': 'slideUp 0.25s cubic-bezier(0.34,1.56,0.64,1)',
        'fade-in':  'fadeIn 0.2s ease',
      },
      keyframes: {
        slideUp: {
          '0%':   { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
