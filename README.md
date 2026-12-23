# Taller-Textil-Digital
TTD es una pagina estatica planeada para la cotizacion y montaje de ordenes de camisas de orden reflectivo de trabajo.

## Espacios del taller

La portada (`index.html`) reúne los tres espacios del taller: **TTD-C**, el cotizador de uniformes (`TTD-C.html`); **TTD-M**, el muestrario de logos (`TTD-M.html`); y **TTD-T**, el diseñador de toldos (`TTD-T.html`). Cada espacio incluye enlaces para volver al inicio y cambiar de herramienta.

## Estructura del proyecto

- `index.html`, `TTD-C.html`, `TTD-M.html` y `TTD-T.html`: páginas del sitio.
- `assets/css/`: estilos de las páginas y archivos fuente/generados de Tailwind.
- `assets/js/`: lógica de TTD-C y TTD-M.
- `data/`: catálogo y textos de configuración (`productos.json` y `textos.json`).
- `tailwind.config.js` y `package.json`: configuración y comandos del proyecto.

Para regenerar el CSS compilado, ejecuta `npm run build`.
