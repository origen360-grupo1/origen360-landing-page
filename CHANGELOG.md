# Changelog

Todos los cambios relevantes de la landing page de Origen360 Perú. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [versionado semántico](https://semver.org/lang/es/).

## [3.0.0] - 2026-11-27

Entrega TB2 · Landing Page V3. Versión mayor porque el idioma inicial de la interfaz pasa a ser el inglés.

### Añadido

- Interfaz bilingüe: inglés como idioma inicial y español como alternativa, con selector EN/ES accesible en la cabecera, atributo `lang` actualizado, preferencia guardada en `localStorage` y traducciones centralizadas en `i18n-dictionary.js`.
- Sección «Sobre el proyecto» con los videos About-The-Product (YouTube `6W1tjjV5K4M`) y About-The-Team (pendiente, sin reproductor roto), configurados en `video-config.js`.
- Registro de discrepancias en la recepción, que bloquea la confirmación como conforme hasta revisarlas (auditoría H05).
- Resultados ilustrativos de laboratorio con fuente, fecha y alcance, y estado de documento no disponible (H06).
- Motivo y «qué revisar» de cada alerta (H08).
- Sugerencia de la letra O cuando el código empieza con el número 0 (H03) y búsqueda con nombres de producto en inglés.
- Especificaciones Gherkin de aceptación: 50 archivos `.feature` y 145 escenarios (`acceptance-tests/`).
- Nueve pruebas automáticas de TB2 (`tests/tb2-v3.test.mjs`).

### Cambiado

- Botón «Ir a registrar la revisión» al final del paso 2 de Recepción (H07).
- Textos de apoyo de 11–11,5 px elevados a 12 px (H04) y `title` en los botones de solo icono (H01).
- Campos de código con cero tachado para distinguirlo de la letra O.
- En teléfonos de menos de 480 px el selector de idioma muestra solo la opción a la que se puede cambiar, para mantener la cabecera en una fila.

### Pendiente

- Video About-The-Team: aún no grabado ni publicado.
- El CSV de reportes conserva encabezados y valores en español.

## [2.0.0] - 2026-11-26

Landing Page V2 publicada en `main` (commit `54cbced`): rediseño, sesión de demostración por rol, reportes y analítica.
