/* Origen360 V2: «Reportes y analítica». Interfaz del panel: indicadores, cuatro gráficos SVG, filtros, tabla y CSV.
   Sin bibliotecas: los gráficos son SVG propio (la prueba T03 impide cargar scripts externos y no hay paso de compilación).
   Los datos salen de reportes-datos.js. Todo lo simulado se rotula como SIMULADO. */
(function (raiz) {
    'use strict';
    var d = raiz.document, D = raiz.Origen360ReportesDatos;
    var seccion = d.getElementById('reportes');
    if (!seccion || !D) return;
    var el = function (id) { return d.getElementById(id); };
    var reducir = raiz.matchMedia && raiz.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var estado = {
        fuente: 'prototipo',
        filtros: { producto: 'todos', estado: 'todos', periodo: 'todos', texto: '' },
        orden: { col: 'id', dir: 1 },
        series: { barras: { eventos: true, evidencias: true, alertas: true }, lineas: { eventos: true, alertas: true } }
    };
    var SERIES_BARRAS = [
        { clave: 'eventos', etiqueta: 'Eventos de trazabilidad' },
        { clave: 'evidencias', etiqueta: 'Evidencias' },
        { clave: 'alertas', etiqueta: 'Alertas' }
    ];
    var SERIES_LINEAS = [
        { clave: 'eventos', etiqueta: 'Eventos de trazabilidad' },
        { clave: 'alertas', etiqueta: 'Alertas' }
    ];
    var COLOR_ESTADO = { 'alertas': 'e-alertas', 'revisado': 'e-revisado', 'sin-revision': 'e-sin' };
    var MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

    var filasProto = [], filasSim = null, ultimoKpi = {};

    /* ---------- utilidades ---------- */
    function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function num(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }
    function fecha(iso) { if (!iso) return '—'; var p = iso.slice(0, 10).split('-'); return +p[2] + ' ' + MESES_CORTOS[+p[1] - 1] + ' ' + p[0]; }
    // i18n: chart labels are split into lines, so they are translated before splitting.
    function traducir(s) { return raiz.Origen360I18n ? raiz.Origen360I18n.t(s) : s; }
    function pct(v, total) { return total ? Math.round(v / total * 100) : 0; }
    function marcas(n) { return n === 1 ? '1 lote' : n + ' lotes'; }

    function ticks(max) {
        if (max <= 0) return { max: 4, valores: [0, 1, 2, 3, 4] };
        var bruto = max / 4, pot = Math.pow(10, Math.floor(Math.log10(bruto))), m = bruto / pot;
        var paso = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * pot;
        if (paso < 1) paso = 1;
        var tope = Math.ceil(max / paso) * paso, v = [];
        for (var t = 0; t <= tope + 1e-9; t += paso) v.push(t);
        return { max: tope, valores: v };
    }
    function lineasEtiqueta(texto, ancho) {
        var palabras = String(texto).split(' '), lineas = [''], i;
        for (i = 0; i < palabras.length; i++) {
            var cand = (lineas[lineas.length - 1] + ' ' + palabras[i]).trim();
            if (cand.length <= ancho || !lineas[lineas.length - 1]) lineas[lineas.length - 1] = cand;
            else lineas.push(palabras[i]);
        }
        if (lineas.length > 2) { lineas = [lineas[0], lineas.slice(1).join(' ')]; }
        return lineas.map(function (l) { return l.length > ancho + 2 ? l.slice(0, ancho + 1) + '…' : l; });
    }

    /* ---------- datos ---------- */
    function almacenLocal() { try { return raiz.localStorage; } catch (e) { return null; } }
    function recargarFilas() {
        if (!raiz.Origen360Datos) throw new Error('Sin conjunto de datos');
        filasProto = D.filasDesdeDatos(raiz.Origen360Datos, D.leerRecepciones(almacenLocal()));
        if (!filasSim) filasSim = D.filasSimuladas();
    }
    function filasFuente() { return estado.fuente === 'simulado' ? filasSim : filasProto; }
    function filtradas() { return D.aplicarFiltros(filasFuente(), estado.filtros); }
    function etiquetaFuente() { return estado.fuente === 'simulado' ? 'Simulado' : 'Prototipo'; }

    /* ---------- tooltip ---------- */
    var tip = d.createElement('div');
    tip.className = 'rep-tip'; tip.hidden = true; tip.setAttribute('role', 'presentation');
    d.body.appendChild(tip);
    function mostrarTip(e, texto) {
        tip.textContent = texto; tip.hidden = false;
        var x = e.clientX + 14, y = e.clientY + 16, w = tip.offsetWidth;
        if (x + w > raiz.innerWidth - 8) x = e.clientX - w - 14;
        tip.style.left = Math.max(8, x) + 'px'; tip.style.top = y + 'px';
    }
    function ocultarTip() { tip.hidden = true; }
    seccion.addEventListener('pointermove', function (e) {
        var m = e.target.closest && e.target.closest('[data-tip]');
        if (m) mostrarTip(e, m.getAttribute('data-tip')); else ocultarTip();
    });
    seccion.addEventListener('pointerleave', ocultarTip);
    raiz.addEventListener('scroll', ocultarTip, { passive: true });

    /* ---------- estados vacíos ---------- */
    var ICONO_VACIO = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 20h18"/><path d="M6 20v-6M11 20V8M16 20v-9"/></svg>';
    function vacio(titulo, texto, conLimpiar) {
        return '<div class="rep-vacio-grafico">' + ICONO_VACIO + '<p><strong>' + esc(titulo) + '</strong><br>' + esc(texto) + '</p>' +
            (conLimpiar ? '<button type="button" class="secondary-btn" data-limpiar>Limpiar filtros</button>' : '') + '</div>';
    }
    function hayFiltros() {
        var f = estado.filtros;
        return f.producto !== 'todos' || f.estado !== 'todos' || f.periodo !== 'todos' || f.texto !== '';
    }

    /* ---------- tablas de datos accesibles ---------- */
    function tablaDatos(titulo, columnas, filas) {
        if (!filas.length) return '<p class="rep-sin-datos">Sin datos para el filtro actual.</p>';
        return '<table class="rep-tabla-datos"><caption>' + esc(titulo) + '</caption><thead><tr>' +
            columnas.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
            filas.map(function (f) { return '<tr>' + f.map(function (v, i) { return i === 0 ? '<th scope="row">' + esc(v) + '</th>' : '<td>' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('') +
            '</tbody></table>';
    }

    /* ---------- gráficos ---------- */
    /* El SVG usa el ancho real del contenedor (texto legible en móvil). Si hacen falta más píxeles, el contenedor se desplaza. */
    function anchoReal(cont, minimo) { return Math.max(minimo, Math.floor(cont.clientWidth || 560)); }
    function marcarDesplazable(cont) {
        var desplaza = cont.scrollWidth > cont.clientWidth + 1;
        if (desplaza) { cont.tabIndex = 0; cont.setAttribute('role', 'group'); cont.setAttribute('aria-label', 'Gráfico con desplazamiento horizontal'); }
        else { cont.removeAttribute('tabindex'); cont.removeAttribute('role'); cont.removeAttribute('aria-label'); }
        var pista = cont.parentNode.querySelector('[data-desliza]');
        if (desplaza && !pista) cont.insertAdjacentHTML('afterend', '<p class="rep-nota" data-desliza>Desliza el gráfico hacia los lados para ver todo.</p>');
        else if (!desplaza && pista) pista.remove();
    }
    function leyendaSeries(contenedor, series, visibles, grupo) {
        el(contenedor).innerHTML = series.map(function (s) {
            var activa = visibles[s.clave];
            return '<button type="button" class="rep-leyenda-item" data-grupo="' + grupo + '" data-serie="' + s.clave + '" aria-pressed="' + (activa ? 'true' : 'false') + '">' +
                '<span class="rep-marca ser-' + s.clave + '" aria-hidden="true"></span><span>' + esc(s.etiqueta) + '</span></button>';
        }).join('');
    }

    function graficoBarras(filas) {
        var cont = el('rep-grafico-barras'), datos = D.porProducto(filas).slice(0, 8);
        if (!datos.length) { cont.innerHTML = vacio('Sin productos para comparar', hayFiltros() ? 'Ningún lote cumple los filtros.' : 'Aún no hay lotes registrados.', hayFiltros()); el('rep-datos-barras').innerHTML = tablaDatos('', [], []); return; }
        var W = anchoReal(cont, datos.length > 4 ? 520 : 300), H = 300, m = { l: 38, r: 10, t: 18, b: 56 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
        var series = SERIES_BARRAS.filter(function (s) { return estado.series.barras[s.clave]; });
        var max = 0; datos.forEach(function (p) { series.forEach(function (s) { max = Math.max(max, p[s.clave]); }); });
        var tk = ticks(max), n = datos.length, gw = iw / n, bw = Math.min(26, gw * 0.78 / series.length), ancho = bw * series.length;
        var resumenAria = datos.map(function (p) { return p.producto + ': ' + p.eventos + ' eventos, ' + p.evidencias + ' evidencias, ' + p.alertas + ' alertas'; }).join('; ');
        var s = '<svg class="svg-rep" style="min-width:' + W + 'px" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Gráfico de barras agrupadas por producto. ' + esc(resumenAria) + '">';
        tk.valores.forEach(function (v) {
            var y = m.t + ih - (v / tk.max) * ih;
            s += '<line class="rej" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '"/><text class="eje" x="' + (m.l - 6) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end">' + v + '</text>';
        });
        datos.forEach(function (p, i) {
            var x0 = m.l + gw * i + (gw - ancho) / 2;
            series.forEach(function (se, j) {
                var h = (p[se.clave] / tk.max) * ih, x = x0 + j * bw, y = m.t + ih - h;
                s += '<rect class="marca barra ser-' + se.clave + '" x="' + (x + 1).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(2, bw - 2).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2" style="--d:' + (i * 45 + j * 70) + 'ms" data-tip="' + esc(p.producto + ' · ' + se.etiqueta + ': ' + p[se.clave]) + '"/>';
                if (bw >= 12) s += '<text class="valor" x="' + (x + bw / 2).toFixed(1) + '" y="' + (y - 4).toFixed(1) + '" text-anchor="middle">' + p[se.clave] + '</text>';
            });
            lineasEtiqueta(traducir(p.producto), Math.max(7, Math.floor(gw / 6.2))).forEach(function (l, k) {
                s += '<text class="eje" x="' + (m.l + gw * i + gw / 2).toFixed(1) + '" y="' + (m.t + ih + 16 + k * 12) + '" text-anchor="middle">' + esc(l) + '</text>';
            });
        });
        s += '<line class="base" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + (m.t + ih) + '" y2="' + (m.t + ih) + '"/></svg>';
        cont.innerHTML = s; marcarDesplazable(cont);
        el('rep-datos-barras').innerHTML = tablaDatos('Registros por producto', ['Producto', 'Lotes', 'Eventos', 'Evidencias', 'Alertas'],
            datos.map(function (p) { return [p.producto, p.lotes, p.eventos, p.evidencias, p.alertas]; }));
    }

    function graficoLineas(filas) {
        var cont = el('rep-grafico-lineas'), puntos = D.porSemana(filas);
        if (!puntos.length) { cont.innerHTML = vacio('Sin movimientos registrados', hayFiltros() ? 'Ningún lote del filtro tiene eventos con fecha.' : 'Aún no hay eventos con fecha.', hayFiltros()); el('rep-datos-lineas').innerHTML = tablaDatos('', [], []); return; }
        var W = anchoReal(cont, puntos.length > 6 ? 460 : 300), H = 290, m = { l: 38, r: 16, t: 22, b: 50 }, iw = W - m.l - m.r, ih = H - m.t - m.b, n = puntos.length;
        var series = SERIES_LINEAS.filter(function (s) { return estado.series.lineas[s.clave]; });
        var max = 0; puntos.forEach(function (p) { series.forEach(function (s) { max = Math.max(max, p[s.clave]); }); });
        var tk = ticks(max);
        var X = function (i) { return n === 1 ? m.l + iw / 2 : m.l + iw * i / (n - 1); };
        var Y = function (v) { return m.t + ih - (v / tk.max) * ih; };
        var resumenAria = puntos.map(function (p) { return 'semana del ' + p.etiqueta + ': ' + p.eventos + ' eventos, ' + p.alertas + ' alertas'; }).join('; ');
        var s = '<svg class="svg-rep" style="min-width:' + W + 'px" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Gráfico de líneas de registros por semana. ' + esc(resumenAria) + '">';
        s += '<text class="eje" x="' + m.l + '" y="10">Registros</text>';
        tk.valores.forEach(function (v) {
            var y = Y(v);
            s += '<line class="rej" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '"/><text class="eje" x="' + (m.l - 6) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end">' + v + '</text>';
        });
        var salto = Math.ceil(n / 8);
        puntos.forEach(function (p, i) {
            if (i % salto === 0) s += '<text class="eje" x="' + X(i).toFixed(1) + '" y="' + (m.t + ih + 16) + '" text-anchor="middle">' + esc(p.etiqueta) + '</text>';
        });
        s += '<text class="eje titulo-eje" x="' + (m.l + iw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">Semana de inicio (lunes)</text>';
        series.forEach(function (se) {
            if (n > 1) {
                var dpath = puntos.map(function (p, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p[se.clave]).toFixed(1); }).join('');
                s += '<path class="linea ser-' + se.clave + '" d="' + dpath + '" pathLength="1"/>';
            }
            puntos.forEach(function (p, i) {
                var cx = X(i), cy = Y(p[se.clave]), tipTxt = esc('Semana del ' + p.etiqueta + ' · ' + se.etiqueta + ': ' + p[se.clave]);
                if (se.clave === 'alertas') s += '<path class="marca punto ser-alertas" d="M' + cx.toFixed(1) + ' ' + (cy - 6).toFixed(1) + 'l6 6-6 6-6-6z" data-tip="' + tipTxt + '"/>';
                else s += '<circle class="marca punto ser-eventos" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="4.5" data-tip="' + tipTxt + '"/>';
            });
        });
        s += '<line class="base" x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + (m.t + ih) + '" y2="' + (m.t + ih) + '"/></svg>';
        if (n < 3) s += '<p class="rep-nota">Hay pocos puntos registrados (' + n + '): la línea solo une lo que existe, no estima lo que falta.</p>';
        cont.innerHTML = s; marcarDesplazable(cont);
        el('rep-datos-lineas').innerHTML = tablaDatos('Registros por semana', ['Semana de inicio', 'Eventos', 'Alertas'],
            puntos.map(function (p) { return [fecha(p.inicio), p.eventos, p.alertas]; }));
    }

    function graficoDona(filas) {
        var cont = el('rep-grafico-dona'), leyenda = el('rep-leyenda-dona'), datos = D.porEstado(filas), total = filas.length;
        if (!total) {
            cont.innerHTML = vacio('Sin lotes para repartir', hayFiltros() ? 'Ningún lote cumple los filtros.' : 'Aún no hay lotes registrados.', hayFiltros());
            leyenda.innerHTML = ''; el('rep-datos-dona').innerHTML = tablaDatos('', [], []); return;
        }
        var R = 74, C = 2 * Math.PI * R, acumulado = 0, s = '<svg class="svg-rep svg-dona" viewBox="0 0 220 220" role="group" aria-label="Gráfico de dona: lotes por estado. ' + esc(datos.map(function (e) { return e.etiqueta + ': ' + e.valor; }).join('; ')) + '">';
        s += '<circle class="dona-pista" cx="110" cy="110" r="' + R + '"/>';
        datos.forEach(function (e) {
            if (!e.valor) return;
            var largo = e.valor / total * 100, visible = Math.max(largo - (datos.filter(function (x) { return x.valor; }).length > 1 ? 1.2 : 0), 0.6);
            var activo = estado.filtros.estado === e.codigo;
            s += '<circle class="marca arco ' + COLOR_ESTADO[e.codigo] + (activo ? ' activo' : '') + '" cx="110" cy="110" r="' + R + '" pathLength="100" stroke-dasharray="' + visible.toFixed(2) + ' 100" stroke-dashoffset="' + (-acumulado).toFixed(2) + '" transform="rotate(-90 110 110)" ' +
                'tabindex="0" role="button" aria-pressed="' + (activo ? 'true' : 'false') + '" data-estado="' + e.codigo + '" aria-label="' + esc(e.etiqueta + ': ' + marcas(e.valor) + ' (' + pct(e.valor, total) + ' %). ' + (activo ? 'Quitar filtro' : 'Filtrar por este estado')) + '" ' +
                'data-tip="' + esc(e.etiqueta + ': ' + marcas(e.valor) + ' (' + pct(e.valor, total) + ' %)') + '" style="--d:' + Math.round(acumulado * 6) + 'ms"/>';
            acumulado += largo;
        });
        s += '<text class="dona-numero" x="110" y="114" text-anchor="middle">' + total + '</text><text class="dona-rotulo" x="110" y="134" text-anchor="middle">' + (total === 1 ? 'lote' : 'lotes') + '</text></svg>';
        cont.innerHTML = s;
        leyenda.innerHTML = datos.map(function (e) {
            var activo = estado.filtros.estado === e.codigo;
            return '<button type="button" class="rep-leyenda-item rep-estado-item" data-estado="' + e.codigo + '" aria-pressed="' + (activo ? 'true' : 'false') + '"' + (e.valor ? '' : ' data-cero="1"') + '>' +
                '<span class="rep-marca ' + COLOR_ESTADO[e.codigo] + '" aria-hidden="true"></span><span class="rep-estado-txt">' + esc(e.etiqueta) + '</span>' +
                '<span class="rep-estado-n">' + e.valor + ' <small>' + pct(e.valor, total) + ' %</small></span></button>';
        }).join('');
        el('rep-datos-dona').innerHTML = tablaDatos('Lotes por estado', ['Estado', 'Lotes', 'Porcentaje'],
            datos.map(function (e) { return [e.etiqueta, e.valor, pct(e.valor, total) + ' %']; }));
    }

    function graficoOrigen(filas) {
        var cont = el('rep-grafico-origen'), datos = D.porOrigen(filas).slice(0, 8), total = filas.length;
        if (!datos.length) { cont.innerHTML = vacio('Sin orígenes registrados', hayFiltros() ? 'Ningún lote cumple los filtros.' : 'Aún no hay lotes registrados.', hayFiltros()); el('rep-datos-origen').innerHTML = tablaDatos('', [], []); return; }
        var fila = 32, W = anchoReal(cont, 300), m = { l: 104, r: 70, t: 8, b: 30 }, iw = W - m.l - m.r, H = m.t + fila * datos.length + m.b;
        var tk = ticks(datos[0].valor);
        var s = '<svg class="svg-rep" style="min-width:' + W + 'px" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Gráfico de barras horizontales de lotes por origen. ' + esc(datos.map(function (o) { return o.nombre + ': ' + o.valor; }).join('; ')) + '">';
        tk.valores.forEach(function (v) {
            var x = m.l + (v / tk.max) * iw;
            s += '<line class="rej" x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + m.t + '" y2="' + (m.t + fila * datos.length) + '"/><text class="eje" x="' + x.toFixed(1) + '" y="' + (m.t + fila * datos.length + 16) + '" text-anchor="middle">' + v + '</text>';
        });
        datos.forEach(function (o, i) {
            var y = m.t + fila * i + 5, w = Math.max(2, (o.valor / tk.max) * iw);
            s += '<text class="eje etiqueta-fila" x="' + (m.l - 8) + '" y="' + (y + 13) + '" text-anchor="end">' + esc(o.nombre.length > 15 ? o.nombre.slice(0, 14) + '…' : o.nombre) + '</text>' +
                '<rect class="marca barra-h" x="' + m.l + '" y="' + y + '" width="' + w.toFixed(1) + '" height="20" rx="3" style="--d:' + i * 60 + 'ms" data-tip="' + esc(o.nombre + ': ' + marcas(o.valor) + ' (' + pct(o.valor, total) + ' %)') + '"/>' +
                '<text class="valor" x="' + (m.l + w + 6).toFixed(1) + '" y="' + (y + 14) + '">' + o.valor + ' · ' + pct(o.valor, total) + ' %</text>';
        });
        s += '<line class="base" x1="' + m.l + '" x2="' + m.l + '" y1="' + m.t + '" y2="' + (m.t + fila * datos.length) + '"/></svg>';
        cont.innerHTML = s; marcarDesplazable(cont);
        el('rep-datos-origen').innerHTML = tablaDatos('Lotes por origen', ['Origen', 'Lotes', 'Porcentaje'],
            D.porOrigen(filas).map(function (o) { return [o.nombre, o.valor, pct(o.valor, total) + ' %']; }));
    }

    /* ---------- indicadores ---------- */
    function animarNumero(nodo, hasta, clave) {
        var desde = ultimoKpi[clave] === undefined ? 0 : ultimoKpi[clave];
        ultimoKpi[clave] = hasta;
        if (reducir || desde === hasta) { nodo.textContent = hasta; return; }
        var t0 = null, dur = 520;
        function paso(t) {
            if (t0 === null) t0 = t;
            var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
            nodo.textContent = Math.round(desde + (hasta - desde) * e);
            if (k < 1) raiz.requestAnimationFrame(paso); else nodo.textContent = hasta;
        }
        raiz.requestAnimationFrame(paso);
    }
    function indicadores(filas) {
        var r = D.resumen(filas), t = r.trazabilidad, total = filas.length;
        var cats = r.categorias.length
            ? '<ul class="kpi-cats">' + r.categorias.slice(0, 4).map(function (c) { return '<li><span>' + esc(c.nombre) + '</span><b>' + c.valor + '</b></li>'; }).join('') + '</ul>'
            : '<p class="kpi-nota">Sin productos en el filtro.</p>';
        var recNota = estado.fuente === 'prototipo' && r.recepciones === 0
            ? 'Aún no hay revisiones guardadas en este navegador. Regístralas en Recepción.'
            : 'Revisiones internas guardadas' + (estado.fuente === 'simulado' ? ' (simuladas).' : ' en este navegador.');
        var barra = total
            ? '<div class="kpi-barra" role="img" aria-label="' + t.completas + ' lotes con trazabilidad completa, ' + t.parciales + ' parcial, ' + t.sinEventos + ' sin eventos">' +
                '<i class="b-ok" style="flex:' + t.completas + '"></i><i class="b-parcial" style="flex:' + t.parciales + '"></i><i class="b-sin" style="flex:' + t.sinEventos + '"></i></div>'
            : '';
        var html = [
            ['total', 'Lotes registrados', '<span class="kpi-valor" data-valor="' + total + '" data-clave="total">0</span>', '<p class="kpi-nota">' + (hayFiltros() ? 'Con los filtros actuales, de ' + filasFuente().length + ' en total.' : 'En el conjunto seleccionado.') + '</p>'],
            ['cats', 'Productos por categoría', '<span class="kpi-valor" data-valor="' + r.categorias.length + '" data-clave="cats">0</span><span class="kpi-unidad">' + (r.categorias.length === 1 ? 'categoría' : 'categorías') + '</span>', cats],
            ['alertas', 'Lotes con alertas', '<span class="kpi-valor" data-valor="' + r.conAlertas + '" data-clave="alertas">0</span><span class="kpi-unidad">de ' + total + '</span>', '<p class="kpi-nota">' + r.alertasTotal + (r.alertasTotal === 1 ? ' aviso registrado' : ' avisos registrados') + (total ? ' · ' + pct(r.conAlertas, total) + ' % de los lotes' : '') + '.</p>'],
            ['recep', 'Recepciones comerciales', '<span class="kpi-valor" data-valor="' + r.recepciones + '" data-clave="recep">0</span><span class="kpi-unidad">revisiones</span>', '<p class="kpi-nota">' + recNota + '</p>'],
            ['traza', 'Estado de trazabilidad', total ? '<span class="kpi-valor" data-valor="' + t.porcentaje + '" data-clave="traza">0</span><span class="kpi-unidad">% completa</span>' : '<span class="kpi-valor kpi-vacio">—</span>',
                barra + '<p class="kpi-nota">' + (total ? esc(t.global) + ': ' + t.completas + ' de ' + total + ' con las ' + D.ETAPAS_COMPLETAS + ' etapas registradas.' : 'Sin lotes para evaluar.') + '</p>']
        ].map(function (k, i) {
            return '<article class="kpi kpi-' + k[0] + '" style="--i:' + i + '"><h3>' + k[1] + '</h3><p class="kpi-cifra">' + k[2] + '</p>' + k[3] + '</article>';
        }).join('');
        el('rep-kpis').innerHTML = html;
        el('rep-kpis').querySelectorAll('[data-valor]').forEach(function (n) { animarNumero(n, +n.getAttribute('data-valor'), n.getAttribute('data-clave')); });
    }

    /* ---------- tabla ---------- */
    function valorOrden(f, col) {
        if (col === 'recepcion') return f.recepcion ? 1 : 0;
        if (col === 'estado') return D.etiquetaEstado(f.estado);
        return f[col] === null || f[col] === undefined ? '' : f[col];
    }
    function filasTabla() {
        var lista = D.aplicarFiltros(filasFuente(), estado.filtros), o = estado.orden;
        return lista.slice().sort(function (a, b) {
            var x = valorOrden(a, o.col), y = valorOrden(b, o.col);
            return (x < y ? -1 : x > y ? 1 : (a.id < b.id ? -1 : 1)) * o.dir;
        });
    }
    function tabla() {
        var filas = filasTabla(), cuerpo = el('rep-filas'), total = filasFuente().length;
        cuerpo.innerHTML = filas.map(function (f) {
            var etapas = '';
            for (var i = 0; i < D.ETAPAS_COMPLETAS; i++) etapas += '<i class="' + (i < f.etapas ? 'on' : '') + '"></i>';
            return '<tr><th scope="row" data-label="Código"><code>' + esc(f.id) + '</code></th>' +
                '<td data-label="Producto">' + esc(f.producto) + '<small>' + esc(f.categoria) + '</small></td>' +
                '<td data-label="Origen">' + esc(f.origen) + '</td>' +
                '<td data-label="Estado"><span class="estado-badge ' + COLOR_ESTADO[f.estado] + '">' + esc(D.etiquetaEstado(f.estado)) + '</span></td>' +
                '<td data-label="Etapas"><span class="etapas" aria-hidden="true">' + etapas + '</span><span class="etapas-n">' + f.etapas + '/' + D.ETAPAS_COMPLETAS + '</span></td>' +
                '<td data-label="Alertas">' + f.alertas + '</td>' +
                '<td data-label="Recepción">' + (f.recepcion ? 'Sí · ' + fecha(f.recepcion) : 'No') + '</td>' +
                '<td data-label="Registro">' + fecha(f.registro) + '</td></tr>';
        }).join('');
        var vacioTabla = !filas.length;
        el('rep-vacio').hidden = !vacioTabla;
        el('rep-tabla').parentNode.hidden = vacioTabla;
        el('rep-tabla-sub').textContent = 'Mostrando ' + filas.length + ' de ' + total + (total === 1 ? ' lote' : ' lotes') + ' · Datos: ' + (estado.fuente === 'simulado' ? 'ejemplo SIMULADO' : 'prototipo de demostración') + '.';
        var csv = el('rep-csv'); csv.disabled = vacioTabla; csv.setAttribute('aria-disabled', vacioTabla ? 'true' : 'false');
        d.querySelectorAll('#rep-tabla .rep-orden').forEach(function (b) {
            var th = b.parentNode, activa = b.getAttribute('data-col') === estado.orden.col;
            th.setAttribute('aria-sort', activa ? (estado.orden.dir === 1 ? 'ascending' : 'descending') : 'none');
        });
        return filas;
    }

    /* ---------- filtros ---------- */
    function llenarSelect(id, opciones, actual) {
        var sel = el(id);
        sel.innerHTML = opciones.map(function (o) { return '<option value="' + esc(o.valor) + '">' + esc(o.etiqueta) + '</option>'; }).join('');
        sel.value = opciones.some(function (o) { return o.valor === actual; }) ? actual : 'todos';
        return sel.value;
    }
    function poblarFiltros() {
        var op = D.opciones(filasFuente()), f = estado.filtros;
        f.producto = llenarSelect('rep-producto', [{ valor: 'todos', etiqueta: 'Todos los productos' }].concat(op.productos.map(function (p) { return { valor: p, etiqueta: p }; })), f.producto);
        f.estado = llenarSelect('rep-estado', [{ valor: 'todos', etiqueta: 'Todos los estados' }].concat(op.estados.map(function (e) { return { valor: e.codigo, etiqueta: e.etiqueta }; })), f.estado);
        f.periodo = llenarSelect('rep-periodo', [{ valor: 'todos', etiqueta: 'Todo el periodo' }].concat(op.periodos), f.periodo);
    }

    /* ---------- render principal ---------- */
    function avisoFuente() {
        var a = el('rep-aviso');
        if (estado.fuente === 'simulado') {
            a.className = 'rep-aviso rep-aviso-sim';
            a.innerHTML = '<strong>EJEMPLO SIMULADO.</strong> 24 lotes generados para ilustrar los gráficos. No son registros reales ni representan productos verificados.';
        } else {
            a.className = 'rep-aviso';
            a.innerHTML = '<strong>Datos del prototipo.</strong> ' + filasProto.length + ' lotes de demostración (ficticios) y las revisiones de Recepción guardadas en este navegador. Son pocos registros: activa «Ejemplo simulado» para ver cómo se comportan los gráficos con más lotes.';
        }
        d.querySelectorAll('[data-fuente-tag]').forEach(function (t) {
            t.textContent = etiquetaFuente(); t.className = 'rep-fuente-tag' + (estado.fuente === 'simulado' ? ' sim' : '');
        });
    }
    function render() {
        try {
            recargarFilas();
            el('rep-error').hidden = true;
            avisoFuente(); poblarFiltros();
            var filas = filtradas();
            el('rep-conteo').textContent = filas.length + (filas.length === 1 ? ' lote' : ' lotes') + ' con los filtros actuales, de ' + filasFuente().length + '.';
            indicadores(filas);
            leyendaSeries('rep-leyenda-barras', SERIES_BARRAS, estado.series.barras, 'barras');
            leyendaSeries('rep-leyenda-lineas', SERIES_LINEAS, estado.series.lineas, 'lineas');
            graficoBarras(filas); graficoLineas(filas); graficoDona(filas); graficoOrigen(filas);
            tabla();
        } catch (e) {
            el('rep-panel').hidden = true; el('rep-bloqueo').hidden = true; el('rep-error').hidden = false;
        }
    }

    /* ---------- CSV ---------- */
    function descargarCSV() {
        var filas = filasTabla();
        if (!filas.length) return;
        var contenido = '﻿' + D.aCSV(filas);
        var url = raiz.URL.createObjectURL(new raiz.Blob([contenido], { type: 'text/csv;charset=utf-8' }));
        var hoy = new Date().toISOString().slice(0, 10);
        var a = d.createElement('a');
        a.href = url; a.download = 'origen360-reporte-' + (estado.fuente === 'simulado' ? 'simulado' : 'prototipo') + '-' + hoy + '.csv';
        d.body.appendChild(a); a.click(); a.remove();
        raiz.setTimeout(function () { raiz.URL.revokeObjectURL(url); }, 1000);
        el('rep-csv-estado').textContent = 'Se descargó el reporte con ' + filas.length + (filas.length === 1 ? ' lote' : ' lotes') + '.';
        var b = el('rep-csv'), t = b.querySelector('.btn-texto');
        b.classList.add('hecho'); t.textContent = 'CSV descargado';
        raiz.setTimeout(function () { b.classList.remove('hecho'); t.textContent = 'Descargar CSV'; }, 2200);
    }

    /* ---------- sesión ---------- */
    function aplicarSesion(s) {
        var panel = el('rep-panel'), bloqueo = el('rep-bloqueo');
        if (s) {
            el('rep-sesion').textContent = (raiz.Origen360Sesion ? raiz.Origen360Sesion.ROLES[s.rol].demo : 'Sesión de demostración');
            bloqueo.hidden = true; panel.hidden = false; render();
        } else { panel.hidden = true; bloqueo.hidden = false; el('rep-error').hidden = true; }
    }
    d.addEventListener('origen360:sesion', function (e) { aplicarSesion(e.detail && e.detail.activa ? { rol: e.detail.rol } : null); });

    /* ---------- eventos ---------- */
    function limpiar() {
        estado.filtros = { producto: 'todos', estado: 'todos', periodo: 'todos', texto: '' };
        el('rep-buscar').value = ''; render();
    }
    function alternarEstado(codigo) { estado.filtros.estado = estado.filtros.estado === codigo ? 'todos' : codigo; render(); }

    ['producto', 'estado', 'periodo'].forEach(function (k) {
        el('rep-' + k).addEventListener('change', function (e) { estado.filtros[k] = e.target.value; render(); });
    });
    el('rep-limpiar').addEventListener('click', limpiar);
    el('rep-vacio-limpiar').addEventListener('click', limpiar);
    el('rep-reintentar').addEventListener('click', function () { aplicarSesion(raiz.Origen360Sesion ? raiz.Origen360Sesion.actual() : null); });
    d.querySelectorAll('input[name="rep-fuente"]').forEach(function (r) {
        r.addEventListener('change', function () { if (r.checked) { estado.fuente = r.value; render(); } });
    });
    var temporizador = null;
    el('rep-buscar').addEventListener('input', function (e) {
        var v = e.target.value;
        raiz.clearTimeout(temporizador);
        temporizador = raiz.setTimeout(function () { estado.filtros.texto = v; var filas = tabla(); el('rep-conteo').textContent = D.aplicarFiltros(filasFuente(), estado.filtros).length + ' lotes coinciden con los filtros y la búsqueda.'; return filas; }, 120);
    });
    el('rep-csv').addEventListener('click', descargarCSV);
    d.querySelectorAll('#rep-tabla .rep-orden').forEach(function (b) {
        b.addEventListener('click', function () {
            var col = b.getAttribute('data-col');
            estado.orden = { col: col, dir: estado.orden.col === col ? -estado.orden.dir : 1 };
            tabla();
        });
    });
    seccion.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('button, [role="button"]');
        if (!t) return;
        if (t.hasAttribute('data-limpiar')) { limpiar(); return; }
        if (t.hasAttribute('data-serie')) {
            var grupo = estado.series[t.getAttribute('data-grupo')], clave = t.getAttribute('data-serie');
            var activas = Object.keys(grupo).filter(function (k) { return grupo[k]; });
            if (grupo[clave] && activas.length === 1) return; // siempre queda una serie visible
            grupo[clave] = !grupo[clave]; render(); return;
        }
        if (t.hasAttribute('data-estado')) alternarEstado(t.getAttribute('data-estado'));
    });
    seccion.addEventListener('keydown', function (e) {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('arco')) {
            e.preventDefault(); alternarEstado(e.target.getAttribute('data-estado'));
        }
    });

    /* Las revisiones nuevas de Recepción se reflejan en cuanto se guardan. */
    d.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('#recepcion-guardar')) raiz.setTimeout(function () { if (!el('rep-panel').hidden) render(); }, 60);
    }, true);
    raiz.addEventListener('storage', function () { if (!el('rep-panel').hidden) render(); });
    if (raiz.Origen360I18n) raiz.Origen360I18n.onChange(function () { if (!el('rep-panel').hidden) render(); });

    /* Los gráficos se animan al entrar en pantalla. Sin IntersectionObserver quedan dibujados de inicio. */
    if ('IntersectionObserver' in raiz) {
        var vigia = new raiz.IntersectionObserver(function (entradas) {
            entradas.forEach(function (en) { if (en.isIntersecting) { seccion.classList.add('rep-visible'); vigia.disconnect(); } });
        }, { threshold: 0.12 });
        vigia.observe(seccion);
    } else { seccion.classList.add('rep-visible'); }

    var anchoPrevio = 0, pendiente = null;
    if ('ResizeObserver' in raiz) {
        new raiz.ResizeObserver(function (entradas) {
            var w = Math.round(entradas[0].contentRect.width);
            if (!w || Math.abs(w - anchoPrevio) < 40) return;
            anchoPrevio = w;
            raiz.clearTimeout(pendiente);
            pendiente = raiz.setTimeout(function () { if (!el('rep-panel').hidden) render(); }, 150);
        }).observe(el('rep-panel'));
    }

    aplicarSesion(raiz.Origen360Sesion ? raiz.Origen360Sesion.actual() : null);
})(window);
