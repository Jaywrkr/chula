# Chula — galería web

Web tipo galería (no tienda) de **Chula Streetwear**, la marca de Luna. Concepto: **Línea Chula, una noche en Tokio** — el logo se enciende como letrero de neón, la navegación es una línea de metro, cada sesión de fotos es una estación con su letrero de andén y su color neón.

- **Producción:** https://chulastreetwear.vercel.app
- **Sin dependencias:** HTML, CSS y JS a mano. Sin funciones de servidor.

## Estructura
- `index.html` — página (los logos van en SVG dentro del HTML; los datos de fotos en `window.CHULA_FOTOS`).
- `styles.css`, `main.js` — estilos y comportamiento: neón de entrada y cierre, línea de metro, rollo horizontal en escritorio (la ventana del tren), columna en celular, cursor estrella y visor con la etiqueta de Chula.
- `gl.js` — fotos en WebGL (se curvan con la velocidad y se separan en neón con el mouse). Solo en computadora; si no hay WebGL o la persona pidió menos movimiento, quedan las fotos normales.
- `assets/img/` — fotos en WebP: `nombre.webp` (1800 px) y `nombre-s.webp` (800 px).
- `assets/brand/` — logo, ícono, estrella y corazón en SVG (sacados de los .ai originales).
- `tools/version.mjs` — pone el hash del commit en el pie durante el build de Vercel.

## Contenido
Estaciones: **C00 Entrada**, **C01 Calle** (19 fotos), **C02 Azulejo** (10), **C03 Estudio** (16), **C04 Líneas** (Street, Glam, Eco, Collabs) y **C05 Fin** (lema).
Contacto (Instagram/WhatsApp): se llena en `window.CHULA_CONTACTO` dentro de `index.html`; si queda vacío, los botones no aparecen.

## Fuentes
Instrument Serif (en lugar de Migra, que es de pago), Inter Tight para los letreros, Space Mono (en lugar de OCR B) y Noto Sans JP para el japonés. Todas de Google Fonts.
