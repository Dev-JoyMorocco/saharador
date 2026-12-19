# Sistema de diseño SAHARADOR-ES

Fuente: proyecto de Stitch `SAHARADOR-ES` (14756067121745262158), tarjeta activa
**"Sahara - 1" / The Editorial Voyager**. La otra tarjeta del proyecto ("Amber & Inter")
está oculta en el lienzo y no se usa. **Si una pantalla y la tarjeta discrepan, gana la tarjeta.**

Todo se cambia en [`app/styles/tailwind.css`](app/styles/tailwind.css): tokens en `@theme`,
componentes en `@layer components`.

## Color

| Token | Valor | Uso |
| --- | --- | --- |
| `primary` / `on-primary` | `#775a19` / `#ffffff` | Acciones, acentos, precios |
| `primary-container` / `on-primary-container` | `#c5a059` / `#4e3700` | Hover, degradado |
| `surface` | `#fbf9f4` | Fondo |
| `surface-container-low` | `#f5f3ee` | Secciones alternas, pie |
| `surface-container-lowest` | `#ffffff` | Tarjeta de reserva |
| `surface-container`, `-high` | `#f0eee9`, `#eae8e3` | Huecos de imagen, hover |
| `on-surface`, `on-surface-variant`, `secondary` | `#1b1c19`, `#4e4639`, `#5f5e5e` | Texto |
| `outline`, `outline-variant` | `#7f7667`, `#d1c5b4` | Subrayado de campos |
| `inverse-surface` | `#30312e` | Secciones oscuras |
| `error` | `#ba1a1a` | Errores |

Sin negro puro. Sin líneas de 1px para separar: se separa con fondo o espacio.

## Tipografía

Noto Serif (titulares) y Manrope (texto y etiquetas), servidas desde el propio sitio.

| Clase | Tamaño (móvil → escritorio) |
| --- | --- |
| `display-lg` | 52 → 128 px, tracking -0.02em |
| `display-md` | 44 → 72 px, tracking -0.02em |
| `headline-lg` | 36 → 60 px |
| `headline-md` | 30 → 40 px |
| `headline-sm` | 24 px |
| `label` | 11 px, mayúsculas, +0.1em |
| `overline-label` | 11 px, mayúsculas, +0.2em, dorado |

Interlineado del texto: 1.6.

## Espacio, forma, sombra, movimiento

- Página: máx. 1536 px; `gutter` 24 → 48 px; `section` 80 → 128 px; cabecera 80 px.
- Radio: **0 px** siempre. Imágenes de tarjeta: 3:4.
- Sombra única: `shadow-ambient` (0 20px 40px, 5 %).
- Transiciones de color: 400 ms lineales. Entrada de página: aparece y sube 10 px.
- Scroll suave con Lenis (táctil nativo), revelados con `data-reveal`, acordeones `<details>`.
- `prefers-reduced-motion` desactiva todo; sin JavaScript el contenido siempre se ve.

## Componentes

`btn` + `btn-primary` / `btn-secondary` / `btn-ghost-light`, `link-underline`, `nav-link`,
`footer-link`, `icon-btn`, `field-label`, `input`, `accordion`, `rich-text`,
`container-page`, `section`, `page-top`.

## Pantalla → ruta

| Pantalla de Stitch | Ruta |
| --- | --- |
| Home - The Voyager (cabecera y pie de todo el sitio) | `/` |
| Tour Collections | `/collections`, `/collections/all`, `/collections/:handle` |
| Tour Detail - The Arctic | `/products/:handle` |
| About Us | `/pages/nosotros` |
| Contact & Enquiry | `/pages/contacto` |
| Cart - The Voyager | `/cart` y panel lateral |
| *(sin pantalla)* | `/pages/:handle`, `/policies`, `/policies/:handle`, `/search`, `/blogs/*`, 404 |

## Diferencias con las pantallas

Por la tarjeta:

- Ámbar y piedra de Tailwind → `primary` y `surface-*`.
- Líneas de 1px entre secciones, días y filas → fondo alterno o espacio.
- Miniaturas cuadradas de "Recently Added" → 3:4.
- Iconos rellenos → iconos lineales de trazo fino.
- Botón principal con degradado; termina antes del dorado claro para que el texto blanco se lea.

Por contenido:

- Textos traducidos al español; "The Voyager" → "Saharador".
- Omitidos por inventados: "seven continents", "since 1994/2014", "2024", "within 24 hours",
  "Limited", estaciones de las colecciones, tasas e impuestos de ejemplo, política de
  cancelación, "24-hour hold", "Voyager Protection", "Secure-Link", "Voyager Guild".
- Solo en desarrollo, con etiqueta "Provisional": equipo, "Nuestro impacto" y datos de contacto.
- Mapa: se dibuja con las paradas del itinerario (`app/lib/route-map.ts`), no con el mapa del diseño.
- "Complete the Journey": se conserva el bloque, sin el helicóptero de ejemplo.

Añadidos que el diseño no tiene: icono de carrito en la cabecera (sale en la pantalla Cart),
índice de secciones y barra "Reservar" en móvil en la página de viaje, enlace "Editar" en el carrito.

## Cambios con el contenido real

- Fotos del diseño sustituidas por fotos de la tienda (`app/assets/fotos`): portada (cactus → camellos en
  Agafay), colecciones privadas (yate → campamento), filosofía (cabaña → madrasa Ben Youssef).
- Portada: colecciones `desierto`, `experiencias` y `costa`.
- Precio: por persona en tarjetas y ficha; el total del grupo, en el resumen y la selección.
- Titular de la experiencia: primer punto destacado de hasta 80 caracteres.
- Alojamiento: metaobjetos `camp_type`, solo en viajes que pasan por Merzouga.
- Añadido: «Antes de viajar», con `description.Things_to_know`.
