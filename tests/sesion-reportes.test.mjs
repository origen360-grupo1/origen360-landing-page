// Pruebas de «Iniciar sesión» (demostrativo) y «Reportes y analítica». Se suman a las 44 existentes sin modificarlas.
import { test } from './helpers/test-runner.mjs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { createDemo, projectRoot, html, source } from './helpers/demo-environment.mjs';

const require = createRequire(import.meta.url);
const D = require(path.join(projectRoot, 'public/assets/scripts/reportes-datos.js'));
const S = require(path.join(projectRoot, 'public/assets/scripts/sesion.js'));
const leer = relativa => readFileSync(path.join(projectRoot, relativa), 'utf8');
const datos = () => createDemo().api.datosDemo;

// Almacén mínimo con la forma de Storage
const almacen = (entradas = {}) => {
    const mapa = new Map(Object.entries(entradas));
    return {
        get length() { return mapa.size; },
        key: i => [...mapa.keys()][i] ?? null,
        getItem: k => (mapa.has(k) ? mapa.get(k) : null),
        setItem: (k, v) => mapa.set(k, String(v)),
        removeItem: k => mapa.delete(k),
        mapa
    };
};

test('N01 — reportes: las filas del prototipo salen del conjunto de demostración real', () => {
    const filas = D.filasDesdeDatos(datos(), {});
    assert.deepEqual(filas.map(f => f.id), ['O360-DEMO-001', 'O360-DEMO-002']);
    const [a, b] = filas;
    assert.equal(a.producto, 'Palta Hass'); assert.equal(b.producto, 'Café en grano');
    assert.deepEqual([a.etapas, b.etapas], [4, 4]);
    assert.deepEqual([a.evidencias, b.evidencias], [2, 1]);
    assert.deepEqual([a.alertas, b.alertas], [2, 0]);
    assert.deepEqual([a.estado, b.estado], ['alertas', 'sin-revision']);
    assert.deepEqual([a.mes, b.mes], ['2026-09', '2026-10']);
    assert.deepEqual([a.categoria, b.categoria], ['Frutas', 'Café y cacao']);
    assert(filas.every(f => f.fuente === 'prototipo' && f.completa));
});

test('N02 — reportes: las recepciones salen de las revisiones guardadas y se ignoran las inválidas', () => {
    const guardado = almacen({
        'origen360.recepcion.v1.O360-DEMO-002': JSON.stringify({ fechaHora: '2026-11-10T15:00:00.000Z', estado: 'registrada' }),
        'origen360.recepcion.v1.O360-DEMO-001': '{no es json',
        'otra.clave': JSON.stringify({ fechaHora: '2026-11-10T15:00:00.000Z' })
    });
    const mapa = D.leerRecepciones(guardado);
    assert.deepEqual(Object.keys(mapa), ['O360-DEMO-002']);
    const filas = D.filasDesdeDatos(datos(), mapa);
    assert.equal(filas[1].estado, 'revisado');
    assert.equal(filas[0].estado, 'alertas'); // un lote con alertas sigue marcado así aunque tenga revisión
    assert.equal(D.resumen(filas).recepciones, 1);
    assert.deepEqual(D.leerRecepciones(null), {});
});

test('N03 — reportes: el ejemplo simulado es determinista, rotulado y cubre los tres estados', () => {
    const a = D.filasSimuladas(), b = D.filasSimuladas();
    assert.equal(a.length, 24);
    assert.deepEqual(a, b);
    assert.equal(new Set(a.map(f => f.id)).size, 24);
    assert(a.every(f => f.fuente === 'simulado' && /^O360-SIM-\d{3}$/.test(f.id) && /\(simulado\)$/.test(f.origenCompleto)));
    for (const e of D.ESTADOS) assert(a.some(f => f.estado === e.codigo), e.codigo);
    assert(a.every(f => f.fechasEventos.every(x => /^\d{4}-\d{2}-\d{2}$/.test(x))));
});

test('N04 — reportes: filtros por producto, estado, periodo y texto; los totales cuadran', () => {
    const sim = D.filasSimuladas();
    const palta = D.aplicarFiltros(sim, { producto: 'Palta Hass' });
    assert(palta.length > 0 && palta.every(f => f.producto === 'Palta Hass'));
    const conAlertas = D.aplicarFiltros(sim, { estado: 'alertas' });
    assert(conAlertas.every(f => f.alertas > 0));
    const mes = D.opciones(sim).periodos[1].valor;
    assert(D.aplicarFiltros(sim, { periodo: mes }).every(f => f.mes === mes));
    assert.equal(D.aplicarFiltros(sim, { texto: 'quinua' }).every(f => f.producto === 'Quinua'), true);
    assert.equal(D.aplicarFiltros(sim, { texto: 'ZZZ-no-existe' }).length, 0);
    assert.equal(D.aplicarFiltros(sim, { producto: 'todos', estado: 'todos', periodo: 'todos' }).length, 24);
    for (const filas of [sim, palta, conAlertas, []]) {
        const total = filas.length;
        assert.equal(D.porEstado(filas).reduce((s, e) => s + e.valor, 0), total);
        assert.equal(D.porOrigen(filas).reduce((s, e) => s + e.valor, 0), total);
        assert.equal(D.resumen(filas).total, total);
        assert.equal(D.resumen(filas).categorias.reduce((s, c) => s + c.valor, 0), total);
    }
});

test('N05 — reportes: la serie semanal solo cuenta registros existentes y vacío da estado vacío', () => {
    const filas = D.filasDesdeDatos(datos(), {});
    const semanas = D.porSemana(filas);
    assert.deepEqual(semanas.map(s => s.inicio), ['2026-09-14', '2026-09-21', '2026-09-28', '2026-10-05']);
    assert.deepEqual(semanas.map(s => s.eventos), [4, 0, 1, 3]);
    assert.deepEqual(semanas.map(s => s.alertas), [2, 0, 0, 0]);
    assert.equal(semanas.reduce((s, x) => s + x.eventos, 0), 8); // los 8 eventos del conjunto, ni uno más
    assert.deepEqual(D.porSemana([]), []);
    assert.equal(D.inicioSemana('2026-09-20'), '2026-09-14'); // domingo → lunes anterior
    assert.equal(D.aISO('31/02/2026'), null);
    assert.equal(D.aISO('15/09/2026'), '2026-09-15');
    const r = D.resumen([]);
    assert.equal(r.total, 0); assert.equal(r.trazabilidad.global, null);
});

test('N06 — reportes: el CSV rotula la fuente, escapa y neutraliza fórmulas', () => {
    const filas = D.filasDesdeDatos(datos(), {});
    const csv = D.aCSV(filas);
    const lineas = csv.split('\r\n');
    assert.equal(lineas[0], D.COLUMNAS_CSV.join(','));
    assert.equal(lineas.length, 4); // cabecera + 2 lotes + final vacío
    assert.match(lineas[1], /Prototipo de demostración \(datos ficticios\)$/);
    assert.match(D.aCSV(D.filasSimuladas().slice(0, 1)), /SIMULADO \(ejemplo, no es un registro real\)/);
    assert.equal(D.celdaCSV('a,b'), '"a,b"');
    assert.equal(D.celdaCSV('di "hola"'), '"di ""hola"""');
    for (const peligrosa of ['=SUMA(1)', '+1', '-1', '@x']) assert.equal(D.celdaCSV(peligrosa).replace(/"/g, '')[0], "'");
    assert.equal(D.celdaCSV(null), '');
});

test('N07 — sesión: solo hay dos accesos demo y ningún campo de contraseña', () => {
    assert.deepEqual(Object.keys(S.ROLES), ['comerciante', 'administrador']);
    assert.match(html, /id="sesion-demo-comerciante"[\s\S]*Entrar como comerciante/);
    assert.match(html, /id="sesion-demo-admin"[\s\S]*Entrar como administrador/);
    assert(!/type="password"|type="email"|id="sesion-form"/.test(html));
    assert.equal(typeof S.validarCredenciales, 'undefined');
});

test('N08 — sesión: en el navegador solo queda el rol; nunca correo ni contraseña', () => {
    const a = almacen();
    assert.equal(S.guardarSesion(a, 'administrador'), true);
    assert.deepEqual([...a.mapa.entries()], [['origen360.sesion', '{"rol":"administrador"}']]);
    assert.deepEqual(S.leerSesion(a), { rol: 'administrador' });
    assert.equal(S.guardarSesion(a, 'root'), false);
    assert.equal(S.leerSesion(almacen({ 'origen360.sesion': '{"rol":"root"}' })), null);
    assert.equal(S.leerSesion(almacen({ 'origen360.sesion': 'no json' })), null);
    S.borrarSesion(a);
    assert.equal(S.leerSesion(a), null);
    const codigo = leer('public/assets/scripts/sesion.js');
    assert.equal((codigo.match(/\.setItem\(/g) || []).length, 1); // un único punto de escritura: guardarSesion
    assert(!/localStorage/.test(codigo));
    assert(!/(setItem|document\.cookie|console\.log)[^;\n]*(clave|contrasena|password)/i.test(codigo));
});

test('N09 — nuevos scripts: sin red, sin dependencias ni credenciales en el código', () => {
    for (const archivo of ['sesion.js', 'reportes-datos.js', 'reportes.js']) {
        const codigo = leer('public/assets/scripts/' + archivo);
        assert(!/fetch\(|XMLHttpRequest|WebSocket|\bimport\s|\brequire\(|eval\(|new Function/.test(codigo.replace(/module\.exports/g, '')), archivo);
        assert(!/https?:\/\/(?!www\.w3\.org)/.test(codigo), archivo);
        assert(!/(password|contrasena|secret|token|api[_-]?key)\s*[:=]\s*['"][^'"]{3,}['"]/i.test(codigo), archivo);
    }
    assert(!/@import|@font-face|url\(['"]?https?:/.test(leer('public/assets/styles/paneles.css')));
    assert.match(source, /window\.Origen360Datos = datosDemo/);
});

test('N10 — HTML: navegación, formulario accesible y sección de reportes presentes', () => {
    const demo = createDemo();
    const ids = [...demo.elements.keys()];
    for (const id of ['sesion-btn', 'sesion-rapido', 'dlg-sesion', 'sesion-demo-comerciante', 'sesion-demo-admin',
        'sesion-bienvenida', 'bienvenida-cerrar-sesion', 'reportes', 'rep-bloqueo', 'rep-panel', 'rep-filtros', 'rep-producto', 'rep-estado',
        'rep-periodo', 'rep-kpis', 'rep-grafico-barras', 'rep-grafico-lineas', 'rep-grafico-dona', 'rep-grafico-origen', 'rep-tabla', 'rep-buscar', 'rep-csv', 'rep-vacio']) {
        assert(ids.includes(id), id);
    }
    assert.match(html, /<a href="#reportes">Reportes<\/a>/);
    // cada campo de los formularios nuevos tiene una etiqueta asociada
    for (const id of ['rep-producto', 'rep-estado', 'rep-periodo', 'rep-buscar']) {
        assert.match(html, new RegExp('<label[^>]*for="' + id + '"'), 'etiqueta de ' + id);
    }
    assert.equal(demo.elements.get('sesion-btn').getAttribute('aria-controls'), 'dlg-sesion');
    assert.equal(demo.elements.get('sesion-rapido').getAttribute('aria-controls'), 'dlg-sesion');
    assert.equal(demo.elements.get('sesion-rapido').getAttribute('aria-label'), 'Iniciar sesión');
    assert.equal((html.match(/<script src="assets\/scripts\//g) || []).length, 10);
    for (const m of html.matchAll(/<script src="(assets\/scripts\/[^"]+)"/g)) assert(existsSync(path.join(projectRoot, 'public', m[1])), m[1]);
});
