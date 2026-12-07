# Chula — galería web

Web tipo galería (no tienda) de **Chula Streetwear**, la marca de Luna. Base minimalista (papel, negro, mucho aire, fotos como fotolibro). Las fotos se ven en gris con textura de puntos y, donde pasa el mouse o el dedo, aparecen con la paleta térmica de Chula (morado, cian, verde, lima, amarillo, magenta) y se van enfriando solas. Referencia de efecto: Hyundai Artlab.

- **Producción:** https://chulastreetwear.vercel.app
- **Sin dependencias:** HTML, CSS y JS a mano. Sin funciones de servidor.

## Estructura
- `index.html` — página (logos en SVG dentro del HTML; datos de fotos en `window.CHULA_FOTOS`).
- `styles.css`, `main.js` — diseño, capítulos en ritmo de fotolibro, contador de descubiertas, "Ver todo", visor con la foto original y símbolos que brotan al tocar la entrada.
- `termico.js` — efecto térmico en WebGL (gris con puntos + paleta Chula según el calor). Sin WebGL quedan las fotos normales en gris, a color al pasar encima.
- `assets/img/` — fotos WebP: `nombre.webp` (1800 px) y `nombre-s.webp` (800 px, la que usa el efecto).
- `assets/stickers/` — símbolos de Chula (estrella, corazón, C) recortados con textura térmica.
- `assets/brand/` — logo, ícono, estrella y corazón en SVG.
- `tools/version.mjs` — pone el hash del commit en el pie durante el build de Vercel.

## Contenido
**01 Calle** (20 fotos), **02 Azulejo** (10), **03 Estudio** (16). El contador de descubiertas vive solo en la visita (no se guarda).
Contacto (Instagram/WhatsApp): se llena en `window.CHULA_CONTACTO` dentro de `index.html`; si queda vacío, los botones no aparecen.

## Fuentes
Inter Tight, Space Mono e Instrument Serif (solo en "the best love"), de Google Fonts.
