/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Apple Design Tokens
      colors: {
        // Apple Blue - Primary
        primary: {
          DEFAULT: '#007AFF',
          50: '#E5F2FF',
          100: '#CCE4FF',
          200: '#99C9FF',
          300: '#66AEFF',
          400: '#3393FF',
          500: '#007AFF',
          600: '#0062CC',
          700: '#004999',
          800: '#003166',
          900: '#001833',
        },
        // Apple Gray Scale
        gray: {
          50: '#FBFBFD',
          100: '#F5F5F7',
          200: '#E8E8ED',
          300: '#D1D1D6',
          400: '#AEAEB2',
          500: '#6E6E73',
          600: '#48484A',
          700: '#3D3D3D',
          800: '#1D1D1F',
          900: '#111113',
          950: '#0A0A0C',
        },
        // Semantic Colors
        success: '#34C759',
        warning: '#FF9500',
        error: '#FF3B30',
        info: '#5AC8FA',
        // Surface Colors
        surface: {
          primary: '#FFFFFF',
          secondary: '#F5F5F7',
          tertiary: '#FAFAFA',
          elevated: '#FFFFFF',
        },
        // Background
        bg: {
          primary: '#FBFBFD',
          secondary: '#F5F5F7',
          tertiary: '#FAFAFA',
        },
      },
      // Typography - Apple SF Pro
      fontFamily: {
        sans: ['SF Pro Display', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
        display: ['SF Pro Display', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
        body: ['SF Pro Text', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        xs: ['12px', { lineHeight: '1.4', fontWeight: '400' }],
        sm: ['14px', { lineHeight: '1.4', fontWeight: '400' }],
        base: ['16px', { lineHeight: '1.5', fontWeight: '400' }],
        lg: ['20px', { lineHeight: '1.4', fontWeight: '500' }],
        xl: ['24px', { lineHeight: '1.3', fontWeight: '600' }],
        '2xl': ['32px', { lineHeight: '1.2', fontWeight: '700' }],
        '3xl': ['40px', { lineHeight: '1.1', fontWeight: '700' }],
        '4xl': ['48px', { lineHeight: '1.1', fontWeight: '700' }],
      },
      // Spacing - 8px grid (Apple standard)
      spacing: {
        0: '0',
        1: '4px',
        2: '8px',
        3: '12px',
        4: '16px',
        5: '20px',
        6: '24px',
        7: '28px',
        8: '32px',
        9: '36px',
        10: '40px',
        11: '44px',
        12: '48px',
        14: '56px',
        16: '64px',
        20: '80px',
        24: '96px',
      },
      // Border Radius - Apple uses rounded corners
      borderRadius: {
        sm: '6px',
        md: '12px',
        lg: '16px',
        xl: '20px',
        '2xl': '24px',
        full: '9999px',
      },
      // Shadows - Apple-style subtle shadows
      boxShadow: {
        'card': '0 2px 8px rgba(0, 0, 0, 0.04)',
        'card-hover': '0 4px 12px rgba(0, 0, 0, 0.06)',
        'elevated': '0 8px 24px rgba(0, 0, 0, 0.08)',
        'elevated-hover': '0 12px 32px rgba(0, 0, 0, 0.12)',
        'floating': '0 16px 48px rgba(0, 0, 0, 0.12)',
        'button': '0 1px 3px rgba(0, 0, 0, 0.04)',
        'button-hover': '0 4px 12px rgba(0, 0, 0, 0.08)',
        'sidebar': '0 0 40px rgba(0, 0, 0, 0.03)',
        'focus': '0 0 0 4px rgba(0, 122, 255, 0.3)',
      },
      // Transitions - Smooth Apple-style
      transitionDuration: {
        fast: '150ms',
        normal: '300ms',
        slow: '500ms',
      },
      transitionTimingFunction: {
        'apple': 'cubic-bezier(0.25, 0.1, 0.25, 1)',
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      // Animation
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.4s ease-out forwards',
        'slide-in-left': 'slideInLeft 0.3s ease-out forwards',
        'scale-in': 'scaleIn 0.2s ease-out forwards',
        'pulse-subtle': 'pulseSubtle 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInLeft: {
          '0%': { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
      },
      // Backdrop blur
      backdropBlur: {
        xs: '2px',
        sm: '4px',
        md: '8px',
        lg: '16px',
        xl: '24px',
      },
    },
  },
  plugins: [],
};
