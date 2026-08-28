/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Paleta oficial ParkFlow (sección 23)
        petrolio: {
          DEFAULT: '#123047',
          light: '#2F5D73',
        },
        acero: {
          DEFAULT: '#2F5D73',
        },
        turquesa: {
          DEFAULT: '#2BA6A0',
          dark: '#249086',
        },
        fondo: '#F8FAFB',
        superficie: '#FFFFFF',
        secundario: '#EEF3F6',
        texto: {
          principal: '#172A35',
          secundario: '#647783',
        },
        borde: '#DCE5EA',
        // Estados visuales (sección 24)
        estado: {
          disponible: '#2E9D6F',
          ocupado: '#D95C5C',
          reservado: '#D9A441',
          fuera: '#7A858C',
          info: '#3D7EA6',
        },
      },
      borderRadius: {
        sm: '0.125rem',
        DEFAULT: '0.25rem',
        md: '0.375rem',
        lg: '0.5rem',
        xl: '0.75rem',
      },
      spacing: {
        contenedor: '24px',
        entre: '20px',
      },
      fontFamily: {
        sans: ['Hanken Grotesk', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        tarjeta: '0px 2px 4px rgba(23, 42, 53, 0.04)',
        flotante: '0px 10px 20px rgba(18, 48, 71, 0.08)',
      },
    },
  },
  plugins: [],
}
