import tokens from './src/design-system/tokens.json' with { type: 'json' }

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        ft: {
          primary: {
            DEFAULT: tokens.color.primary.light,
            dark: tokens.color.primary.dark
          },
          surface: {
            DEFAULT: tokens.color.surface.light,
            muted: tokens.color.surfaceMuted.light,
            dark: tokens.color.surface.dark,
            'muted-dark': tokens.color.surfaceMuted.dark
          },
          text: {
            DEFAULT: tokens.color.text.light,
            muted: tokens.color.textMuted.light,
            dark: tokens.color.text.dark,
            'muted-dark': tokens.color.textMuted.dark
          },
          border: {
            DEFAULT: tokens.color.border.light,
            dark: tokens.color.border.dark
          },
          success: {
            DEFAULT: tokens.color.success.light,
            dark: tokens.color.success.dark
          },
          warning: {
            DEFAULT: tokens.color.warning.light,
            dark: tokens.color.warning.dark
          },
          danger: {
            DEFAULT: tokens.color.danger.light,
            dark: tokens.color.danger.dark
          }
        }
      },
      borderRadius: {
        'ft-md': tokens.radius.md,
        'ft-lg': tokens.radius.lg,
        'ft-xl': tokens.radius.xl,
        'ft-2xl': tokens.radius['2xl']
      },
      fontFamily: {
        ft: [tokens.font.sans]
      },
      minHeight: {
        touch: `${tokens.touchTargetMinPx}px`
      },
      minWidth: {
        touch: `${tokens.touchTargetMinPx}px`
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(100%)' },
          '100%': { transform: 'translateY(0)' }
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' }
        }
      },
      animation: {
        slideUp: 'slideUp 0.3s ease-out forwards',
        fadeIn: 'fadeIn 0.6s ease-out forwards',
        'fadeIn-delay': 'fadeIn 0.6s ease-out 0.2s forwards',
        'fadeIn-delay-2': 'fadeIn 0.6s ease-out 0.4s forwards',
        float: 'float 4s ease-in-out infinite'
      }
    }
  },
  plugins: [
    require('tailwindcss'),
    require('autoprefixer')
  ]
}
