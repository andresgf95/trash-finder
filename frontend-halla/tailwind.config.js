/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#F1F8F3',
          100: '#DDEFE2',
          200: '#B9DFC5',
          300: '#8BC9A0',
          400: '#55AA77',
          500: '#2E8B62',
          600: '#217451',
          700: '#176B4D',
          800: '#12523D',
          900: '#0D392C',
        },
        secondary: {
          50: '#FFF6E9',
          100: '#FFE8C5',
          200: '#FFD29A',
          300: '#FFB968',
          400: '#FF9652',
          500: '#FF7657',
          600: '#E95E43',
          700: '#C84A35',
          800: '#A53D2E',
          900: '#7F3127',
        },
        surface: '#FFFFFF',
        background: '#F7F5EF',
        text: {
          primary: '#17211D',
          secondary: '#617069',
        },
        success: '#176B4D',
        warning: '#D88728',
        error: '#C84A35',
        info: '#3D6EFF',
        ink: '#17211D',
        cream: '#F7F5EF',
        lime: '#C7F36B',
        trust: '#3D6EFF',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '30': '7.5rem',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
      },
      boxShadow: {
        'card': '0 10px 30px rgba(23, 33, 29, 0.06)',
        'card-hover': '0 18px 42px rgba(23, 33, 29, 0.12)',
        'fab': '0 12px 30px rgba(23, 107, 77, 0.28)',
        'soft': '0 2px 10px rgba(23, 33, 29, 0.06)',
      },
      transitionDuration: {
        '200': '200ms',
        '300': '300ms',
      },
    },
  },
  plugins: [],
}