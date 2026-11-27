// TB2 Landing Page V3: bilingual interface, UX audit fixes (H03, H05, H06, H08) and About videos.
import { test } from './helpers/test-runner.mjs';
import assert from 'node:assert/strict';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { createDemo, findButton, projectRoot, html } from './helpers/demo-environment.mjs';

const require = createRequire(import.meta.url);
const I18N = require(path.join(projectRoot, 'public/assets/scripts/i18n.js'));
const DICTIONARY = require(path.join(projectRoot, 'public/assets/scripts/i18n-dictionary.js'));
const VIDEOS = require(path.join(projectRoot, 'public/assets/scripts/video-config.js'));
const PLAYER = require(path.join(projectRoot, 'public/assets/scripts/about-videos.js'));
const translate = I18N.createTranslator(DICTIONARY.en);
const memoryStorage = (initial = {}, fail = false) => {
    const data = new Map(Object.entries(initial));
    return {
        getItem(key) { if (fail) throw new Error('blocked'); return data.has(key) ? data.get(key) : null; },
        setItem(key, value) { if (fail) throw new Error('blocked'); data.set(key, String(value)); },
        data
    };
};

test('V01 — i18n: traducción exacta, mensajes compuestos, fechas y texto desconocido', () => {
    assert.equal(translate('Buscar lote'), 'Search batch');
    assert.equal(translate('  Buscar lote \n'), '  Search batch \n', 'conserva los espacios del nodo');
    assert.equal(translate('Ver resumen de Palta Hass, lote O360-DEMO-001'), 'View summary of Hass avocado, batch O360-DEMO-001');
    assert.equal(translate('3 coincidencias de demostración encontradas.'), '3 demo matches found.');
    assert.equal(translate('Discrepancia guardada como pendiente de revisión para O360-DEMO-001. La recepción no se confirma.'),
        'Discrepancy saved as pending review for O360-DEMO-001. The receiving is not confirmed.');
    assert.equal(translate('semana del 3 ago: 4 eventos, 2 alertas'), 'week of Aug 3: 4 events, 2 alerts');
    assert.equal(translate('26 nov. 2026, 11:55 p. m. PET'), 'Nov 26, 2026, 11:55 PM PET');
    assert.equal(translate('O360-DEMO-001'), 'O360-DEMO-001', 'los códigos no cambian');
    assert.equal(translate('Search batch'), 'Search batch', 'un texto ya traducido no se vuelve a traducir');
    assert.equal(translate('Texto completamente nuevo'), 'Texto completamente nuevo', 'sin entrada no se inventa traducción');
    assert.equal(translate(''), '');
});

test('V02 — i18n: inglés por defecto, preferencia persistente y almacenamiento bloqueado', () => {
    assert.equal(I18N.DEFAULT_LANG, 'en');
    assert.deepEqual(I18N.LANGS, ['en', 'es']);
    assert.equal(I18N.pickLanguage(null), 'en');
    assert.equal(I18N.pickLanguage('es'), 'es');
    assert.equal(I18N.pickLanguage('fr'), 'en', 'un valor desconocido vuelve al idioma inicial');
    const storage = memoryStorage();
    assert.equal(I18N.storeLanguage(storage, 'es'), true);
    assert.equal(storage.data.get(I18N.STORAGE_KEY), 'es');
    assert.equal(I18N.readStoredLanguage(storage), 'es');
    const blocked = memoryStorage({}, true);
    assert.equal(I18N.readStoredLanguage(blocked), null);
    assert.equal(I18N.storeLanguage(blocked, 'es'), false, 'si el navegador bloquea el almacenamiento no se rompe la interfaz');
    assert.equal(I18N.STORAGE_KEY, 'origen360.idioma');
});

test('V03 — i18n: cada texto visible y nombre accesible del HTML tiene traducción', () => {
    const untranslatable = new Set(['Origen360 Perú', 'O360-DEMO-001', 'O360-DEMO-002', 'Big Data', 'Machine Learning', 'ABOUT-THE-PRODUCT', 'ABOUT-THE-TEAM',
        'Gaviria Huaman, Gian Franco', 'Paredes Ortega, Cristhian', 'EN', 'ES', 'English', 'Español', 'Language / Idioma', 'width=device-width, initial-scale=1.0', 'light']);
    const clean = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<svg[\s\S]*?<\/svg>/g, '')
        .replace(/<noscript[\s\S]*?<\/noscript>/g, '').replace(/<!--[\s\S]*?-->/g, '');
    const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
    const texts = new Set();
    for (const m of clean.matchAll(/>([^<]+)</g)) texts.add(decode(m[1]));
    for (const m of clean.matchAll(/\s(?:alt|title|aria-label|placeholder|content|data-tip)="([^"]*)"/g)) texts.add(decode(m[1]));
    const missing = [...texts].filter(t => /\p{L}{2,}/u.test(t) && !untranslatable.has(t) && !/^[P<O]\S*&lt;|&lt;/.test(t) && !Object.prototype.hasOwnProperty.call(DICTIONARY.en, t));
    assert.deepEqual(missing, [], 'textos sin traducción');
    for (const [es, en] of Object.entries(DICTIONARY.en)) assert(en.trim().length > 0, 'traducción vacía: ' + es);
});

test('V04 — i18n: selector visible y accesible, scripts antes de main.js y lang inicial', () => {
    assert.match(html, /<div class="lang-switch" role="group" aria-label="Language \/ Idioma" data-i18n-skip>/);
    for (const lang of ['en', 'es']) {
        assert.match(html, new RegExp('<button type="button" class="lang-option" data-lang-option="' + lang + '" lang="' + lang + '" aria-pressed="(true|false)"'));
    }
    assert.match(html, /<p id="idioma-estado" class="sr-only" role="status" aria-live="polite"/);
    const order = [...html.matchAll(/<script src="assets\/scripts\/([^"]+)"/g)].map(m => m[1]);
    assert(order.indexOf('i18n-dictionary.js') < order.indexOf('i18n.js') && order.indexOf('i18n.js') < order.indexOf('main.js'), order.join(','));
    // El idioma se decide antes del primer pintado: inglés salvo preferencia guardada.
    const head = html.slice(0, html.indexOf('</head>'));
    assert.match(head, /var l='en';try\{var g=localStorage\.getItem\('origen360\.idioma'\)/);
    assert.match(head, /h\.lang=l/);
});

test('V05 — H03: sugerencia de la letra O y búsqueda con nombres en inglés', () => {
    const demo = createDemo();
    for (const [typed, expected] of [['0360-DEMO-001', 'O360-DEMO-001'], ['0360-demo-002', 'O360-DEMO-002'], ['O360-DEM0-001', 'O360-DEMO-001']]) {
        const result = demo.api.resolverBusqueda(typed, 'codigo');
        assert.equal(result.estado, 'formato-invalido', typed);
        assert.equal(result.sugerencia, expected, typed);
        assert.match(result.mensaje, /letra O, no con el número 0/);
    }
    assert.equal(demo.api.resolverBusqueda('O360-DEMO-01', 'codigo').sugerencia, null);
    assert.equal(vm.runInContext("suggestLetterOCode('ABC')", demo.context), null);
    assert.deepEqual(Array.from(demo.api.resolverBusqueda('avocado').lotes, l => l.id), ['O360-DEMO-001']);
    assert.deepEqual(Array.from(demo.api.resolverBusqueda('Coffee').lotes, l => l.id), ['O360-DEMO-002']);
    assert.deepEqual(Array.from(demo.api.resolverBusqueda('Palta').lotes, l => l.id), ['O360-DEMO-001']);
});

test('V06 — H05: discrepancia validada, guardada como pendiente y bloqueo de la confirmación', async () => {
    const demo = createDemo();
    await demo.identify('O360-DEMO-001');
    demo.elements.get('recepcion-discrepancia-form').reset = () => {};
    await demo.emit('recepcion-discrepancia-abrir');
    assert.equal(demo.elements.get('recepcion-discrepancia-form').hidden, false);
    await demo.emit('recepcion-discrepancia-form', 'submit');
    assert.equal(demo.elements.get('recepcion-discrepancia-tipo-error').hidden, false);
    assert.equal(demo.elements.get('recepcion-discrepancia-nota-error').hidden, false);
    assert(!demo.storage.has('origen360.discrepancia.v1.O360-DEMO-001'), 'no se guarda un registro inválido');
    demo.elements.get('recepcion-discrepancia-tipo').value = 'cantidad';
    demo.elements.get('recepcion-discrepancia-nota').value = 'Faltan dos cajas en la entrega';
    await demo.emit('recepcion-discrepancia-form', 'submit');
    const saved = JSON.parse(demo.storage.get('origen360.discrepancia.v1.O360-DEMO-001'));
    assert.equal(saved.estado, 'pendiente_revision');
    assert.equal(saved.tipo, 'cantidad');
    assert.equal(saved.loteId, 'O360-DEMO-001');
    assert.equal(demo.elements.get('recepcion-guardar').disabled, true, 'no se puede confirmar como conforme');
    assert.match(demo.text('recepcion-discrepancia-mensaje'), /pendiente de revisión para O360-DEMO-001/);
    await demo.emit('recepcion-discrepancia-resolver');
    assert.equal(JSON.parse(demo.storage.get('origen360.discrepancia.v1.O360-DEMO-001')).estado, 'revisada');
    assert.equal(demo.elements.get('recepcion-guardar').disabled, false);
});

test('V07 — H06: resultados ilustrativos del laboratorio y documento no disponible', async () => {
    const demo = createDemo(); await demo.openPassport(); await demo.emit('pestana-evidencias');
    await demo.emit(findButton(demo.elements.get('evidencias-laboratorio-lista'), 'Ver detalle'));
    const results = demo.elements.get('evidencia-resultados');
    const all = node => (node._text || '') + node.children.map(all).join(' ');
    const shown = all(results);
    for (const value of ['Peso promedio por unidad', '214 g', 'Calibre comercial', 'Daño visible en la muestra', 'Simulación académica']) assert(shown.includes(value), value);
    assert.match(all(demo.elements.get('evidencia-documento')), /Documento no disponible/);
    assert.match(all(demo.elements.get('evidencia-documento')), /no demuestran la inocuidad/);
});

test('V08 — H08: motivo y qué revisar en las alertas', async () => {
    const demo = createDemo(); await demo.openPassport(); await demo.emit('pestana-alertas');
    const lista = demo.elements.get('alertas-lista');
    const all = node => (node._text || '') + node.children.map(all).join(' ');
    assert.match(all(lista), /Motivo: La referencia de procedencia registrada para O360-DEMO-001/);
    await demo.emit(findButton(lista, 'Consultar detalle'));
    assert.match(demo.text('alerta-motivo'), /no tiene archivo adjunto/);
    assert.match(demo.text('alerta-revisar'), /Controles y evidencias/);
});

test('V09 — videos About: configuración central, fachada sin reproductor roto', () => {
    assert.equal(VIDEOS.aboutProduct.youtubeId, '6W1tjjV5K4M');
    assert.equal(PLAYER.isValidVideoId(VIDEOS.aboutProduct.youtubeId), true);
    assert.equal(VIDEOS.aboutTeam.youtubeId, 'rwd8CnueHS8', 'ID facilitado por el equipo');
    assert.equal(PLAYER.isValidVideoId(VIDEOS.aboutTeam.youtubeId), true);
    assert.equal(PLAYER.embedUrl(VIDEOS.aboutTeam.youtubeId), 'https://www.youtube-nocookie.com/embed/rwd8CnueHS8?autoplay=1&rel=0');
    assert.equal(PLAYER.watchUrl(VIDEOS.aboutTeam.youtubeId), 'https://www.youtube.com/watch?v=rwd8CnueHS8');
    assert.equal(PLAYER.isValidVideoId('abc'), false);
    assert.equal(PLAYER.embedUrl('6W1tjjV5K4M'), 'https://www.youtube-nocookie.com/embed/6W1tjjV5K4M?autoplay=1&rel=0');
    assert.equal(PLAYER.watchUrl('6W1tjjV5K4M'), 'https://www.youtube.com/watch?v=6W1tjjV5K4M');
    assert(!/<iframe/i.test(html), 'no se carga YouTube hasta que el visitante pulsa reproducir');
    const youtubeLinks = [...html.matchAll(/https:\/\/(?:www\.)?youtu[^"' ]+/g)].map(m => m[0]);
    assert.deepEqual([...new Set(youtubeLinks)], ['https://www.youtube.com/watch?v=6W1tjjV5K4M', 'https://www.youtube.com/watch?v=rwd8CnueHS8'], 'enlaces de los dos videos del proyecto');
    assert.match(html, /data-video-slot="aboutProduct"/);
    assert.match(html, /data-video-slot="aboutTeam"/);
    assert.match(html, /<a href="#sobre-origen360">Sobre el proyecto<\/a>/);
});
