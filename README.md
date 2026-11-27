# Origen360 Perú

Landing page académica de **trazabilidad alimentaria por lotes**. Muestra cómo un «pasaporte digital» puede reunir el origen, el recorrido y las evidencias de un alimento para que consumidores y comerciantes lo consulten en un solo lugar.

> Proyecto universitario del Challenge *Landing Page Work-in-progress* (UPC). **Todos los datos son ficticios.** No es un servicio real ni certifica la inocuidad de ningún producto.

**Repositorio:** [origen360-grupo1/origen360-landing-page](https://github.com/origen360-grupo1/origen360-landing-page) · **Sitio:** [origen360-grupo1.github.io/origen360-landing-page](https://origen360-grupo1.github.io/origen360-landing-page/)

## Contenido

1. [Equipo y contexto académico](#1-equipo-y-contexto-académico)
2. [Problema y solución](#2-problema-y-solución)
3. [Segmentos objetivo](#3-segmentos-objetivo)
4. [Funcionalidades](#4-funcionalidades)
5. [Tecnologías y arquitectura](#5-tecnologías-y-arquitectura)
6. [Estructura del proyecto](#6-estructura-del-proyecto)
7. [Ejecución local](#7-ejecución-local)
8. [Pruebas](#8-pruebas)
9. [Datos académicos y limitaciones](#9-datos-académicos-y-limitaciones)
10. [Créditos, procedencia y uso de IA](#10-créditos-procedencia-y-uso-de-ia)
11. [Flujo de trabajo y despliegue](#11-flujo-de-trabajo-y-despliegue)

## 1. Equipo y contexto académico

- **Universidad:** Universidad Peruana de Ciencias Aplicadas (UPC).
- **Curso:** IHC y Tecnologías Móviles (1ASI0385) · **NRC:** 16734 · **Ciclo:** 202620 · **Grupo:** 1.
- **Entrega:** TB2 · Landing Page V3 (versión `v3.1.0`: escáner QR para celulares).
- **Organización de GitHub:** [origen360-grupo1](https://github.com/origen360-grupo1).

**Integrantes**

- Gaviria Huaman, Gian Franco (Team Leader)
- Paredes Ortega, Cristhian

Las contribuciones de cada integrante pueden consultarse en el historial de commits y en GitHub Insights.

## 2. Problema y solución

**Problema.** Durante una compra o la recepción de mercadería, conocer el origen y las evidencias de un lote no siempre es sencillo: la información suele estar dispersa en registros separados.

**Solución.** Una demostración funcional que permite buscar un lote, confirmarlo y abrir su pasaporte digital: procedencia, trazabilidad, evidencias, alertas y un análisis preventivo simulado. En cada dato se indican su fuente, su alcance y las ausencias, sin presentar la falta de coincidencias como garantía.

## 3. Segmentos objetivo

- **Consumidores:** consultan el origen y el recorrido de un producto, diferenciando datos declarados, simulados y ausentes.
- **Comerciantes y responsables de abastecimiento:** revisan un lote durante la recepción y guardan una revisión interna simulada en su navegador.

## 4. Funcionalidades

- **Consulta de lotes** por código o nombre de producto, con ejemplos directos y confirmación del lote antes de abrir su pasaporte.
- **Escaneo de QR (v3.1.0)** con la cámara trasera del celular. Usa `BarcodeDetector` cuando el navegador lo ofrece (Chrome en Android) y, si no, jsQR 1.4.0 en local sobre un `canvas` (Safari en iOS). También lee un QR desde una imagen de la galería y mantiene el ingreso manual del código.
  - Las imágenes se procesan en el navegador y no se envían a ningún servidor.
  - La cámara se apaga al reconocer un código, al cerrar el escáner o al salir de la página.
  - Solo se aceptan identificadores `O360-DEMO-ddd`: no se abren URLs leídas en un QR.
- **QR de demostración:** `docs/qr/` contiene `QR-Palta-Hass.png` (`O360-DEMO-001`), `QR-Cafe-Arabica.png` (`O360-DEMO-002`) y el PDF imprimible `Origen360_QR_Demostracion.pdf`. Se generan con `node scripts/generate-demo-qr.mjs`, que usa el mismo codificador del sitio (`qr.js`).
- **Pasaporte digital** de cinco paneles: origen, trazabilidad, evidencias, alertas y análisis preventivo.
- **Trazabilidad** por etapas del recorrido, con fecha, fuente y nivel de cada evento.
- **Alertas de demostración** con fuente y alcance.
- **Análisis preventivo simulado** con factores y explicación (regla documental, sin IA ni modelos).
- **Recepción comercial** guiada en tres pasos, con registro de revisión interna guardado en `localStorage`.
- **Sesión de demostración** por rol, sin contraseña ni autenticación real.
- **Reportes comerciales** con filtros, gráficos y exportación CSV; fuentes de demostración y revisiones locales rotuladas.
- **Modo de color y recorrido guiado** como apoyo de interfaz.
- **Videos ilustrativos** (cosecha, distribución y mercado), que solo se descargan al reproducirlos.
- **Diseño responsive** para móvil, tableta y escritorio.
- **Interfaz bilingüe (TB2):** inglés como idioma inicial y español como alternativa, con selector EN/ES visible en la cabecera. Cambia el atributo `lang`, guarda la preferencia en `localStorage` (`origen360.idioma`) y traduce el contenido estático y el que generan los scripts (mensajes, validaciones, alertas, recepción, reportes y nombres accesibles) desde un diccionario centralizado. Las notas que escribe la persona usuaria no se traducen.
- **Discrepancias en la recepción (TB2, H05):** se registran con tipo y observación, quedan «pendientes de revisión» y bloquean la confirmación como conforme hasta marcarlas como revisadas.
- **Resultados de laboratorio ilustrativos (TB2, H06):** tabla de parámetros de muestra rotulada como simulación, con fuente, fecha y alcance, y estado explícito de documento no disponible.
- **Motivo de cada alerta (TB2, H08)** y qué revisar, en la tarjeta y en el detalle.
- **Ayuda con el código (TB2, H03):** si se escribe `0360` (cero) se sugiere `O360` (letra O). La búsqueda también acepta los nombres en inglés (*avocado*, *coffee*).
- **Videos About-The-Product y About-The-Team (TB2):** sección «Sobre el proyecto» con reproductor que no contacta a YouTube hasta pulsar «Reproducir». El equipo facilitó el enlace del About-The-Team el 27/11/2026: https://youtu.be/rwd8CnueHS8. Ambos videos disponen de enlace alternativo a YouTube.

**Lotes de demostración**

| Código | Producto |
|---|---|
| `O360-DEMO-001` | Palta Hass |
| `O360-DEMO-002` | Café en grano |

El segundo lote incluye registros parciales o ausentes para ilustrar cómo se comunican esos casos.

**Accesibilidad.** Enlace para saltar al contenido, idioma declarado y actualizado al cambiar de idioma (con aviso en una región `aria-live`), navegación por teclado con foco visible (pestañas con flechas, `Inicio` y `Fin`, menú con `Escape`), roles ARIA y regiones `aria-live` para mensajes de estado, controles táctiles de al menos 48 px, texto de apoyo de 14 px o más, y respeto de la preferencia de movimiento reducido y de colores forzados. No se declara cumplimiento integral de WCAG: no se han hecho pruebas con lectores de pantalla, dispositivos físicos ni personas usuarias.

La sección «Nuestra visión tecnológica» describe capacidades futuras (Big Data, Machine Learning, IA aplicada). **No están implementadas.**

## 5. Tecnologías y arquitectura

- **HTML5, CSS3 y JavaScript nativo.** Sin frameworks, sin dependencias de ejecución y sin servidor propio.
- **Git, GitHub, GitHub Actions y GitHub Pages** para versionado, validación y publicación.
- **Node.js** (solo desarrollo) para las pruebas automáticas y el preflight de publicación.

**Arquitectura.** Es una aplicación estática de una sola página:

- `public/index.html`: estructura y contenido de la landing, la consulta, el pasaporte y la recepción.
- `public/assets/styles/styles.css`: estilos, con colores, tipografía y espaciados definidos como variables CSS.
- `public/assets/scripts/main.js`: datos de demostración, búsqueda y confirmación, pasaporte y sus paneles, recepción, escaneo QR y estados de los videos.
- Scripts complementarios: `motion.js`, `theme.js`, `qr.js`, `tour.js`, `reportes-datos.js`, `sesion.js` y `reportes.js`.
- Internacionalización: `i18n-dictionary.js` (traducciones centralizadas, texto fuente en español → inglés) e `i18n.js` (motor: selector, `lang`, preferencia y seguimiento del contenido dinámico con `MutationObserver`). Se cargan antes de `main.js`.
- Videos About: `video-config.js` (única fuente de los IDs de YouTube) y `about-videos.js` (fachada del reproductor).
- Dependencia de terceros: `public/assets/vendor/jsqr/jsQR.js` (jsQR 1.4.0, Apache-2.0, con su `LICENSE.txt`). Origen, versión y huellas en [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Estilos complementarios: `paneles.css` y `apple.css`.
- Sin backend: los datos son un conjunto fijo dentro de `main.js` y las revisiones de recepción se guardan en `localStorage` del navegador.

## 6. Estructura del proyecto

```text
origen360-landing-page/
├── .github/
│   └── workflows/
│       └── pages.yml
├── acceptance-tests/        # 50 archivos .feature (145 escenarios Gherkin)
├── docs/
│   ├── github-pages.md
│   └── matriz-aceptacion.md
├── public/
│   ├── index.html
│   ├── favicon.ico
│   └── assets/
│       ├── images/
│       ├── scripts/
│       │   ├── i18n-dictionary.js, i18n.js
│       │   ├── main.js
│       │   ├── motion.js, theme.js, qr.js, tour.js
│       │   ├── video-config.js, about-videos.js
│       │   └── reportes-datos.js, sesion.js, reportes.js
│       ├── styles/
│       │   └── styles.css, paneles.css, apple.css
│       └── videos/
├── scripts/
│   ├── check-pages.mjs
│   └── generate-demo-qr.mjs
├── tests/
│   ├── helpers/
│   ├── functional.test.mjs
│   ├── technical.test.mjs
│   ├── sesion-reportes.test.mjs
│   ├── tb2-v3.test.mjs
│   ├── qr-scanner.test.mjs
│   └── run.mjs
├── .gitattributes
├── .gitignore
├── CHANGELOG.md
├── THIRD_PARTY_NOTICES.md
├── Origen360_Requisitos_Codex_AV2.md
└── README.md
```

Solo `public/` se publica en GitHub Pages. `Origen360_Requisitos_Codex_AV2.md` contiene las historias de usuario y sus criterios; `docs/matriz-aceptacion.md` los relaciona con las pruebas.

## 7. Ejecución local

1. Clonar el repositorio.
2. Servir `public/` con cualquier servidor estático. Por ejemplo, con Python 3:

   ```bash
   python -m http.server 8080 --directory public
   ```

   y abrir `http://localhost:8080`. También puede abrirse `public/index.html` directamente; el escaneo con cámara solo está disponible en `localhost` o HTTPS.
3. Las revisiones de recepción se guardan en el navegador y origen en uso: no se comparten entre equipos ni entre `file:`, `localhost` y GitHub Pages.

## 8. Pruebas

Requieren Node.js 20 o superior:

```bash
node tests/run.mjs            # 73 pruebas: 36 funcionales, 8 técnicas, 10 de sesión/reportes, 9 de TB2 V3 y 10 del escáner QR
node scripts/check-pages.mjs  # preflight de publicación en GitHub Pages
```

- **Funcionales (36):** ejecutan `main.js` en un entorno DOM simulado y cubren búsqueda y confirmación, pasaporte y sus cinco paneles, evidencias y ausencias, alertas, análisis, recepción y persistencia, QR con detector simulado, menú y estados de video (incluida la carga bajo demanda).
- **Técnicas (8):** sintaxis y estructura HTML, referencias locales y ARIA, integridad del conjunto de datos, reglas responsive del QR, contraste del foco, integridad de los recursos originales y de las historias de usuario, y cobertura de la matriz de aceptación.
- **Sesión y reportes (10):** datos de demostración, revisiones locales, filtros, series, exportación CSV y privacidad de la sesión.
- **TB2 V3 (9):** traducción exacta y de mensajes compuestos, idioma inicial y preferencia persistente, cobertura de traducción del HTML, selector accesible, sugerencia de la letra O, discrepancias, resultados de laboratorio, motivos de alerta e integración de videos.
- **Escáner QR (10):**
  - Lector nativo y lector jsQR.
  - Decodificación real de los dos PNG de demostración con jsQR, en consulta y en recepción.
  - Código inválido, URL y lote inexistente.
  - Permiso denegado y cámara ausente.
  - Liberación de la cámara.
  - Lectura desde imagen.
  - Traducción de los mensajes nuevos.
  - Integridad de jsQR.
  - IDs de ambos videos About.
- **Especificaciones Gherkin:** `acceptance-tests/` contiene 50 archivos `.feature` y 145 escenarios en español. Documentan los criterios; no se ejecutan automáticamente.
- **Preflight:** comprueba que todo lo publicado usa rutas relativas válidas bajo un subdirectorio, sin dependencias externas.
- **Pendiente de verificación manual:** lectores de pantalla, dispositivos físicos, cámara real y otros navegadores. Las pruebas automáticas no sustituyen esas revisiones.

## 9. Datos académicos y limitaciones

- Datos y registros **ficticios**; no hay verificaciones sanitarias oficiales ni certificaciones.
- Sin backend, base de datos ni sincronización.
- La cámara necesita `getUserMedia`, permiso del usuario y un contexto seguro (HTTPS o `localhost`). Si falta alguno, se puede leer una imagen o escribir el código.
- Las pruebas automáticas simulan la cámara. La lectura con la cámara real de un celular debe comprobarse a mano en Chrome Android y Safari iOS.
- Los videos son ilustrativos: muestran actividades agrícolas generales y no documentan los lotes de ejemplo. Pesan en conjunto unos 62 MB.
- Las funcionalidades de «visión tecnológica» son propuestas futuras.
- **Traducción:** el texto fuente está en español y el inglés se aplica en el navegador. El archivo CSV de reportes conserva encabezados y valores en español. Un texto nuevo sin entrada en `i18n-dictionary.js` se muestra en español.
- **Video About-The-Team:** ID configurado (`rwd8CnueHS8`), facilitado por el equipo el 27/11/2026. Comprobar manualmente la reproducción en YouTube y en la página publicada.

## 10. Créditos, procedencia y uso de IA

- **Logo oficial y videos ilustrativos:** son recursos del proyecto y se usan con fines académicos. El repositorio no incluye un registro de su autoría ni de su licencia; si se reutilizan fuera de este contexto, deben confirmarse sus derechos.
- **Portadas de los videos:** son fotogramas de los propios clips.
- **Video About-The-Product:** publicado en YouTube (`6W1tjjV5K4M`, canal de Cristhian Paredes Ortega). Título y canal verificados el 26/11/2026; su contenido se revisa manualmente.
- **Imágenes de las tarjetas «Comerciantes» y «Consumidores»:** imágenes conceptuales **generadas con IA**; no representan lotes, productores ni personas reales. La página lo indica junto a cada una.
- **Herramientas de IA:** el equipo usó asistentes de IA (Claude Code y ChatGPT) como apoyo en partes del desarrollo, las pruebas y la documentación. Cada cambio lo revisó, aprobó y publicó el equipo.
- **Política de atribución:**
  - Hasta la versión 3.0.0, algunos commits llevan la línea `Co-Authored-By` del asistente. Se conservan sin modificar: el historial no se reescribe.
  - Desde la versión 3.1.0, los commits quedan a nombre de su autor humano, sin esa línea automática.
  - Cuando la asistencia de IA es relevante, se documenta en este README, en el CHANGELOG o en el cuerpo del commit.

## 11. Flujo de trabajo y despliegue

**Git.** Convención GitFlow: `main` (versión estable), `develop` (integración) y ramas `feature/*` por tarea, integradas primero en `develop` y luego en `main`.

**Versiones.** Se usa versionado semántico; los cambios de cada versión están en [CHANGELOG.md](CHANGELOG.md). Los mensajes de commit siguen Conventional Commits en inglés.

**Publicación.** El workflow `.github/workflows/pages.yml` se ejecuta manualmente: con `publish` desmarcado solo valida (pruebas y preflight); con `publish` marcado despliega únicamente `public/` desde `main`. Detalles en [docs/github-pages.md](docs/github-pages.md).
