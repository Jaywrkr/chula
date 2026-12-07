# Chula — galería web

Web tipo galería (no tienda) de **Chula Streetwear**, la marca de Luna. Home: collage de personas recortadas de las sesiones, con efecto térmico iridiscente en rojo, sobre una pared gris de puntos; se arma distinto en cada visita, las piezas se mueven con el mouse y al pasar el mouse o el dedo se dejan sellos blancos de la marca (C, CHULA, estrella, corazón, tigres de la Collab, "chula" en cursiva). Detallitos alrededor (cruces, códigos, etiquetas, código de barras, regla). Sesiones en tiras horizontales cortas: fotos en gris con puntos que se pintan con la misma paleta al pasar.

- **Producción:** https://chulastreetwear.vercel.app
- **Sin dependencias:** HTML, CSS y JS a mano. Sin funciones de servidor.

## Estructura
- `index.html` — página (logos en SVG dentro del HTML; datos de fotos en `window.CHULA_FOTOS`).
- `styles.css`, `main.js` — diseño, capítulos en ritmo de fotolibro, contador de descubiertas, "Ver todo", visor con la foto original y símbolos que brotan al tocar la entrada.
- `termico.js` — efecto térmico en WebGL (gris con puntos + paleta Chula según el calor). Sin WebGL quedan las fotos normales en gris, a color al pasar encima.
- `assets/img/` — fotos WebP: `nombre.webp` (1800 px) y `nombre-s.webp` (800 px, la que usa el efecto).
- `assets/collage/` — 20 personas recortadas (p00–p19) y 3 formas de la marca (s-*) ya en térmico iridiscente rojo, más la pared gris de fondo (fondo y fondo-m). Se generan con `rembg` fuera de la web; en la web solo hay imágenes.
- `assets/brand/colab-tigres.png`, `script-chula.png` — dibujos sacados de los archivos de Chula Collab, usados como sellos e interludios.
- `assets/brand/` — logo, ícono, estrella y corazón en SVG.
- `tools/version.mjs` — pone el hash del commit en el pie durante el build de Vercel.

## Contenido
**01 Calle** (20 fotos), **02 Azulejo** (10), **03 Estudio** (16). El contador de descubiertas vive solo en la visita (no se guarda).
Contacto (Instagram/WhatsApp): se llena en `window.CHULA_CONTACTO` dentro de `index.html`; si queda vacío, los botones no aparecen.

## Fuentes
Inter Tight, Space Mono e Instrument Serif (solo en "the best love"), de Google Fonts.
