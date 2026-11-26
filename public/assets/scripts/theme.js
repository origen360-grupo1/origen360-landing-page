/* Origen360 V2: modo claro y oscuro con los mismos tokens.
   El modo claro es el predeterminado. El oscuro solo se activa con el botón y se recuerda en este navegador.
   Al cambiar se revela el nuevo tema desde el botón. */
(function () {
    'use strict';
    var CLAVE = 'origen360.tema';
    var raiz = document.documentElement;
    var boton = document.getElementById('tema-btn');
    if (!boton) return;

    var reducir = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function guardado() {
        try { var v = localStorage.getItem(CLAVE); return v === 'dark' || v === 'light' ? v : null; } catch (e) { return null; }
    }
    function efectivo() { return guardado() || 'light'; }
    function pintar() { boton.setAttribute('aria-pressed', efectivo() === 'dark' ? 'true' : 'false'); }

    function aplicar(tema) {
        raiz.setAttribute('data-theme', tema);
        try { localStorage.setItem(CLAVE, tema); } catch (e) { /* sin almacenamiento: el cambio dura la sesión */ }
        pintar();
    }

    boton.hidden = false;
    pintar();

    boton.addEventListener('click', function () {
        var siguiente = efectivo() === 'dark' ? 'light' : 'dark';
        if (!document.startViewTransition || reducir) { aplicar(siguiente); return; }
        var caja = boton.getBoundingClientRect();
        var x = caja.left + caja.width / 2, y = caja.top + caja.height / 2;
        var radio = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
        var transicion = document.startViewTransition(function () { aplicar(siguiente); });
        transicion.ready.then(function () {
            raiz.animate(
                { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + radio + 'px at ' + x + 'px ' + y + 'px)'] },
                { duration: 560, easing: 'cubic-bezier(.23, 1, .32, 1)', pseudoElement: '::view-transition-new(root)' }
            );
        }).catch(function () { /* si el navegador cancela la transición, el tema ya cambió */ });
    });

})();
