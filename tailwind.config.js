
export default {content: [
  './index.html',
  './src/**/*.{js,ts,jsx,tsx}'
],
  theme: {
    extend: {
      colors: {
        nova: {
          bg: '#0B0114',
          surface: '#1A0232',
          amber: '#FFC92C',
          lime: '#C9FF3F',
          slate: '#94A3B8',
        },
        primary: {
          50: '#E8F0F8',
          100: '#C5D9ED',
          200: '#9FBFE0',
          300: '#79A5D3',
          400: '#4E87C2',
          500: '#0F4C81',
          600: '#0D4374',
          700: '#0A3560',
          800: '#07274A',
          900: '#041A34',
        },
        accent: {
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
          700: '#C2410C',
          800: '#9A3412',
          900: '#7C2D12',
        },
        neutral: {
          50: '#FAFBFC',
          100: '#F3F4F6',
          200: '#E5E7EB',
          300: '#D1D5DB',
          400: '#9CA3AF',
          500: '#6B7280',
          600: '#4B5563',
          700: '#374151',
          800: '#1F2937',
          900: '#111827',
        }
      },
      fontFamily: {
        heading: ['"Poiret One"', 'Inter', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.06), 0 1px 2px -1px rgba(0, 0, 0, 0.06)',
        'card-hover': '0 10px 25px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.04)',
        'elevated': '0 20px 40px -12px rgba(0, 0, 0, 0.12)',
        'glow-amber': '0 0 20px -5px rgba(255, 201, 44, 0.4)',
        'glow-lime': '0 0 20px -5px rgba(201, 255, 63, 0.4)',
      }
    }
  }
}
