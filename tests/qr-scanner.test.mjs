// v3.1.0: QR scanner with native BarcodeDetector, jsQR fallback, image reading and demo QR codes.
import { test } from './helpers/test-runner.mjs';
import assert from 'node:assert/strict';
import path from 'node:path';
import { readFileSync, existsSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { createDemo, projectRoot, html, source } from './helpers/demo-environment.mjs';

const require = createRequire(import.meta.url);
const jsQR = require(path.join(projectRoot, 'public/assets/vendor/jsqr/jsQR.js'));
const DICTIONARY = require(path.join(projectRoot, 'public/assets/scripts/i18n-dictionary.js'));
const I18N = require(path.join(projectRoot, 'public/assets/scripts/i18n.js'));
const VIDEOS = require(path.join(projectRoot, 'public/assets/scripts/video-config.js'));
const PLAYER = require(path.join(projectRoot, 'public/assets/scripts/about-videos.js'));
const ids = ['O360-DEMO-001', 'O360-DEMO-002'];
const demoQr = { 'O360-DEMO-001': 'docs/qr/QR-Palta-Hass.png', 'O360-DEMO-002': 'docs/qr/QR-Cafe-Arabica.png' };

// Reads the 8-bit grayscale PNGs written by scripts/generate-demo-qr.mjs into RGBA pixels.
function pngPixels(relative) {
    const buffer = readFileSync(path.join(projectRoot, relative));
    assert.equal(buffer.toString('ascii', 1, 4), 'PNG');
    const width = buffer.readUInt32BE(16), height = buffer.readUInt32BE(20);
    assert.equal(buffer[24], 8); assert.equal(buffer[25], 0, 'escala de grises');
    const idat = [];
    for (let p = 8; p < buffer.length;) {
        const length = buffer.readUInt32BE(p), type = buffer.toString('ascii', p + 4, p + 8);
        if (type === 'IDAT') idat.push(buffer.subarray(p + 8, p + 8 + length));
        p += 12 + length;
    }
    const raw = inflateSync(Buffer.concat(idat)), data = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++) {
        assert.equal(raw[y * (width + 1)], 0, 'filtro 0');
        for (let x = 0; x < width; x++) { const v = raw[y * (width + 1) + 1 + x]; data.set([v, v, v, 255], (y * width + x) * 4); }
    }
    return { data, width, height };
}
const fallback = (options = {}) => {
    const demo = createDemo({ camera: { detector: false, jsqr: () => null, ...options } });
    demo.elements.get('camara-qr').videoWidth = 1280;
    demo.elements.get('camara-qr').videoHeight = 720;
    return demo;
};
const stopped = demo => demo.streams.length > 0 && demo.streams.every(s => s.getTracks().every(t => t.stopped));

test('Q01 — los dos QR generados se decodifican de verdad con jsQR y contienen solo el código', () => {
    for (const [code, file] of Object.entries(demoQr)) {
        const { data, width, height } = pngPixels(file);
        const result = jsQR(data, width, height);
        assert(result, file);
        assert.equal(result.data, code, file);
    }
    assert(existsSync(path.join(projectRoot, 'docs/qr/Origen360_QR_Demostracion.pdf')));
    const pdf = readFileSync(path.join(projectRoot, 'docs/qr/Origen360_QR_Demostracion.pdf'), 'latin1');
    assert(pdf.startsWith('%PDF-1.4') && pdf.trimEnd().endsWith('%%EOF'));
    for (const text of ['Palta Hass', 'Caf\xe9 ar\xe1bica', 'Lote: O360-DEMO-001', 'Lote: O360-DEMO-002']) assert(pdf.includes(text), text);
});

test('Q02 — lector nativo: reconoce el QR, confirma el lote y apaga la cámara', async () => {
    const demo = createDemo({ camera: { detected: ids[0] } });
    await demo.emit('abrir-escaner');
    assert.match(demo.text('escaner-estado'), /Lector QR nativo disponible/);
    await demo.emit('activar-camara'); await demo.flush();
    assert.equal(demo.text('resumen-codigo'), ids[0]);
    assert.equal(demo.elements.get('escaner-lote').open, false);
    assert(stopped(demo));
    assert.equal(demo.canvasDraws.length, 0, 'con lector nativo no se usa jsQR');
});

test('Q03 — sin BarcodeDetector se usa jsQR con la cámara trasera y la imagen se reduce', async () => {
    let calls = 0;
    const demo = fallback({ jsqr: (data, w, h, options) => { calls++; assert.equal(options.inversionAttempts, 'dontInvert'); return { data: ids[1] }; } });
    await demo.emit('abrir-escaner');
    assert.match(demo.text('escaner-estado'), /Lector QR disponible en este navegador/);
    assert.equal(demo.elements.get('activar-camara').disabled, false);
    await demo.emit('activar-camara'); await demo.flush();
    assert.equal(calls, 1);
    assert.equal(demo.text('resumen-codigo'), ids[1]);
    assert(stopped(demo));
    assert.deepEqual([demo.canvasDraws[0].w, demo.canvasDraws[0].h], [800, 450], 'máximo 800 px');
    assert.match(source, /facingMode: \{ ideal: 'environment' \}/, 'cámara trasera preferida');
});

test('Q04 — jsQR real sobre los píxeles de cada QR generado, en consulta y en recepción', async () => {
    for (const [code, file] of Object.entries(demoQr)) {
        const consulta = fallback({ jsqr: jsQR, pixels: pngPixels(file) });
        await consulta.emit('abrir-escaner'); await consulta.emit('activar-camara'); await consulta.flush();
        assert.equal(consulta.text('resumen-codigo'), code, 'consulta ' + code);
        await consulta.emit('ver-pasaporte');
        assert.equal(consulta.text('pasaporte-contexto-lote'), code);

        const recepcion = fallback({ jsqr: jsQR, pixels: pngPixels(file) });
        await recepcion.emit('abrir-recepcion'); await recepcion.emit('recepcion-escanear'); await recepcion.emit('activar-camara'); await recepcion.flush();
        assert.equal(recepcion.api.state.recepcionActiva, true);
        assert.equal(recepcion.text('recepcion-lote'), code, 'recepción ' + code);
        assert(stopped(recepcion));
    }
});

test('Q05 — código inválido, URL y lote inexistente no abren nada y liberan la cámara', async () => {
    for (const [value, message] of [['https://example.com/lote', /no contiene un código con formato/], ['hola', /no contiene un código con formato/], ['O360-DEMO-999', /no está registrado/]]) {
        const demo = fallback({ jsqr: () => ({ data: value }) });
        await demo.emit('abrir-escaner'); await demo.emit('activar-camara'); await demo.flush();
        assert.match(demo.text('escaner-estado'), message, value);
        assert.equal(demo.api.state.loteActivoId, null, value);
        assert.equal(demo.elements.get('escaner-lote').open, true, 'el escáner sigue abierto para reintentar');
        assert(stopped(demo), value);
    }
    assert(!/window\.open\(|location\.(href|assign|replace)/.test(source), 'nunca se navega a una URL leída');
});

test('Q06 — permiso denegado y cámara no disponible con el lector alternativo', async () => {
    const denied = fallback({ error: 'NotAllowedError' });
    await denied.emit('abrir-escaner'); await denied.emit('activar-camara');
    assert.match(denied.text('escaner-estado'), /No se concedió permiso/);
    const missing = fallback({ error: 'NotFoundError' });
    await missing.emit('abrir-escaner'); await missing.emit('activar-camara');
    assert.match(missing.text('escaner-estado'), /No encontramos una cámara/);
    const noApi = fallback({ api: false });
    await noApi.emit('abrir-escaner');
    assert.match(noApi.text('escaner-estado'), /no ofrece acceso a cámara/);
    assert.equal(noApi.elements.get('activar-camara').disabled, true);
    const none = createDemo({ camera: { detector: false } });
    await none.emit('abrir-escaner');
    assert.match(none.text('escaner-estado'), /no permite reconocer QR de forma nativa/, 'sin jsQR se mantiene el mensaje anterior');
});

test('Q07 — cerrar el escáner, salir de la página o agotar el plazo apagan la cámara', async () => {
    const closed = fallback();
    await closed.emit('abrir-escaner'); await closed.emit('activar-camara'); await closed.flush();
    assert.equal(closed.elements.get('camara-qr').hidden, false);
    await closed.emit('cerrar-escaner');
    assert.equal(closed.elements.get('escaner-lote').open, false);
    assert(stopped(closed)); assert.equal(closed.elements.get('camara-qr').srcObject, null);
    const left = fallback();
    await left.emit('abrir-escaner'); await left.emit('activar-camara'); await left.flush();
    await left.windowEvent('pagehide');
    assert(stopped(left)); assert.match(left.text('escaner-estado'), /detenido al salir/);
    const timeout = fallback();
    await timeout.emit('abrir-escaner'); await timeout.emit('activar-camara'); await timeout.flush();
    await timeout.fireTimer(20000);
    assert(stopped(timeout)); assert.match(timeout.text('escaner-estado'), /No se pudo leer/);
});

test('Q08 — leer un QR desde una imagen de la galería, sin cámara ni servidor', async () => {
    let released = false;
    const imageBitmap = async () => ({ width: 580, height: 580, close() { released = true; } });
    for (const [code, file] of Object.entries(demoQr)) {
        const demo = createDemo({ camera: { detector: false, secure: false, jsqr: jsQR, pixels: pngPixels(file), imageBitmap } });
        await demo.emit('abrir-escaner');
        assert.match(demo.text('escaner-estado'), /HTTPS/, 'sin contexto seguro no hay cámara');
        const input = demo.elements.get('imagen-qr');
        input.files = [{ type: 'image/png', name: 'qr.png' }];
        await demo.emit('imagen-qr', 'change'); await demo.flush();
        assert.equal(demo.text('resumen-codigo'), code);
        assert.equal(input.value, '');
        assert.equal(demo.streams.length, 0, 'no se abrió la cámara');
    }
    assert.equal(released, true, 'la imagen se libera');
    const notImage = createDemo({ camera: { detector: false, jsqr: jsQR, imageBitmap } });
    await notImage.emit('abrir-escaner');
    notImage.elements.get('imagen-qr').files = [{ type: 'application/pdf' }];
    await notImage.emit('imagen-qr', 'change'); await notImage.flush();
    assert.match(notImage.text('escaner-estado'), /no es una imagen/);
    const blank = createDemo({ camera: { detector: false, jsqr: jsQR, imageBitmap } });
    await blank.emit('abrir-escaner');
    blank.elements.get('imagen-qr').files = [{ type: 'image/jpeg' }];
    await blank.emit('imagen-qr', 'change'); await blank.flush();
    assert.match(blank.text('escaner-estado'), /No encontramos un QR legible/);
    const native = createDemo({ camera: { detected: ids[1], imageBitmap } });
    await native.emit('abrir-escaner');
    native.elements.get('imagen-qr').files = [{ type: 'image/png' }];
    await native.emit('imagen-qr', 'change'); await native.flush();
    assert.equal(native.text('resumen-codigo'), ids[1], 'con lector nativo también se lee la imagen');
    assert.match(html, /<input id="imagen-qr" class="sr-only" type="file" accept="image\/\*">/);
});

test('Q09 — i18n de los mensajes nuevos del escáner', () => {
    const t = I18N.createTranslator(DICTIONARY.en);
    const fresh = ['Lector QR disponible en este navegador. Pulsa Activar cámara y permite su uso. También puedes leer una imagen o ingresar el código.',
        'El archivo elegido no es una imagen. Elige una foto o captura del QR, o ingresa el código.', 'Leyendo el QR de la imagen…',
        'No encontramos un QR legible en la imagen. Prueba con una foto más nítida o ingresa el código.',
        'No pudimos abrir la imagen. Prueba con otra o ingresa el código.', 'Leer QR desde imagen',
        'Usa la cámara o una imagen del QR. El ingreso manual siempre está disponible.',
        'La lectura se hace en tu navegador, con su lector nativo o con jsQR. No se simulan reconocimientos ni se envían imágenes a servidores.'];
    for (const es of fresh) {
        assert(source.includes(es) || html.includes(es), 'texto en uso: ' + es);
        assert.notEqual(t(es), es, 'traducido: ' + es);
        assert(!/[áéíóúñ¿]/.test(t(es)), 'sin restos en español: ' + t(es));
    }
    assert.equal(t('Leer QR desde imagen'), 'Read QR from image');
    // Los mensajes de error del escáner que ya existían siguen traducidos.
    for (const es of ['No se concedió permiso para usar la cámara. Revisa el permiso del navegador y reintenta, o ingresa el código.',
        'No encontramos una cámara disponible. Conecta una cámara y reintenta, o ingresa el código.',
        'El QR contiene un código válido que no está registrado en esta demostración. Reintenta o ingresa otro código.']) assert.notEqual(t(es), es);
});

test('Q10 — jsQR local, con licencia y versión, cargado antes de main.js; videos About intactos', () => {
    const file = readFileSync(path.join(projectRoot, 'public/assets/vendor/jsqr/jsQR.js'));
    assert.equal(createHash('sha256').update(file).digest('hex'), 'bc40c8a15196236b2314db0856f72ca0b49980cd5413b8c852a7349f5fee0859', 'jsQR 1.4.0 sin modificar');
    assert.match(readFileSync(path.join(projectRoot, 'public/assets/vendor/jsqr/LICENSE.txt'), 'utf8'), /Apache License\s+Version 2\.0/);
    const notices = readFileSync(path.join(projectRoot, 'THIRD_PARTY_NOTICES.md'), 'utf8');
    assert.match(notices, /jsQR/); assert.match(notices, /1\.4\.0/); assert.match(notices, /Apache-2\.0/);
    const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
    assert(scripts.indexOf('assets/vendor/jsqr/jsQR.js') >= 0 && scripts.indexOf('assets/vendor/jsqr/jsQR.js') < scripts.indexOf('assets/scripts/main.js'));
    assert(!/<script[^>]+src="https?:/i.test(html), 'sin CDN');
    for (const video of [VIDEOS.aboutProduct, VIDEOS.aboutTeam]) assert.equal(PLAYER.isValidVideoId(video.youtubeId), true, video.title);
    assert.equal(VIDEOS.aboutProduct.youtubeId, '6W1tjjV5K4M');
    assert.equal(VIDEOS.aboutTeam.youtubeId, 'rwd8CnueHS8');
});
