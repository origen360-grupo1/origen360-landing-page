/* Origen360 V2: capa de datos de «Reportes y analítica».
   Funciones puras, sin DOM y sin red. Parte del conjunto de datos de demostración de main.js (window.Origen360Datos)
   y de las revisiones de Recepción guardadas en este navegador. El «ejemplo simulado» es un conjunto aparte,
   generado de forma determinista y rotulado como SIMULADO en todas sus salidas. */
(function (raiz) {
    'use strict';

    var ETAPAS_COMPLETAS = 4;
    var PREFIJO_RECEPCION = 'origen360.recepcion.v1.';
    var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

    var CATEGORIAS = {
        'Palta Hass': 'Frutas', 'Mango Kent': 'Frutas', 'Arándano': 'Frutas',
        'Café en grano': 'Café y cacao', 'Cacao': 'Café y cacao',
        'Quinua': 'Granos andinos', 'Papa nativa': 'Tubérculos'
    };
    var ESTADOS = [
        { codigo: 'alertas', etiqueta: 'Con alertas' },
        { codigo: 'revisado', etiqueta: 'Revisado en recepción' },
        { codigo: 'sin-revision', etiqueta: 'Sin revisión' }
    ];

    function categoriaDe(producto) { return CATEGORIAS[producto] || 'Otros'; }
    function etiquetaEstado(codigo) {
        for (var i = 0; i < ESTADOS.length; i++) if (ESTADOS[i].codigo === codigo) return ESTADOS[i].etiqueta;
        return 'Sin estado';
    }

    /* dd/mm/aaaa → aaaa-mm-dd, o null si no es una fecha válida */
    function aISO(texto) {
        var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto || '');
        if (!m) return null;
        var d = +m[1], mo = +m[2], y = +m[3], f = new Date(Date.UTC(y, mo - 1, d));
        if (f.getUTCFullYear() !== y || f.getUTCMonth() !== mo - 1 || f.getUTCDate() !== d) return null;
        return m[3] + '-' + m[2] + '-' + m[1];
    }
    function aFecha(iso) { var p = iso.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
    function deFecha(f) { return f.toISOString().slice(0, 10); }
    function sumarDias(iso, n) { var f = aFecha(iso); f.setUTCDate(f.getUTCDate() + n); return deFecha(f); }
    function inicioSemana(iso) { var f = aFecha(iso), dia = (f.getUTCDay() + 6) % 7; f.setUTCDate(f.getUTCDate() - dia); return deFecha(f); }
    function etiquetaMes(clave) {
        if (!clave || clave === 'sin-fecha') return 'Sin fecha';
        var p = clave.split('-');
        return MESES[+p[1] - 1].charAt(0).toUpperCase() + MESES[+p[1] - 1].slice(1) + ' ' + p[0];
    }
    function etiquetaDia(iso) { var p = iso.split('-'); return +p[2] + ' ' + MESES[+p[1] - 1].slice(0, 3); }
    function regionDe(origen) { return String(origen || '').split(',')[0].trim() || 'Sin origen'; }

    function estadoDe(nAlertas, recepcion) {
        if (nAlertas > 0) return 'alertas';
        return recepcion ? 'revisado' : 'sin-revision';
    }

    /* Revisiones de Recepción guardadas en este navegador: { idLote: fechaHoraISO }. Ignora registros inválidos. */
    function leerRecepciones(almacen) {
        var mapa = {};
        if (!almacen) return mapa;
        try {
            for (var i = 0; i < almacen.length; i++) {
                var clave = almacen.key(i);
                if (!clave || clave.indexOf(PREFIJO_RECEPCION) !== 0) continue;
                var id = clave.slice(PREFIJO_RECEPCION.length);
                var registro = JSON.parse(almacen.getItem(clave));
                if (registro && typeof registro.fechaHora === 'string' && !isNaN(Date.parse(registro.fechaHora))) mapa[id] = registro.fechaHora;
            }
        } catch (e) { /* almacenamiento no disponible o registro dañado: se omite */ }
        return mapa;
    }

    function construirFila(base) {
        var fechas = base.fechasEventos.slice().sort();
        var mes = fechas.length ? fechas[0].slice(0, 7) : (base.cosecha ? base.cosecha.slice(0, 7) : 'sin-fecha');
        return {
            id: base.id,
            producto: base.producto,
            categoria: categoriaDe(base.producto),
            origen: regionDe(base.origenCompleto),
            origenCompleto: base.origenCompleto,
            eventos: fechas.length,
            etapas: fechas.length,
            completa: fechas.length >= ETAPAS_COMPLETAS,
            evidencias: base.evidencias,
            alertas: base.fechasAlertas.length,
            fechasEventos: fechas,
            fechasAlertas: base.fechasAlertas.slice().sort(),
            recepcion: base.recepcion || null,
            registro: fechas.length ? fechas[0] : null,
            mes: mes,
            estado: estadoDe(base.fechasAlertas.length, !!base.recepcion),
            fuente: base.fuente
        };
    }

    /* Filas del prototipo: los lotes reales del conjunto de demostración. */
    function filasDesdeDatos(datos, recepciones) {
        if (!datos || !datos.lotes) return [];
        recepciones = recepciones || {};
        return Object.keys(datos.lotes).map(function (id) {
            var lote = datos.lotes[id];
            var fechasEventos = (datos.trazabilidad || []).filter(function (e) { return e.loteId === id; })
                .map(function (e) { return aISO(e.fecha); }).filter(Boolean);
            var fechasAlertas = (datos.alertas || []).filter(function (a) { return a.loteId === id; })
                .map(function (a) { return aISO(a.fecha); }).filter(Boolean);
            return construirFila({
                id: id, producto: lote.producto, origenCompleto: lote.origen, cosecha: aISO(lote.cosecha),
                fechasEventos: fechasEventos, fechasAlertas: fechasAlertas,
                evidencias: (datos.evidencias || []).filter(function (r) { return r.loteId === id; }).length,
                recepcion: recepciones[id] || null, fuente: 'prototipo'
            });
        });
    }

    /* Ejemplo SIMULADO: 24 lotes generados con una semilla fija. No son registros reales. */
    function generador(semilla) {
        var a = semilla >>> 0;
        return function () {
            a = (a + 0x6D2B79F5) >>> 0;
            var t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    var ORIGENES_SIM = {
        'Palta Hass': ['La Libertad', 'Ica'], 'Café en grano': ['Junín', 'Cusco', 'Cajamarca'], 'Mango Kent': ['Piura'],
        'Arándano': ['La Libertad', 'Ica'], 'Cacao': ['San Martín', 'Cusco'], 'Quinua': ['Puno', 'Cusco'], 'Papa nativa': ['Huancavelica', 'Cusco', 'Junín']
    };
    function filasSimuladas() {
        var azar = generador(360), productos = Object.keys(ORIGENES_SIM), filas = [], n = 24;
        for (var i = 0; i < n; i++) {
            var producto = productos[i % productos.length];
            var regiones = ORIGENES_SIM[producto];
            var inicio = sumarDias('2026-08-03', Math.floor(azar() * 100));
            var etapas = azar() < 0.7 ? 4 : (azar() < 0.67 ? 3 : 2);
            var fechas = [inicio], f = inicio, k;
            for (k = 1; k < etapas; k++) { f = sumarDias(f, 1 + Math.floor(azar() * 3)); fechas.push(f); }
            var tieneAlertas = azar() < 0.3, alertas = [];
            if (tieneAlertas) {
                var cuantas = 1 + (azar() < 0.4 ? 1 : 0);
                for (k = 0; k < cuantas; k++) alertas.push(sumarDias(inicio, 1 + Math.floor(azar() * 6)));
            }
            var recep = (etapas === 4 && azar() < 0.6) ? sumarDias(fechas[3], 1) + 'T10:00:00.000Z' : null;
            filas.push(construirFila({
                id: 'O360-SIM-' + ('00' + (i + 1)).slice(-3), producto: producto,
                origenCompleto: regiones[Math.floor(azar() * regiones.length)] + ', Perú (simulado)', cosecha: fechas[Math.min(1, fechas.length - 1)],
                fechasEventos: fechas, fechasAlertas: alertas, evidencias: Math.floor(azar() * 4),
                recepcion: recep, fuente: 'simulado'
            }));
        }
        return filas;
    }

    /* Opciones de los filtros a partir de las filas disponibles */
    function opciones(filas) {
        var productos = {}, meses = {};
        filas.forEach(function (f) { productos[f.producto] = true; meses[f.mes] = true; });
        return {
            productos: Object.keys(productos).sort(),
            periodos: Object.keys(meses).sort().map(function (m) { return { valor: m, etiqueta: etiquetaMes(m) }; }),
            estados: ESTADOS.slice()
        };
    }

    function aplicarFiltros(filas, filtros) {
        filtros = filtros || {};
        var texto = String(filtros.texto || '').trim().toLowerCase();
        return filas.filter(function (f) {
            if (filtros.producto && filtros.producto !== 'todos' && f.producto !== filtros.producto) return false;
            if (filtros.estado && filtros.estado !== 'todos' && f.estado !== filtros.estado) return false;
            if (filtros.periodo && filtros.periodo !== 'todos' && f.mes !== filtros.periodo) return false;
            if (texto) {
                var pajar = [f.id, f.producto, f.categoria, f.origenCompleto, etiquetaEstado(f.estado)].join(' ').toLowerCase();
                if (pajar.indexOf(texto) === -1) return false;
            }
            return true;
        });
    }

    function contar(filas, clave) {
        var mapa = {};
        filas.forEach(function (f) { mapa[f[clave]] = (mapa[f[clave]] || 0) + 1; });
        return Object.keys(mapa).map(function (k) { return { nombre: k, valor: mapa[k] }; })
            .sort(function (a, b) { return b.valor - a.valor || (a.nombre < b.nombre ? -1 : 1); });
    }

    function resumen(filas) {
        var total = filas.length, completas = filas.filter(function (f) { return f.completa; }).length;
        var sinEventos = filas.filter(function (f) { return f.eventos === 0; }).length;
        var pct = total ? Math.round(completas / total * 100) : null;
        var global = pct === null ? null : (pct === 100 ? 'Completa' : (pct >= 50 ? 'Mayormente completa' : 'Parcial'));
        return {
            total: total,
            categorias: contar(filas, 'categoria'),
            conAlertas: filas.filter(function (f) { return f.alertas > 0; }).length,
            alertasTotal: filas.reduce(function (s, f) { return s + f.alertas; }, 0),
            recepciones: filas.filter(function (f) { return !!f.recepcion; }).length,
            trazabilidad: { completas: completas, parciales: total - completas - sinEventos, sinEventos: sinEventos, porcentaje: pct, global: global }
        };
    }

    function porProducto(filas) {
        var mapa = {};
        filas.forEach(function (f) {
            var p = mapa[f.producto] || (mapa[f.producto] = { producto: f.producto, lotes: 0, eventos: 0, evidencias: 0, alertas: 0 });
            p.lotes++; p.eventos += f.eventos; p.evidencias += f.evidencias; p.alertas += f.alertas;
        });
        return Object.keys(mapa).map(function (k) { return mapa[k]; }).sort(function (a, b) { return b.eventos - a.eventos || (a.producto < b.producto ? -1 : 1); });
    }

    /* Eventos y alertas por semana (lunes). Solo cuenta registros existentes; las semanas sin registros salen en 0. */
    function porSemana(filas) {
        var ev = {}, al = {}, todas = [];
        filas.forEach(function (f) {
            f.fechasEventos.forEach(function (d) { var s = inicioSemana(d); ev[s] = (ev[s] || 0) + 1; todas.push(s); });
            f.fechasAlertas.forEach(function (d) { var s = inicioSemana(d); al[s] = (al[s] || 0) + 1; todas.push(s); });
        });
        if (!todas.length) return [];
        todas.sort();
        var puntos = [], actual = todas[0], fin = todas[todas.length - 1];
        while (actual <= fin) {
            puntos.push({ inicio: actual, etiqueta: etiquetaDia(actual), eventos: ev[actual] || 0, alertas: al[actual] || 0 });
            actual = sumarDias(actual, 7);
        }
        return puntos;
    }

    function porEstado(filas) {
        return ESTADOS.map(function (e) {
            return { codigo: e.codigo, etiqueta: e.etiqueta, valor: filas.filter(function (f) { return f.estado === e.codigo; }).length };
        });
    }
    function porOrigen(filas) { return contar(filas, 'origen'); }

    /* CSV: sin dependencias. Neutraliza fórmulas (=, +, -, @) para que una hoja de cálculo no las ejecute. */
    function celdaCSV(valor) {
        var s = valor === null || valor === undefined ? '' : String(valor);
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }
    var COLUMNAS_CSV = ['codigo', 'producto', 'categoria', 'origen', 'estado', 'etapas_registradas', 'evidencias', 'alertas', 'recepcion_registrada', 'fecha_registro', 'fuente_datos'];
    function aCSV(filas) {
        var lineas = [COLUMNAS_CSV.join(',')];
        filas.forEach(function (f) {
            lineas.push([
                f.id, f.producto, f.categoria, f.origenCompleto, etiquetaEstado(f.estado), f.etapas, f.evidencias, f.alertas,
                f.recepcion ? 'sí' : 'no', f.registro || '', f.fuente === 'simulado' ? 'SIMULADO (ejemplo, no es un registro real)' : 'Prototipo de demostración (datos ficticios)'
            ].map(celdaCSV).join(','));
        });
        return lineas.join('\r\n') + '\r\n';
    }

    var api = {
        ETAPAS_COMPLETAS: ETAPAS_COMPLETAS, ESTADOS: ESTADOS, CATEGORIAS: CATEGORIAS, COLUMNAS_CSV: COLUMNAS_CSV,
        aISO: aISO, inicioSemana: inicioSemana, etiquetaMes: etiquetaMes, etiquetaEstado: etiquetaEstado, categoriaDe: categoriaDe,
        leerRecepciones: leerRecepciones, filasDesdeDatos: filasDesdeDatos, filasSimuladas: filasSimuladas,
        opciones: opciones, aplicarFiltros: aplicarFiltros, resumen: resumen, porProducto: porProducto,
        porSemana: porSemana, porEstado: porEstado, porOrigen: porOrigen, aCSV: aCSV, celdaCSV: celdaCSV
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else raiz.Origen360ReportesDatos = api;
})(typeof window !== 'undefined' ? window : this);
