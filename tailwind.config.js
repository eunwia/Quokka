/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        quokka: {
          50: '#FDF9F3',
          100: '#FAF2E6',
          200: '#F4E3CB',
          300: '#EBCFA9',
          400: '#DFB480',
          500: '#C89355',
          600: '#AD743B',
          700: '#8A562B',
          800: '#6E4323',
          900: '#57351D',
          950: '#341D0E',
        },
        coral: {
          50: '#FFF5F3',
          100: '#FFE8E4',
          400: '#FF8A75',
          500: '#FF6B52',
          600: '#E84D33',
        },
        sage: {
          50: '#F4F8F5',
          100: '#E3EDE6',
          400: '#6FA47E',
          500: '#4E8A5E',
          600: '#3A6D47',
        },
        warmbg: '#FAF6F0',
        cardbg: '#FFFFFF',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Fredoka', 'sans-serif'],
        display: ['Fredoka', 'Plus Jakarta Sans', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        'soft': '0 8px 30px rgba(138, 86, 43, 0.06)',
        'soft-hover': '0 14px 35px rgba(138, 86, 43, 0.12)',
        'coral-glow': '0 8px 25px rgba(255, 107, 82, 0.25)',
      },
      animation: {
        'bounce-gentle': 'bounceGentle 2s infinite',
        'wiggle': 'wiggle 0.8s ease-in-out infinite',
        'pulse-subtle': 'pulseSubtle 3s infinite',
      },
      keyframes: {
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(-3%)' },
          '50%': { transform: 'translateY(0)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.85' },
        }
      }
    },
  },
  plugins: [],
}
