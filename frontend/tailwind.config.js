/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // 60-30-10 Color Rule Implementation
        primary: {
          // 60% - Primary color (69945F - Green)
          50: '#f0f4ef',
          100: '#d9e4d6',
          200: '#b3c9ad',
          300: '#8dae84',
          400: '#7ba36b',
          500: '#69945f', // Main primary color
          600: '#5e8555',
          700: '#4e6f47',
          800: '#3e5939',
          900: '#2e432b',
          950: '#1e2d1d',
        },
        secondary: {
          // 30% - Secondary color (212121 - Dark Gray)
          50: '#f6f6f6',
          100: '#e7e7e7',
          200: '#d1d1d1',
          300: '#b0b0b0',
          400: '#888888',
          500: '#6d6d6d',
          600: '#5d5d5d',
          700: '#4f4f4f',
          800: '#454545',
          900: '#3d3d3d',
          950: '#212121', // Main secondary color
        },
        accent: {
          // 10% - Accent color (F4F4F4 - Light Gray)
          50: '#fafafa',
          100: '#f4f4f4', // Main accent color
          200: '#e4e4e7',
          300: '#d4d4d8',
          400: '#a1a1aa',
          500: '#71717a',
          600: '#52525b',
          700: '#3f3f46',
          800: '#27272a',
          900: '#18181b',
          950: '#09090b',
        },
        // BMI Category Colors
        bmi: {
          underweight: '#3498db', // Blue
          normal: '#27ae60',      // Green
          overweight: '#f39c12',  // Orange
          obese: '#e74c3c',       // Red
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'bounce-in': 'bounceIn 0.6s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        bounceIn: {
          '0%': { transform: 'scale(0.3)', opacity: '0' },
          '50%': { transform: 'scale(1.05)' },
          '70%': { transform: 'scale(0.9)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
