# Chula — galería web

Web tipo galería (no tienda) de **Chula Streetwear**, la marca de Luna. Dirección: revista de moda callejera de Tokio — grilla, mucho espacio, textos verticales, un solo neón por capítulo.

- **Producción:** https://chulastreetwear.vercel.app
- **Sin dependencias:** HTML, CSS y JS a mano. Sin funciones de servidor.

## Estructura
- `index.html` — página (los logos van en SVG dentro del HTML; los datos de fotos en `window.CHULA_FOTOS`).
- `styles.css`, `main.js` — estilos y comportamiento (rollo horizontal en escritorio, columna en celular, visor de fotos).
- `assets/img/` — fotos en WebP: `nombre.webp` (1800 px) y `nombre-s.webp` (800 px).
- `assets/brand/` — logo, ícono, estrella y corazón en SVG (sacados de los .ai originales).
- `tools/version.mjs` — pone el hash del commit en el pie durante el build de Vercel.

## Contenido
Tres sesiones: **01 Calle** (19 fotos), **02 Azulejo** (10), **03 Estudio** (16), más la portada.
Contacto (Instagram/WhatsApp): se llena en `window.CHULA_CONTACTO` dentro de `index.html`; si queda vacío, los botones no aparecen.

## Fuentes
Instrument Serif (en lugar de Migra, que es de pago), Space Mono (en lugar de OCR B) y Noto Serif JP solo para los caracteres japoneses. Todas de Google Fonts.
