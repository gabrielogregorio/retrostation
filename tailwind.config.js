/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx,html}'],
  theme: {
    extend: {
      colors: {
        textHighlited: '#ffffff',
        backgroundButton: 'rgb(255 255 255 / 0.08)',
        backgroundButtonHover: 'rgb(255 255 255 / 0.16)',

        // the Frutiger Aero palette lives in src/frontend/aero.css as CSS variables
      },
      fontSize: {
        size1: '15px',
        size2: '17px',
        size3: '19px',
        size4: '21px',
        size5: '23px',
        size6: '30px',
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
