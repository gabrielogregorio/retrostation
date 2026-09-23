/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx,html}'],
  theme: {
    extend: {
      colors: {
        textHighlited: '#ffffff',
        backgroundButton: 'rgb(255 255 255 / 0.08)',
        backgroundButtonHover: 'rgb(255 255 255 / 0.16)',

        // paleta inspirada na interface do PS5 (sem copiar as cores exatas)
        deep: {
          900: '#060a14',
          800: '#0b1222',
          700: '#132038',
          600: '#1b2c4c',
          500: '#24395f',
        },
        accent: {
          DEFAULT: '#3d8bff',
          soft: '#7db4ff',
          deep: '#1b4fb0',
        },
        surface: {
          DEFAULT: 'rgb(255 255 255 / 0.06)',
          strong: 'rgb(255 255 255 / 0.12)',
          line: 'rgb(255 255 255 / 0.14)',
        },
      },
      fontSize: {
        size1: '15px',
        size2: '17px',
        size3: '19px',
        size4: '21px',
        size5: '23px',
        size6: '30px',
      },
      boxShadow: {
        focus: '0 0 0 3px rgba(255,255,255,0.95), 0 18px 45px -12px rgba(0,0,0,0.85)',
        tile: '0 16px 40px -18px rgba(0,0,0,0.9)',
        hero: '0 40px 80px -30px rgba(0,0,0,0.95)',
      },
      animation: {
        fadeIn: 'fadeIn .15s ease-in-out',
        fadeInUp: 'fadeInUp .35s cubic-bezier(0.22, 1, 0.36, 1)',
        surfaceIn: 'surfaceIn .28s cubic-bezier(0.22, 1, 0.36, 1)',
        ambient: 'ambient 18s ease-in-out infinite',
      },
      transitionTimingFunction: {
        console: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: () => ({
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 0.2 },
        },
        fadeInUp: {
          '0%': { opacity: 0, transform: 'translateY(18px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        surfaceIn: {
          '0%': { opacity: 0, transform: 'scale(0.97)' },
          '100%': { opacity: 1, transform: 'scale(1)' },
        },
        ambient: {
          '0%, 100%': { transform: 'scale(1.05) translate3d(0, 0, 0)', opacity: 0.55 },
          '50%': { transform: 'scale(1.12) translate3d(0, -1.5%, 0)', opacity: 0.75 },
        },
      }),
    },
  },
  plugins: [],
};
