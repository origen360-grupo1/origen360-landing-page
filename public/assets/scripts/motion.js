/* Origen360 V2: movimiento de apoyo. Mejora progresiva: sin este archivo el sitio funciona igual.
   Indicador deslizante de las pestañas del pasaporte y aviso de entrada de la hoja de ruta. */
(function () {
    'use strict';
    var reducir = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var barra = document.querySelector('.pasaporte-tabs');
    if (barra) {
        var indicador = document.createElement('span');
        indicador.className = 'tab-indicator';
        indicador.setAttribute('aria-hidden', 'true');
        barra.appendChild(indicador);
        barra.classList.add('has-indicator');

        var colocar = function (animar) {
            var activa = barra.querySelector('[aria-selected="true"]');
            if (!activa || !activa.offsetWidth) return;
            if (!animar) indicador.style.transition = 'none';
            indicador.style.width = activa.offsetWidth + 'px';
            indicador.style.transform = 'translateX(' + activa.offsetLeft + 'px)';
            if (!animar) { void indicador.offsetWidth; indicador.style.transition = ''; }
        };
        var centrar = function () {
            var activa = barra.querySelector('[aria-selected="true"]');
            if (!activa || barra.scrollWidth <= barra.clientWidth + 1) return;
            var destino = activa.offsetLeft - (barra.clientWidth - activa.offsetWidth) / 2;
            if (barra.scrollTo) barra.scrollTo({ left: Math.max(0, destino), behavior: reducir ? 'auto' : 'smooth' });
        };
        if (window.MutationObserver) {
            new MutationObserver(function () { colocar(!reducir); centrar(); })
                .observe(barra, { attributes: true, attributeFilter: ['aria-selected'], subtree: true });
        }
        if (window.ResizeObserver) new ResizeObserver(function () { colocar(false); }).observe(barra);
        window.addEventListener('resize', function () { colocar(false); });
        colocar(false);
    }

    var hoja = document.getElementById('tecnologia');
    if (hoja && 'IntersectionObserver' in window) {
        var vigia = new IntersectionObserver(function (entradas) {
            entradas.forEach(function (e) {
                if (e.isIntersecting) { hoja.classList.add('in-view'); vigia.disconnect(); }
            });
        }, { threshold: 0.35 });
        vigia.observe(hoja);
    } else if (hoja) {
        hoja.classList.add('in-view');
    }
})();

/* Sello de la revisión interna: solo se estampa con animación cuando se acaba de registrar,
   no cada vez que se vuelve a pintar un registro ya guardado. */
(function () {
    'use strict';
    document.addEventListener('click', function (e) {
        var boton = e.target.closest && e.target.closest('#recepcion-guardar');
        if (!boton) return;
        var registro = document.getElementById('recepcion-registro');
        if (!registro) return;
        var antes = registro.classList.contains('registrada');
        window.setTimeout(function () {
            if (antes || !registro.classList.contains('registrada')) return;
            registro.classList.remove('sello-nuevo');
            void registro.offsetWidth;
            registro.classList.add('sello-nuevo');
        }, 0);
    }, true);
})();

/* Revelado suave al desplazar, como en una presentación de producto. Solo afecta a lo que aún no está en pantalla;
   con movimiento reducido o sin IntersectionObserver no se oculta nada. */
(function () {
    'use strict';
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var selector = '#contenido-principal .section-title, .document-journey > li, .benefit-feature, .benefit-support > article, .steps > .step, .video-card, #para-quien .audience, #tecnologia .tech-card, #contacto .cta-text, #contacto .cta-button';
    var alto = window.innerHeight;
    var vigia = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (en) {
            if (!en.isIntersecting) return;
            var n = en.target;
            vigia.unobserve(n);
            n.classList.add('visto');
            window.setTimeout(function () { n.classList.remove('revelar', 'visto'); n.style.removeProperty('--rd'); }, 1400);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    Array.prototype.forEach.call(document.querySelectorAll(selector), function (n) {
        if (n.closest('[hidden]') || n.getBoundingClientRect().top < alto * 0.92) return; // lo visible no se oculta
        var orden = n.parentElement ? Array.prototype.indexOf.call(n.parentElement.children, n) : 0;
        n.style.setProperty('--rd', Math.min(orden, 4) * 90 + 'ms');
        n.classList.add('revelar');
        vigia.observe(n);
    });
})();
