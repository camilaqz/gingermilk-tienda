# Correcciones de accesibilidad y rendimiento

Se revisaron las 53 páginas HTML, las hojas CSS y scripts compartidos, y las imágenes referenciadas por el sitio. Este documento resume las correcciones aplicadas y las tareas que requieren una comprobación adicional.

## Accesibilidad

### 1. Nombres accesibles para controles
- **Archivo y línea:** `pags/desc-carrito.html`, aprox. líneas 75, 102 y 123; controles equivalentes en las demás páginas.
- **Problema de Lighthouse que resuelve:** "Buttons do not have an accessible name" (Accesibilidad).
- **Qué problema específico había:** Los botones de cerrar búsqueda, carrito y menú solo mostraban una X, sin un nombre que un lector de pantalla pudiera anunciar. Se añadieron nombres descriptivos a estos y otros controles de icono en las 53 páginas.
- **Código anterior:**
  ```html
  <button class="search-close" id="searchClose">✕</button>
  ```
- **Código nuevo:**
  ```html
  <button class="search-close" id="searchClose" aria-label="Cerrar búsqueda">✕</button>
  ```
- **Qué hace el código nuevo:** `aria-label` proporciona un nombre accesible sin cambiar el aspecto visual del botón. Los SVG decorativos se marcan también con `aria-hidden="true"`.
- **Métrica que debería mejorar:** Accesibilidad y uso con lectores de pantalla.

### 2. Texto alternativo en imágenes
- **Archivo y línea:** `pags/index.html`, aprox. líneas 170, 182 y 221; imágenes en todas las páginas.
- **Problema de Lighthouse que resuelve:** "Image elements do not have [alt] attributes" (Accesibilidad).
- **Qué problema específico había:** Había imágenes sin `alt` o con descripciones genéricas que no explicaban su contenido. Se revisaron aproximadamente 671 etiquetas de imagen en 53 páginas; las imágenes decorativas conservan `alt=""`.
- **Código anterior:**
  ```html
  <img src="../img/pelorizo.jpg" alt="rizado" class="col-img">
  ```
- **Código nuevo:**
  ```html
  <img src="../img/pelorizo.webp" alt="Cabello rizado" class="col-img"
       decoding="async" loading="lazy" width="800" height="1200"
       srcset="../img/pelorizo-480.webp 480w"
       sizes="(max-width: 600px) 100vw, 50vw">
  ```
- **Qué hace el código nuevo:** El texto alternativo describe la imagen y los atributos de carga, tamaño y variantes se explican en la sección de rendimiento.
- **Métrica que debería mejorar:** Accesibilidad y comprensión del contenido visual.

### 3. Nombre y propósito de enlaces
- **Archivo y línea:** `pags/index.html`, aprox. líneas 228 y 234; tarjetas de producto en páginas de catálogo.
- **Problema de Lighthouse que resuelve:** "Links do not have a discernible name" e "Identical links have the same purpose" (Accesibilidad).
- **Qué problema específico había:** Algunos enlaces superpuestos a las tarjetas no tenían texto ni nombre accesible; varios enlaces con la misma etiqueta genérica no identificaban el producto de destino. Se contextualizaron los enlaces de tarjetas (25 ejemplos de productos) y los enlaces de navegación.
- **Código anterior:**
  ```html
  <a href="../subpags/shampoobehonest.html" class="enlace-fantasma"></a>
  ```
- **Código nuevo:**
  ```html
  <a href="../subpags/shampoobehonest.html" class="enlace-fantasma"
     aria-label="Ver detalles de Shampoo Be Honest"></a>
  ```
- **Qué hace el código nuevo:** El enlace conserva su destino y apariencia, pero anuncia una acción y el nombre del producto.
- **Métrica que debería mejorar:** Accesibilidad y navegación por enlaces.

### 4. Landmarks y jerarquía de encabezados
- **Archivo y línea:** `pags/index.html`, aprox. líneas 27, 168 y 173; estructura equivalente en las 53 páginas.
- **Problema de Lighthouse que resuelve:** "Document does not have a main landmark" y "Heading elements are not in a sequentially-descending order" (Accesibilidad).
- **Qué problema específico había:** La página de inicio no tenía un landmark principal ni un H1 que identificara su tema. Se incorporaron `<main>` y un único H1 por página; se agruparon las navegaciones principales en `<header>` cuando correspondía y se revisaron los niveles de encabezado.
- **Código anterior:**
  ```html
  <section class="hero">
    <img class="hero-image" src="../img/BANNER-GENERALES-01.avif" alt="Campaña El poder del jengibre de Ginger Milk Natural Care">
  ```
- **Código nuevo:**
  ```html
  <main id="contenido-principal">
    <section class="hero">
      <img class="hero-image" src="../img/BANNER-GENERALES-01.avif"
           alt="Campaña El poder del jengibre de Ginger Milk Natural Care"
           decoding="async" loading="eager" fetchpriority="high"
           width="2000" height="904">
      <h1 class="visually-hidden">El poder del jengibre para el cuidado del cabello</h1>
  ```
- **Qué hace el código nuevo:** Los landmarks permiten saltar directamente al contenido principal y el H1 aporta un título semántico sin alterar el diseño.
- **Métrica que debería mejorar:** Accesibilidad y navegación por regiones/encabezados.

### 5. Etiquetas asociadas a campos
- **Archivo y línea:** `pags/finalizarcompra.html`, aprox. líneas 186-200; formularios de compra y administración.
- **Problema de Lighthouse que resuelve:** "Form elements do not have associated labels" (Accesibilidad).
- **Qué problema específico había:** Campos como correo y provincia dependían de texto de ayuda o placeholder y no tenían una etiqueta asociada. Se asociaron etiquetas a los 108 controles de formulario revisados, incluidos los campos de checkout y dashboard.
- **Código anterior:**
  ```html
  <input type="email" id="correo" placeholder="Correo electrónico" autocomplete="email" required />
  ```
- **Código nuevo:**
  ```html
  <label class="visually-hidden" for="correo">Correo electrónico</label>
  <input type="email" id="correo" name="correo" placeholder="Correo electrónico">
  ```
- **Qué hace el código nuevo:** La etiqueta visible para tecnologías de asistencia queda conectada al campo mediante `for` e `id`; el diseño puede seguir usando la etiqueta visualmente oculta.
- **Métrica que debería mejorar:** Accesibilidad de formularios y uso con lector de pantalla.

### 6. Contraste de texto
- **Archivo y línea:** `css/style.css`, aprox. líneas 302, 549, 844, 1088 y 1594; `dashboard.css` y estilos relacionados.
- **Problema de Lighthouse que resuelve:** "Background and foreground colors do not have a sufficient contrast ratio" (Accesibilidad).
- **Qué problema específico había:** Algunos textos secundarios y texto superpuesto a imágenes usaban grises o fondos demasiado claros. Se oscurecieron esos tonos y el degradado detrás de textos, manteniendo la paleta de marca.
- **Código anterior:**
  ```css
  .search-input::placeholder { color: rgba(74, 56, 40, 0.35); }
  ```
- **Código nuevo:**
  ```css
  .search-input::placeholder { color: #6D5946; }
  ```
- **Qué hace el código nuevo:** El texto conserva su color marrón, pero gana contraste frente al fondo claro. Los contrastes finales deben confirmarse en los contextos reales de cada componente.
- **Métrica que debería mejorar:** Accesibilidad y legibilidad.

### 7. Tamaño y separación de objetivos táctiles
- **Archivo y línea:** `css/style.css`, aprox. líneas 1610-1660; hojas de estilo compartidas.
- **Problema de Lighthouse que resuelve:** "Touch targets do not have sufficient size or spacing" (Accesibilidad).
- **Qué problema específico había:** Algunos botones y enlaces eran difíciles de activar con precisión en pantallas pequeñas. Se amplió el área interactiva móvil a 44 px cuando corresponde y se mantuvo un mínimo de 24 px con separación para los controles compactos.
- **Código anterior:**
  ```css
  @media (max-width: 768px) {
    .nav-right { gap: 0; }
    .icon-btn { padding: 6px; }
  }
  ```
- **Código nuevo:**
  ```css
  @media (max-width: 768px) {
    button { min-width: 44px; min-height: 44px; }
    .icon-btn { min-width: 24px; }
    .nav-right { gap: 4px; }
  }
  ```
- **Qué hace el código nuevo:** Aumenta el área de interacción y la separación de iconos sin cambiar el estilo general; se revisó además el desbordamiento horizontal en varios anchos de pantalla.
- **Métrica que debería mejorar:** Accesibilidad táctil en móvil.

### 8. Eliminación de IDs duplicados
- **Archivo y línea:** `pags/crecimiento.html`, `pags/fortalecimiento.html`, `pags/fuerafrizz.html` y `pags/mascarilla.html`, aprox. líneas 66-132.
- **Problema de Lighthouse que resuelve:** Identificadores duplicados en el documento (Accesibilidad).
- **Qué problema específico había:** Cada una de estas cuatro páginas incluía dos copias idénticas del drawer del carrito con los mismos seis IDs. Esto hacía ambiguas las relaciones `aria-controls` y podía dirigir scripts al elemento equivocado. Se retiró una copia redundante por página.
- **Código anterior:**
  ```html
  <div class="cart-drawer" id="cartDrawer" aria-hidden="true" inert>...</div>
  ...
  <div class="cart-drawer" id="cartDrawer" aria-hidden="true" inert>...</div>
  ```
- **Código nuevo:**
  ```html
  <div class="cart-drawer" id="cartDrawer" aria-hidden="true" inert>...</div>
  ```
- **Qué hace el código nuevo:** Conserva el drawer funcional y deja una sola instancia de cada ID en esas páginas.
- **Métrica que debería mejorar:** Accesibilidad, validez de relaciones ARIA y estabilidad de los selectores JavaScript.

## Rendimiento

### 9. Conversión y entrega responsiva de imágenes
- **Archivo y línea:** `pags/index.html`, aprox. líneas 40, 182 y 221; rutas de imagen en 53 páginas.
- **Problema de Lighthouse que resuelve:** "Improve image delivery" y "Avoid enormous network payloads" (Rendimiento).
- **Qué problema específico había:** Se referenciaban imágenes rasterizadas pesadas, con frecuencia en tamaños superiores al espacio de visualización, sin variantes por ancho. Se generaron 678 archivos WebP desde 256 imágenes originales, conservando los originales, y se actualizaron hasta 671 etiquetas de imagen con dimensiones, `srcset`/`sizes`, `decoding="async"` y carga diferida cuando no son prioritarias.
- **Código anterior:**
  ```html
  <img src="../img/pelorizo.jpg" alt="rizado" class="col-img">
  ```
- **Código nuevo:**
  ```html
  <img src="../img/pelorizo.webp" alt="Cabello rizado" class="col-img"
       decoding="async" loading="lazy" width="800" height="1200"
       srcset="../img/pelorizo-480.webp 480w"
       sizes="(max-width: 600px) 100vw, 50vw">
  ```
- **Qué hace el código nuevo:** El navegador elige una variante más adecuada al tamaño de pantalla; `loading="lazy"` evita descargar anticipadamente imágenes fuera de la primera vista, y `width`/`height` reservan espacio para ellas.
- **Métrica que debería mejorar:** Peso transferido, rendimiento móvil y CLS.

### 10. Prioridad de la imagen LCP
- **Archivo y línea:** `pags/index.html`, aprox. líneas 21 y 170.
- **Problema de Lighthouse que resuelve:** "LCP request discovery" (Rendimiento).
- **Qué problema específico había:** La imagen principal del banner no tenía una indicación explícita de prioridad. Se mantuvo como `<img>` en el HTML y no se marcó como carga diferida.
- **Código anterior:**
  ```html
  <img class="hero-image" src="../img/BANNER-GENERALES-01.avif"
       alt="Campaña El poder del jengibre de Ginger Milk Natural Care">
  ```
- **Código nuevo:**
  ```html
  <link rel="preload" as="image" href="../img/BANNER-GENERALES-01.avif" fetchpriority="high">
  <img class="hero-image" src="../img/BANNER-GENERALES-01.avif"
       alt="Campaña El poder del jengibre de Ginger Milk Natural Care"
       loading="eager" fetchpriority="high" width="2000" height="904">
  ```
- **Qué hace el código nuevo:** El preload descubre el recurso desde el `<head>` y `fetchpriority="high"` pide prioridad alta al navegador; la imagen conserva carga inmediata.
- **Métrica que debería mejorar:** LCP.

### 11. Carga diferida de scripts y conexión de fuentes
- **Archivo y línea:** `pags/index.html`, aprox. líneas 5-6 y 747-748; scripts de las páginas HTML.
- **Problema de Lighthouse que resuelve:** "Render-blocking requests" (Rendimiento).
- **Qué problema específico había:** Los scripts se cargaban sin `defer` y la conexión a Google Fonts no se anticipaba.
- **Código anterior:**
  ```html
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
  <script src="../js/script.js"></script>
  ```
- **Código nuevo:**
  ```html
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
  <script defer src="../js/script.min.js"></script>
  ```
- **Qué hace el código nuevo:** `preconnect` reduce el coste de conexión a las fuentes y `defer` permite analizar el HTML antes de ejecutar el JavaScript. La hoja de fuentes conserva `display=swap`.
- **Métrica que debería mejorar:** Renderizado inicial, FCP y tareas de bloqueo.

### 12. Minificación de CSS y JavaScript
- **Archivo y línea:** `scripts/build-assets.js`, aprox. líneas 1-30; referencias en las páginas HTML.
- **Problema de Lighthouse que resuelve:** "Minify CSS" y "Minify JavaScript" (Rendimiento).
- **Qué problema específico había:** El sitio cargaba versiones de desarrollo sin un proceso reproducible para generar salidas minificadas. Se añadieron versiones `.min.css` y `.min.js` para CSS/JS compartidos y del dashboard, sin reemplazar los archivos fuente legibles.
- **Código anterior:**
  ```html
  <link rel="stylesheet" href="../css/style.css">
  <script src="../js/script.js"></script>
  ```
- **Código nuevo:**
  ```html
  <link rel="stylesheet" href="../css/style.min.css">
  <script defer src="../js/script.min.js"></script>
  ```
- **Qué hace el código nuevo:** CleanCSS y Terser generan los recursos comprimidos con `npm run build:assets`; el filtro evita minificar de nuevo las salidas `.min`.
- **Métrica que debería mejorar:** Bytes transferidos y tiempo de descarga de CSS/JavaScript.

### 13. Dependencias CSS y compresión HTTP
- **Archivo y línea:** `css/style.css`, línea 1; `server.js`, aprox. línea 10.
- **Problema de Lighthouse que resuelve:** "Network dependency tree" y "Document request latency" (Rendimiento).
- **Qué problema específico había:** La fuente se importaba desde CSS, creando una dependencia encadenada, y Express no habilitaba compresión HTTP.
- **Código anterior:**
  ```css
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');
  ```
- **Código nuevo:**
  ```css
  /* CORRECCIÓN: las fuentes se cargan desde HTML con preconnect y display=swap. */
  ```
  ```js
  const compression = require('compression');
  app.use(compression());
  ```
- **Qué hace el código nuevo:** La fuente se enlaza directamente desde el HTML y el middleware de Express comprime respuestas compatibles, incluidos HTML, CSS y JavaScript.
- **Métrica que debería mejorar:** Latencia de red y volumen transferido.

### 14. Evitar errores de inicialización de scripts compartidos
- **Archivo y línea:** `js/productos.js`, aprox. líneas 1-7; `js/kits.js`, aprox. líneas 75-103.
- **Problema de Lighthouse que resuelve:** No aplica directamente: corrige errores de ejecución detectados durante la validación. No se midió que este cambio reduzca "Avoid long main-thread tasks" (Rendimiento).
- **Qué problema específico había:** El script del catálogo declaraba identificadores globales que chocaban con otro script y se evaluaba en páginas sin catálogo. Además, algunos listados de categoría no tienen paginador. Las rutinas del carrusel también se ejecutan en páginas que no contienen sus elementos.
- **Código anterior:**
  ```js
  const grid = document.getElementById('productosGrid');
  const cards = Array.from(grid.querySelectorAll('.producto-card'));
  ```
- **Código nuevo:**
  ```js
  (() => {
    const grid = document.getElementById('productosGrid');
    if (!grid) return;
    const pagination = document.getElementById('productosPagination');
    const pageSize = 8;
    const cards = Array.from(grid.querySelectorAll('.producto-card'));
    let currentPage = 1;
    function renderProducts(page) {
      const pageCount = pagination ? Math.ceil(cards.length / pageSize) : 1;
      currentPage = Math.max(1, Math.min(page, pageCount));
      cards.forEach((card, index) => {
        card.hidden = Boolean(pagination) && (index < (currentPage - 1) * pageSize || index >= currentPage * pageSize);
      });
      if (!pagination) return;
      pagination.replaceChildren();
    }
  })();
  ```
- **Qué hace el código nuevo:** Aísla las variables del catálogo, evita inicializarlo sin cuadrícula y mantiene visibles todos los productos cuando el listado no tiene paginador. Se añadió además una guarda en el carrusel de reseñas para páginas sin sus elementos.
- **Métrica que debería mejorar:** Fiabilidad de la ejecución y estabilidad del hilo principal; no sustituye un perfilado de tareas largas.

## Resumen de cambios

| Problema | Cantidad de cambios | Archivos modificados |
|---|---:|---|
| Nombres accesibles, enlaces y semántica de navegación | 53 páginas revisadas; 25 enlaces de tarjetas contextualizados | 53 HTML |
| Texto alternativo y atributos de imágenes | Aproximadamente 671 etiquetas de imagen revisadas | 53 HTML |
| Etiquetas de formularios | 108 controles revisados/asociados | HTML de checkout y dashboard |
| IDs repetidos en drawer del carrito | 4 copias redundantes retiradas | 4 páginas de categorías |
| Contraste y objetivos táctiles | 13 hojas de estilo | 12 CSS y `dashboard.css` |
| Imágenes responsivas | 256 fuentes rasterizadas; 678 WebP generados | 53 HTML y directorio `img/` |
| Prioridad LCP | 1 imagen principal con preload y prioridad alta | `pags/index.html` |
| Recursos minificados | 25 salidas generadas | `scripts/build-assets.js`, HTML y 25 archivos `.min` |
| Compresión y dependencias de red | 1 middleware; `@import` retirados | `server.js`, CSS y HTML |
| Guardas de inicialización JavaScript | 2 scripts compartidos | `js/productos.js`, `js/kits.js` |

## Pendientes o recomendaciones

- No se ejecutó Lighthouse en esta validación. Por tanto, las puntuaciones de Accesibilidad, Rendimiento, SEO y Buenas prácticas, y las métricas FCP/LCP/TBT/CLS, aún deben medirse; no se garantiza que alcancen los objetivos solicitados.
- Para comprobarlo, inicia el servidor del proyecto y abre Chrome DevTools (`F12`) en `http://127.0.0.1:3000/pags/index.html`. En **Lighthouse**, ejecuta una auditoría de **Mobile** y otra de **Desktop**, al menos para **Performance** y **Accessibility**; guarda los informes y compara las métricas antes/después. Conviene repetir la medición en una página de producto y en checkout.
- Para generar de nuevo los recursos minificados tras editar sus fuentes, ejecuta `npm run build:assets`.
- No se eliminó CSS potencialmente no utilizado: hacerlo sin una cobertura visual y funcional de las 53 páginas podría quitar estilos que se aplican solo en interacciones o páginas concretas. Se conservan las hojas legibles y las versiones minificadas.
- Los 10 vídeos MP4 (aprox. 178.75 MiB en total) no se recomprimieron. Se recomienda generar versiones optimizadas con un perfil H.264 adecuado, conservar dimensiones y calidad suficientes, y configurar `poster` para evitar descargar el vídeo antes de reproducirlo.
- La compresión se habilitó en Express. Si producción o el servidor local sirve los archivos directamente con Apache/XAMPP u otro servidor, se debe habilitar gzip/Brotli allí también; el middleware de Express no afecta a ese servidor.
- Revisa y rota la credencial de base de datos que ya estaba escrita directamente en `server.js`; usa variables de entorno para almacenarla y evita incluir secretos en el repositorio. No se modificó como parte de esta optimización.
