# Taller-Textil-Digital
TTD es una pagina estatica planeada para la cotizacion y montaje de ordenes de camisas de orden reflectivo de trabajo.

## Muestrario de logos

TTD-M, el muestrario de logos, está disponible desde la pestaña **TTD-M** del encabezado, o directamente en `muestrario.html`. Desde allí se puede volver al cotizador con la pestaña **Cotizador**. TTD-T también incluye enlaces de regreso al cotizador y a TTD-M. Las páginas y sus recursos se publican junto al resto de este sitio estático.

## Estructura del proyecto

- `index.html`, `muestrario.html` y `TTD-T.html`: páginas del sitio.
- `assets/css/`: estilos de las páginas y archivos fuente/generados de Tailwind.
- `assets/js/`: lógica del cotizador y del muestrario.
- `data/`: catálogo y textos de configuración (`productos.json` y `textos.json`).
- `tailwind.config.js` y `package.json`: configuración y comandos del proyecto.

Para regenerar el CSS compilado, ejecuta `npm run build`.
