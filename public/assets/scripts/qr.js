/* Origen360 V2: código QR del lote, dibujado en el navegador (sin dependencias ni servicios).
   Codificador propio de QR versión 1, corrección M, modo bytes ASCII: hasta 14 caracteres,
   suficiente para los códigos de lote O360-DEMO-00X. Contiene solo el código, que es lo que lee «Escanear QR». */
(function () {
    'use strict';
    var N = 21;

    function mult(x, y) {
        var z = 0;
        for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; }
        return z & 255;
    }
    function generador(grado) {
        var r = [], i, j, raiz = 1;
        for (i = 0; i < grado - 1; i++) r.push(0);
        r.push(1);
        for (i = 0; i < grado; i++) {
            for (j = 0; j < grado; j++) { r[j] = mult(r[j], raiz); if (j + 1 < grado) r[j] ^= r[j + 1]; }
            raiz = mult(raiz, 2);
        }
        return r;
    }
    function reedSolomon(datos, grado) {
        var g = generador(grado), r = [], i;
        for (i = 0; i < grado; i++) r.push(0);
        datos.forEach(function (b) {
            var f = b ^ r.shift();
            r.push(0);
            g.forEach(function (c, k) { r[k] ^= mult(c, f); });
        });
        return r;
    }

    function codificar(texto) {
        var bytes = [], i, j;
        for (i = 0; i < texto.length; i++) {
            var c = texto.charCodeAt(i);
            if (c > 127) return null;
            bytes.push(c);
        }
        if (!bytes.length || bytes.length > 14) return null;

        var bits = [];
        function poner(v, n) { for (var k = n - 1; k >= 0; k--) bits.push((v >>> k) & 1); }
        poner(4, 4); poner(bytes.length, 8);
        bytes.forEach(function (b) { poner(b, 8); });
        poner(0, Math.min(4, 128 - bits.length));
        while (bits.length % 8) bits.push(0);
        var datos = [];
        for (i = 0; i < bits.length; i += 8) {
            var v = 0;
            for (j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
            datos.push(v);
        }
        for (var relleno = 0xEC; datos.length < 16; relleno ^= 0xEC ^ 0x11) datos.push(relleno);
        var palabras = datos.concat(reedSolomon(datos, 10));

        var m = [], fn = [], y, x;
        for (y = 0; y < N; y++) { m.push(new Array(N).fill(false)); fn.push(new Array(N).fill(false)); }
        function fijar(px, py, oscuro) { m[py][px] = oscuro; fn[py][px] = true; }
        function bit(v, k) { return ((v >>> k) & 1) !== 0; }

        for (i = 0; i < N; i++) { fijar(6, i, i % 2 === 0); fijar(i, 6, i % 2 === 0); }
        function buscador(cx, cy) {
            for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
                var d = Math.max(Math.abs(dx), Math.abs(dy)), xx = cx + dx, yy = cy + dy;
                if (xx >= 0 && xx < N && yy >= 0 && yy < N) fijar(xx, yy, d !== 2 && d !== 4);
            }
        }
        buscador(3, 3); buscador(N - 4, 3); buscador(3, N - 4);

        function formato(mascara) {
            var dato = (0 << 3) | mascara, resto = dato;
            for (var k = 0; k < 10; k++) resto = (resto << 1) ^ ((resto >>> 9) * 0x537);
            var b = ((dato << 10) | resto) ^ 0x5412, q;
            for (q = 0; q <= 5; q++) fijar(8, q, bit(b, q));
            fijar(8, 7, bit(b, 6)); fijar(8, 8, bit(b, 7)); fijar(7, 8, bit(b, 8));
            for (q = 9; q < 15; q++) fijar(14 - q, 8, bit(b, q));
            for (q = 0; q < 8; q++) fijar(N - 1 - q, 8, bit(b, q));
            for (q = 8; q < 15; q++) fijar(8, N - 15 + q, bit(b, q));
            fijar(8, N - 8, true);
        }
        formato(0);

        var n = 0;
        for (var derecha = N - 1; derecha >= 1; derecha -= 2) {
            if (derecha === 6) derecha = 5;
            for (var vert = 0; vert < N; vert++) for (j = 0; j < 2; j++) {
                x = derecha - j;
                y = ((derecha + 1) & 2) === 0 ? N - 1 - vert : vert;
                if (!fn[y][x] && n < palabras.length * 8) {
                    m[y][x] = bit(palabras[n >>> 3], 7 - (n & 7));
                    n++;
                }
            }
        }
        for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
            if (!fn[y][x] && (x + y) % 2 === 0) m[y][x] = !m[y][x];
        }
        formato(0);
        return m;
    }

    function svg(texto, margen) {
        var m = codificar(texto);
        if (!m) return null;
        margen = margen === undefined ? 4 : margen;
        var tam = N + margen * 2, d = '';
        for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
            if (m[y][x]) d += 'M' + (x + margen) + ' ' + (y + margen) + 'h1v1h-1z';
        }
        return '<svg viewBox="0 0 ' + tam + ' ' + tam + '" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" focusable="false">' +
            '<rect width="' + tam + '" height="' + tam + '" fill="#F5F1E8"/><path d="' + d + '" fill="#15201A"/></svg>';
    }

    window.Origen360QR = { svg: svg, matriz: codificar };

    /* Tarjeta del pasaporte: se pinta al conocerse el lote activo y se actualiza si cambia. */
    var etiqueta = document.getElementById('pasaporte-contexto-lote');
    var acciones = document.querySelector('.passport-identity-actions');
    if (!etiqueta || !acciones) return;

    function pintar() {
        var codigo = (etiqueta.textContent || '').trim();
        var figura = document.getElementById('pasaporte-qr');
        var dibujo = codigo ? svg(codigo) : null;
        if (!dibujo) { if (figura) figura.hidden = true; return; }
        if (!figura) {
            figura = document.createElement('figure');
            figura.id = 'pasaporte-qr';
            figura.className = 'passport-qr';
            figura.innerHTML = '<div class="qr-box" role="img"></div><figcaption><span>QR del lote</span><code></code></figcaption>';
            acciones.appendChild(figura);
        }
        var caja = figura.querySelector('.qr-box');
        caja.innerHTML = dibujo;
        caja.setAttribute('aria-label', 'Código QR que contiene el código del lote ' + codigo);
        figura.querySelector('code').textContent = codigo;
        figura.hidden = false;
        figura.classList.remove('qr-nuevo');
        void figura.offsetWidth;
        figura.classList.add('qr-nuevo');
    }
    if (window.MutationObserver) {
        new MutationObserver(pintar).observe(etiqueta, { childList: true, characterData: true, subtree: true });
    }
    pintar();
})();
