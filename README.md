# Chula — galería web

Web tipo galería de colecciones (no tienda) de **Chula Streetwear**, la marca de Luna. Referencias de Pamela: **Void** (Behance) para el arte —fotos tal cual, logo rojo grande encima, paneles rojos— y **Miyabi** (Pinterest) para la diagramación —página blanca, barra con logo en bloque de color, textos en mayúsculas justificados, lista de colecciones con foto flotante, logo gigante al final—, todo en el rojo de Chula. A las fotos no se les aplica ningún efecto; los elementos de la marca (tigres, corazón, C, estrella, "chula" en cursiva, logo) van detrás y se mueven a otra velocidad al bajar.

- **Producción:** https://chulastreetwear.vercel.app
- **Sin dependencias:** HTML, CSS y JS a mano. Sin funciones de servidor.

## Estructura
- `index.html` — portada: obturador a pantalla completa, intro, lista de colecciones, los tres capítulos que crecen al bajar, Collab y pie.
- `calle/`, `azulejo/`, `estudio/` — una página por colección con todas sus fotos, elementos de marca detrás y "Siguiente colección" al final.
- Las páginas se generan con un script (fuera del repo) a partir de `assets/fotos.json`; los datos de fotos van en `window.CHULA_COLS`.
- `app.js` — scroll suave (Lenis, en `assets/vendor/`), textos que entran palabra por palabra, fotos que se revelan con máscara, parallax de los elementos de marca, barra que se esconde al bajar, paso entre páginas (la foto viaja de una página a la otra; en navegadores sin esa función, una cortina roja), "Ver todo" y visor.
- `obturador.js` — la portada de la ráfaga de fotos: pantalla de carga que cuenta los cuadros y se abre como cortina de cámara (solo al llegar de afuera), mouse o dedo (en el celular, una seña animada de un dedo que desliza). Usa las fotos medianas para la ráfaga y cambia a la grande cuando la foto se queda quieta.
- Cursor propio con etiquetas (Dispara, Ver, Entrar, Siguiente) y sonido del obturador opcional (botón Sonido; apagado por defecto, se recuerda en el navegador), en `app.js`.
- El CSS va dentro de cada página al generarla; el logo va una sola vez por página como símbolo.
- Pie rojo con cinta de frases, enlaces a las colecciones, "Volver arriba" y sellos que quedan al pasar el mouse (o tocar en el celular).
- `styles.css` — diseño. `assets/fonts/` — fuentes alojadas en el sitio.
- `assets/img/` — fotos WebP por ancho real: `nombre-s.webp` (900 px), `nombre.webp` (1600 px) y `nombre-xl.webp` (2400 px, para fotos a pantalla completa y el visor).
- `assets/arte/` — ilustraciones de la marca sacadas del Drive (tigres, corazón con serpiente, tigre trepando, chula en cursiva, "self love" en líneas, insignias C/estrella/corazón, corazón sagrado, logos de la collab) como máscaras para teñir en rojo, rosa o blanco.
- `assets/brand/` — logo, ícono, estrella, corazón y dibujos de Chula Collab.
- `tools/version.mjs` — pone el hash del commit en el pie de cada página durante el build de Vercel.

## Contenido
**01 Calle** (20 fotos), **02 Azulejo** (10), **03 Estudio** (16).
Contacto (Instagram/WhatsApp): se llena en `window.CHULA_CONTACTO` dentro de cada página; si queda vacío, los botones no aparecen.

## Fuentes
Fraunces (títulos, con sus ejes "suave" y "torcido" que conversan con las curvas del logo), Inter Tight (texto) y Space Mono (datos). Las tres alojadas en `assets/fonts/`, recortadas a los caracteres en español; Fraunces fijada en su versión suave y torcida.
