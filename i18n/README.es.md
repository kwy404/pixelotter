<p align="center"><a href="../README.md">English</a> &middot; <a href="README.pt-BR.md">Português</a> &middot; <b>Español</b> &middot; <a href="README.ja.md">日本語</a></p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../assets/banner-dark.svg">
    <img src="../assets/banner.svg" width="880" alt="Banner de pixelotter: Otto, la nutria pintora, junto al nombre pixelotter, con un destello de luz lento">
  </picture>
</p>

<h1 align="center">pixelotter</h1>

<p align="center">Un editor de fotos gratuito y de código abierto que funciona en el navegador: capas y máscaras, archivos PSD y TIFF, eliminación de fondo en tu dispositivo, uso sin conexión y edición en vivo con amigos, directo entre navegadores. Sin cuenta, no se sube nada.</p>

<p align="center">
  <a href="https://kwy404.github.io/pixelotter/app/"><b>Abrir el editor</b></a> &middot;
  <a href="https://kwy404.github.io/pixelotter/es/">Sitio web</a> &middot;
  <a href="../CHANGELOG.md">Cambios</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../assets/features-dark.svg">
    <img src="../assets/features.svg" width="880" alt="Una hoja de contactos de funciones cuyos fotogramas se revelan uno tras otro">
  </picture>
</p>

## Qué hace

- **Espacio de trabajo:** barra de menús, barra de opciones, barra de herramientas, paneles acoplados (capas, canales, propiedades, ajustes, historial, color, muestras, trazados, acciones, información) y pestañas de documentos. El modo Rápido deja a mano las ediciones de un toque en el móvil.
- **Capas:** grupos, modos de fusión, opacidad y relleno, máscaras de capa, máscaras de recorte, capas de ajuste y de relleno, estilos de capa.
- **Selecciones:** marco rectangular, elipse, lazo, lazo poligonal, varita mágica y selección rápida, con calar, expandir, contraer, perfeccionar y canales como selección.
- **Herramientas:** pincel, lápiz, borrador, tampón de clonar, pincel corrector, sobreexponer, subexponer, esponja, dedo, degradado, bote de pintura, texto, formas, pluma, recorte y transformación libre.
- **Filtros:** niveles, curvas y los demás ajustes, grupos de desenfoque, enfoque, ruido, distorsión y estilizar, licuar, relleno según el contenido y un modelo de recorte que funciona en tu dispositivo.
- **Historial:** deshacer ilimitado, panel de historial, guardado automático en este navegador y recuperación.
- **Archivos:** PSD y PSB con capas (abrir y guardar), TIFF (con CMYK), PNG y APNG, JPEG, WebP y AVIF cuando el navegador puede codificarlos, GIF, BMP, ICO, TGA, PDF y el archivo de proyecto `.pxo`. HDR, EXR, Netpbm y las vistas previas de cámara raw se abren solo para lectura.
- **Impresión:** una prueba en pantalla CMYK aproximada, aviso de gama y exportación TIFF en CMYK.
- **Juntos:** invita a hasta cinco amigos con seis palabras, un código QR o un enlace. Todos editan el mismo documento con cursores en vivo y bloqueos por capa, y la sala tiene chat, voz con supresión de ruido, cámaras y pantalla compartida.
- **Clic derecho en todo:** un menú contextual en el lienzo, las capas, los mensajes y las personas, también con pulsación larga y con la tecla Menú.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../assets/illustrations/together-dark.svg">
    <img src="../assets/illustrations/together.svg" width="640" alt="Otto y dos amigos alrededor de una misma foto, cada uno con su propio cursor">
  </picture>
</p>

## Invitar a amigos

Haz clic en **Editar juntos**. La sala muestra seis palabras, un código QR y un enlace de invitación con un botón Copiar. Los tres llevan las mismas palabras. El enlace las guarda después del signo `#` (`app/#join=palabra-palabra-palabra-palabra-palabra-palabra`), que los navegadores nunca envían a ningún servidor, y la aplicación lo borra de la barra de direcciones en cuanto lo lee.

Las palabras generan una clave que sella el saludo de la conexión mientras pasa por relés MQTT públicos, así que los relés solo ven datos cifrados. Después, todo va directo entre los navegadores por WebRTC, cifrado con DTLS. Quien abre el enlace, escanea el código o escribe las palabras entra al instante. No hay nada que confirmar ni leer de vuelta, porque solo quien tiene las palabras puede responder el saludo sellado. Enviar una copia de un archivo a un amigo funciona igual. Cada conexión también muestra seis palabras de seguridad en ambas pantallas, una comprobación opcional: si coinciden, nadie está en medio.

## Límites honestos

- El CMYK es una aproximación a partir de un modelo genérico de imprenta en papel estucado. No hay motor de color ICC, así que es una vista previa, no una prueba para tu imprenta.
- Los objetos inteligentes, las formas vectoriales y el texto editable de PSD creados en otras aplicaciones se abren como píxeles. Los PSD de 32 bits no son compatibles.
- La exportación AVIF y WebP depende del navegador. La aplicación avisa cuando no puede codificar un formato.
- El modelo de recorte (U2-Netp, Apache 2.0) y su motor se descargan una vez, unos 16 MB, y después funcionan sin conexión.
- La conexión directa puede fallar en redes muy restrictivas. Puedes añadir tu propio servidor TURN en Ajustes. Compartir pantalla necesita un navegador de escritorio, y la voz y el vídeo van en malla completa, así que muchas cámaras piden una buena conexión.

## Sitio web

El sitio en [kwy404.github.io/pixelotter](https://kwy404.github.io/pixelotter/es/) es una mesa de luz de laboratorio fotográfico: copias, una lupa, un lápiz graso y una hoja de diapositivas, dibujados en SVG, con tema claro y oscuro y páginas en inglés, portugués, español y japonés. Está hecho con [Monsoon](https://github.com/kwy404/monsoon) para los estilos base, [Voodoo.js](https://github.com/kwy404/Voodoo.js) para las partes interactivas y [glyphfox](https://github.com/kwy404/glyphfox) para los iconos. Las fuentes (Familjen Grotesk, Atkinson Hyperlegible Next, Sometype Mono, Permanent Marker y, para el japonés, Yomogi) se sirven desde el propio sitio, en `docs/fonts/`, con sus licencias. Las notas de diseño están en [site/DESIGN.md](../site/DESIGN.md).

## Desarrollo

El desarrollo necesita Node 20.19 o más reciente.

```bash
npm install
npm run serve        # http://localhost:8080/pixelotter/
npm test             # pruebas unitarias
npm run lint
npm run check:rules
npm run test:e2e     # el editor en dos navegadores headless
npm run test:live    # una sala con cuatro navegadores headless y medios falsos
npm run build:site   # las páginas del sitio, el 404, el sitemap y robots.txt desde site/
npm run test:qa      # las páginas del sitio en ocho anchos, en los dos temas
npm run check:art    # las ilustraciones SVG guardadas coinciden con el código de dibujo de scripts/art/
```

`src/` contiene los módulos compartidos; `npm run build:app` los copia a `docs/app/lib/` y actualiza la lista de la caché sin conexión. Las páginas del sitio se generan desde `site/` (plantillas, ilustraciones y las traducciones en `site/i18n/`); `npm run check:site` falla cuando a una traducción le falta una clave o una página no está al día. `npm run fonts:site` vuelve a generar las fuentes del sitio (necesita Python con fontTools). El sitio en `docs/` es estático y funciona en GitHub Pages.

## Licencia

[MIT](../LICENSE), 2026, Alexandre Kohler. Hecho por [Alexandre Kohler](https://github.com/kwy404).
