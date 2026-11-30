# CREED · Celestial

- **Tienda:** https://creed-society.github.io/ — se instala en iPhone/Android como app.
- Los pedidos del carrito se envían por WhatsApp al número de `CONFIG.whatsapp` en `app.js`.

## Cómo cambiar cosas
- **Precios, nombres, descripciones:** lista `PRODUCTS` al inicio de `app.js`.
- **WhatsApp, envío gratis, fecha del contador:** objeto `CONFIG` al inicio de `app.js`.
- **Fotos de stock:** `assets/p/<id>-front.jpg` y `<id>-back.jpg`.
- **Fotos con modelo:** `assets/looks/<id>-front.jpg`, `<id>-back.jpg` (y opcional `<id>-extra.jpg`); la página las detecta sola.
- Después de cambiar algo, sube el número `v=` en `index.html` y `SHELL` en `sw.js` para que los celulares reciban la versión nueva.

## Instalar en el celular
- **iPhone (Safari):** Compartir → **Agregar a pantalla de inicio**.
- **Android (Chrome):** menú ⋮ → **Instalar app**.
