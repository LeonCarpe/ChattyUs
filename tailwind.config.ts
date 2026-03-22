import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#d44060',
          hover:   '#bc3554',
          light:   '#fdf0f3',
        },
        surface:  '#faf9f7',
        card:     '#ffffff',
        border: {
          DEFAULT: '#e8e4df',
          strong:  '#d4cdc7',
        },
        text: {
          DEFAULT: '#1a1517',
          muted:   '#6b5f68',
          faint:   '#9e9299',
        },
        success: {
          DEFAULT: '#3d8c5a',
          light:   '#f0faf4',
        },
        warning: {
          DEFAULT: '#b87333',
          light:   '#fff8f0',
        },
        error: {
          DEFAULT: '#c0392b',
          light:   '#fef5f4',
        },
        info: {
          DEFAULT: '#3a7abf',
          light:   '#f0f6fd',
        },
        open: {
          DEFAULT: '#3a7abf',
          bg:      '#f0f6fd',
        },
        resolved: {
          DEFAULT: '#3d8c5a',
          bg:      '#f0faf4',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Helvetica Neue', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        sm:  '0.375rem',
        md:  '0.625rem',
        lg:  '1rem',
        xl:  '1.5rem',
        '2xl': '2rem',
      },
      boxShadow: {
        card:       '0 1px 3px rgba(26,21,23,0.06), 0 1px 2px rgba(26,21,23,0.04)',
        'card-hover': '0 4px 12px rgba(26,21,23,0.10), 0 2px 4px rgba(26,21,23,0.06)',
        modal:      '0 20px 60px rgba(26,21,23,0.15)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          from: { backgroundPosition: '-200% 0' },
          to:   { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.2s ease-out',
        shimmer:   'shimmer 1.5s infinite',
      },
    },
  },
  plugins: [],
}

export default config
