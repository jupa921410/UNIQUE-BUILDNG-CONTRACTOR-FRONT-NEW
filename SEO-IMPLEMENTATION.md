Cambios SEO preparados
=====================

El build genera el sitemap de todas las páginas públicas: home, servicios, blog, portfolio, páginas informativas, localidades, `/subcontractors`, `/get-started` y `/thank-you`. El total depende de los artículos y proyectos publicados.

- Las 18 páginas locales y About, Service Areas, Specialized, Resources, Privacy y Terms se renderizan desde sus componentes React durante el build. Incluyen título, descripción, canonical, un H1 y contenido visible en el HTML inicial.
- Apache sirve `404.html` con estado 404 para páginas y archivos inexistentes. Solo las rutas del portal de clientes usan el shell de la SPA. Las rutas públicas nuevas necesitan un archivo generado en el build y una entrada en el sitemap; `check-seo.mjs` comprueba su cobertura desde `App.jsx`.
- Todas las páginas públicas válidas son indexables, incluidos los formularios de subcontratistas y proyectos y la página de agradecimiento. Estas tres páginas se renderizan desde React durante el build, con contenido, canonical y estilos propios.
- El header `X-Robots-Tag: noindex, nofollow` se limita a `/portal` y sus rutas internas en producción. Los hosts que comienzan por `test.` mantienen el bloqueo completo de indexación. Requiere Apache con mod_headers y AllowOverride habilitados. Los errores 404 y la página de modo sin conexión también conservan `noindex`.
- El portfolio conserva sus metadatos prerenderizados mientras carga los datos del proyecto; el estado de carga no añade un `noindex` transitorio.
- `businessSchema.js` centraliza el negocio y genera areaServed desde las mismas localidades que las rutas y el sitemap.
- `/services/condo-renovations` se incluye en servicios, navegación y sitemap.
- Las imágenes usadas en componentes tienen variantes WebP de hasta 150.000 bytes, srcset y lazy loading. Las imágenes principales usan carga eager. Los panoramas conservan su proporción equirectangular; el visor usa la versión optimizada. Se conservan los originales de trabajo en `src/assets`.
- Google Fonts se aloja en `/fonts`, con font-display: swap y licencias OFL. Se eliminó el CSS remoto de AOS, que no se usaba.
- Se normalizaron teléfonos visibles y enlaces tel. Se eliminaron meta keywords. Cada página tiene una tarjeta OG/Twitter propia de 1200×630.
- Cuatro URLs de portfolio añaden la ciudad y reciben redirecciones 301 desde sus URLs anteriores. El adaptador conserva los slugs originales para consultar la API.

Datos pendientes del propietario
--------------------------------

1. Enlace de Google Business o dirección exacta, código postal, coordenadas y horario verificados. Enlaces oficiales de Google Business, Facebook, Instagram y Houzz. No se han inventado estos valores.
2. Ciudad del proyecto `residential-home` (la API dice “BOOKVILLE FL 34416”) y del proyecto `new-construction` (la API solo contiene una calle). Sus URLs actuales se conservan hasta confirmar las ubicaciones.
3. Si se esperaba una decimocuarta localidad original, identificarla: en el código solo había 13.

Build y publicación
------------------

Ejecutar `npm run build` y después `node scripts/check-seo.mjs`. El build necesita acceso a la API pública del portfolio y sus imágenes; cualquier fallo interrumpe el build para evitar publicar URLs incompletas. En entornos con certificados corporativos puede ser necesario habilitar los certificados del sistema de Node.

Publicar todo el contenido de `dist`, incluido `.htaccess`. Reemplazar el directorio de destino de forma limpia para no conservar páginas antiguas eliminadas del CMS. Revisar las reglas particulares del hosting antes de sustituir su `.htaccess`. Repetir el build después de publicar o retirar proyectos del CMS: el sitemap del portfolio solo anuncia páginas presentes en el build desplegado.

El build ejecuta `check-seo.mjs` para verificar HTML, títulos, H1, canonical, descripciones, schema JSON, imágenes, enlaces internos y cobertura de rutas públicas en el sitemap. El portal queda fuera del sitemap. Los cambios locales requieren publicar `dist` para aplicarse al servidor público.
