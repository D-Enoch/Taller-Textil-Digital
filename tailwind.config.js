module.exports = {
  content: ['./index.html', './assets/js/app.js', './muestrario.html', './assets/js/muestrario.js'],
  theme: {
    extend: {
      colors: {
        pizarra: {
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a'
        },
        seguridad: {
          DEFAULT: '#f59e0b',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706'
        },
        marino: '#0f2a47'
      }
    }
  },
  plugins: []
};
