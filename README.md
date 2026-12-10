# Chula — galería web

Web tipo galería de colecciones (no tienda) de **Chula Streetwear**, la marca de Luna. Referencias de Pamela: **Void** (Behance) para el arte —fotos tal cual, logo rojo grande encima, paneles rojos— y **Miyabi** (Pinterest) para la diagramación —página blanca, barra con logo en bloque de color, textos en mayúsculas justificados, lista de colecciones con foto flotante, logo gigante al final—, todo en el rojo de Chula. A las fotos no se les aplica ningún efecto; los elementos de la marca (tigres, corazón, C, estrella, "chula" en cursiva, logo) van detrás y se mueven a otra velocidad al bajar.

- **Producción:** https://chulastreetwear.vercel.app
- **Sin dependencias:** HTML, CSS y JS a mano. Sin funciones de servidor.

## Estructura
- `index.html` — página (logos en SVG dentro del HTML; datos de fotos en `window.CHULA_FOTOS`).
- `styles.css`, `main.js` — diseño, colecciones (5 fotos por colección en la página; el resto en "Ver toda la colección"), elementos de fondo con movimiento, "Ver todo" y visor.
- `assets/img/` — fotos WebP: `nombre.webp` (1800 px) y `nombre-s.webp` (800 px, la que usa el efecto).
- `assets/brand/colab-tigres.png`, `script-chula.png` — dibujos sacados de los archivos de Chula Collab, usados como sellos e interludios.
- `assets/brand/` — logo, ícono, estrella y corazón en SVG.
- `tools/version.mjs` — pone el hash del commit en el pie durante el build de Vercel.

## Contenido
**01 Calle** (20 fotos), **02 Azulejo** (10), **03 Estudio** (16). El contador de descubiertas vive solo en la visita (no se guarda).
Contacto (Instagram/WhatsApp): se llena en `window.CHULA_CONTACTO` dentro de `index.html`; si queda vacío, los botones no aparecen.

## Fuentes
Inter Tight, Space Mono e Instrument Serif (solo en "the best love"), de Google Fonts.
